import { motion } from 'framer-motion';
import { useState, useEffect } from 'react';

export function Scene3Input() {
  const [phase, setPhase] = useState(0);

  useEffect(() => {
    const timers = [
      setTimeout(() => setPhase(1), 500),
      setTimeout(() => setPhase(2), 1500),
      setTimeout(() => setPhase(3), 2500),
    ];
    return () => timers.forEach(t => clearTimeout(t));
  }, []);

  return (
    <motion.div 
      className="absolute inset-0 flex flex-col items-center justify-center p-20"
      initial={{ y: "100%", opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      exit={{ scale: 0.9, opacity: 0 }}
      transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
    >
      <motion.h2 
        className="text-4xl font-bold text-slate-800 mb-12"
        initial={{ opacity: 0 }}
        animate={phase >= 1 ? { opacity: 1 } : { opacity: 0 }}
      >
        Compare your resume instantly
      </motion.h2>

      <div className="flex w-full max-w-6xl gap-12">
        <motion.div 
          className="flex-1 bg-white p-8 rounded-2xl shadow-xl border border-slate-200"
          initial={{ x: -100, opacity: 0, rotate: -5 }}
          animate={phase >= 2 ? { x: 0, opacity: 1, rotate: 0 } : { x: -100, opacity: 0, rotate: -5 }}
          transition={{ type: "spring", stiffness: 100 }}
        >
          <div className="h-6 w-32 bg-slate-200 rounded mb-6"></div>
          <div className="space-y-3">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="h-4 bg-slate-100 rounded w-full"></div>
            ))}
          </div>
          <div className="mt-8 text-center text-slate-400 font-medium">Job Description</div>
        </motion.div>

        <motion.div 
          className="flex-1 bg-white p-8 rounded-2xl shadow-xl border border-blue-200"
          initial={{ x: 100, opacity: 0, rotate: 5 }}
          animate={phase >= 3 ? { x: 0, opacity: 1, rotate: 0 } : { x: 100, opacity: 0, rotate: 5 }}
          transition={{ type: "spring", stiffness: 100 }}
        >
          <div className="h-6 w-40 bg-blue-100 rounded mb-6"></div>
          <div className="space-y-3">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="h-4 bg-slate-50 rounded w-full"></div>
            ))}
          </div>
          <div className="mt-8 text-center text-blue-400 font-medium">Your Resume</div>
        </motion.div>
      </div>
    </motion.div>
  );
}