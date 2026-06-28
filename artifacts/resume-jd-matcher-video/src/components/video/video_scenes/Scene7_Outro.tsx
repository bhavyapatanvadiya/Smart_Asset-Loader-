import { motion } from 'framer-motion';
import { useState, useEffect } from 'react';

export function Scene7Outro() {
  const [phase, setPhase] = useState(0);

  useEffect(() => {
    const timers = [
      setTimeout(() => setPhase(1), 500),
      setTimeout(() => setPhase(2), 1500),
    ];
    return () => timers.forEach(t => clearTimeout(t));
  }, []);

  return (
    <motion.div 
      className="absolute inset-0 flex flex-col items-center justify-center bg-slate-950 text-white"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 1 }}
    >
      <motion.div
        className="absolute inset-0 bg-blue-600/20 blur-[100px]"
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        transition={{ duration: 3 }}
      />
      
      <motion.h2 
        className="text-[4vw] font-medium text-blue-300 mb-6 relative z-10"
        initial={{ y: 20, opacity: 0 }}
        animate={phase >= 1 ? { y: 0, opacity: 1 } : { y: 20, opacity: 0 }}
      >
        Land your next interview.
      </motion.h2>

      <motion.h1 
        className="text-[6vw] font-black tracking-tight relative z-10"
        initial={{ scale: 0.9, opacity: 0 }}
        animate={phase >= 2 ? { scale: 1, opacity: 1 } : { scale: 0.9, opacity: 0 }}
        transition={{ type: "spring", stiffness: 200, damping: 25 }}
      >
        Resume-JD Matcher
      </motion.h1>
    </motion.div>
  );
}