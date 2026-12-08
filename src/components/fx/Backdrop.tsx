"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import type { Frame, Pointer } from "./scenes";

// The moving layer behind the glass. Hovering a link previews the scene of the page it leads to.
export default function Backdrop() {
  const pathname = usePathname();
  const [preview, setPreview] = useState<{ from: string; to: string } | null>(null);
  const path = preview?.from === pathname ? preview.to : pathname;
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    let timer = 0;
    const over = (e: PointerEvent) => {
      const target = e.target as Element;
      // Specular highlight that follows the pointer across a glass surface
      const glass = target.closest<HTMLElement>(".glass");
      if (glass) {
        const box = glass.getBoundingClientRect();
        glass.style.setProperty("--mx", `${e.clientX - box.left}px`);
        glass.style.setProperty("--my", `${e.clientY - box.top}px`);
      }
    };
    const enter = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      const href = (e.target as Element).closest("main a")?.getAttribute("href")?.split("#")[0];
      window.clearTimeout(timer);
      timer = window.setTimeout(() => {
        setPreview(href?.startsWith("/") ? { from: window.location.pathname, to: href } : null);
      }, 220);
    };
    window.addEventListener("pointermove", over, { passive: true });
    window.addEventListener("pointerover", enter, { passive: true });
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("pointermove", over);
      window.removeEventListener("pointerover", enter);
    };
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current!;
    const ctx = canvas.getContext("2d")!;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let frame = 0, last = 0, t = 0, cancelled = false;
    let pointer: Pointer = null;
    let render: Frame | null = null;
    let w = 0, h = 0;
    // Phones get a lighter backdrop to save battery and keep scrolling smooth
    const touch = window.matchMedia("(pointer: coarse)").matches;
    const gap = touch ? 48 : 30;
    const move = (e: PointerEvent) => { pointer = { x: e.clientX, y: e.clientY }; };
    const paint = (dt: number) => {
      t += dt;
      ctx.clearRect(0, 0, w, h);
      render?.(t, dt, pointer);
    };
    const loop = (now: number) => {
      frame = requestAnimationFrame(loop);
      // 20 to 30 frames a second keeps the glass blur cheap
      if (now - last < gap) return;
      paint(Math.min(0.06, (now - last) / 1000));
      last = now;
    };

    // Loaded after the page, so particles never delay first paint
    import("./scenes").then(({ SCENES }) => {
      if (cancelled) return;
      const scene = SCENES[path] ?? SCENES["/"];
      const build = () => {
        const dpr = Math.min(touch ? 1 : 1.5, window.devicePixelRatio || 1);
        w = window.innerWidth; h = window.innerHeight;
        canvas.width = w * dpr; canvas.height = h * dpr;
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        render = scene(ctx, w, h);
        // Settle the scene so the first visible frame is already composed
        t = 0;
        for (let i = 0; i < 90; i++) paint(0.05);
      };
      build();
      canvas.style.opacity = "1";
      let width = w;
      onResize = () => { if (window.innerWidth !== width) { width = window.innerWidth; build(); } };
      window.addEventListener("resize", onResize);
      if (!still) {
        window.addEventListener("pointermove", move, { passive: true });
        frame = requestAnimationFrame(loop);
      }
    });
    let onResize = () => {};

    return () => {
      cancelled = true;
      canvas.style.opacity = "0";
      cancelAnimationFrame(frame);
      window.removeEventListener("resize", onResize);
      window.removeEventListener("pointermove", move);
    };
  }, [path]);

  return (
    <div aria-hidden className="fixed inset-0 -z-10 pointer-events-none overflow-hidden">
      <span className="orb orb-a" />
      <span className="orb orb-b" />
      <span className="orb orb-c" />
      <canvas ref={canvasRef} className="absolute inset-0 w-full h-full transition-opacity duration-500 opacity-0" />
    </div>
  );
}
