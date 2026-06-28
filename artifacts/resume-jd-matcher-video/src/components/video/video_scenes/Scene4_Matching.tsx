import { motion } from 'framer-motion';
import { useState, useEffect } from 'react';

const KEYWORDS = [
  { text: "React", found: true, x: "20vw", y: "20vh" },
  { text: "TypeScript", found: true, x: "60vw", y: "30vh" },
  { text: "GraphQL", found: false, x: "30vw", y: "60vh" },
  { text: "Node.js", found: true, x: "70vw", y: "70vh" },
  { text: "AWS", found: false, x: "50vw", y: "45vh" },
  { text: "Docker", found: false, x: "80vw", y: "20vh" },
];

export function Scene4Matching() {
  const [phase, setPhase] = useState(0);

  useEffect(() => {
    const timers = [
      setTimeout(() => setPhase(1), 500),
      setTimeout(() => setPhase(2), 2000), // keywords extract
      setTimeout(() => setPhase(3), 4000), // highlight colors
      setTimeout(() => setPhase(4), 6500),
    ];
    return () => timers.forEach(t => clearTimeout(t));
  }, []);

  return (
    <motion.div 
      className="absolute inset-0"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, scale: 1.2 }}
      transition={{ duration: 1 }}
    >
      <div className="absolute top-20 left-0 w-full text-center">
        <motion.h2 
          className="text-4xl font-bold text-slate-800"
          initial={{ y: -20, opacity: 0 }}
          animate={phase >= 1 ? { y: 0, opacity: 1 } : { y: -20, opacity: 0 }}
        >
          Smart Keyword Extraction
        </motion.h2>
      </div>

      {KEYWORDS.map((kw, i) => (
        <motion.div
          key={i}
          className="absolute px-6 py-3 rounded-full font-bold text-2xl shadow-lg border"
          initial={{ x: "50vw", y: "50vh", scale: 0, opacity: 0 }}
          animate={
            phase >= 3 
              ? { 
                  x: kw.x, 
                  y: kw.y, 
                  scale: 1, 
                  opacity: 1,
                  backgroundColor: kw.found ? "#dcfce7" : "#fee2e2",
                  color: kw.found ? "#166534" : "#991b1b",
                  borderColor: kw.found ? "#bbf7d0" : "#fecaca"
                } 
              : phase >= 2 
                ? {
                    x: kw.x, 
                    y: kw.y, 
                    scale: 1, 
                    opacity: 1,
                    backgroundColor: "#ffffff",
                    color: "#334155",
                    borderColor: "#e2e8f0"
                  }
                : { x: "50vw", y: "50vh", scale: 0, opacity: 0 }
          }
          transition={{ 
            type: "spring", 
            stiffness: 100, 
            damping: 15, 
            delay: phase === 2 ? i * 0.1 : 0 
          }}
        >
          {kw.text}
        </motion.div>
      ))}

      {phase >= 3 && (
        <motion.div 
          className="absolute bottom-20 left-0 w-full text-center space-x-8"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <span className="inline-flex items-center gap-2 text-green-700 font-semibold bg-green-50 px-4 py-2 rounded-lg">
            <div className="w-3 h-3 rounded-full bg-green-500"></div> Found
          </span>
          <span className="inline-flex items-center gap-2 text-red-700 font-semibold bg-red-50 px-4 py-2 rounded-lg">
            <div className="w-3 h-3 rounded-full bg-red-500"></div> Missing
          </span>
        </motion.div>
      )}
    </motion.div>
  );
}