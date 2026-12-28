import { useEffect, useRef, useState } from "react";

export const prefersStill = () =>
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

export const clamp = (v, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, v));

// Calls `onProgress(p)` with p = 0 when the element's top enters the bottom of
// the viewport and p = 1 when its bottom leaves the top. Only listens to scroll
// while the element is on screen, and never re-renders React.
export function useScrollProgress(onProgress) {
  const ref = useRef(null);
  const cb = useRef(onProgress);
  cb.current = onProgress;

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (prefersStill()) {
      cb.current(0.5, el);
      return;
    }
    let frame = 0;
    const measure = () => {
      frame = 0;
      const r = el.getBoundingClientRect();
      cb.current(clamp((innerHeight - r.top) / (innerHeight + r.height)), el);
    };
    const queue = () => {
      if (!frame) frame = requestAnimationFrame(measure);
    };
    const io = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        addEventListener("scroll", queue, { passive: true });
        addEventListener("resize", queue);
        queue();
      } else {
        removeEventListener("scroll", queue);
        removeEventListener("resize", queue);
      }
    });
    io.observe(el);
    measure();
    return () => {
      io.disconnect();
      removeEventListener("scroll", queue);
      removeEventListener("resize", queue);
      cancelAnimationFrame(frame);
    };
  }, []);

  return ref;
}

export function useOnScreen(options) {
  const ref = useRef(null);
  const [on, setOn] = useState(false);
  const margin = options?.margin ?? "0px";
  const once = options?.once ?? false;
  useEffect(() => {
    const io = new IntersectionObserver(
      ([entry]) => {
        setOn(entry.isIntersecting);
        if (entry.isIntersecting && once) io.disconnect();
      },
      { rootMargin: margin },
    );
    io.observe(ref.current);
    return () => io.disconnect();
  }, [margin, once]);
  return [ref, on];
}

// A 2D canvas that keeps itself sharp and only draws while visible.
// `frame(ctx, { w, h, dt, now })` returns false when there is nothing left to
// animate; call the returned `wake()` to start it again.
export function useCanvas(frame) {
  const ref = useRef(null);
  const cb = useRef(frame);
  cb.current = frame;
  const api = useRef({ wake: () => {} });

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas.getContext("2d");
    let w = 0;
    let h = 0;
    let raf = 0;
    let last = 0;
    let visible = false;

    const tick = (now) => {
      raf = 0;
      const dt = Math.min(0.05, (now - (last || now)) / 1000);
      last = now;
      const more = cb.current(ctx, { w, h, dt, now });
      if (more !== false && visible) raf = requestAnimationFrame(tick);
    };
    const wake = () => {
      if (!raf && visible && w) {
        last = 0;
        raf = requestAnimationFrame(tick);
      }
    };
    api.current.wake = wake;

    const ro = new ResizeObserver(() => {
      const dpr = Math.min(2, devicePixelRatio || 1);
      w = canvas.clientWidth;
      h = canvas.clientHeight;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      wake();
    });
    ro.observe(canvas);
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      wake();
    });
    io.observe(canvas);
    return () => {
      ro.disconnect();
      io.disconnect();
      cancelAnimationFrame(raf);
      raf = 0;
    };
  }, []);

  return [ref, () => api.current.wake()];
}
