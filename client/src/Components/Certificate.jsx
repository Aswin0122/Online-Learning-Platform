import React from 'react';
import { motion } from 'framer-motion';
import { PLATFORM_NAME } from '../config';

const Certificate = ({ studentName, courseTitle, completionDate, instructorName, certificateId, isIssued = true }) => {
  const formattedDate = new Date(completionDate).toLocaleDateString('en-US', {
    day: 'numeric',
    month: 'long',
    year: 'numeric'
  });

  return (
    <div className="certificate-container p-8 md:p-12 bg-white shadow-2xl relative overflow-hidden border-[16px] border-slate-900 mx-auto max-w-4xl min-h-[600px] flex flex-col items-center text-center font-serif">
      {/* Decorative Corners */}
      <div className="absolute top-0 left-0 w-24 h-24 border-t-4 border-l-4 border-teal-500 m-4"></div>
      <div className="absolute top-0 right-0 w-24 h-24 border-t-4 border-r-4 border-teal-500 m-4"></div>
      <div className="absolute bottom-0 left-0 w-24 h-24 border-b-4 border-l-4 border-teal-500 m-4"></div>
      <div className="absolute bottom-0 right-0 w-24 h-24 border-b-4 border-r-4 border-teal-500 m-4"></div>

      {/* Watermark Logo */}
      <div className="absolute inset-0 flex items-center justify-center opacity-[0.03] pointer-events-none select-none">
          <span className="text-[200px] font-black">{PLATFORM_NAME.charAt(0)}</span>
      </div>

      {/* Sample Watermark */}
      {!isIssued && (
          <div className="absolute inset-0 flex items-center justify-center opacity-[0.08] pointer-events-none select-none rotate-[-45deg]">
              <span className="text-[180px] font-black text-red-600 tracking-tighter">SAMPLE</span>
          </div>
      )}

      {/* Content */}
      <div className="relative z-10 w-full flex flex-col items-center">
        <header className="mb-8">
          <div className="flex items-center justify-center gap-3 mb-2">
            <div className="w-10 h-10 bg-linear-to-br from-teal-500 to-purple-600 rounded-lg flex items-center justify-center text-white font-black text-xl shadow-lg">{PLATFORM_NAME.charAt(0)}</div>
            <span className="text-3xl font-black tracking-tight text-slate-800">{PLATFORM_NAME.slice(0, -3)}<span className="text-teal-600">{PLATFORM_NAME.slice(-3)}</span></span>
          </div>
          <div className="h-px w-32 bg-slate-200 mx-auto"></div>
        </header>

        <h1 className="text-4xl md:text-5xl font-black text-slate-900 mb-2 uppercase tracking-widest">Certificate</h1>
        <h2 className="text-xl md:text-2xl font-medium text-teal-600 mb-10 tracking-widest uppercase">Of Achievement</h2>

        <p className="text-sm font-sans italic text-slate-500 mb-4">This is to certify that</p>
        <div className="mb-6">
          <span className="text-4xl md:text-5xl font-bold text-slate-800 border-b-2 border-slate-200 pb-2 px-8 inline-block">
            {studentName || 'Student Name'}
          </span>
        </div>

        <p className="text-lg font-sans text-slate-600 mb-8 max-w-lg leading-relaxed">
          has successfully completed the comprehensive course requirements for
        </p>

        <div className="mb-12">
          <span className="text-2xl md:text-3xl font-bold text-slate-900 bg-slate-50 px-6 py-2 rounded-xl">
            {courseTitle || 'Course Title'}
          </span>
        </div>

        <div className="grid grid-cols-2 gap-20 w-full mt-auto pt-10 px-12">
          <div className="flex flex-col items-center">
            <div className="w-full border-b border-slate-300 mb-2"></div>
            <span className="text-slate-800 font-bold">{instructorName || 'Learnify Team'}</span>
            <span className="text-xs text-slate-400 font-sans uppercase tracking-widest mt-1">Lead Instructor</span>
          </div>
          <div className="flex flex-col items-center">
            <div className="w-full border-b border-slate-300 mb-2 font-black text-slate-800 flex items-center justify-center">
                 <span className="text-sm font-sans">{formattedDate}</span>
            </div>
            <span className="text-slate-800 font-bold">{PLATFORM_NAME} Platform</span>
            <span className="text-xs text-slate-400 font-sans uppercase tracking-widest mt-1">Date of Issuance</span>
          </div>
        </div>

        {/* Seal */}
        <div className="absolute bottom-12 right-12 flex flex-col items-center">
          <motion.div 
            initial={{ scale: 0, rotate: -20 }}
            animate={{ scale: 1, rotate: 0 }}
            className="w-24 h-24 bg-linear-to-br from-yellow-400 to-amber-600 rounded-full border-4 border-amber-200 shadow-xl flex items-center justify-center relative"
          >
            <div className="w-20 h-20 rounded-full border border-white/20 flex flex-col items-center justify-center text-white">
                <span className="text-[10px] font-bold uppercase">Official</span>
                <span className="text-lg font-black italic">Seal</span>
                <div className="w-8 h-[1px] bg-white/50"></div>
                <span className="text-[8px]">{PLATFORM_NAME} LMS</span>
            </div>
          </motion.div>
        </div>

        <div className="mt-12 text-[10px] text-slate-300 font-sans tracking-tight">
          Certificate ID: {certificateId || 'CERT-XXXX-XXXX-XXXX'}
        </div>
      </div>
    </div>
  );
};

export default Certificate;
