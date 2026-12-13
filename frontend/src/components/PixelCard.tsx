import { useEffect, useRef, type ReactNode } from "react";

interface PixelCardProps {
  children: ReactNode;
  className?: string;
}

interface PixelDot {
  x: number;
  y: number;
  color: string;
  speed: number;
  maxSize: number;
  size: number;
  delay: number;
  growing: boolean;
}

const PALETTE = ["#fff7ed", "#fdba74", "#fb923c", "#ea580c"];

export function PixelCard({ children, className = "" }: PixelCardProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const animFrameRef = useRef<number | null>(null);
  const activeRef = useRef(false);

  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reducedMotion =
      typeof window.matchMedia === "function" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reducedMotion) return;

    let pixels: PixelDot[] = [];

    const buildPixels = () => {
      const rect = container.getBoundingClientRect();
      const width = Math.max(1, Math.floor(rect.width));
      const height = Math.max(1, Math.floor(rect.height));
      canvas.width = width;
      canvas.height = height;

      const gap = 8;
      const cx = width / 2;
      const cy = height / 2;
      pixels = [];

      for (let x = 0; x < width; x += gap) {
        for (let y = 0; y < height; y += gap) {
          const dist = Math.hypot(x - cx, y - cy);
          pixels.push({
            x,
            y,
            color: PALETTE[Math.floor(Math.random() * PALETTE.length)],
            speed: 0.08 + Math.random() * 0.08,
            maxSize: 1.8 + Math.random() * 1.4,
            size: 0,
            delay: dist * 0.25,
            growing: true,
          });
        }
      }
    };

    const tick = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      let anyVisible = false;

      for (const p of pixels) {
        if (activeRef.current) {
          if (p.delay > 0) {
            p.delay -= 8;
            continue;
          }
          if (p.growing) {
            p.size += p.speed;
            if (p.size >= p.maxSize) {
              p.size = p.maxSize;
              p.growing = false;
            }
          } else {
            p.size -= p.speed * 0.6;
            if (p.size <= 0.4) {
              p.size = 0.4;
              p.growing = true;
            }
          }
          anyVisible = true;
        } else if (p.size > 0) {
          p.size = Math.max(0, p.size - 0.16);
          if (p.size > 0) anyVisible = true;
        }

        if (p.size > 0) {
          ctx.fillStyle = p.color;
          ctx.globalAlpha = 0.22;
          ctx.fillRect(p.x, p.y, p.size, p.size);
        }
      }
      ctx.globalAlpha = 1;

      if (anyVisible || activeRef.current) {
        animFrameRef.current = requestAnimationFrame(tick);
      } else {
        animFrameRef.current = null;
      }
    };

    const startAnimation = (appear: boolean) => {
      activeRef.current = appear;
      if (appear) buildPixels();
      if (animFrameRef.current === null) {
        animFrameRef.current = requestAnimationFrame(tick);
      }
    };

    const onEnter = () => startAnimation(true);
    const onLeave = () => startAnimation(false);

    container.addEventListener("mouseenter", onEnter);
    container.addEventListener("mouseleave", onLeave);
    container.addEventListener("focusin", onEnter);
    container.addEventListener("focusout", onLeave);

    return () => {
      if (animFrameRef.current !== null) cancelAnimationFrame(animFrameRef.current);
      container.removeEventListener("mouseenter", onEnter);
      container.removeEventListener("mouseleave", onLeave);
      container.removeEventListener("focusin", onEnter);
      container.removeEventListener("focusout", onLeave);
    };
  }, []);

  return (
    <div
      ref={containerRef}
      className={`relative overflow-hidden rounded-2xl bg-black/90 text-white shadow-xl transition-colors duration-300 ${className}`}
    >
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 h-full w-full"
      />
      <div className="relative z-10 h-full">{children}</div>
    </div>
  );
}
