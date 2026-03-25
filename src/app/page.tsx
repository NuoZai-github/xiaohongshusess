"use client"

import React from 'react'
import { motion, useScroll, useTransform } from 'framer-motion'
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { 
  ArrowRight, Sparkles, Zap, Shield, Globe, PlayCircle, Command, 
  Terminal, Cpu, CheckCircle2, ChevronDown, BarChart3, Clock, Lock
} from "lucide-react"

export default function LightLandingPage() {
  const { scrollYProgress } = useScroll();
  const scale = useTransform(scrollYProgress, [0, 0.2], [1, 0.98]);

  const fadeIn = {
    initial: { opacity: 0, y: 20 },
    whileInView: { opacity: 1, y: 0 },
    viewport: { once: true },
    transition: { duration: 0.8, ease: [0.16, 1, 0.3, 1] }
  }

  return (
    <div className="min-h-screen bg-white text-zinc-600 selection:bg-black selection:text-white font-sans antialiased overflow-x-hidden">
      
      {/* Navigation - Glass Light */}
      <nav className="fixed top-0 w-full z-50 border-b border-zinc-100 bg-white/70 backdrop-blur-xl">
        <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
          <motion.div 
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="flex items-center gap-2 group cursor-pointer"
          >
            <div className="w-6 h-6 bg-black rounded-sm flex items-center justify-center">
              <div className="w-3 h-3 bg-white rounded-full" />
            </div>
            <span className="font-bold text-black text-lg tracking-tight">XHS Hub</span>
          </motion.div>
          
          <div className="hidden md:flex items-center gap-10 text-[13px] font-semibold">
            {['Features', 'Methodology', 'Pricing', 'Docs'].map((item) => (
              <a key={item} href={`#${item.toLowerCase()}`} className="text-zinc-500 hover:text-black transition-colors cursor-pointer">{item}</a>
            ))}
          </div>

          <motion.div 
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="flex items-center gap-4"
          >
            <a href="/dashboard">
              <Button variant="ghost" className="text-zinc-500 hover:text-black text-[13px] h-9 px-4">Login</Button>
            </a>
            <a href="/dashboard">
              <Button className="bg-black text-white hover:bg-zinc-800 rounded-full h-9 px-5 text-[13px] font-bold transition-all shadow-lg hover:shadow-xl">
                Get Started
              </Button>
            </a>
          </motion.div>
        </div>
      </nav>

      {/* Hero Section - Light Mode */}
      <section className="relative pt-32 pb-20 lg:pt-56 lg:pb-32 px-6">
        <div className="absolute top-0 left-0 w-full h-full -z-10 overflow-hidden pointer-events-none">
           <div className="absolute top-[-10%] right-[10%] w-[800px] h-[800px] bg-red-50/50 rounded-full blur-[120px]" />
           <div className="absolute bottom-[10%] left-[5%] w-[600px] h-[600px] bg-blue-50/50 rounded-full blur-[100px]" />
        </div>

        <motion.div 
          style={{ scale }}
          className="max-w-5xl mx-auto text-center space-y-10"
        >
          <motion.div 
            {...fadeIn}
            className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-zinc-50 border border-zinc-100 text-[12px] text-zinc-600 font-bold"
          >
             <span className="flex h-2 w-2 rounded-full bg-red-500" /> 
             Live: The Next Generation of XHS Automation
          </motion.div>
          
          <motion.h1 
            {...fadeIn}
            transition={{ delay: 0.1 }}
            className="text-6xl lg:text-[110px] font-black tracking-tighter text-black leading-[0.9] text-balance"
          >
            Scale Your XHS <br />
            <span className="text-zinc-300">On Autopilot.</span>
          </motion.h1>
          
          <motion.p 
            {...fadeIn}
            transition={{ delay: 0.2 }}
            className="max-w-2xl mx-auto text-lg lg:text-2xl text-zinc-500 font-medium leading-tight"
          >
            Built for the modern Malaysian hustle. Generate, schedule, and grow your presence with a premium AI agent.
          </motion.p>

          <motion.div 
            {...fadeIn}
            transition={{ delay: 0.3 }}
            className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-6"
          >
            <a href="/dashboard">
              <Button size="lg" className="bg-black text-white hover:bg-zinc-800 rounded-full px-10 py-7 text-sm font-black transition-all shadow-2xl hover:scale-105 active:scale-95">
                Join Private Beta
              </Button>
            </a>
            <Button size="lg" variant="outline" className="border-zinc-200 text-black hover:bg-zinc-50 rounded-full px-8 py-7 text-sm font-bold">
              <PlayCircle className="mr-2 w-4 h-4 text-zinc-400" /> Watch the Agent
            </Button>
          </motion.div>
        </motion.div>

        {/* Floating Device Preview (Clean Light) */}
        <motion.div 
          initial={{ opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 1.2, delay: 0.4 }}
          className="mt-32 max-w-6xl mx-auto group perspective-1000"
        >
           <div className="relative bg-white border border-zinc-200 rounded-[2.5rem] p-4 shadow-[0_40px_100px_rgba(0,0,0,0.08)] group-hover:shadow-[0_40px_120px_rgba(0,0,0,0.12)] transition-shadow">
              <div className="bg-zinc-50/50 rounded-[2rem] border border-zinc-100 overflow-hidden min-h-[550px] flex shadow-inner">
                 {/* Sidebar Light */}
                 <div className="w-64 border-r border-zinc-200 p-8 hidden md:block space-y-10">
                    <div className="space-y-4">
                       <div className="h-2 w-16 bg-zinc-200 rounded" />
                       <div className="h-8 w-full bg-white border border-zinc-200 rounded-xl" />
                       <div className="h-8 w-full bg-white/50 border border-zinc-100 rounded-xl" />
                    </div>
                    <div className="space-y-4">
                       <div className="h-2 w-20 bg-zinc-200 rounded" />
                       <div className="h-32 w-full border border-dashed border-zinc-200 rounded-xl bg-white/50" />
                    </div>
                 </div>
                 {/* Main Content Light */}
                 <div className="flex-1 p-12 flex flex-col items-center justify-center">
                    <div className="w-full max-w-md space-y-12 text-center">
                       <div className="flex justify-between items-center text-[10px] text-zinc-400 font-mono tracking-widest uppercase pb-6 border-b border-zinc-100">
                          <span className="flex items-center gap-2"><div className="w-1.5 h-1.5 rounded-full bg-green-500" /> Status: Online</span>
                          <span className="text-zinc-900 font-bold">MY_KL_HQ</span>
                       </div>
                       <motion.div animate={{ rotate: 360 }} transition={{ duration: 20, repeat: Infinity, ease: "linear" }} className="w-20 h-20 rounded-3xl border border-zinc-200 bg-white mx-auto flex items-center justify-center shadow-lg">
                          <Cpu className="w-10 h-10 text-zinc-900" />
                       </motion.div>
                       <div className="space-y-3">
                          <div className="h-1.5 w-48 bg-zinc-200 rounded-full mx-auto" />
                          <div className="h-1.5 w-32 bg-zinc-100 rounded-full mx-auto" />
                       </div>
                    </div>
                 </div>
              </div>
           </div>
        </motion.div>
      </section>

      {/* Marquee Light */}
      <section className="py-20 border-y border-zinc-100 overflow-hidden bg-zinc-50/30">
        <div className="flex whitespace-nowrap gap-20 animate-marquee text-[11px] font-black tracking-[0.4em] uppercase text-zinc-300">
           {Array(10).fill("High-frequency XHS Ops • Built for Malaysian Hustlers • Automated Content Strategy •").map((txt, i) => (
             <span key={i}>{txt}</span>
           ))}
        </div>
      </section>

      {/* Modern Comparison Light */}
      <section className="py-40 px-6">
        <div className="max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-24 items-center">
           <div className="space-y-10">
              <h2 className="text-5xl lg:text-7xl font-black text-black tracking-tighter leading-tight">
                Effortless. <br />
                <span className="text-zinc-300 italic">Productive.</span>
              </h2>
              <p className="text-xl text-zinc-500 leading-relaxed font-medium">
                We've abstracted the complexity of XHS creation into a single, automated workflow.
              </p>
              <div className="space-y-6">
                 {[
                   "Zero boilerplate content hooks",
                   "Bilingual support (EN/CN/BM mixed)",
                   "Secure KL-based automation tunnel",
                   "Real-time impressions tracking"
                 ].map(item => (
                   <div key={item} className="flex items-center gap-4 text-sm text-zinc-900 font-bold">
                     <div className="w-5 h-5 rounded-full bg-black flex items-center justify-center text-white"><CheckCircle2 className="w-3 h-3" /></div> {item}
                   </div>
                 ))}
              </div>
           </div>
           
           <div className="bg-zinc-50 border border-zinc-100 p-10 rounded-[2.5rem] shadow-none space-y-10">
              <div className="flex items-center justify-between text-[10px] font-mono tracking-[0.3em] text-zinc-400 uppercase font-black">
                 <span>Efficiency_Matrix</span>
                 <Badge variant="outline" className="text-[9px] border-zinc-200 bg-white">v0.1.0-READY</Badge>
              </div>
              <div className="space-y-6">
                 <div className="p-6 bg-white rounded-[1.5rem] border border-zinc-100 shadow-sm flex items-center justify-between">
                    <div>
                       <p className="text-xs text-zinc-400 font-bold mb-1">Creation Time</p>
                       <p className="text-zinc-300 line-through text-lg font-medium">3 hours</p>
                    </div>
                    <ArrowRight className="w-4 h-4 text-zinc-200" />
                    <div className="text-right">
                       <p className="text-xs text-red-500 font-black mb-1">OPTIMIZED</p>
                       <p className="text-black text-2xl font-black">60s</p>
                    </div>
                 </div>
              </div>
           </div>
        </div>
      </section>

      {/* Features Grid Light */}
      <section id="features" className="py-40 px-6 bg-zinc-50/50">
        <div className="max-w-6xl mx-auto space-y-24">
           <div className="max-w-2xl">
              <h2 className="text-5xl font-black text-black tracking-tighter mb-6">Tools for scale.</h2>
              <p className="text-xl text-zinc-500 font-medium">Built by developers, loved by content creators.</p>
           </div>
           
           <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
             {[
               { i: <BarChart3/>, t: "Asset Intelligence", d: "Deep insights into how your posts perform in the Malaysian market niche." },
               { i: <Clock/>, t: "MY Peak Scheduling", d: "Algorithmically determined posting times for KL, PJ, Penang and JB." },
               { i: <Lock/>, t: "Vault Security", d: "We prioritize your privacy. No password storage, purely session-based." }
             ].map((f, idx) => (
               <div key={idx} className="group p-10 bg-white rounded-[2rem] border border-zinc-100 hover:border-zinc-300 transition-all shadow-none">
                  <div className="w-12 h-12 rounded-2xl bg-zinc-50 flex items-center justify-center text-black mb-6 group-hover:bg-black group-hover:text-white transition-all">
                     {f.i}
                  </div>
                  <h4 className="text-xl font-black text-black mb-4">{f.t}</h4>
                  <p className="text-sm text-zinc-500 leading-relaxed font-medium">{f.d}</p>
               </div>
             ))}
           </div>
        </div>
      </section>

      {/* Pricing Light */}
      <section id="pricing" className="py-40 px-6">
        <div className="max-w-6xl mx-auto text-center space-y-20">
           <h2 className="text-6xl font-black text-black tracking-tighter italic underline decoration-zinc-100 underline-offset-8">Fair pricing. Always.</h2>
           
           <div className="grid grid-cols-1 md:grid-cols-3 gap-px bg-zinc-100 border border-zinc-100 rounded-[3rem] overflow-hidden shadow-2xl">
              <div className="bg-white p-14 text-left space-y-8">
                 <p className="text-[10px] font-mono tracking-[0.3em] text-zinc-400 uppercase font-black">Solo Hustle</p>
                 <div className="text-5xl font-black text-black tracking-tighter">Free<span className="text-sm text-zinc-300 font-bold ml-2 italic">/mo</span></div>
                 <p className="text-sm text-zinc-500 font-medium leading-relaxed">Perfect for beginners exploring the platform.</p>
                 <Button variant="outline" className="w-full border-zinc-200 hover:bg-zinc-50 rounded-xl h-12 font-bold transition-all">Get Started</Button>
              </div>
              <div className="bg-white p-14 text-left space-y-8 relative">
                 <Badge className="absolute top-8 right-10 bg-black text-white px-3 py-1 text-[10px] h-6 font-bold">ALPHA_ACCESS</Badge>
                 <p className="text-[10px] font-mono tracking-[0.3em] text-red-500 uppercase font-black">Pro Agent</p>
                 <div className="text-5xl font-black text-black tracking-tighter">RM 49<span className="text-sm text-zinc-300 font-bold ml-2 italic">/mo</span></div>
                 <p className="text-sm text-zinc-500 font-medium leading-relaxed">5 Accounts, Unlimited AI generations.</p>
                 <Button className="w-full bg-black text-white hover:bg-zinc-800 rounded-xl h-12 font-black shadow-xl transition-all">Upgrade Now</Button>
              </div>
              <div className="bg-white p-14 text-left space-y-8">
                 <p className="text-[10px] font-mono tracking-[0.3em] text-zinc-400 uppercase font-black">Enterprise</p>
                 <div className="text-5xl font-black text-black tracking-tighter">Custom</div>
                 <p className="text-sm text-zinc-500 font-medium leading-relaxed">Dedicated infra for high-growth agencies.</p>
                 <Button variant="outline" className="w-full border-zinc-200 hover:bg-zinc-50 rounded-xl h-12 font-bold transition-all">Talk to us</Button>
              </div>
           </div>
        </div>
      </section>

      {/* FAQ Light */}
      <section className="py-40 px-6 bg-zinc-50/50">
         <div className="max-w-3xl mx-auto space-y-12">
            <h2 className="text-4xl font-black text-black tracking-tighter">Frequently asked.</h2>
            <div className="space-y-4">
               {[
                 { q: "How secure is my XHS data?", a: "Your security is our priority. We use sandboxed instances for all automation." },
                 { q: "Can I manage multiple accounts?", a: "Yes, our Pro and Enterprise tiers support multi-account matrices." },
                 { q: "Is this compliant with XHS terms?", a: "We focus on content aids and authorized scheduling for safe growth." }
               ].map((item, i) => (
                 <div key={i} className="p-8 bg-white border border-zinc-100 rounded-[1.5rem] group cursor-pointer hover:border-zinc-300 transition-all">
                    <div className="flex justify-between items-center">
                       <h5 className="text-black font-black text-sm">{item.q}</h5>
                       <ChevronDown className="w-5 h-5 text-zinc-300 group-hover:text-black transition-all" />
                    </div>
                    <p className="mt-4 text-[13px] text-zinc-500 font-medium leading-relaxed hidden group-hover:block transition-all">{item.a}</p>
                 </div>
               ))}
            </div>
         </div>
      </section>

      {/* CTA / Footer Light */}
      <footer className="py-40 px-6 border-t border-zinc-100 text-center">
        <motion.div 
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          className="max-w-3xl mx-auto space-y-12"
        >
           <h2 className="text-6xl lg:text-[100px] font-black text-black tracking-tighter leading-tight drop-shadow-sm">
             Build. Grow. <br />
             <span className="text-zinc-200 italic">Automate.</span>
           </h2>
           <div className="flex justify-center gap-6">
              <a href="/dashboard">
                <Button className="bg-black text-white hover:bg-zinc-800 rounded-full h-16 px-14 text-sm font-black shadow-2xl transition-all hover:scale-105 active:scale-95">
                   Request Early Access
                </Button>
              </a>
           </div>
           <div className="pt-24 text-[11px] text-zinc-300 font-black tracking-[0.4em] uppercase">
             Crafted for professionals in Malaysia • 2026
           </div>
        </motion.div>
      </footer>

      <style jsx global>{`
        @keyframes marquee {
          0% { transform: translateX(0); }
          100% { transform: translateX(-50%); }
        }
        .animate-marquee {
          animation: marquee 20s linear infinite;
        }
      `}</style>
    </div>
  )
}
