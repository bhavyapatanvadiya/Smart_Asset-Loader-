import { motion } from 'framer-motion';
import { useState, useEffect } from 'react';

const PROPS = [
  "⚡️ Instant Results",
  "🔒 100% Private",
  "🚫 No Sign-up Required"
];

export function Scene6Value() {
  const [phase, setPhase] = useState(0);

  useEffect(() => {
    const timers = [
      setTimeout(() => setPhase(1), 500),
      setTimeout(() => setPhase(2), 1000),
      setTimeout(() => setPhase(3), 1500),
    ];
    return () => timers.forEach(t => clearTimeout(t));
  }, []);

  return (
    <motion.div 
      className="absolute inset-0 flex flex-col items-center justify-center p-20"
      initial={{ x: "100%" }}
      animate={{ x: 0 }}
      exit={{ y: "-100%" }}
      transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
    >
      <div className="space-y-10 w-full max-w-3xl">
        {PROPS.map((prop, i) => (
          <motion.div
            key={i}
            className="bg-white px-12 py-8 rounded-3xl shadow-xl border border-slate-100 text-3xl font-bold text-slate-800 flex items-center"
            initial={{ x: 100, opacity: 0 }}
            animate={phase >= i + 1 ? { x: 0, opacity: 1 } : { x: 100, opacity: 0 }}
            transition={{ type: "spring", stiffness: 150, damping: 20 }}
          >
            {prop}
          </motion.div>
        ))}
      </div>
    </motion.div>
  );
}