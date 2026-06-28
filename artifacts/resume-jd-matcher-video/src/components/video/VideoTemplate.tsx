import { motion, AnimatePresence } from 'framer-motion';
import { useVideoPlayer } from '@/lib/video/hooks';
import { Scene1Hook } from './video_scenes/Scene1_Hook';
import { Scene2Solution } from './video_scenes/Scene2_Solution';
import { Scene3Input } from './video_scenes/Scene3_Input';
import { Scene4Matching } from './video_scenes/Scene4_Matching';
import { Scene5Score } from './video_scenes/Scene5_Score';
import { Scene6Value } from './video_scenes/Scene6_Value';
import { Scene7Outro } from './video_scenes/Scene7_Outro';

const SCENE_DURATIONS = {
  hook: 6000,
  solution: 5000,
  input: 6000,
  matching: 8000,
  score: 6000,
  value: 6000,
  outro: 6000,
};

export default function VideoTemplate() {
  const { currentScene } = useVideoPlayer({ durations: SCENE_DURATIONS });

  return (
    <div className="relative w-full h-screen overflow-hidden bg-[#f8fafc] text-slate-900">
      {/* Persistent Background Layer */}
      <div className="absolute inset-0 z-0">
        <motion.div 
          className="absolute w-[800px] h-[800px] rounded-full blur-[120px]"
          animate={{
            background: currentScene === 0 ? 'radial-gradient(circle, rgba(15,23,42,0.8), transparent)' : 'radial-gradient(circle, rgba(37,99,235,0.15), transparent)',
            x: ['-20%', '30%', '0%'],
            y: ['-10%', '20%', '-10%'],
            scale: [1, 1.2, 0.9]
          }}
          transition={{ duration: 15, repeat: Infinity, ease: 'easeInOut' }}
        />
        <motion.div 
          className="absolute w-[600px] h-[600px] rounded-full blur-[100px] bottom-0 right-0"
          animate={{
            background: currentScene === 0 ? 'radial-gradient(circle, rgba(220,38,38,0.1), transparent)' : 'radial-gradient(circle, rgba(56,189,248,0.15), transparent)',
            x: ['20%', '-20%', '10%'],
            y: ['20%', '-10%', '10%'],
          }}
          transition={{ duration: 18, repeat: Infinity, ease: 'easeInOut' }}
        />
      </div>

      {/* Grid Pattern */}
      <motion.div 
        className="absolute inset-0 z-0 opacity-20 pointer-events-none"
        style={{
          backgroundImage: 'radial-gradient(#94a3b8 1px, transparent 1px)',
          backgroundSize: '40px 40px'
        }}
        animate={{
          opacity: currentScene === 0 ? 0.05 : 0.3
        }}
      />

      {/* Main Content inside AnimatePresence */}
      <div className="relative z-10 w-full h-full">
        <AnimatePresence mode="sync">
          {currentScene === 0 && <Scene1Hook key="scene1" />}
          {currentScene === 1 && <Scene2Solution key="scene2" />}
          {currentScene === 2 && <Scene3Input key="scene3" />}
          {currentScene === 3 && <Scene4Matching key="scene4" />}
          {currentScene === 4 && <Scene5Score key="scene5" />}
          {currentScene === 5 && <Scene6Value key="scene6" />}
          {currentScene === 6 && <Scene7Outro key="scene7" />}
        </AnimatePresence>
      </div>
    </div>
  );
}