import { motion } from 'framer-motion';
import { useState, useEffect } from 'react';

export function Scene5Score() {
  const [phase, setPhase] = useState(0);

  useEffect(() => {
    const timers = [
      setTimeout(() => setPhase(1), 500),
      setTimeout(() => setPhase(2), 1500), // bar fills
    ];
    return () => timers.forEach(t => clearTimeout(t));
  }, []);

  return (
    <motion.div 
      className="absolute inset-0 flex flex-col items-center justify-center bg-blue-600 text-white"
      initial={{ clipPath: 'circle(0% at 50% 50%)' }}
      animate={{ clipPath: 'circle(150% at 50% 50%)' }}
      exit={{ opacity: 0 }}
      transition={{ duration: 1.2, ease: [0.16, 1, 0.3, 1] }}
    >
      <motion.h2 
        className="text-[3vw] font-bold mb-16 opacity-90"
        initial={{ y: 20, opacity: 0 }}
        animate={phase >= 1 ? { y: 0, opacity: 0.9 } : { y: 20, opacity: 0 }}
      >
        Your Match Score
      </motion.h2>

      <div className="relative w-2/3 max-w-4xl h-8 bg-black/20 rounded-full overflow-hidden p-1 shadow-inner">
        <motion.div 
          className="h-full rounded-full bg-gradient-to-r from-emerald-400 to-emerald-200"
          initial={{ width: "0%" }}
          animate={phase >= 2 ? { width: "85%" } : { width: "0%" }}
          transition={{ duration: 2, ease: "easeOut" }}
        />
      </div>

      <motion.div 
        className="mt-8 text-[8vw] font-black tracking-tighter"
        initial={{ scale: 0.5, opacity: 0 }}
        animate={phase >= 2 ? { scale: 1, opacity: 1 } : { scale: 0.5, opacity: 0 }}
        transition={{ type: "spring", stiffness: 100, delay: 1 }}
      >
        {phase >= 2 ? (
          <motion.span
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.5, delay: 1 }}
          >
            85%
          </motion.span>
        ) : "0%"}
      </motion.div>
    </motion.div>
  );
}