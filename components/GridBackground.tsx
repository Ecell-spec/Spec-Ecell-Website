'use client';

import { useEffect, useRef } from "react";

const GRID_SIZE = 60;
const LINE_COLOR = "rgba(255, 255, 255, 0.04)";
const GLOW_COLOR_CENTER = "rgba(255, 255, 255, 0.22)";
const GLOW_COLOR_MID = "rgba(255, 255, 255, 0.08)";
const GLOW_RADIUS = 180;
const SNAP_THRESHOLD = 30;

export default function GridBackground() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const mouseRef = useRef({ x: -1000, y: -1000 });
  const pendingRef = useRef(false);
  const dprRef = useRef(1);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d", { alpha: true });
    if (!ctx) return;

    function resize() {
      if (!canvas || !ctx) return;
      // Cap DPR to 1.5 max for high-resolution screens to ensure 60fps performance
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      dprRef.current = dpr;
      const w = window.innerWidth;
      const h = window.innerHeight;
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      draw(); // redraw after resize
    }

    function draw() {
      if (!canvas || !ctx) return;
      const w = window.innerWidth;
      const h = window.innerHeight;
      const mx = mouseRef.current.x;
      const my = mouseRef.current.y;

      ctx.clearRect(0, 0, w, h);

      // Determine closest line
      const nearestVx = Math.round(mx / GRID_SIZE) * GRID_SIZE;
      const nearestHy = Math.round(my / GRID_SIZE) * GRID_SIZE;
      const distToV = Math.abs(mx - nearestVx);
      const distToH = Math.abs(my - nearestHy);

      let glowVx = -1;
      let glowHy = -1;
      if (distToV < distToH && distToV < SNAP_THRESHOLD) {
        glowVx = nearestVx;
      } else if (distToH <= distToV && distToH < SNAP_THRESHOLD) {
        glowHy = nearestHy;
      }

      // Batch all non-glow lines into a single path
      ctx.beginPath();
      ctx.strokeStyle = LINE_COLOR;
      ctx.lineWidth = 1;
      for (let x = 0; x <= w; x += GRID_SIZE) {
        if (x === glowVx) continue;
        ctx.moveTo(x + 0.5, 0);
        ctx.lineTo(x + 0.5, h);
      }
      for (let y = 0; y <= h; y += GRID_SIZE) {
        if (y === glowHy) continue;
        ctx.moveTo(0, y + 0.5);
        ctx.lineTo(w, y + 0.5);
      }
      ctx.stroke();

      // Draw glow vertical line
      if (glowVx >= 0) {
        // Non-glow segments
        ctx.beginPath();
        ctx.strokeStyle = LINE_COLOR;
        ctx.lineWidth = 1;
        ctx.moveTo(glowVx + 0.5, 0);
        ctx.lineTo(glowVx + 0.5, Math.max(0, my - GLOW_RADIUS));
        ctx.moveTo(glowVx + 0.5, Math.min(h, my + GLOW_RADIUS));
        ctx.lineTo(glowVx + 0.5, h);
        ctx.stroke();

        // Glow segment
        const grad = ctx.createLinearGradient(glowVx, my - GLOW_RADIUS, glowVx, my + GLOW_RADIUS);
        grad.addColorStop(0, LINE_COLOR);
        grad.addColorStop(0.3, GLOW_COLOR_MID);
        grad.addColorStop(0.5, GLOW_COLOR_CENTER);
        grad.addColorStop(0.7, GLOW_COLOR_MID);
        grad.addColorStop(1, LINE_COLOR);
        ctx.beginPath();
        ctx.strokeStyle = grad;
        ctx.lineWidth = 1;
        ctx.shadowColor = "rgba(255, 255, 255, 0.3)";
        ctx.shadowBlur = 12;
        ctx.moveTo(glowVx + 0.5, Math.max(0, my - GLOW_RADIUS));
        ctx.lineTo(glowVx + 0.5, Math.min(h, my + GLOW_RADIUS));
        ctx.stroke();
        ctx.shadowBlur = 0;
      }

      // Draw glow horizontal line
      if (glowHy >= 0) {
        ctx.beginPath();
        ctx.strokeStyle = LINE_COLOR;
        ctx.lineWidth = 1;
        ctx.moveTo(0, glowHy + 0.5);
        ctx.lineTo(Math.max(0, mx - GLOW_RADIUS), glowHy + 0.5);
        ctx.moveTo(Math.min(w, mx + GLOW_RADIUS), glowHy + 0.5);
        ctx.lineTo(w, glowHy + 0.5);
        ctx.stroke();

        const grad = ctx.createLinearGradient(mx - GLOW_RADIUS, glowHy, mx + GLOW_RADIUS, glowHy);
        grad.addColorStop(0, LINE_COLOR);
        grad.addColorStop(0.3, GLOW_COLOR_MID);
        grad.addColorStop(0.5, GLOW_COLOR_CENTER);
        grad.addColorStop(0.7, GLOW_COLOR_MID);
        grad.addColorStop(1, LINE_COLOR);
        ctx.beginPath();
        ctx.strokeStyle = grad;
        ctx.lineWidth = 1;
        ctx.shadowColor = "rgba(255, 255, 255, 0.3)";
        ctx.shadowBlur = 12;
        ctx.moveTo(Math.max(0, mx - GLOW_RADIUS), glowHy + 0.5);
        ctx.lineTo(Math.min(w, mx + GLOW_RADIUS), glowHy + 0.5);
        ctx.stroke();
        ctx.shadowBlur = 0;
      }

      pendingRef.current = false;
    }

    function scheduleRedraw() {
      if (!pendingRef.current) {
        pendingRef.current = true;
        requestAnimationFrame(draw);
      }
    }

    function handleMouseMove(e: MouseEvent) {
      mouseRef.current = { x: e.clientX, y: e.clientY };
      scheduleRedraw();
    }

    function handleMouseLeave() {
      mouseRef.current = { x: -1000, y: -1000 };
      scheduleRedraw();
    }

    resize();
    window.addEventListener("resize", resize);
    window.addEventListener("mousemove", handleMouseMove, { passive: true });
    document.addEventListener("mouseleave", handleMouseLeave);

    return () => {
      window.removeEventListener("resize", resize);
      window.removeEventListener("mousemove", handleMouseMove);
      document.removeEventListener("mouseleave", handleMouseLeave);
    };
  }, []);

  return (
    <canvas ref={canvasRef} className="fixed inset-0 z-0 pointer-events-none" aria-hidden="true" />
  );
}
