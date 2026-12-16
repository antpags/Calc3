"use client";

import { useEffect, useRef, useState } from "react";

/**
 * Keep the authored Three.js/MathJax coordinate lab as its original HTML document.
 * An iframe provides independent CSS, script/import-map and WebGL contexts, so
 * the course's React, KaTeX, and global styles do not disturb the lab.
 */
export function TripleIntegralCoordinateLab() {
  const frameRef = useRef<HTMLIFrameElement>(null);
  const [frameHeight, setFrameHeight] = useState(2350);

  useEffect(() => {
    const frame = frameRef.current;
    if (!frame) return;

    let observer: ResizeObserver | undefined;
    let pendingFrame: number | undefined;

    const measure = () => {
      pendingFrame = undefined;
      const document = frame.contentDocument;
      if (!document?.body) return;
      // Measure the document's natural content size, not the iframe viewport.
      const height = Math.ceil(document.body.scrollHeight + 12);
      if (height > 0) setFrameHeight((previous) => previous === height ? previous : height);
    };

    const scheduleMeasure = () => {
      if (pendingFrame === undefined) pendingFrame = window.requestAnimationFrame(measure);
    };

    const onLoad = () => {
      observer?.disconnect();
      const document = frame.contentDocument;
      if (!document?.body) return;
      observer = new ResizeObserver(scheduleMeasure);
      observer.observe(document.body);
      scheduleMeasure();
      // The third-party math font can complete loading after the load event.
      void document.fonts?.ready.then(scheduleMeasure).catch(() => undefined);
    };

    frame.addEventListener("load", onLoad);
    if (frame.contentDocument?.readyState === "complete") onLoad();
    window.addEventListener("resize", scheduleMeasure);
    return () => {
      frame.removeEventListener("load", onLoad);
      window.removeEventListener("resize", scheduleMeasure);
      observer?.disconnect();
      if (pendingFrame !== undefined) window.cancelAnimationFrame(pendingFrame);
    };
  }, []);

  return (
    <div className="overflow-hidden rounded-2xl border border-gold-400/30 bg-ink shadow-[0_24px_70px_rgba(0,0,0,.35)]">
      <iframe
        ref={frameRef}
        title="Triple Integral Coordinate Lab — interactive rectangular, cylindrical, and spherical 3D comparisons"
        src="/labs/triple_integral_coordinate_lab_calc3_theme.html"
        loading="lazy"
        className="block w-full border-0"
        style={{ height: frameHeight }}
        allow="fullscreen"
      />
    </div>
  );
}
