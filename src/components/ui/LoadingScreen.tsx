import React, { useEffect, useState } from 'react';
import { cn } from '../../lib/utils';
import { audioManager } from '../../lib/audioManager';

let initialLoadDone = false;

const Particle = ({ delay, duration, color, angle, distance }: { delay: number, duration: number, color: string, angle: number, distance: number }) => {
  const rad = (angle * Math.PI) / 180;
  const tx = Math.cos(rad) * distance;
  const ty = Math.sin(rad) * distance;

  return (
    <div
      className={cn("absolute w-1.5 h-1.5 rounded-full shadow-[0_0_12px_currentColor] animate-particle", color)}
      style={{ 
        left: '50%', 
        top: '50%', 
        '--tx': `${tx}px`, 
        '--ty': `${ty}px`,
        '--delay': `${delay}s`,
        '--duration': `${duration}s`
      } as React.CSSProperties}
    />
  );
};

export const LoadingScreen = ({ onComplete }: { onComplete: () => void }) => {
  const [progress, setProgress] = useState(0);
  const [isFinishing, setIsFinishing] = useState(false);

  useEffect(() => {
    if (initialLoadDone) {
      setIsFinishing(true);
      const timer = setTimeout(onComplete, 400);
      return () => clearTimeout(timer);
    }

    const duration = 1500; // Expected max duration if audio takes long
    const startTime = Date.now();
    let frameId: number;

    const animate = () => {
      const elapsed = Date.now() - startTime;
      let p = (elapsed / duration) * 100;
      
      // If assets are ready, we can rush the progress bar
      if (audioManager.isReady() && p > 10) {
          p = 100;
      }

      p = Math.min(p, 100);
      setProgress(p);

      if (p < 100) {
        frameId = requestAnimationFrame(animate);
      } else {
        setIsFinishing(true);
        audioManager.playSfx('sfx_loading_complete');
        initialLoadDone = true;
        setTimeout(onComplete, 400); 
      }
    };
    
    frameId = requestAnimationFrame(animate);

    return () => cancelAnimationFrame(frameId);
  }, [onComplete]);

  if (initialLoadDone && !isFinishing) return null;

  return (
    <div
      className={cn(
        "fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#050507] text-white overflow-hidden transition-all duration-400 ease-in-out",
        isFinishing ? "opacity-0 scale-105 blur-md" : "opacity-100 scale-100 blur-0"
      )}
    >
      {/* Background Gradients & Soft Bloom */}
      <div 
        className="absolute top-1/2 left-1/2 w-[800px] h-[800px] bg-gradient-to-tr from-blue-900/10 via-transparent to-purple-900/10 rounded-full blur-[120px] animate-pulse-bloom pointer-events-none" 
      />
      
      <div className="relative z-10 flex flex-col items-center">
        
        {/* Rotating Energy Ring & Glowing Board */}
        <div className="relative w-40 h-40 flex items-center justify-center">
          {/* Outer glowing rings */}
          <div 
            className="absolute inset-0 rounded-full border border-transparent border-t-blue-500/50 border-r-purple-500/50 shadow-[0_0_40px_rgba(59,130,246,0.15)] opacity-80 animate-spin-slow"
          />
          <div 
            className="absolute inset-2 rounded-full border border-transparent border-b-blue-400/40 border-l-purple-400/40 opacity-60 animate-spin-slow-reverse"
          />
          
          {/* Tic Tac Toe Grid Core */}
          <div className="grid grid-cols-3 gap-1.5 w-20 h-20 z-10 relative">
            {Array(9).fill(null).map((_, i) => (
              <div 
                key={i}
                className={cn(
                  "bg-white/5 rounded-md flex items-center justify-center relative overflow-hidden backdrop-blur-sm border border-white/10 opacity-0 animate-grid-reveal",
                  i === 4 && "bg-white/10 shadow-[0_0_20px_rgba(255,255,255,0.1)] border-white/20"
                )}
                style={{ animationDelay: `${i * 0.04}s` }}
              >
                {i === 4 && (
                   <div 
                     className="text-blue-400 drop-shadow-[0_0_12px_currentColor] text-2xl font-light tracking-tighter opacity-0 animate-pop-in"
                     style={{ animationDelay: '0.4s' }}
                   >
                     ×
                   </div>
                )}
                {i === 2 && (
                   <div 
                     className="text-purple-400 drop-shadow-[0_0_12px_currentColor] text-xl font-light opacity-0 animate-pop-in"
                     style={{ animationDelay: '0.6s' }}
                   >
                     ○
                   </div>
                )}
              </div>
            ))}
          </div>

          {/* Premium Particle Effects from center */}
          <div className="absolute top-1/2 left-1/2 pointer-events-none">
            {Array(12).fill(null).map((_, i) => (
              <Particle 
                key={i} 
                delay={i * 0.08} 
                duration={1.5 + Math.random()} 
                color={i % 2 === 0 ? 'text-blue-400' : 'text-purple-400'} 
                angle={i * 30 + Math.random() * 10}
                distance={60 + Math.random() * 40}
              />
            ))}
          </div>

          {/* Particle Burst on completion */}
          {isFinishing && (
            <div
              className="absolute inset-0 rounded-full bg-blue-500/20 blur-md pointer-events-none transition-all duration-[600ms] ease-out transform scale-[2.5] opacity-0"
              style={{ transform: 'scale(0)', opacity: 1 }}
              ref={(el) => {
                if (el) {
                  // Trigger transition by changing style next frame
                  requestAnimationFrame(() => {
                    el.style.transform = 'scale(2.5)';
                    el.style.opacity = '0';
                  });
                }
              }}
            />
          )}
          
        </div>

        {/* Premium Progress Bar */}
        <div className="mt-16 w-64 h-1 bg-white/5 rounded-full overflow-hidden relative shadow-[0_0_15px_rgba(255,255,255,0.05)] backdrop-blur-sm border border-white/5">
          <div
            className="absolute inset-y-0 left-0 bg-gradient-to-r from-blue-500 via-purple-500 to-blue-400 rounded-full shadow-[0_0_10px_rgba(59,130,246,0.5)] transition-all duration-100 ease-linear"
            style={{ width: `${progress}%` }}
          />
          {/* Shine effect */}
          <div 
            className="absolute inset-0 w-1/3 bg-gradient-to-r from-transparent via-white/40 to-transparent skew-x-[-20deg] animate-bar-shine pointer-events-none"
          />
        </div>
        
      </div>
    </div>
  );
};
