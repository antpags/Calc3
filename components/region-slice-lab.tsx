"use client";

import { useId, useState } from "react";
import { Math as Formula } from "@/components/math";

type Direction = "vertical" | "horizontal";

/** Interactive region sketch used exclusively by Section 15.2.
 * D is between y=x² and y=x, 0≤x≤1; it has both Type I and Type II descriptions.
 */
export function RegionSliceLab() {
  const [direction, setDirection] = useState<Direction>("vertical");
  const [value, setValue] = useState(0.5);
  const uid = useId().replace(/:/g, "");
  const px = (x: number) => 70 + 345 * x;
  const py = (y: number) => 343 - 265 * y;
  const points = Array.from({ length: 101 }, (_, i) => i / 100);
  const regionPath = [
    `M ${px(0)} ${py(0)}`,
    ...points.slice(1).map((x) => `L ${px(x)} ${py(x)}`),
    ...points.slice().reverse().map((x) => `L ${px(x)} ${py(x * x)}`),
    "Z",
  ].join(" ");
  const vertical = direction === "vertical";
  const x1 = vertical ? value : value;
  const y1 = vertical ? value * value : value;
  const x2 = vertical ? value : Math.sqrt(value);
  const y2 = vertical ? value : value;
  const pretty = value.toFixed(2);

  return (
    <div className="panel overflow-hidden rounded-2xl p-5 sm:p-8">
      <div className="grid gap-8 lg:grid-cols-[1.2fr_.8fr] lg:items-center">
        <div>
          <svg viewBox="0 0 490 390" className="w-full" role="img" aria-labelledby={`${uid}-title ${uid}-desc`}>
            <title id={`${uid}-title`}>Region between y equals x squared and y equals x</title>
            <desc id={`${uid}-desc`}>A gold shaded region in the first quadrant. The moving {vertical ? "vertical" : "horizontal"} slice at {pretty} runs from {vertical ? "y equals x squared to y equals x" : "x equals y to x equals square root of y"}.</desc>
            <defs>
              <linearGradient id={`${uid}-fill`} x1="0" y1="0" x2="1" y2="1">
                <stop offset="0" stopColor="#e8c766" stopOpacity=".4" />
                <stop offset="1" stopColor="#e8c766" stopOpacity=".12" />
              </linearGradient>
            </defs>
            <g stroke="#a8a29e" strokeOpacity=".12" strokeWidth="1">
              {[0.25, 0.5, 0.75].map((n) => <g key={n}><line x1={px(n)} y1="61" x2={px(n)} y2="343" /><line x1="70" y1={py(n)} x2="427" y2={py(n)} /></g>)}
            </g>
            <path d={`M 70 56 V 343 H 437`} fill="none" stroke="#d6d3d1" strokeWidth="2" />
            <path d="M 65 69 L 70 56 L 75 69" fill="none" stroke="#d6d3d1" />
            <path d="M 425 338 L 437 343 L 425 348" fill="none" stroke="#d6d3d1" />
            <path d={regionPath} fill={`url(#${uid}-fill)`} stroke="none" />
            <path d={`M ${px(0)} ${py(0)} L ${px(1)} ${py(1)}`} fill="none" stroke="#facc15" strokeWidth="2.5" />
            <path d={points.map((x, i) => `${i === 0 ? "M" : "L"} ${px(x)} ${py(x * x)}`).join(" ")} fill="none" stroke="#93c5fd" strokeWidth="2.5" />
            <line x1={px(x1)} y1={py(y1)} x2={px(x2)} y2={py(y2)} stroke="#fff" strokeWidth="5" strokeLinecap="round" />
            <circle cx={px(x1)} cy={py(y1)} r="5.5" fill="#fff" />
            <circle cx={px(x2)} cy={py(y2)} r="5.5" fill="#fff" />
            <g fill="#d6d3d1" fontSize="15" fontFamily="sans-serif"><text x="446" y="359">x</text><text x="50" y="50">y</text><text x="56" y="362">0</text><text x="412" y="366">1</text><text x="48" y="84">1</text></g>
            <g fill="#facc15" fontSize="16" fontFamily="sans-serif"><text x="277" y="161">y = x</text></g>
            <g fill="#93c5fd" fontSize="16" fontFamily="sans-serif"><text x="305" y="278">y = x²</text></g>
          </svg>
        </div>
        <div>
          <p className="eyebrow">Explore the same region two ways</p>
          <h3 className="serif mt-3 text-2xl font-semibold">Choose your slice.</h3>
          <p className="mt-3 text-sm leading-7 text-stone-400">The shaded set lies between <span className="text-gold-300">y = x</span> and <span className="text-blue-300">y = x²</span>. A white segment shows the inner integration interval.</p>
          <div className="mt-6 flex flex-wrap gap-2" role="group" aria-label="Slice orientation">
            <button type="button" aria-pressed={vertical} onClick={() => setDirection("vertical")} className={`rounded-full border px-4 py-2 text-xs font-bold ${vertical ? "border-gold-400 bg-gold-400 text-black" : "border-white/20 text-stone-300 hover:border-gold-400/50"}`}>Vertical (dy dx)</button>
            <button type="button" aria-pressed={!vertical} onClick={() => setDirection("horizontal")} className={`rounded-full border px-4 py-2 text-xs font-bold ${!vertical ? "border-gold-400 bg-gold-400 text-black" : "border-white/20 text-stone-300 hover:border-gold-400/50"}`}>Horizontal (dx dy)</button>
          </div>
          <label htmlFor={`${uid}-slider`} className="mt-7 block text-sm font-medium text-stone-300">Move the {vertical ? "x" : "y"} slice: {pretty}</label>
          <input id={`${uid}-slider`} aria-label={`Slice ${vertical ? "x" : "y"} coordinate`} type="range" min="0.05" max="0.95" step="0.01" value={value} onChange={(event) => setValue(Number(event.target.value))} className="mt-3 w-full accent-yellow-400" />
          <div className="mt-6 overflow-x-auto rounded-xl border border-gold-400/20 bg-black/20 p-4 text-sm">
            <Formula block>{vertical ? String.raw`\int_0^1\!\int_{x^2}^{x}f(x,y)\,dy\,dx` : String.raw`\int_0^1\!\int_y^{\sqrt y}f(x,y)\,dx\,dy`}</Formula>
          </div>
          <p className="mt-4 text-xs leading-6 text-stone-400">{vertical ? "At fixed x, y starts at x² and ends at x." : "At fixed y, x starts at y and ends at √y."} Both describe exactly the same D.</p>
        </div>
      </div>
    </div>
  );
}
