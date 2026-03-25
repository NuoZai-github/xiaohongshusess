"use client"

import { useEffect, useState } from 'react'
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
  Activity, Zap, BarChart3, Clock, Eye, EyeOff, CheckCircle2, ChevronDown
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
  const [phone, setPhone] = useState('')
  const [acceptTerms, setAcceptTerms] = useState(false)
  const [showPassword, setShowPassword] = useState(false)

  useEffect(() => {
    const checkUser = async () => {
      const { data: { user } } = await supabase.auth.getUser()
      setUser(user)
      if (user) fetchData(user.id)
      setLoading(false)
    }
    checkUser()
  }, [])

  const fetchData = async (userId: string) => {
    const { data: accData } = await supabase.from('xhs_accounts').select('*').eq('user_id', userId)
    setAccounts(accData || [])
    const { data: postData } = await supabase.from('posts').select('*').eq('user_id', userId).order('created_at', { ascending: false })
    setPosts(postData || [])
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
    
    setLoading(true)
    const { error } = await supabase.auth.signUp({ 
      email, 
      password,
      options: {
        data: { phone, full_name: email.split('@')[0] }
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
             <h1 className="text-4xl font-black tracking-tighter text-black uppercase">Alpha Portal</h1>
             <p className="text-zinc-400 text-sm font-medium">Malaysia Node v0.1 • Authorized Entry Only</p>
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
                 <CardTitle className="text-black text-2xl font-black tracking-tighter uppercase px-2">
                   {isSignUp ? "Register Workspace" : "Access Console"}
                 </CardTitle>
              </CardHeader>
              <CardContent className="space-y-6 p-12">
                <div className="space-y-4">
                   <div className="space-y-1.5 px-1">
                      <p className="text-[10px] text-zinc-400 font-mono tracking-[0.2em] uppercase font-black">Authorized_Email</p>
                      <Input
                        type="email"
                        placeholder="hello@freelancer.my"
                        className="h-12 bg-zinc-50 border-zinc-200 text-black focus:border-black focus:ring-0 transition-all rounded-xl text-sm font-bold"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                      />
                   </div>
                   
                   <div className="space-y-1.5 px-1 relative">
                      <p className="text-[10px] text-zinc-400 font-mono tracking-[0.2em] uppercase font-black">Secure_Password</p>
                      <div className="relative">
                        <Input
                          type={showPassword ? "text" : "password"}
                          placeholder="Your security key"
                          className="h-12 bg-zinc-50 border-zinc-200 text-black focus:border-black focus:ring-0 transition-all rounded-xl text-sm font-bold pr-12"
                          value={password}
                          onChange={(e) => setPassword(e.target.value)}
                        />
                        <button className="absolute right-4 top-1/2 -translate-y-1/2 text-zinc-300 hover:text-black" onClick={() => setShowPassword(!showPassword)}>
                          {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                        </button>
                      </div>
                   </div>

                   {isSignUp && (
                     <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} className="space-y-4 pt-2">
                        <div className="space-y-1.5 px-1">
                          <p className="text-[10px] text-zinc-400 font-mono tracking-[0.2em] uppercase font-black">Mobile_Number (MY)</p>
                          <Input
                            placeholder="+60 1x-xxx xxxx"
                            className="h-12 bg-zinc-50 border-zinc-200 text-black focus:border-black focus:ring-0 transition-all rounded-xl text-sm font-bold"
                            value={phone}
                            onChange={(e) => setPhone(e.target.value)}
                          />
                        </div>
                        <div className="flex items-start gap-3 p-4 bg-zinc-50 rounded-2xl border border-zinc-100 group cursor-pointer" onClick={() => setAcceptTerms(!acceptTerms)}>
                           <div className={`mt-0.5 w-4 h-4 rounded border flex items-center justify-center transition-colors ${acceptTerms ? "bg-black border-black" : "bg-white border-zinc-300 group-hover:border-zinc-500"}`}>
                              {acceptTerms && <CheckCircle2 className="w-3 h-3 text-white" />}
                           </div>
                           <div className="space-y-1">
                              <p className="text-[11px] font-bold text-black leading-tight">I agree to the Terms of Service</p>
                              <p className="text-[10px] text-zinc-400 leading-tight">By creating an account, you agree to our MY-compliance data privacy protocols 2026.</p>
                           </div>
                        </div>
                     </motion.div>
                   )}
                </div>
                
                <Button className="w-full h-14 bg-black text-white hover:bg-zinc-800 font-black rounded-xl transition-all shadow-lg active:scale-[0.98] mt-4" onClick={isSignUp ? handleSignUp : handleLogin}>
                  {isSignUp ? "Register Now" : "Establish Link"}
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

          {/* T&C Detailed Content (Collapsible) */}
          <div className="text-left py-10 opacity-40 hover:opacity-100 transition-opacity">
             <div className="group cursor-help">
                <div className="flex items-center justify-between border-b border-zinc-200 pb-2">
                   <h3 className="text-xs font-black text-zinc-400 uppercase tracking-widest">Legal_Notice_Protocol</h3>
                   <ChevronDown className="w-3 h-3 text-zinc-300 group-hover:text-black transition-all" />
                </div>
                <div className="mt-6 text-[11px] text-zinc-500 leading-relaxed font-medium space-y-4 hidden group-hover:block transition-all">
                   <p><strong className="text-black">1. DATA PRIVACY:</strong> XHS Hub Malaysia exclusively stores session tokens for local tunnel automation. No passwords or PII are stored on persistent cloud layers without a specific MY-TLS handshake.</p>
                   <p><strong className="text-black">2. AI USAGE:</strong> The AI Creative Engine is an alpha experiment. Content generated should be reviewed for local sensitivities across Malaysia's multicultural landscape.</p>
                   <p><strong className="text-black">3. LIABILITY:</strong> We provide tools for growth. The user remains responsible for compliance with Little Red Book (Xiaohongshu) community guidelines.</p>
                </div>
             </div>
          </div>
        </div>
      </div>
    )
  }

  // --- DASHBOARD UI (LIGHT PREMIUM) ---
  return (
    <div className="min-h-screen bg-white text-zinc-500 p-6 lg:p-14 font-sans selection:bg-black selection:text-white relative overflow-x-hidden">
      <div className="max-w-7xl mx-auto space-y-20">
        
        {/* Navigation Bar */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-8 border-b border-zinc-100 pb-14">
          <div className="flex items-center gap-6">
             <div className="w-10 h-10 bg-black rounded-xl flex items-center justify-center shadow-lg">
                <LayoutDashboard className="w-5 h-5 text-white" />
             </div>
             <div>
               <h1 className="text-3xl font-black tracking-tighter text-black uppercase animate-in slide-in-from-left-4">Main_Hub</h1>
               <div className="flex items-center gap-4 text-[10px] text-zinc-300 font-mono mt-2 tracking-widest uppercase font-black">
                  <span className="flex items-center gap-2"><div className="w-1.5 h-1.5 rounded-full bg-green-500 shadow-sm" /> Status: {user.phone ? "VERIFIED_HUSTLER" : "ONLINE"}</span>
                  <span className="hidden md:block">Region: MY_WEST_1</span>
               </div>
             </div>
          </div>
          <div className="flex items-center gap-4">
             <div className="hidden md:flex bg-zinc-50 border border-zinc-100 rounded-full pl-4 pr-5 py-2 items-center gap-3 transition-all hover:bg-white hover:border-zinc-300 group cursor-pointer">
                <UserIcon className="w-3.5 h-3.5 text-zinc-400 group-hover:text-black mt-[-1px]" />
                <span className="text-[11px] font-black text-zinc-400 group-hover:text-black transition-colors">{user.email}</span>
             </div>
             <Button variant="ghost" className="text-zinc-300 hover:text-black h-10 px-6 text-xs font-black uppercase tracking-widest" onClick={handleLogout}>
               Logout
             </Button>
          </div>
        </div>

        {/* Real-time Ticker Grid (Light) */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-px bg-zinc-100 border border-zinc-100 shadow-[0_20px_60px_rgba(0,0,0,0.03)] rounded-[2.5rem] overflow-hidden group">
           {[
             { l: "Nodes_Active", v: accounts.length, s: "Verified Connections", i: <Link2/>, c: "text-black" },
             { l: "Pending_Ops", v: posts.filter(p => p.status === 'DRAFT').length, s: "Drafting Queue", i: <Zap/>, c: "text-black" },
             { l: "Deployed_Syncs", v: posts.filter(p => p.status === 'PUBLISHED').length, s: "Successful Posts", i: <Activity/>, c: "text-red-500" },
             { l: "System_Health", v: "100%", s: "Uptime Metric", i: <BarChart3/>, c: "text-black" },
           ].map((stat, idx) => (
             <div key={idx} className="bg-white p-12 space-y-2 relative overflow-hidden group hover:bg-zinc-50 transition-all">
                <div className="absolute top-0 right-0 p-6 opacity-[0.03] group-hover:opacity-[0.08] transition-opacity">{stat.i}</div>
                <p className="text-[10px] text-zinc-300 font-bold tracking-[0.3em] uppercase mb-6">{stat.l}</p>
                <div className={`text-5xl font-black ${stat.c} tracking-tighter`}>
                   {typeof stat.v === 'number' ? <AnimatedNumber value={stat.v} /> : stat.v}
                </div>
                <p className="text-[11px] text-zinc-400 font-bold italic uppercase tracking-widest">{stat.s}</p>
             </div>
           ))}
        </div>

        {/* Global Grid Layout (Light) */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-20 items-start pb-20">
           
           {/* Sidebar: Hub Connections */}
           <div className="lg:col-span-1 space-y-12">
              <div className="flex items-center justify-between pb-4 border-b border-zinc-50">
                 <h2 className="text-[11px] font-black text-black tracking-[0.4em] uppercase">Connections</h2>
                 <Button size="icon" variant="ghost" className="h-8 w-8 text-zinc-200 hover:text-black transition-all hover:scale-110">
                    <PlusCircle className="w-4 h-4" />
                 </Button>
              </div>
              
              <div className="space-y-6">
                 {accounts.length === 0 ? (
                   <div className="bg-zinc-50 border border-zinc-200 border-dashed p-14 rounded-[2rem] text-center cursor-pointer group hover:bg-white hover:border-zinc-400 transition-all shadow-none">
                      <Terminal className="w-12 h-12 text-zinc-200 mx-auto mb-6 group-hover:scale-110 transition-transform group-hover:text-black" />
                      <p className="text-[10px] text-zinc-300 font-black tracking-[0.3em] uppercase">SYSTEM_IDLE: AWAITING_CMD</p>
                   </div>
                 ) : (
                   accounts.map((acc, i) => (
                     <motion.div 
                       key={acc.id} 
                       initial={{ opacity: 0, y: 10 }} 
                       animate={{ opacity: 1, y: 0 }}
                       transition={{ delay: i * 0.1 }}
                       className="bg-white border border-zinc-100 p-8 rounded-[2rem] space-y-8 group hover:border-zinc-300 hover:shadow-xl hover:-translate-y-1 transition-all"
                     >
                        <div className="flex justify-between items-start">
                           <div className="space-y-1">
                              <p className="text-black font-black text-xl tracking-tighter italic uppercase underline decoration-zinc-100 underline-offset-4">{acc.username || 'AGENT_ZERO'}</p>
                              <p className="text-[10px] text-zinc-300 font-mono tracking-widest">TOKEN_ENCRYPTED: {acc.id.slice(0,8)}</p>
                           </div>
                           <Badge className="bg-zinc-950 text-[9px] text-white border-zinc-800 rounded-lg italic uppercase tracking-widest px-3 py-1">Active</Badge>
                        </div>
                        <div className="bg-zinc-50 rounded-2xl p-4 flex items-center justify-center border border-zinc-100">
                           <div className="w-full bg-zinc-200 h-1.5 rounded-full overflow-hidden">
                              <motion.div initial={{ width: 0 }} animate={{ width: '100%' }} transition={{ duration: 1.5 }} className="h-full bg-black" />
                           </div>
                        </div>
                     </motion.div>
                   ))
                 )}
              </div>
           </div>

           {/* Main Feed: Ops & Sync */}
           <div className="lg:col-span-2 space-y-12">
              <Tabs defaultValue="ops" className="w-full">
                 <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-10 mb-14 border-b border-zinc-50 pb-10">
                    <TabsList className="bg-transparent h-auto p-0 flex gap-16">
                       <TabsTrigger value="ops" className="bg-transparent p-0 text-sm font-black tracking-tight text-zinc-200 data-[state=active]:text-black data-[state=active]:after:content-[''] data-[state=active]:after:block data-[state=active]:after:h-1 data-[state=active]:after:bg-black data-[state=active]:after:mt-4 transition-all border-none uppercase tracking-widest">Ops_Queue</TabsTrigger>
                       <TabsTrigger value="history" className="bg-transparent p-0 text-sm font-black tracking-tight text-zinc-200 data-[state=active]:text-black data-[state=active]:after:content-[''] data-[state=active]:after:block data-[state=active]:after:h-1 data-[state=active]:after:bg-black data-[state=active]:after:mt-4 transition-all border-none uppercase tracking-widest">Archive</TabsTrigger>
                    </TabsList>
                    <div className="flex flex-wrap gap-2">
                       {['Morning', 'Noon', 'Night'].map((v) => (
                         <Button key={v} size="sm" variant="outline" className="text-[10px] h-9 bg-white border-zinc-200 text-zinc-400 hover:text-black font-black uppercase tracking-widest px-4 rounded-xl transition-all" onClick={() => handleGenerate(v.toLowerCase())} disabled={generating}>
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
                         className="bg-white border border-zinc-100 rounded-[2.5rem] overflow-hidden shadow-[0_20px_50px_rgba(0,0,0,0.02)]"
                       >
                          <Table>
                             <TableHeader className="bg-zinc-50/50">
                                <TableRow className="border-zinc-100 hover:bg-transparent transition-none">
                                   <TableHead className="text-[10px] text-zinc-300 font-mono tracking-[0.2em] pl-10 py-6 uppercase font-black">Time_Stamp</TableHead>
                                   <TableHead className="text-[10px] text-zinc-300 font-mono tracking-[0.2em] uppercase font-black">Manifest / Data</TableHead>
                                   <TableHead className="text-[10px] text-zinc-300 font-mono tracking-[0.2em] text-right pr-10 uppercase font-black">Controls</TableHead>
                                </TableRow>
                             </TableHeader>
                             <TableBody>
                                {posts.filter(p => p.status === 'DRAFT').length === 0 ? (
                                  <TableRow className="hover:bg-transparent">
                                     <TableCell colSpan={3} className="text-center py-40 text-[10px] text-zinc-100 font-mono tracking-[1em] italic font-black">PENDING_QUEUE: STANDBY</TableCell>
                                  </TableRow>
                                ) : (
                                  posts.filter(p => p.status === 'DRAFT').map((post, i) => (
                                    <TableRow key={post.id} className="border-zinc-50 group hover:bg-zinc-50/50 transition-all border-b">
                                       <TableCell className="pl-10 py-12 font-mono text-[10px] text-zinc-300 font-black group-hover:text-black transition-colors">
                                          {post.scheduled_at ? new Date(post.scheduled_at).toLocaleTimeString() : 'AWAITING'}
                                       </TableCell>
                                       <TableCell>
                                          <div className="space-y-1.5">
                                             <span className="text-lg font-black text-black tracking-tighter leading-none group-hover:translate-x-1 duration-300 transition-transform inline-block italic">{post.title}</span>
                                             <div className="flex items-center gap-3">
                                                <div className="w-1.5 h-1.5 rounded-full bg-zinc-100 group-hover:bg-red-500 transition-colors" />
                                                <span className="text-[10px] text-zinc-400 font-bold uppercase tracking-widest truncate max-w-[280px]">{post.content.slice(0, 45)}...</span>
                                             </div>
                                          </div>
                                       </TableCell>
                                       <TableCell className="text-right pr-10">
                                          <div className="flex justify-end gap-10 text-zinc-100 group-hover:text-zinc-300 transition-all">
                                             <Send className="w-4 h-4 cursor-pointer hover:text-blue-500 hover:scale-125 transition-all" />
                                             <Trash2 className="w-4 h-4 cursor-pointer hover:text-red-600 hover:scale-125 transition-all" />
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
        <div className="pt-24 border-t border-zinc-100 flex flex-col md:flex-row justify-between items-center gap-12 opacity-50 hover:opacity-100 transition-all duration-1000">
           <div className="flex items-center gap-4">
              <RefreshCw className="w-3.5 h-3.5 text-zinc-200 animate-spin-slow" />
              <span className="text-[10px] text-zinc-300 font-black tracking-[0.4em] uppercase">Security_Protocol: Optimal</span>
           </div>
           <div className="flex gap-12">
              <span className="text-[10px] text-zinc-200 font-black tracking-widest uppercase cursor-help hover:text-black transition-colors">Documentation</span>
              <span className="text-[10px] text-zinc-200 font-black tracking-widest uppercase">© 2026_XHS_LABS_MY</span>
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
    </div>
  )
}
