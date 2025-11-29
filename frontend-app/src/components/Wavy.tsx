import React, { useEffect, useRef, useState, useCallback, ReactNode } from "react";

// --- TYPE DEFINITIONS ---

// Define the signature for the noise function
type Noise3D = (x: number, y: number, z: number) => number;

// Define the component props interface
interface WavyBackgroundProps {
  children?: ReactNode;
  className?: string;
  containerClassName?: string;
  // Custom colors for the waves (e.g., ["#ff0000", "#00ff00"])
  colors?: string[];
  // Width of the wave strokes
  waveWidth?: number;
  // Background fill color
  backgroundFill?: string;
  // Blur strength in pixels
  blur?: number;
  // Animation speed control
  speed?: "slow" | "fast" | number;
  // Opacity of the waves
  waveOpacity?: number;

  // NEW: Make background transparent
  transparentBackground?: boolean;
}

// --- HELPER FUNCTION ---

/**
 * Creates a simplified 3D noise function for generating wave movement.
 * Note: This is a simplified sine-superposition function, not true Perlin noise,
 * for stability and lighter computation in a web context without heavy math libs.
 * @returns {Noise3D} A function that takes x, y, z and returns a noise value.
 */
const createNoise3D = (): Noise3D => {
  // We can skip the permutation table setup as it's unused in the simplified noise calculation
  // that relies only on Math.sin/Math.cos for simple wave movement.
  return function (x: number, y: number, z: number): number {
    // Superposition of sine waves for complex, fluid-like motion
    return Math.sin(x + z) * Math.cos(y + z) + Math.sin(x * 2 + z) * 0.5;
  };
};

// --- WAVY BACKGROUND COMPONENT ---

export const WavyBackground: React.FC<WavyBackgroundProps> = ({
  children,
  className,
  containerClassName,
  colors,
  waveWidth = 50,
  backgroundFill = "#0f172a", // Tailwind slate-900
  blur = 10,
  speed = "fast",
  waveOpacity = 0.5,
  transparentBackground = false,
  ...props
}) => {
  // Use a stable noise function instance
  const noise = useRef(createNoise3D()).current;

  // Refs for the canvas and animation frame ID
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const animationIdRef = useRef<number | null>(null);

  // State for canvas dimensions and animation time
  const [dimensions, setDimensions] = useState({ w: 0, h: 0 });
  const [nt, setNt] = useState(0);

  // Default colors if none are provided
  const waveColors = colors ?? [
    "#38bdf8", // sky-400
    "#818cf8", // indigo-400
    "#c084fc", // purple-400
    "#e879f9", // fuchsia-400
    "#22d3ee", // cyan-400
  ];

  // Memoized function to get animation speed
  const getSpeed = useCallback((): number => {
    if (typeof speed === "number") return speed;
    switch (speed) {
      case "slow": return 0.001;
      case "fast": return 0.002;
      default: return 0.001;
    }
  }, [speed]);

  // Function to draw a single wave
  const drawWave = useCallback((ctx: CanvasRenderingContext2D, i: number) => {
    const { w, h } = dimensions;
    const waveColor = waveColors[i % waveColors.length];

    ctx.beginPath();
    ctx.lineWidth = waveWidth;
    ctx.strokeStyle = waveColor;

    // Draw the path using the noise function
    for (let x = 0; x < w; x += 5) {
      // Calculate y position using noise based on x, wave index (i), and time (nt)
      const y = noise(x / 800, 0.3 * i, nt) * 100;
      ctx.lineTo(x, y + h * 0.5);
    }

    ctx.stroke();
    ctx.closePath();
  }, [dimensions, waveColors, waveWidth, noise, nt]);

  // The main render loop
  const render = useCallback(() => {
  const canvas = canvasRef.current;
  if (!canvas) return;

  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  const { w, h } = dimensions;

  // 🔹 1. Clear the previous frame
  ctx.globalAlpha = 1;
  ctx.clearRect(0, 0, w, h);

  // 🔹 2. Optional background fill (solid, non-pixelated)
  if (!transparentBackground) {
    ctx.fillStyle = backgroundFill;
    ctx.fillRect(0, 0, w, h);
  }

  // 🔹 3. Draw Waves (with blur + opacity)
  ctx.filter = `blur(${blur}px)`;     // make sure blur is applied only to drawing
  ctx.globalAlpha = waveOpacity;      // waves opacity

  // Advance time
  setNt((prevNt) => prevNt + getSpeed());

  // Draw 5 waves
  for (let i = 0; i < 5; i++) {
    drawWave(ctx, i);
  }

  // Reset for safety
  ctx.filter = "none";
  ctx.globalAlpha = 1;

  // 🔹 4. Next frame
  animationIdRef.current = requestAnimationFrame(render);
}, [dimensions, backgroundFill, blur, waveOpacity, transparentBackground, getSpeed, drawWave]);

  // Initialization and Resize Logic (useEffect with empty dependency array)
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    // Function to handle canvas setup and resizing
    const initCanvas = () => {
      const newW = window.innerWidth;
      const newH = window.innerHeight;

      // Update canvas size
      canvas.width = newW;
      canvas.height = newH;

      // Apply blur filter
      ctx.filter = `blur(${blur}px)`;

      // Update dimensions state to trigger the render loop's dependency
      setDimensions({ w: newW, h: newH });
    };

    // Initial setup
    initCanvas();

    // Resize handler
    window.addEventListener("resize", initCanvas);

    // Cleanup function
    return () => {
      window.removeEventListener("resize", initCanvas);
      if (animationIdRef.current !== null) {
        cancelAnimationFrame(animationIdRef.current);
      }
    };
  }, [blur]); // Only rerun if blur changes

  // Start/Restart Animation Loop (useEffect dependent on dimensions/nt)
  // We explicitly call render() here only once after dimensions are set.
  // Subsequent calls are handled internally by requestAnimationFrame.
  useEffect(() => {
    // Only start rendering once dimensions are initialized
    if (dimensions.w > 0 && dimensions.h > 0) {
      // Start the animation loop
      animationIdRef.current = requestAnimationFrame(render);
    }

    // Cleanup for the animation frame
    return () => {
      if (animationIdRef.current !== null) {
        cancelAnimationFrame(animationIdRef.current);
      }
    };
  }, [dimensions, render]); // Rerun when dimensions change or render function updates

  return (
    // The canvas must be z-0 (background) and the content z-10 (foreground)
    <div className={`relative min-h-screen w-full ${containerClassName}`}>
      <canvas
        className="fixed inset-0 z-0 w-full h-full"
        ref={canvasRef}
        id="canvas"
      ></canvas>

      <div className={`relative z-10 ${className}`} {...props}>
        {children}
      </div>
    </div>

  );
};

// --- DEMONSTRATION APP ---

// const App: React.FC = () => {
//   return (
//     <WavyBackground
//       // Custom color scheme for demonstration
//       colors={["#4f46e5", "#3b82f6", "#22d3ee", "#10b981", "#fbbf24"]} // Indigo to Yellow
//       backgroundFill="#1f2937" // Darker slate-800
//       waveWidth={70}
//       blur={15}
//       speed="slow"
//       waveOpacity={0.7}
//       containerClassName="min-h-screen"
//       className="p-8 text-center"
//     >
//       <div className="max-w-xl mx-auto text-white p-6 bg-white/10 backdrop-blur-sm rounded-xl shadow-2xl">
//         <h1 className="text-4xl sm:text-6xl font-extrabold mb-4 tracking-tight">
//           <span className="bg-clip-text text-transparent bg-gradient-to-r from-cyan-400 to-indigo-400">
//             TypeScript Wavy Background
//           </span>
//         </h1>
//         <p className="text-xl mb-6 text-gray-200">
//           This content is rendered on top of the dynamic canvas.
//         </p>
//         <button className="px-6 py-3 bg-indigo-500 hover:bg-indigo-600 rounded-lg text-white font-semibold transition duration-300 shadow-lg transform hover:scale-105">
//           Get Started
//         </button>
//       </div>
//     </WavyBackground>
//   );
// };

// export default App;