import { useState, useEffect } from 'react';

export function useVideoPlayer({ durations }: { durations: Record<string, number> }) {
  const [currentScene, setCurrentScene] = useState(0);
  const keys = Object.keys(durations);

  useEffect(() => {
    // @ts-ignore
    window.startRecording?.();

    let isMounted = true;
    let timeoutId: NodeJS.Timeout;

    const playScene = (index: number) => {
      if (!isMounted) return;
      setCurrentScene(index);
      
      const isLastScene = index === keys.length - 1;
      
      timeoutId = setTimeout(() => {
        if (isLastScene) {
          // @ts-ignore
          window.stopRecording?.();
        }
        playScene((index + 1) % keys.length);
      }, durations[keys[index]]);
    };

    playScene(0);

    return () => {
      isMounted = false;
      clearTimeout(timeoutId);
    };
  }, [durations]);

  return { currentScene };
}