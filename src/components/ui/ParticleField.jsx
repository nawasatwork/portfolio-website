"use client";

import { useEffect, useRef } from "react";
import { useTheme } from "@/hooks/useTheme";

/**
 * HERO BACKGROUND: an interactive "constellation" drawn on a <canvas>.
 *
 * Points drift slowly; any two points closer than LINK_DIST are joined by a
 * line whose opacity fades with distance. The cursor acts as an extra point
 * that also pushes nearby points away gently.
 *
 * Performance decisions (good interview talking points):
 *  - Canvas 2D instead of hundreds of DOM nodes: one element, one paint.
 *  - requestAnimationFrame loop, PAUSED when the hero scrolls out of view
 *    (IntersectionObserver) or the tab is hidden (visibilitychange).
 *  - Particle count scales with screen area, capped, so phones do less work.
 *  - devicePixelRatio is capped at 2 to keep sharp lines without 9x pixel cost.
 *  - The cursor position is kept in a ref, never in React state, so moving the
 *    mouse never re-renders React.
 */
const LINK_DIST = 130;
const MOUSE_DIST = 180;

export default function ParticleField({ className = "" }) {
  const canvasRef = useRef(null);
  const theme = useTheme();

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");

    // Colours come from the CSS variables, so the canvas follows the theme.
    const styles = getComputedStyle(document.documentElement);
    const accent = hexToRgb(styles.getPropertyValue("--accent").trim()) ?? [110, 242, 194];
    const ink = hexToRgb(styles.getPropertyValue("--ink").trim()) ?? [236, 238, 242];

    let width = 0;
    let height = 0;
    let particles = [];
    let frame = 0;
    let running = false;
    const mouse = { x: -9999, y: -9999 };

    function resize() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const rect = canvas.getBoundingClientRect();
      width = rect.width;
      height = rect.height;
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const count = Math.min(110, Math.floor((width * height) / 14000));
      particles = Array.from({ length: count }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 0.35,
        vy: (Math.random() - 0.5) * 0.35,
        r: Math.random() * 1.4 + 0.6,
      }));
    }

    function step() {
      ctx.clearRect(0, 0, width, height);

      for (const p of particles) {
        // Gentle push away from the cursor
        const dxm = p.x - mouse.x;
        const dym = p.y - mouse.y;
        const dm = Math.hypot(dxm, dym);
        if (dm < MOUSE_DIST && dm > 0) {
          const force = (1 - dm / MOUSE_DIST) * 0.6;
          p.x += (dxm / dm) * force;
          p.y += (dym / dm) * force;
        }
        p.x += p.vx;
        p.y += p.vy;
        // Wrap around the edges so the field never empties out
        if (p.x < -10) p.x = width + 10;
        if (p.x > width + 10) p.x = -10;
        if (p.y < -10) p.y = height + 10;
        if (p.y > height + 10) p.y = -10;
      }

      // Lines between close neighbours. O(n²), fine for ≤110 points.
      for (let i = 0; i < particles.length; i++) {
        const a = particles[i];
        for (let j = i + 1; j < particles.length; j++) {
          const b = particles[j];
          const d = Math.hypot(a.x - b.x, a.y - b.y);
          if (d < LINK_DIST) {
            ctx.strokeStyle = `rgba(${ink.join(",")},${(1 - d / LINK_DIST) * 0.14})`;
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.stroke();
          }
        }
        // Lines to the cursor, in the accent colour
        const dm = Math.hypot(a.x - mouse.x, a.y - mouse.y);
        if (dm < MOUSE_DIST) {
          ctx.strokeStyle = `rgba(${accent.join(",")},${(1 - dm / MOUSE_DIST) * 0.55})`;
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(mouse.x, mouse.y);
          ctx.stroke();
        }
      }

      for (const p of particles) {
        const near = Math.hypot(p.x - mouse.x, p.y - mouse.y) < MOUSE_DIST;
        ctx.fillStyle = near ? `rgb(${accent.join(",")})` : `rgba(${ink.join(",")},0.45)`;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    function loop() {
      step();
      frame = requestAnimationFrame(loop);
    }
    function start() {
      if (running) return;
      running = true;
      frame = requestAnimationFrame(loop);
    }
    function stop() {
      running = false;
      cancelAnimationFrame(frame);
    }

    function onPointerMove(e) {
      const rect = canvas.getBoundingClientRect();
      mouse.x = e.clientX - rect.left;
      mouse.y = e.clientY - rect.top;
    }
    function onPointerLeave() {
      mouse.x = -9999;
      mouse.y = -9999;
    }
    function onVisibility() {
      if (document.hidden) stop();
      else if (visible) start();
    }

    resize();
    step(); // draw one frame immediately so the canvas is never blank

    let visible = true;
    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible) start();
      else stop();
    });
    io.observe(canvas);

    const ro = new ResizeObserver(() => {
      resize();
      step();
    });
    ro.observe(canvas);

    window.addEventListener("pointermove", onPointerMove, { passive: true });
    document.addEventListener("pointerleave", onPointerLeave);
    document.addEventListener("visibilitychange", onVisibility);

    // Cleanup: React runs this on unmount and before re-running on theme change.
    return () => {
      stop();
      io.disconnect();
      ro.disconnect();
      window.removeEventListener("pointermove", onPointerMove);
      document.removeEventListener("pointerleave", onPointerLeave);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [theme]); // re-initialise with the new colours when the theme changes

  return <canvas ref={canvasRef} aria-hidden="true" className={`pointer-events-none ${className}`} />;
}

function hexToRgb(hex) {
  const m = /^#?([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})$/i.exec(hex);
  return m ? [parseInt(m[1], 16), parseInt(m[2], 16), parseInt(m[3], 16)] : null;
}
