import React from 'react';
import { motion } from 'framer-motion';
import { PLATFORM_NAME } from '../config';

export default function Maintenance() {
  return (
    <div className="min-h-screen bg-slate-950 flex items-center justify-center p-4 relative overflow-hidden text-white font-sans">
      {/* Decorative Blur Elements */}
      <div className="absolute top-[-20%] left-[-10%] w-[600px] h-[600px] bg-purple-600/20 rounded-full blur-[120px] pointer-events-none"></div>
      <div className="absolute bottom-[-10%] right-[-5%] w-[500px] h-[500px] bg-teal-500/10 rounded-full blur-[100px] pointer-events-none"></div>

      <div className="max-w-2xl w-full text-center relative z-10">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          className="mb-8 flex justify-center"
        >
          <div className="w-24 h-24 bg-linear-to-br from-teal-400 to-purple-600 rounded-3xl flex items-center justify-center shadow-2xl shadow-teal-500/20">
             <span className="text-4xl font-black">{PLATFORM_NAME.charAt(0)}</span>
          </div>
        </motion.div>

        <motion.h1 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.2 }}
          className="text-4xl md:text-6xl font-black mb-6 tracking-tight bg-clip-text text-transparent bg-linear-to-b from-white to-slate-400"
        >
          Under Maintenance
        </motion.h1>

        <motion.p 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.4 }}
          className="text-lg md:text-xl text-slate-400 mb-10 leading-relaxed font-medium"
        >
          We're currently performing some scheduled updates to improve your learning experience. 
          We'll be back online shortly. Thank you for your patience!
        </motion.p>

        <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 1, delay: 0.6 }}
          className="inline-flex items-center gap-3 px-6 py-3 rounded-full bg-slate-900/50 border border-slate-800 backdrop-blur-md"
        >
          <div className="w-2 h-2 bg-teal-500 rounded-full animate-pulse"></div>
          <span className="text-sm font-bold text-slate-300 tracking-wider uppercase">Systems Warming Up</span>
        </motion.div>
        
        <div className="mt-12 text-slate-500 text-xs font-bold uppercase tracking-widest">
            &copy; {new Date().getFullYear()} {PLATFORM_NAME} | Advanced Learning Systems
        </div>
      </div>
    </div>
  );
}
