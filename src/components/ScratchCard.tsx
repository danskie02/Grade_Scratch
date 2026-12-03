"use client";

import { useEffect, useRef, useState } from "react";
import { formatScore } from "@/lib/grades";

type ScratchCardProps = {
  label: string;
  score: number | null;
  remark: string | null;
  revealed: boolean;
  onRevealed: () => void;
  delayMs?: number;
};

const REVEAL_THRESHOLD = 0.55;

export function ScratchCard({
  label,
  score,
  remark,
  revealed,
  onRevealed,
  delayMs = 0,
}: ScratchCardProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const scratching = useRef(false);
  const [ready, setReady] = useState(false);
  const [complete, setComplete] = useState(revealed);
  const completedRef = useRef(revealed);

  useEffect(() => {
    if (revealed) {
      setComplete(true);
      completedRef.current = true;
    }
  }, [revealed]);

  useEffect(() => {
    if (complete) return;

    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;

    const ctx = canvas.getContext("2d", { willReadFrequently: true });
    if (!ctx) return;

    let cancelled = false;
    let resizeObserver: ResizeObserver | null = null;

    const paintFoil = () => {
      const rect = container.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const width = Math.max(1, Math.floor(rect.width));
      const height = Math.max(1, Math.floor(rect.height));

      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.globalCompositeOperation = "source-over";

      const gradient = ctx.createLinearGradient(0, 0, width, height);
      gradient.addColorStop(0, "#9aa3ad");
      gradient.addColorStop(0.35, "#c9d0d8");
      gradient.addColorStop(0.65, "#8f98a3");
      gradient.addColorStop(1, "#b7c0ca");

      ctx.fillStyle = gradient;
      ctx.fillRect(0, 0, width, height);

      ctx.fillStyle = "rgba(255,255,255,0.18)";
      for (let i = 0; i < 40; i += 1) {
        const x = (i * 37) % width;
        const y = (i * 53) % height;
        ctx.fillRect(x, y, 18, 2);
      }

      ctx.fillStyle = "rgba(30, 36, 44, 0.55)";
      ctx.font = `700 14px system-ui, sans-serif`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText("SCRATCH HERE", width / 2, height / 2);
    };

    const timeout = window.setTimeout(() => {
      if (cancelled) return;
      paintFoil();
      setReady(true);

      resizeObserver = new ResizeObserver(() => {
        if (!completedRef.current) paintFoil();
      });
      resizeObserver.observe(container);
    }, delayMs);

    return () => {
      cancelled = true;
      window.clearTimeout(timeout);
      resizeObserver?.disconnect();
    };
  }, [complete, delayMs]);

  function getPoint(event: PointerEvent | React.PointerEvent<HTMLCanvasElement>) {
    const canvas = canvasRef.current;
    if (!canvas) return null;
    const rect = canvas.getBoundingClientRect();
    return {
      x: event.clientX - rect.left,
      y: event.clientY - rect.top,
    };
  }

  function scratchAt(x: number, y: number) {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d", { willReadFrequently: true });
    if (!canvas || !ctx || completedRef.current) return;

    ctx.globalCompositeOperation = "destination-out";
    ctx.beginPath();
    ctx.arc(x, y, 22, 0, Math.PI * 2);
    ctx.fill();
  }

  function measureReveal() {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d", { willReadFrequently: true });
    if (!canvas || !ctx || completedRef.current) return;

    const { width, height } = canvas;
    const pixels = ctx.getImageData(0, 0, width, height).data;
    let transparent = 0;

    for (let i = 3; i < pixels.length; i += 4) {
      if (pixels[i] < 128) transparent += 1;
    }

    const ratio = transparent / (width * height);
    if (ratio >= REVEAL_THRESHOLD) {
      completedRef.current = true;
      setComplete(true);
      onRevealed();
    }
  }

  function handlePointerDown(event: React.PointerEvent<HTMLCanvasElement>) {
    if (complete) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    scratching.current = true;
    const point = getPoint(event);
    if (point) scratchAt(point.x, point.y);
  }

  function handlePointerMove(event: React.PointerEvent<HTMLCanvasElement>) {
    if (!scratching.current || complete) return;
    const point = getPoint(event);
    if (point) scratchAt(point.x, point.y);
  }

  function handlePointerUp(event: React.PointerEvent<HTMLCanvasElement>) {
    if (!scratching.current) return;
    scratching.current = false;
    try {
      event.currentTarget.releasePointerCapture(event.pointerId);
    } catch {
      // ignore
    }
    measureReveal();
  }

  return (
    <div
      className={`scratch-panel ${complete ? "scratch-panel--done" : ""}`}
      style={{ animationDelay: `${delayMs}ms` }}
    >
      <div className="mb-2 flex items-start justify-between gap-2 overflow-visible">
        <h3 className="min-w-0 flex-1 py-0.5 font-[family-name:var(--font-display)] text-base font-bold leading-normal tracking-wide text-[var(--ink)] sm:text-lg sm:leading-normal">
          {label}
        </h3>
        <span
          className={`status-chip shrink-0 ${complete ? "status-chip--revealed" : "status-chip--hidden"}`}
        >
          {complete ? "Revealed" : "Hidden"}
        </span>
      </div>

      <div
        ref={containerRef}
        className="score-reveal relative aspect-[16/9] overflow-hidden rounded-md border border-[var(--reveal-edge)]"
      >
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-1 p-4 text-center">
          <p className="font-[family-name:var(--font-display)] text-4xl font-extrabold leading-none text-[var(--ink)] sm:text-5xl">
            <span className="inline-block py-1">{formatScore(score)}</span>
          </p>
          {remark ? (
            <p className="py-0.5 text-sm font-bold uppercase leading-normal tracking-[0.16em] text-[var(--felt-mid)]">
              {remark}
            </p>
          ) : (
            <p className="text-xs text-[var(--ink-muted)]">Awaiting score</p>
          )}
        </div>

        {!complete ? (
          <canvas
            ref={canvasRef}
            className={`absolute inset-0 h-full w-full touch-none ${
              ready ? "cursor-crosshair opacity-100" : "opacity-0"
            }`}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerCancel={handlePointerUp}
            aria-label={`Scratch to reveal ${label}`}
          />
        ) : null}
      </div>
    </div>
  );
}
