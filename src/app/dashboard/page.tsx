"use client"

import { useEffect, useState, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { createClient } from '@/lib/supabase'
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { 
  PlusCircle, RefreshCw, Send, Trash2, Edit, LayoutDashboard, 
  User as UserIcon, LogOut, Link2, Command, Terminal, Cpu, 
  Activity, Zap, BarChart3, Clock, Eye, EyeOff, CheckCircle2, ChevronDown, X,
  QrCode
} from 'lucide-react'

const AnimatedNumber = ({ value }: { value: number }) => {
  return (
    <motion.span
      key={value}
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.4 }}
    >
      {value}
    </motion.span>
  )
}

export default function SaaSPage() {
  const supabase = createClient()
  const [user, setUser] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [posts, setPosts] = useState<any[]>([])
  const [accounts, setAccounts] = useState<any[]>([])
  const [generating, setGenerating] = useState(false)

  // Auth State
  const [isSignUp, setIsSignUp] = useState(false)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [phone, setPhone] = useState('')
   const [acceptTerms, setAcceptTerms] = useState(false)
   const [isTermsModalOpen, setIsTermsModalOpen] = useState(false)
   const [isAddAccountModalOpen, setIsAddAccountModalOpen] = useState(false)
   const [showPassword, setShowPassword] = useState(false)

   // Account Form State
   const [newAccName, setNewAccName] = useState('')
   const [newAccCookie, setNewAccCookie] = useState('')
   const [isAddingAcc, setIsAddingAcc] = useState(false)

   // XHS Handshake States
   const [qrCode, setQrCode] = useState<string | null>(null)
   const [isPolling, setIsPolling] = useState(false)
   const [sessionId, setSessionId] = useState('')

  useEffect(() => {
    const checkUser = async () => {
      const { data: { user } } = await supabase.auth.getUser()
      setUser(user)
      if (user) fetchData(user.id)
      setLoading(false)
    }
    checkUser()
  }, [])

   // QR countdown timer (XHS QR expires after ~60s)
   const [qrCountdown, setQrCountdown] = useState(60)

   // Poll for login success
   const pollingRef = useRef(false)
   useEffect(() => {
     let interval: any;
     if (isPolling && sessionId && user) {
       pollingRef.current = true
       interval = setInterval(async () => {
         if (!pollingRef.current) return
         try {
           const res = await fetch('/api/xhs/login/check', {
             method: 'POST',
             headers: { 'Content-Type': 'application/json' },
             body: JSON.stringify({ sessionId, userId: user.id })
           })
           const data = await res.json()
           if (data.success && pollingRef.current) {
             pollingRef.current = false
             clearInterval(interval)
             setIsPolling(false)
             setQrCode(null)
             setIsAddAccountModalOpen(false)
             alert('CONNECTION_SUCCESS: XHS account linked!')
             fetchData(user.id)
           }
         } catch (e) {
           console.error('Polling error:', e)
         }
       }, 5000)
     }
     return () => {
       clearInterval(interval)
       pollingRef.current = false
     }
   }, [isPolling, sessionId, user])

   // QR countdown & auto-refresh
   useEffect(() => {
     let timer: any;
     if (qrCode && isPolling) {
       setQrCountdown(60)
       timer = setInterval(() => {
         setQrCountdown(prev => {
           if (prev <= 1) {
             handleRefreshQR()
             return 60
           }
           return prev - 1
         })
       }, 1000)
     }
     return () => clearInterval(timer)
   }, [qrCode, isPolling, sessionId])

   async function handleRefreshQR() {
     try {
       const res = await fetch('/api/xhs/login/refresh-qr', {
         method: 'POST',
         headers: { 'Content-Type': 'application/json' },
         body: JSON.stringify({ sessionId })
       })
       const data = await res.json()
       if (data.qr) {
         setQrCode(data.qr)
         setQrCountdown(60)
       }
     } catch (e) {
       console.error('QR refresh error:', e)
     }
   }

   async function handleGetQR() {
     setIsAddingAcc(true)
     const sid = Math.random().toString(36).substring(7)
     setSessionId(sid)
     try {
       const res = await fetch('/api/xhs/login/get-qr', {
         method: 'POST',
         headers: { 'Content-Type': 'application/json' },
         body: JSON.stringify({ sessionId: sid })
       })
       const data = await res.json()
       if (data.qr) {
         setQrCode(data.qr)
         setIsPolling(true)
       } else {
         alert('PROTOCOL_ERROR: Handshake generation failed.')
       }
     } catch (e) {
       alert('NETWORK_FAILURE: Remote node unreachable.')
     } finally {
       setIsAddingAcc(false)
     }
   }

   const fetchData = async (userId: string) => {
    const { data: accData } = await supabase.from('xhs_accounts').select('*').eq('user_id', userId).order('created_at', { ascending: false })
    setAccounts(accData || [])
    const { data: postData } = await supabase.from('posts').select('*').eq('user_id', userId).order('created_at', { ascending: false })
    setPosts(postData || [])
  }

  const handleAddAccount = async () => {
    if (!newAccCookie) return alert('Session data (Cookie) is required for connection.')
    setIsAddingAcc(true)
    try {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) throw new Error('Not authenticated')

      const { error } = await supabase.from('xhs_accounts').insert({
        user_id: user.id,
        username: newAccName || 'NEW_ACCOUNT',
        cookie_state: newAccCookie,
        is_active: true
      })

      if (error) throw error
      
      setNewAccName('')
      setNewAccCookie('')
      setIsAddAccountModalOpen(false)
      fetchData(user.id)
    } catch (e: any) {
      alert('Sync Failure: ' + e.message)
    } finally {
      setIsAddingAcc(false)
    }
  }

  const handleDeleteAccount = async (id: string) => {
    if (!confirm('Permanent Disconnect? This will stop all automation for this node.')) return
    const { error } = await supabase.from('xhs_accounts').delete().eq('id', id)
    if (error) alert('Error: ' + error.message)
    else if (user) fetchData(user.id)
  }

  const handleLogin = async () => {
    setLoading(true)
    const { error } = await supabase.auth.signInWithPassword({ email, password })
    if (error) alert('Login Error: ' + error.message)
    else (window.location.reload())
    setLoading(false)
  }

  const handleSignUp = async () => {
    if (!acceptTerms) return alert('You must accept the Terms & Conditions first.')
    if (!phone) return alert('Phone number is required for Malaysian verification.')
    if (password !== confirmPassword) return alert('Passwords do not match.')
    
    // Complex Strength Check
    const score = (password.length > 7 ? 1 : 0) + 
                  (/[A-Z]/.test(password) ? 1 : 0) + 
                  (/[0-9]/.test(password) ? 1 : 0) + 
                  (/[^A-Za-z0-9]/.test(password) ? 1 : 0);

    if (score < 3) {
      return alert('SECURITY ALERT: Password strength is insufficient. Please use at least 8 characters and include uppercase letters and numbers.')
    }
    
    setLoading(true)
    const { error } = await supabase.auth.signUp({ 
      email, 
      password,
      options: {
        data: { phone, full_name: email.split('@')[0] },
        emailRedirectTo: `${window.location.origin}/auth/callback`
      }
    })
    if (error) alert('Sign Up Error: ' + error.message)
    else alert('Success: Please check your email to confirm registration.')
    setLoading(false)
  }

  const handleLogout = async () => {
    await supabase.auth.signOut()
    setUser(null)
    setPosts([])
    setAccounts([])
  }

  const handlePublish = async (postId: string) => {
    if (!accounts.length) return alert('No active link found. Connect an XHS account first.')
    setGenerating(true)
    try {
      const res = await fetch('/api/xhs/publish', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ postId, accountId: accounts[0].id })
      })
      const data = await res.json()
      if (data.success) {
        alert('SUCCESS: Post transmitted to Xiaohongshu node.')
        if (user) fetchData(user.id)
      } else alert('TRANSMISSION_ERROR: ' + data.error)
    } catch (e) { alert('NETWORK_FAILURE: Remote node unreachable.') }
    setGenerating(false)
  }

  const handleDeletePost = async (id: string) => {
    if (!confirm('Permanent Wipe? This action cannot be undone.')) return
    const { error } = await supabase.from('posts').delete().eq('id', id)
    if (error) alert('Error: ' + error.message)
    else if (user) fetchData(user.id)
  }

  const handleGenerate = async (type: string) => {
    if (!accounts.length) return alert('No active link found. Connect an XHS account first.')
    setGenerating(true)
    try {
      const res = await fetch('/api/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ type, userId: user.id, accountId: accounts[0].id })
      })
      const data = await res.json()
      if (data.success) {
        alert('Automation successful: Post added to queue.')
        fetchData(user.id)
      } else alert('Error: ' + data.error)
    } catch (e) { alert('Network Failure: ' + e) }
    setGenerating(false)
  }

  if (loading) return (
    <div className="min-h-screen bg-white flex items-center justify-center">
       <div className="text-zinc-300 font-mono text-[10px] tracking-widest uppercase flex items-center gap-4 animate-in fade-in duration-1000">
          <RefreshCw className="w-4 h-4 animate-spin" /> BOOTING_SERVICES...
       </div>
    </div>
  )

  // --- LOGIN UI (LIGHT PREMIUM) ---
  if (!user) {
    return (
      <div className="min-h-screen bg-zinc-50 flex flex-col items-center justify-center p-4 selection:bg-black selection:text-white relative overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-[1px] bg-zinc-100" />
        <div className="max-w-md w-full space-y-12 text-center relative z-10 transition-all duration-700">
          <motion.div 
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="flex flex-col items-center gap-4"
          >
             <div className="w-12 h-12 bg-black rounded-xl flex items-center justify-center shadow-xl">
                <div className="w-6 h-6 bg-white rounded-full" />
             </div>
             <h1 className="text-4xl font-black tracking-tighter text-black uppercase">XHS HUB AI</h1>
             <p className="text-zinc-400 text-sm font-medium">
               {isSignUp ? "Join Malaysia's premier growth network." : "Elite automation for Xiaohongshu creators."}
             </p>
          </motion.div>
          
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
          >
            <Card className="bg-white border-zinc-200 shadow-[0_40px_100px_rgba(0,0,0,0.05)] overflow-hidden rounded-[2.5rem] text-left">
              <CardHeader className="pt-12 px-12 pb-8 border-b border-zinc-50">
                 <div className="flex justify-between items-center mb-6">
                    <Tabs value={isSignUp ? "signup" : "login"} className="w-full" onValueChange={(v) => setIsSignUp(v === "signup")}>
                       <TabsList className="bg-zinc-100/50 p-1 h-12 rounded-2xl w-full">
                          <TabsTrigger value="login" className="flex-1 rounded-xl font-bold tracking-tight text-sm">Login</TabsTrigger>
                          <TabsTrigger value="signup" className="flex-1 rounded-xl font-bold tracking-tight text-sm">Register</TabsTrigger>
                       </TabsList>
                    </Tabs>
                 </div>
                  <CardTitle className="text-black text-2xl font-black tracking-tighter uppercase px-2 text-center">
                    {isSignUp ? "Create Workspace" : "Welcome Back"}
                  </CardTitle>
               </CardHeader>
               <CardContent className="space-y-6 p-12">
                 <div className="space-y-4">
                    <div className="space-y-1.5 px-1">
                       <p className="text-[10px] text-zinc-400 font-mono tracking-[0.2em] uppercase font-black">Email_Address</p>
                       <Input
                         type="email"
                         placeholder="your@email.com"
                         className="h-12 bg-zinc-50 border-zinc-200 text-black focus:border-black focus:ring-0 transition-all rounded-xl text-sm font-bold"
                         value={email}
                         onChange={(e) => setEmail(e.target.value)}
                       />
                    </div>
                    
                    <div className="space-y-1.5 px-1 relative">
                       <p className="text-[10px] text-zinc-400 font-mono tracking-[0.2em] uppercase font-black">Password</p>
                       <div className="relative">
                         <Input
                           type={showPassword ? "text" : "password"}
                           placeholder="Enter your security key"
                           className="h-12 bg-zinc-50 border-zinc-200 text-black focus:border-black focus:ring-0 transition-all rounded-xl text-sm font-bold pr-12"
                           value={password}
                           onChange={(e) => setPassword(e.target.value)}
                         />
                         <button className="absolute right-4 top-1/2 -translate-y-1/2 text-zinc-300 hover:text-black" onClick={() => setShowPassword(!showPassword)}>
                           {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                         </button>
                       </div>
                       <AnimatePresence>
                         {isSignUp && password.length > 0 && (
                           <motion.div 
                             initial={{ opacity: 0, y: -5 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
                             className="flex gap-1 mt-2 px-1"
                           >
                             {[1, 2, 3, 4].map((i) => {
                               const score = (password.length > 7 ? 1 : 0) + 
                                             (/[A-Z]/.test(password) ? 1 : 0) + 
                                             (/[0-9]/.test(password) ? 1 : 0) + 
                                             (/[^A-Za-z0-9]/.test(password) ? 1 : 0);
                               return (
                                 <div key={i} className={`h-1 flex-1 rounded-full transition-all duration-500 ${i <= score ? (score <= 2 ? "bg-red-400" : score === 3 ? "bg-yellow-400" : "bg-green-500") : "bg-zinc-100"}`} />
                               )
                             })}
                           </motion.div>
                         )}
                       </AnimatePresence>
                    </div>

                    <AnimatePresence mode="wait">
                      {isSignUp && (
                        <motion.div 
                          key="signup-fields"
                          initial={{ opacity: 0, height: 0 }} 
                          animate={{ opacity: 1, height: "auto" }} 
                          exit={{ opacity: 0, height: 0 }}
                          transition={{ duration: 0.3, ease: "easeInOut" }}
                          className="space-y-4 pt-0 overflow-hidden"
                        >
                           <div className="space-y-1.5 px-1 relative">
                             <p className="text-[10px] text-zinc-400 font-mono tracking-[0.2em] uppercase font-black">Repeat_Password</p>
                             <Input
                               type={showPassword ? "text" : "password"}
                               placeholder="Repeat your password"
                               className={`h-12 bg-zinc-50 border-zinc-200 text-black focus:border-black focus:ring-0 transition-all rounded-xl text-sm font-bold ${password && confirmPassword && password !== confirmPassword ? "border-red-200" : ""}`}
                               value={confirmPassword}
                               onChange={(e) => setConfirmPassword(e.target.value)}
                             />
                             {password && confirmPassword && password !== confirmPassword && (
                               <p className="text-[9px] text-red-500 font-bold uppercase tracking-wider mt-1 ml-1 animate-pulse">Mismatch detected</p>
                             )}
                           </div>
                           <div className="space-y-1.5 px-1">
                             <p className="text-[10px] text-zinc-400 font-mono tracking-[0.2em] uppercase font-black">Phone_Number (MY)</p>
                             <Input
                               placeholder="+60 1x-xxx xxxx"
                               className="h-12 bg-zinc-50 border-zinc-200 text-black focus:border-black focus:ring-0 transition-all rounded-xl text-sm font-bold"
                               value={phone}
                               onChange={(e) => setPhone(e.target.value)}
                             />
                           </div>
                            <div className="flex items-start gap-3 p-4 bg-zinc-50 rounded-2xl border border-zinc-100 group">
                               <div 
                                 className={`mt-0.5 w-4 h-4 rounded border flex items-center justify-center transition-colors cursor-pointer ${acceptTerms ? "bg-black border-black" : "bg-white border-zinc-300 group-hover:border-zinc-500"}`}
                                 onClick={() => setAcceptTerms(!acceptTerms)}
                               >
                                  {acceptTerms && <CheckCircle2 className="w-3 h-3 text-white" />}
                               </div>
                               <div className="space-y-1">
                                  <p className="text-[11px] font-bold text-black leading-tight">
                                    I agree to the <span className="underline decoration-zinc-300 underline-offset-2 cursor-pointer hover:text-red-500 transition-colors" onClick={() => setIsTermsModalOpen(true)}>Terms & Conditions</span>
                                  </p>
                                  <p className="text-[10px] text-zinc-400 leading-tight">By creating an account, you agree to our privacy protocols.</p>
                               </div>
                            </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                 </div>
                 
                 <Button className="w-full h-14 bg-black text-white hover:bg-zinc-800 font-black rounded-xl transition-all shadow-lg active:scale-[0.98] mt-4" onClick={isSignUp ? handleSignUp : handleLogin}>
                   <AnimatePresence mode="wait">
                     <motion.span
                       key={isSignUp ? "reg" : "log"}
                       initial={{ opacity: 0, y: 10 }}
                       animate={{ opacity: 1, y: 0 }}
                       exit={{ opacity: 0, y: -10 }}
                       transition={{ duration: 0.2 }}
                     >
                       {isSignUp ? "Create My Account" : "Access Dashboard"}
                     </motion.span>
                   </AnimatePresence>
                 </Button>
              </CardContent>
              <CardFooter className="bg-zinc-50/50 py-5 px-12 border-t border-zinc-900/5">
                 <p className="text-[9px] text-zinc-300 font-mono text-center w-full tracking-[0.3em] font-black uppercase italic leading-loose">
                    SECURE_NODE_MY_01: ENCRYPTED_AUTH <br />
                    T&C: ALPHA_BETA_AGREEMENT_LOCKED
                 </p>
              </CardFooter>
            </Card>
          </motion.div>

         </div>

         {/* Terms & Conditions Modal */}
         <AnimatePresence>
            {isTermsModalOpen && (
               <div className="fixed inset-0 z-[100] flex items-center justify-center p-6 sm:p-12">
                  <motion.div 
                    initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                    className="absolute inset-0 bg-white/80 backdrop-blur-md"
                    onClick={() => setIsTermsModalOpen(false)}
                  />
                  <motion.div 
                    initial={{ opacity: 0, scale: 0.95, y: 20 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.95, y: 20 }}
                    className="relative bg-white border border-zinc-100 shadow-[0_50px_100px_rgba(0,0,0,0.1)] w-full max-w-2xl max-h-[80vh] overflow-hidden rounded-[2.5rem] flex flex-col"
                  >
                     <div className="p-8 border-b border-zinc-200 flex justify-between items-center">
                        <div className="space-y-1">
                           <h2 className="text-xl font-black text-black tracking-tight italic uppercase">Terms_of_Service</h2>
                           <p className="text-[10px] text-zinc-500 font-mono tracking-widest">VERSION: 2026-ALPHA-MY</p>
                        </div>
                        <Button variant="ghost" size="icon" className="rounded-full hover:bg-zinc-50" onClick={() => setIsTermsModalOpen(false)}>
                           <X className="w-5 h-5" />
                        </Button>
                     </div>
                     <div className="flex-1 overflow-y-auto p-10 space-y-10 text-[13px] leading-relaxed text-zinc-600 font-medium scrollbar-thin scrollbar-thumb-zinc-200">
                        <section className="space-y-4">
                           <h4 className="text-black font-black uppercase tracking-widest text-[11px]">01. Service Description</h4>
                           <p>XHS Hub operates as an advanced AI-powered automation auxiliary for Xiaohongshu (LRB). Our services include content generation, scheduling, and channel metrics via localized tunnel protocols optimized for Malaysian infrastructure.</p>
                        </section>
                        <section className="space-y-4">
                           <h4 className="text-black font-black uppercase tracking-widest text-[11px]">02. Data Preservation</h4>
                           <p>We strictly adhere to MY-PDPA (Personal Data Protection Act) concepts. Your session tokens are encrypted locally and never transmitted for external training purposes. AI content parameters are stored in sandboxed PostgreSQL environments.</p>
                        </section>
                        <section className="space-y-4">
                           <h4 className="text-black font-black uppercase tracking-widest text-[11px]">03. User Conduct</h4>
                           <p>Users must use the platform to generate ethical, non-spam content. Any attempt to circumvent Xiaohongshu’s security measures or deploy malicious automation may result in immediate node termination without refund.</p>
                        </section>
                        <section className="space-y-4">
                           <h4 className="text-black font-black uppercase tracking-widest text-[11px]">04. Alpha Phase Risks</h4>
                           <p>As this is an Alpha release, users acknowledge that certain automation workflows may be subject to changes by third-party platform API updates. XHS Hub is an independent tool and is not affiliated with Xiaohongshu Inc.</p>
                        </section>
                     </div>
                     <div className="p-8 bg-zinc-50 border-t border-zinc-200 flex justify-end">
                        <Button className="bg-black text-white hover:bg-zinc-800 rounded-xl px-8 font-black transition-all" onClick={() => setIsTermsModalOpen(false)}>
                           Understood
                        </Button>
                     </div>
                  </motion.div>
               </div>
            )}
         </AnimatePresence>

         {/* Add Account Modal */}
         <AnimatePresence>
            {isAddAccountModalOpen && (
               <div className="fixed inset-0 z-[100] flex items-center justify-center p-6 sm:p-12">
                  <motion.div 
                    initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                    className="absolute inset-0 bg-white/60 backdrop-blur-xl"
                    onClick={() => setIsAddAccountModalOpen(false)}
                  />
                  <motion.div 
                    initial={{ opacity: 0, scale: 0.9, y: 20 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.9, y: 20 }}
                    className="relative bg-white border border-zinc-200 shadow-[0_60px_120px_rgba(0,0,0,0.15)] w-full max-w-lg overflow-hidden rounded-[3rem] p-12 space-y-10"
                  >
                     <div className="flex justify-between items-start">
                        <div className="space-y-2">
                           <h2 className="text-2xl font-black text-black tracking-tighter italic uppercase underline decoration-zinc-200 underline-offset-8">Connect_Node</h2>
                           <p className="text-[11px] text-zinc-500 font-bold uppercase tracking-widest">Establish secure Xiaohongshu handshake</p>
                        </div>
                        <Button variant="ghost" size="icon" className="rounded-full hover:bg-zinc-50" onClick={() => setIsAddAccountModalOpen(false)}>
                           <X className="w-5 h-5" />
                        </Button>
                     </div>

                      <div className="space-y-10">
                         {!qrCode ? (
                            <div className="space-y-8 py-10 text-center">
                               <div className="w-24 h-24 bg-zinc-50 border border-zinc-200 rounded-3xl mx-auto flex items-center justify-center animate-pulse shadow-sm">
                                  <Link2 className="w-10 h-10 text-zinc-400" />
                               </div>
                               <div className="space-y-2">
                                  <h3 className="text-lg font-black text-black italic uppercase">Protocol_Handshake</h3>
                                  <p className="text-[11px] text-zinc-500 font-bold uppercase tracking-widest px-10">Initialize a new secure automation session via QR scanning</p>
                               </div>
                               <Button 
                                  disabled={isAddingAcc}
                                  className="w-full h-16 bg-black text-white hover:bg-zinc-800 rounded-2xl font-black text-sm tracking-widest transition-all shadow-xl active:scale-95 flex items-center justify-center gap-3"
                                  onClick={handleGetQR}
                                >
                                  {isAddingAcc ? <RefreshCw className="w-5 h-5 animate-spin" /> : <QrCode className="w-5 h-5" />}
                                  {isAddingAcc ? "GENERATING..." : "START_QR_LOGIN"}
                                </Button>
                            </div>
                         ) : (
                            <div className="space-y-10 py-6 text-center">
                               <div className="relative w-64 h-64 mx-auto bg-white border-4 border-black rounded-[2rem] p-4 group overflow-hidden shadow-2xl">
                                  <img src={qrCode} alt="Login QR" className="w-full h-full object-cover transition-all group-hover:scale-105" />
                                  <div className="absolute inset-0 bg-white/10 group-hover:bg-transparent transition-colors" />
                                  <div className="absolute top-2 right-2 w-4 h-4 bg-green-500 rounded-full border-2 border-white animate-ping" />
                                </div>
                                 <div className="space-y-3">
                                    <div className="flex items-center justify-center gap-3 text-sm font-black text-black">
                                       <RefreshCw className="w-4 h-4 animate-spin" />
                                       <span className="italic">WAITING_FOR_SCAN... ({qrCountdown}s)</span>
                                    </div>
                                    <p className="text-[10px] text-zinc-500 font-bold uppercase tracking-widest max-w-[280px] mx-auto leading-relaxed">Open Xiaohongshu App &gt; Profile &gt; Scan to link your account node.</p>
                                    <div className="flex items-center justify-center gap-6 mt-4">
                                       <button 
                                          className="text-[9px] text-zinc-500 hover:text-black font-black uppercase tracking-widest transition-colors border border-zinc-200 rounded-lg px-4 py-2 hover:border-black"
                                          onClick={handleRefreshQR}
                                       >
                                          Refresh_QR
                                       </button>
                                       <button 
                                          className="text-[9px] text-zinc-400 hover:text-red-500 font-black uppercase tracking-widest transition-colors"
                                          onClick={() => { setQrCode(null); setIsPolling(false); }}
                                       >
                                          [ Cancel ]
                                       </button>
                                    </div>
                                 </div>
                            </div>
                         )}
                      </div>
                      <p className="text-[8px] text-zinc-500 font-mono text-center uppercase tracking-widest border-t border-zinc-100 pt-8 mt-4">System_Ready: MY_CLUSTER_01</p>
                  </motion.div>
               </div>
            )}
         </AnimatePresence>
      </div>
    )
  }  // --- DASHBOARD UI (LIGHT PREMIUM) ---
  return (
    <div className="min-h-screen bg-white text-zinc-600 p-6 lg:p-14 font-sans selection:bg-black selection:text-white relative overflow-x-hidden">
      <div className="max-w-7xl mx-auto space-y-20">
        
        {/* Navigation Bar */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-8 border-b border-zinc-200 pb-14">
          <div className="flex items-center gap-6">
             <div className="w-10 h-10 bg-black rounded-xl flex items-center justify-center shadow-lg">
                <LayoutDashboard className="w-5 h-5 text-white" />
             </div>
             <div>
               <h1 className="text-3xl font-black tracking-tighter text-black uppercase animate-in slide-in-from-left-4">Main_Hub</h1>
               <div className="flex items-center gap-4 text-[10px] text-zinc-400 font-mono mt-2 tracking-widest uppercase font-black">
                  <span className="flex items-center gap-2"><div className="w-1.5 h-1.5 rounded-full bg-green-500 shadow-sm" /> Status: {user.phone ? "VERIFIED_HUSTLER" : "ONLINE"}</span>
                  <span className="hidden md:block">Region: MY_WEST_1</span>
               </div>
             </div>
          </div>
          <div className="flex items-center gap-4">
             <div className="hidden md:flex bg-zinc-50 border border-zinc-200 rounded-full pl-4 pr-5 py-2 items-center gap-3 transition-all hover:bg-white hover:border-zinc-400 group cursor-pointer shadow-sm">
                <UserIcon className="w-3.5 h-3.5 text-zinc-500 group-hover:text-black mt-[-1px]" />
                <span className="text-[11px] font-black text-zinc-500 group-hover:text-black transition-colors">{user.email}</span>
             </div>
             <Button variant="ghost" className="text-zinc-500 hover:text-black h-10 px-6 text-xs font-black uppercase tracking-widest" onClick={handleLogout}>
               Logout
             </Button>
          </div>
        </div>

        {/* Real-time Ticker Grid (Light) */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-px bg-zinc-200 border border-zinc-200 shadow-[0_20px_60px_rgba(0,0,0,0.03)] rounded-[2.5rem] overflow-hidden group">
           {[
             { l: "Nodes_Active", v: accounts.length, s: "Verified Connections", i: <Link2/>, c: "text-black" },
             { l: "Pending_Ops", v: posts.filter(p => p.status === 'DRAFT').length, s: "Drafting Queue", i: <Zap/>, c: "text-black" },
             { l: "Deployed_Syncs", v: posts.filter(p => p.status === 'PUBLISHED').length, s: "Successful Posts", i: <Activity/>, c: "text-red-500" },
             { l: "System_Health", v: "100%", s: "Uptime Metric", i: <BarChart3/>, c: "text-black" },
           ].map((stat, idx) => (
             <div key={idx} className="bg-white p-12 space-y-2 relative overflow-hidden group hover:bg-zinc-50 transition-all">
                <div className="absolute top-0 right-0 p-6 opacity-[0.05] group-hover:opacity-[0.1] transition-opacity">{stat.i}</div>
                <p className="text-[10px] text-zinc-500 font-bold tracking-[0.3em] uppercase mb-6">{stat.l}</p>
                <div className={`text-5xl font-black ${stat.c} tracking-tighter`}>
                   {typeof stat.v === 'number' ? <AnimatedNumber value={stat.v} /> : stat.v}
                </div>
                <p className="text-[11px] text-zinc-500 font-bold italic uppercase tracking-widest">{stat.s}</p>
             </div>
           ))}
        </div>

        {/* Global Grid Layout (Light) */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-20 items-start pb-20">
           
           {/* Sidebar: Hub Connections */}
           <div className="lg:col-span-1 space-y-12">
               <div className="flex items-center justify-between pb-4 border-b border-zinc-200">
                  <h2 className="text-[11px] font-black text-black tracking-[0.4em] uppercase">Connections</h2>
                  <Button size="icon" variant="ghost" className="h-8 w-8 text-zinc-400 hover:text-black transition-all hover:scale-110" onClick={() => setIsAddAccountModalOpen(true)}>
                     <PlusCircle className="w-4 h-4" />
                  </Button>
               </div>
              
              <div className="space-y-6">
                 {accounts.length === 0 ? (
                    <div className="bg-zinc-50 border border-zinc-200 border-dashed p-14 rounded-[2rem] text-center cursor-pointer group hover:bg-white hover:border-zinc-400 transition-all shadow-none">
                       <Terminal className="w-12 h-12 text-zinc-300 mx-auto mb-6 group-hover:scale-110 transition-transform group-hover:text-black" />
                       <p className="text-[10px] text-zinc-400 font-black tracking-[0.3em] uppercase">SYSTEM_IDLE: AWAITING_CMD</p>
                    </div>
                 ) :                     accounts.map((acc, i) => (
                      <motion.div 
                        key={acc.id} 
                        initial={{ opacity: 0, x: -10 }} 
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: i * 0.1 }}
                        className="bg-zinc-50 p-7 rounded-[2rem] space-y-6 group hover:bg-white hover:border-zinc-300 border border-zinc-100 transition-all relative overflow-hidden shadow-sm"
                      >
                         <div className="flex justify-between items-start relative z-10">
                            <div className="space-y-1">
                               <p className="text-black font-black text-lg tracking-tighter truncate max-w-[150px] italic">{acc.username || 'AGENT_ZERO'}</p>
                               <p className="text-[10px] text-zinc-500 font-mono tracking-widest uppercase font-bold">ID: {acc.id.slice(0,8)}</p>
                            </div>
                            <button onClick={() => handleDeleteAccount(acc.id)} className="opacity-0 group-hover:opacity-100 transition-opacity p-2 hover:bg-red-50 rounded-full text-red-500">
                               <Trash2 className="w-3.5 h-3.5" />
                            </button>
                         </div>
                         <div className="flex items-center gap-3 pt-2">
                            <Badge className="bg-white text-[9px] text-zinc-600 border-zinc-200 rounded-lg italic uppercase tracking-widest px-2 py-0.5 shadow-none font-black">{acc.is_active ? 'ACTIVE' : 'OFFLINE'}</Badge>
                            <div className="flex-1 bg-zinc-200 h-0.5 rounded-full overflow-hidden">
                               <motion.div initial={{ width: 0 }} animate={{ width: acc.is_active ? '100%' : '20%' }} transition={{ duration: 1.5 }} className={`h-full ${acc.is_active ? 'bg-black' : 'bg-red-400'}`} />
                            </div>
                         </div>
                         <div className="absolute top-0 right-0 w-24 h-24 bg-gradient-to-br from-zinc-200/50 to-transparent opacity-0 group-hover:opacity-100 transition-all rounded-full -translate-y-10 translate-x-10" />
                      </motion.div>
                    ))}
              </div>
           </div>

           {/* Main Feed: Ops & Sync */}
           <div className="lg:col-span-2 space-y-12">
              <Tabs defaultValue="ops" className="w-full">
                 <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-10 mb-14 border-b border-zinc-200 pb-10">
                    <TabsList className="bg-transparent h-auto p-0 flex gap-16">
                       <TabsTrigger value="ops" className="bg-transparent p-0 text-sm font-black tracking-tight text-zinc-400 data-[state=active]:text-black data-[state=active]:after:content-[''] data-[state=active]:after:block data-[state=active]:after:h-1 data-[state=active]:after:bg-black data-[state=active]:after:mt-4 transition-all border-none uppercase tracking-widest">Ops_Queue</TabsTrigger>
                       <TabsTrigger value="history" className="bg-transparent p-0 text-sm font-black tracking-tight text-zinc-400 data-[state=active]:text-black data-[state=active]:after:content-[''] data-[state=active]:after:block data-[state=active]:after:h-1 data-[state=active]:after:bg-black data-[state=active]:after:mt-4 transition-all border-none uppercase tracking-widest">Archive</TabsTrigger>
                    </TabsList>
                    <div className="flex flex-wrap gap-2">
                       {['Morning', 'Noon', 'Night'].map((v) => (
                         <Button key={v} size="sm" variant="outline" className="text-[10px] h-9 bg-white border-zinc-300 text-zinc-500 hover:text-black font-black uppercase tracking-widest px-4 rounded-xl transition-all shadow-sm" onClick={() => handleGenerate(v.toLowerCase())} disabled={generating}>
                            [{v}]
                         </Button>
                       ))}
                    </div>
                 </div>

                 <AnimatePresence mode="wait">
                    <TabsContent value="ops" className="mt-0 focus-visible:outline-none">
                       <motion.div 
                         initial={{ opacity: 0, y: 20 }} 
                         animate={{ opacity: 1, y: 0 }} 
                         className="bg-white border border-zinc-200 rounded-[2.5rem] overflow-hidden shadow-[0_20px_50px_rgba(0,0,0,0.03)]"
                       >
                          <Table>
                             <TableHeader className="bg-zinc-50/80">
                                <TableRow className="border-zinc-200 hover:bg-transparent transition-none">
                                   <TableHead className="text-[10px] text-zinc-600 font-mono tracking-[0.2em] pl-10 py-6 uppercase font-black">Time_Stamp</TableHead>
                                   <TableHead className="text-[10px] text-zinc-600 font-mono tracking-[0.2em] uppercase font-black">Manifest / Data</TableHead>
                                   <TableHead className="text-[10px] text-zinc-600 font-mono tracking-[0.2em] text-right pr-10 uppercase font-black">Controls</TableHead>
                                </TableRow>
                             </TableHeader>
                             <TableBody>
                                {posts.filter(p => p.status === 'DRAFT').length === 0 ? (
                                  <TableRow className="hover:bg-transparent">
                                     <TableCell colSpan={3} className="text-center py-40 text-[10px] text-zinc-300 font-mono tracking-[1em] italic font-black">PENDING_QUEUE: STANDBY</TableCell>
                                  </TableRow>
                                ) : (
                                  posts.filter(p => p.status === 'DRAFT').map((post, i) => (
                                    <TableRow key={post.id} className="border-zinc-100 group hover:bg-zinc-50/50 transition-all border-b">
                                       <TableCell className="pl-10 py-12 font-mono text-[10px] text-zinc-500 font-black group-hover:text-black transition-colors">
                                          {post.scheduled_at ? new Date(post.scheduled_at).toLocaleTimeString() : 'AWAITING'}
                                       </TableCell>
                                       <TableCell>
                                          <div className="space-y-1.5">
                                             <span className="text-lg font-black text-black tracking-tighter leading-none group-hover:translate-x-1 duration-300 transition-transform inline-block italic">{post.title}</span>
                                             <div className="flex items-center gap-3">
                                                <div className="w-1.5 h-1.5 rounded-full bg-zinc-300 group-hover:bg-red-500 transition-colors" />
                                                <span className="text-[10px] text-zinc-600 font-bold uppercase tracking-widest truncate max-w-[280px]">{post.content.slice(0, 45)}...</span>
                                             </div>
                                          </div>
                                       </TableCell>
                                       <TableCell className="text-right pr-10">
                                          <div className="flex justify-end gap-10 text-zinc-300 group-hover:text-zinc-600 transition-all">
                                             <Send 
                                               className="w-4 h-4 cursor-pointer hover:text-blue-500 hover:scale-125 transition-all" 
                                               onClick={() => handlePublish(post.id)}
                                             />
                                             <Trash2 
                                               className="w-4 h-4 cursor-pointer hover:text-red-600 hover:scale-125 transition-all" 
                                               onClick={() => handleDeletePost(post.id)}
                                             />
                                          </div>
                                       </TableCell>
                                    </TableRow>
                                  ))
                                )}
                             </TableBody>
                          </Table>
                       </motion.div>
                    </TabsContent>
                 </AnimatePresence>
              </Tabs>
           </div>
        </div>

        {/* System Logs / Footer Light */}
        <div className="pt-24 border-t border-zinc-200 flex flex-col md:flex-row justify-between items-center gap-12 opacity-80 hover:opacity-100 transition-all duration-1000">
           <div className="flex items-center gap-4">
              <RefreshCw className="w-3.5 h-3.5 text-zinc-400 animate-spin-slow" />
              <span className="text-[10px] text-zinc-500 font-black tracking-[0.4em] uppercase">Security_Protocol: Optimal</span>
           </div>
           <div className="flex gap-12">
              <span className="text-[10px] text-zinc-400 font-black tracking-widest uppercase cursor-help hover:text-black transition-colors">Documentation</span>
              <span className="text-[10px] text-zinc-400 font-black tracking-widest uppercase">© 2026_XHS_LABS_MY</span>
           </div>
        </div>
      </div>
      
      <style jsx global>{`
        .animate-spin-slow {
          animation: spin 8s linear infinite;
        }
        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
      `}</style>

      {/* Terms & Conditions Modal */}
      <AnimatePresence>
         {isTermsModalOpen && (
            <div className="fixed inset-0 z-[100] flex items-center justify-center p-6 sm:p-12">
               <motion.div 
                 initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                 className="absolute inset-0 bg-white/80 backdrop-blur-md"
                 onClick={() => setIsTermsModalOpen(false)}
               />
               <motion.div 
                 initial={{ opacity: 0, scale: 0.95, y: 20 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.95, y: 20 }}
                 className="relative bg-white border border-zinc-100 shadow-[0_50px_100px_rgba(0,0,0,0.1)] w-full max-w-2xl max-h-[80vh] overflow-hidden rounded-[2.5rem] flex flex-col"
               >
                  <div className="p-8 border-b border-zinc-200 flex justify-between items-center">
                     <div className="space-y-1">
                        <h2 className="text-xl font-black text-black tracking-tight italic uppercase">Terms_of_Service</h2>
                        <p className="text-[10px] text-zinc-500 font-mono tracking-widest">VERSION: 2026-ALPHA-MY</p>
                     </div>
                     <Button variant="ghost" size="icon" className="rounded-full hover:bg-zinc-50" onClick={() => setIsTermsModalOpen(false)}>
                        <X className="w-5 h-5" />
                     </Button>
                  </div>
                  <div className="flex-1 overflow-y-auto p-10 space-y-10 text-[13px] leading-relaxed text-zinc-600 font-medium scrollbar-thin scrollbar-thumb-zinc-200">
                     <section className="space-y-4">
                        <h4 className="text-black font-black uppercase tracking-widest text-[11px]">01. Service Description</h4>
                        <p>XHS Hub operates as an advanced AI-powered automation auxiliary for Xiaohongshu (LRB). Our services include content generation, scheduling, and channel metrics via localized tunnel protocols optimized for Malaysian infrastructure.</p>
                     </section>
                     <section className="space-y-4">
                        <h4 className="text-black font-black uppercase tracking-widest text-[11px]">02. Data Preservation</h4>
                        <p>We strictly adhere to MY-PDPA (Personal Data Protection Act) concepts. Your session tokens are encrypted locally and never transmitted for external training purposes. AI content parameters are stored in sandboxed PostgreSQL environments.</p>
                     </section>
                     <section className="space-y-4">
                        <h4 className="text-black font-black uppercase tracking-widest text-[11px]">03. User Conduct</h4>
                        <p>Users must use the platform to generate ethical, non-spam content. Any attempt to circumvent Xiaohongshu’s security measures or deploy malicious automation may result in immediate node termination without refund.</p>
                     </section>
                     <section className="space-y-4">
                        <h4 className="text-black font-black uppercase tracking-widest text-[11px]">04. Alpha Phase Risks</h4>
                        <p>As this is an Alpha release, users acknowledge that certain automation workflows may be subject to changes by third-party platform API updates. XHS Hub is an independent tool and is not affiliated with Xiaohongshu Inc.</p>
                     </section>
                  </div>
                  <div className="p-8 bg-zinc-50 border-t border-zinc-200 flex justify-end">
                     <Button className="bg-black text-white hover:bg-zinc-800 rounded-xl px-8 font-black transition-all" onClick={() => setIsTermsModalOpen(false)}>
                        Understood
                     </Button>
                  </div>
               </motion.div>
            </div>
         )}
      </AnimatePresence>

      {/* Add Account Modal */}
      <AnimatePresence>
         {isAddAccountModalOpen && (
            <div className="fixed inset-0 z-[100] flex items-center justify-center p-6 sm:p-12">
               <motion.div 
                 initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                 className="absolute inset-0 bg-white/60 backdrop-blur-xl"
                 onClick={() => setIsAddAccountModalOpen(false)}
               />
               <motion.div 
                 initial={{ opacity: 0, scale: 0.9, y: 20 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.9, y: 20 }}
                 className="relative bg-white border border-zinc-200 shadow-[0_60px_120px_rgba(0,0,0,0.15)] w-full max-w-lg overflow-hidden rounded-[3rem] p-12 space-y-10"
               >
                  <div className="flex justify-between items-start">
                     <div className="space-y-2">
                        <h2 className="text-2xl font-black text-black tracking-tighter italic uppercase underline decoration-zinc-200 underline-offset-8">Connect_Node</h2>
                        <p className="text-[11px] text-zinc-500 font-bold uppercase tracking-widest">Establish secure Xiaohongshu handshake</p>
                     </div>
                     <Button variant="ghost" size="icon" className="rounded-full hover:bg-zinc-50" onClick={() => setIsAddAccountModalOpen(false)}>
                        <X className="w-5 h-5" />
                     </Button>
                  </div>

                  <div className="space-y-10">
                     {!qrCode ? (
                        <div className="space-y-8 py-10 text-center">
                           <div className="w-24 h-24 bg-zinc-50 border border-zinc-200 rounded-3xl mx-auto flex items-center justify-center animate-pulse shadow-sm">
                              <Link2 className="w-10 h-10 text-zinc-400" />
                           </div>
                           <div className="space-y-2">
                              <h3 className="text-lg font-black text-black italic uppercase">Protocol_Handshake</h3>
                              <p className="text-[11px] text-zinc-500 font-bold uppercase tracking-widest px-10">Initialize a new secure automation session via QR scanning</p>
                           </div>
                           <Button 
                              disabled={isAddingAcc}
                              className="w-full h-16 bg-black text-white hover:bg-zinc-800 rounded-2xl font-black text-sm tracking-widest transition-all shadow-xl active:scale-95 flex items-center justify-center gap-3"
                              onClick={handleGetQR}
                            >
                              {isAddingAcc ? <RefreshCw className="w-5 h-5 animate-spin" /> : <QrCode className="w-5 h-5" />}
                              {isAddingAcc ? "GENERATING..." : "START_QR_LOGIN"}
                            </Button>
                        </div>
                     ) : (
                        <div className="space-y-10 py-6 text-center">
                           <div className="relative w-64 h-64 mx-auto bg-white border-4 border-black rounded-[2rem] p-4 group overflow-hidden shadow-2xl">
                              <img src={qrCode} alt="Login QR" className="w-full h-full object-cover transition-all group-hover:scale-105" />
                              <div className="absolute inset-0 bg-white/10 group-hover:bg-transparent transition-colors" />
                              <div className="absolute top-2 right-2 w-4 h-4 bg-green-500 rounded-full border-2 border-white animate-ping" />
                            </div>
                            <div className="space-y-3">
                               <div className="flex items-center justify-center gap-3 text-sm font-black text-black">
                                  <RefreshCw className="w-4 h-4 animate-spin" />
                                  <span className="italic">WAITING_FOR_SCAN... ({qrCountdown}s)</span>
                               </div>
                               <p className="text-[10px] text-zinc-500 font-bold uppercase tracking-widest max-w-[280px] mx-auto leading-relaxed">Open Xiaohongshu App &gt; Profile &gt; Scan to link your account node.</p>
                               <div className="flex items-center justify-center gap-6 mt-4">
                                  <button 
                                     className="text-[9px] text-zinc-500 hover:text-black font-black uppercase tracking-widest transition-colors border border-zinc-200 rounded-lg px-4 py-2 hover:border-black"
                                     onClick={handleRefreshQR}
                                  >
                                     Refresh_QR
                                  </button>
                                  <button 
                                     className="text-[9px] text-zinc-400 hover:text-red-500 font-black uppercase tracking-widest transition-colors"
                                     onClick={() => { setQrCode(null); setIsPolling(false); }}
                                  >
                                     [ Cancel ]
                                  </button>
                               </div>
                            </div>
                        </div>
                     )}
                  </div>
                  <p className="text-[8px] text-zinc-500 font-mono text-center uppercase tracking-widest border-t border-zinc-100 pt-8 mt-4">System_Ready: MY_CLUSTER_01</p>
               </motion.div>
            </div>
         )}
      </AnimatePresence>
    </div>
  )
}
