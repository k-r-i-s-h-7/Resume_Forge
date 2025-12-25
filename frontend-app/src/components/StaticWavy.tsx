import React, { useEffect, useRef, useState, useCallback, ReactNode } from "react";

// --- TYPE DEFINITIONS ---

type Noise3D = (x: number, y: number, z: number) => number;

interface StaticWavyBackgroundProps {
  children?: ReactNode;
  className?: string;
  containerClassName?: string;
  colors?: string[];
  waveWidth?: number;
  backgroundFill?: string;
  blur?: number;
  waveOpacity?: number;
  transparentBackground?: boolean;
  // Controls the "shape" of the frozen wave (changing this changes the static pattern)
  noiseOffset?: number; 
}

// --- HELPER FUNCTION ---

const createNoise3D = (): Noise3D => {
  return function (x: number, y: number, z: number): number {
    return Math.sin(x + z) * Math.cos(y + z) + Math.sin(x * 2 + z) * 0.5;
  };
};

// --- STATIC COMPONENT ---

export const StaticWavyBackground: React.FC<StaticWavyBackgroundProps> = ({
  children,
  className,
  containerClassName,
  colors,
  waveWidth = 50,
  backgroundFill = "#0f172a",
  blur = 10,
  waveOpacity = 0.5,
  transparentBackground = false,
  noiseOffset = 1, // Fixed value to determine the specific "frame" of the wave
  ...props
}) => {
  const noise = useRef(createNoise3D()).current;
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  // Default colors
  const waveColors = colors ?? [
    "#38bdf8", "#818cf8", "#c084fc", "#e879f9", "#22d3ee",
  ];

  const drawWave = useCallback(
    (ctx: CanvasRenderingContext2D, w: number, h: number, i: number) => {
      const waveColor = waveColors[i % waveColors.length];

      ctx.beginPath();
      ctx.lineWidth = waveWidth;
      ctx.strokeStyle = waveColor;

      // Draw path
      for (let x = 0; x < w; x += 5) {
        // We use 'noiseOffset' instead of time (nt) to keep it static
        const y = noise(x / 800, 0.3 * i, noiseOffset) * 100;
        ctx.lineTo(x, y + h * 0.5);
      }

      ctx.stroke();
      ctx.closePath();
    },
    [waveColors, waveWidth, noise, noiseOffset]
  );

  const renderStatic = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    // 1. Set Dimensions
    const w = window.innerWidth;
    const h = window.innerHeight;
    canvas.width = w;
    canvas.height = h;

    // 2. Clear & Fill Background
    ctx.clearRect(0, 0, w, h);
    if (!transparentBackground) {
      ctx.fillStyle = backgroundFill;
      ctx.fillRect(0, 0, w, h);
    }

    // 3. Draw Waves
    ctx.filter = `blur(${blur}px)`;
    ctx.globalAlpha = waveOpacity;

    for (let i = 0; i < 5; i++) {
      drawWave(ctx, w, h, i);
    }

    // Reset context
    ctx.filter = "none";
    ctx.globalAlpha = 1;
  }, [backgroundFill, blur, waveOpacity, transparentBackground, drawWave]);

  useEffect(() => {
    // Initial render
    renderStatic();

    // Re-render only on resize
    window.addEventListener("resize", renderStatic);
    return () => {
      window.removeEventListener("resize", renderStatic);
    };
  }, [renderStatic]);

  return (
    <div className={`relative min-h-screen w-full ${containerClassName}`}>
      <canvas
        className="fixed inset-0 z-0 w-full h-full"
        ref={canvasRef}
      ></canvas>

      <div className={`relative z-10 ${className}`} {...props}>
        {children}
      </div>
    </div>
  );
};