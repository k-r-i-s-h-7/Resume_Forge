import { useRef, useEffect } from "react";

const ReactiveAudioVisualizer = ({ 
  analyser, 
  isPlaying, 
  isRecording 
}: { 
  analyser: AnalyserNode | null; 
  isPlaying: boolean; 
  isRecording: boolean; 
}) => {
  const barRefs = useRef<HTMLDivElement[]>([]);
  const containerRef = useRef<HTMLDivElement>(null);
  const animationRef = useRef<number>(0);
  
  // Reduced to 16 (from 20) to ensure bars don't look crowded in the smaller circle
  const BAR_COUNT = 10; 

  useEffect(() => {
    if (analyser && (isPlaying || isRecording)) {
      const bufferLength = analyser.frequencyBinCount;
      const dataArray = new Uint8Array(bufferLength);

      const renderFrame = () => {
        analyser.getByteFrequencyData(dataArray);

        let totalVolume = 0;
        const halfCount = BAR_COUNT / 2;

        // --- 1. Audio Processing & Mirroring Logic ---
        for (let i = 0; i < halfCount; i++) {
          const value = dataArray[i]; 
          totalVolume += value;

          // Height calculation (kept proportional)
          const height_right = Math.max(10, (value / 255) * 50);
          const height_left = Math.max(10, (value / 255) * 35);
          // Left Side
          const leftIndex = halfCount - 1 - i;
          if (barRefs.current[leftIndex]) {
            barRefs.current[leftIndex].style.height = `${height_right}%`;
            barRefs.current[leftIndex].style.opacity = `${0.4 + (value / 255) * 0.6}`;
          }

          // Right Side
          const rightIndex = halfCount + i;
          if (barRefs.current[rightIndex]) {
            barRefs.current[rightIndex].style.height = `${height_left}%`;
            barRefs.current[rightIndex].style.opacity = `${0.4 + (value / 255) * 0.6}`;
          }
        }

        // --- 2. Dynamic Circle Scaling ---
        const avgVolume = totalVolume / halfCount;
        // Reduced the scale magnitude slightly so it doesn't jump too wildly at small size
        const scale = 1 + (avgVolume / 255) * 0.2; 

        if (containerRef.current) {
          containerRef.current.style.transform = `scale(${scale})`;
        }

        animationRef.current = requestAnimationFrame(renderFrame);
      };

      renderFrame();
    } else {
      // Reset state
      if (containerRef.current) containerRef.current.style.transform = `scale(1)`;
      barRefs.current.forEach(bar => {
        if (bar) {
           bar.style.height = '10%'; 
           bar.style.opacity = '0.3';
        }
      });
      if (animationRef.current) cancelAnimationFrame(animationRef.current);
    }

    return () => {
      if (animationRef.current) cancelAnimationFrame(animationRef.current);
    };
  }, [analyser, isPlaying, isRecording]);

  const show = isPlaying || isRecording;

  return (
    <div 
      // Adjusted bottom position (from 12 to 8) to account for smaller height
      className={`absolute bottom-8 left-1/2 -translate-x-1/2 z-30 transition-all duration-500 ease-out ${
        show ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-5'
      }`}
    >
      {/* Container: Reduced from w-28/h-28 to w-14/h-14 (56px) */}
      <div 
        ref={containerRef}
        className="relative w-14 h-14 rounded-full bg-white/20 backdrop-blur-xl border-2 border-blue-500 shadow-[0_0_15px_rgba(59,130,246,0.6)] flex items-center justify-center overflow-hidden transition-transform duration-75 will-change-transform"
      >
        
        {/* Inner Radial Glow */}
        <div className="absolute inset-0 bg-radial-gradient from-blue-400/20 to-transparent pointer-events-none" />

        {/* Audio Bars: Reduced gap and padding */}
        <div className="flex items-center justify-center gap-[3px] h-full w-full px-2">
          {[...Array(BAR_COUNT)].map((_, i) => (
            <div
              key={i}
              ref={(el) => { if (el) barRefs.current[i] = el; }}
              className={`rounded-full transition-all duration-75 ${
                // Adjusted shadow radius (8px -> 4px) for cleanliness
                'bg-gradient-to-t from-blue-600 via-cyan-400 to-white shadow-[0_0_4px_rgba(34,211,238,0.8)]'
              }`}
              // Width reduced from w-1 (4px) to 2px
              style={{ width: '2px', height: '10%', opacity: 0.3 }}
            />
          ))}
        </div>
      </div>
    </div>
  );
};
export default ReactiveAudioVisualizer;