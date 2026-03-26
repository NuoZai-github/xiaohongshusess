"use client"

import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { CheckCircle2, ChevronRight, LayoutDashboard, Zap } from 'lucide-react'
import { Button } from '@/components/ui/button'
import Link from 'next/link'

export default function AuthSuccessPage() {
  return (
    <div className="min-h-screen bg-white flex flex-col items-center justify-center p-6 selection:bg-black selection:text-white relative overflow-hidden">
      {/* Background Decor */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-[600px] bg-gradient-to-b from-zinc-50 to-transparent pointer-events-none" />
      <div className="absolute top-[20%] left-1/2 -translate-x-1/2 w-[800px] h-[800px] bg-zinc-50/50 rounded-full blur-[120px] pointer-events-none" />

      <div className="max-w-md w-full relative z-10 text-center space-y-12">
        <motion.div
           initial={{ opacity: 0, scale: 0.8 }}
           animate={{ opacity: 1, scale: 1 }}
           transition={{ duration: 0.6, type: "spring" }}
           className="relative inline-block"
        >
           <div className="w-24 h-24 bg-black rounded-[2.5rem] flex items-center justify-center shadow-[0_30px_60px_rgba(0,0,0,0.15)] relative z-10">
              <CheckCircle2 className="w-10 h-10 text-white" />
           </div>
           <motion.div 
             initial={{ opacity: 0, scale: 0 }}
             animate={{ opacity: 1, scale: 1 }}
             transition={{ delay: 0.5, duration: 0.5 }}
             className="absolute -top-3 -right-3 w-10 h-10 bg-green-500 rounded-2xl flex items-center justify-center shadow-lg border-4 border-white"
           >
              <Zap className="w-4 h-4 text-white fill-current" />
           </motion.div>
        </motion.div>

        <motion.div
           initial={{ opacity: 0, y: 20 }}
           animate={{ opacity: 1, y: 0 }}
           transition={{ delay: 0.2, duration: 0.8 }}
           className="space-y-4"
        >
           <h1 className="text-4xl font-black tracking-tighter text-black uppercase italic">Node_Verified</h1>
           <div className="h-1 w-20 bg-zinc-100 mx-auto rounded-full" />
           <p className="text-zinc-500 text-sm font-medium leading-relaxed px-8">
             Your identity has been established on the Malaysia cluster. <br />
             All automation protocols are now <span className="text-black font-black uppercase tracking-wider">online</span>.
           </p>
        </motion.div>

        <motion.div
           initial={{ opacity: 0 }}
           animate={{ opacity: 1 }}
           transition={{ delay: 0.8 }}
           className="pt-10"
        >
           <Link href="/dashboard">
             <Button className="w-full h-16 bg-black text-white hover:bg-zinc-800 rounded-2xl font-black text-sm tracking-widest transition-all shadow-xl active:scale-95 flex items-center justify-center gap-3">
               Launch Dashboard <ChevronRight className="w-4 h-4" />
             </Button>
           </Link>
           <p className="text-[10px] text-zinc-300 font-mono mt-8 uppercase tracking-[0.3em] font-black">System_Ready: Handshake_Complete</p>
        </motion.div>
      </div>

      {/* Footer Branding */}
      <div className="absolute bottom-12 left-1/2 -translate-x-1/2 flex items-center gap-4 text-zinc-200">
         <div className="w-1.5 h-1.5 rounded-full bg-zinc-200" />
         <span className="text-[10px] font-black uppercase tracking-[0.5em]">XHS HUB AI</span>
         <div className="w-1.5 h-1.5 rounded-full bg-zinc-200" />
      </div>
    </div>
  )
}
