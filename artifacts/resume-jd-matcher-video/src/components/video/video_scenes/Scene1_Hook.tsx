import { motion } from 'framer-motion';
import { useState, useEffect } from 'react';

export function Scene1Hook() {
  const [phase, setPhase] = useState(0);

  useEffect(() => {
    const timers = [
      setTimeout(() => setPhase(1), 500),
      setTimeout(() => setPhase(2), 2000),
      setTimeout(() => setPhase(3), 4500), // exit
    ];
    return () => timers.forEach(t => clearTimeout(t));
  }, []);

  return (
    <motion.div 
      className="absolute inset-0 flex flex-col items-center justify-center bg-slate-950 text-white"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ filter: 'blur(20px)', opacity: 0, scale: 1.1 }}
      transition={{ duration: 1 }}
    >
      <div className="text-center space-y-6">
        <div className="overflow-hidden">
          <motion.h1 
            className="text-[6vw] font-bold tracking-tight leading-none"
            initial={{ y: "100%" }}
            animate={phase >= 1 ? { y: 0 } : { y: "100%" }}
            transition={{ type: "spring", stiffness: 100, damping: 20 }}
          >
            75% of resumes
          </motion.h1>
        </div>
        <div className="overflow-hidden">
          <motion.h2 
            className="text-[4vw] font-medium text-red-400"
            initial={{ y: "-100%", opacity: 0 }}
            animate={phase >= 2 ? { y: 0, opacity: 1 } : { y: "-100%", opacity: 0 }}
            transition={{ type: "spring", stiffness: 100, damping: 20 }}
          >
            are rejected by the ATS.
          </motion.h2>
        </div>
      </div>
    </motion.div>
  );
}