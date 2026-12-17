"use client";

import { useId, useState } from "react";
import { Math as Formula } from "@/components/math";

const fmt = (n: number, places = 3) => Number(n.toFixed(places)).toString();
type Preset = "disk" | "quadrant" | "annulus" | "offset";

function Slider({ label, value, min, max, step = 1, onChange }: { label: string; value: number; min: number; max: number; step?: number; onChange: (v: number) => void }) {
  const id = useId();
  return <div className="space-y-2"><div className="flex items-center justify-between gap-3 text-sm text-stone-300"><label htmlFor={id}>{label}</label><output htmlFor={id} className="font-mono text-gold-300">{fmt(value)}</output></div><input id={id} type="range" min={min} max={max} step={step} value={value} onChange={e => onChange(Number(e.target.value))} className="w-full accent-amber-400" /></div>;
}
function Frame({ title, description, children }: { title: string; description: string; children: React.ReactNode }) {
  return <article className="panel min-w-0 rounded-2xl p-5 sm:p-7"><h3 className="serif text-2xl font-semibold">{title}</h3><p className="mt-2 text-sm leading-7 text-stone-400">{description}</p>{children}</article>;
}

export function CylindricalProjectionExplorer() {
  const [preset, setPreset] = useState<Preset>("disk");
  const [R, setR] = useState(2);
  const [inner, setInner] = useState(1);
  const [height, setHeight] = useState(3);
  const a = Math.min(inner, R - 0.5);
  const theta0 = preset === "offset" ? -Math.PI / 2 : 0;
  const theta1 = preset === "quadrant" ? Math.PI / 2 : 2 * Math.PI;
  const stop = preset === "offset" ? Math.PI / 2 : theta1;
  const radius = (theta: number) => preset === "offset" ? 2 * R * Math.max(0, Math.cos(theta)) : R;
  const origin: [number, number] = [190, 172];
  const scale = 135 / (preset === "offset" ? 2 * R : R);
  const position = (r: number, theta: number) => [origin[0] + scale * r * Math.cos(theta), origin[1] - scale * r * Math.sin(theta)];
  const path = (points: number[][]) => points.map(([x, y], i) => `${i === 0 ? "M" : "L"}${x.toFixed(2)} ${y.toFixed(2)}`).join(" ") + " Z";
  const count = 150;
  const outer = Array.from({length: count + 1}, (_, i) => { const theta = theta0 + (stop - theta0) * i / count; return position(radius(theta), theta); });
  const innerPts = Array.from({length: count + 1}, (_, i) => { const theta = stop - (stop - theta0) * i / count; return position(preset === "annulus" ? a : 0, theta); });
  const areaCoefficient = preset === "quadrant" ? R * R / 4 : preset === "annulus" ? R * R - a * a : R * R;
  const area = Math.PI * areaCoefficient;
  const radialBound = preset === "offset" ? String.raw`2(${R})\cos\theta` : `${R}`;
  const innerBound = preset === "annulus" ? String(a) : "0";
  const angularBound = preset === "quadrant" ? String.raw`\frac\pi2` : preset === "offset" ? String.raw`\frac\pi2` : String.raw`2\pi`;
  const angularStart = preset === "offset" ? String.raw`-\frac\pi2` : "0";
  const formula = String.raw`V=\int_{${angularStart}}^{${angularBound}}\int_{${innerBound}}^{${radialBound}}\int_0^{${height}}r\,dz\,dr\,d\theta`;
  const names: Record<Preset, string> = { disk: "Full disk", quadrant: "First-quadrant disk", annulus: "Annulus", offset: "Offset disk, x²+y²≤2Rx" };
  return <Frame title="Projection → cylindrical bounds" description="Choose a polar footprint, then extrude it vertically. The shaded footprint is the xy-projection; the bounds, area and volume update together. The offset disk has an angle-dependent outer radius.">
    <div className="mt-6 grid gap-7 lg:grid-cols-2 lg:items-center">
      <div><svg viewBox="0 0 380 345" className="w-full rounded-xl border border-gold-400/15 bg-black/30" role="img" aria-label={`${names[preset]} shown in gold on the xy-plane`}>
        <path d="M20 172 H360 M190 12 V329" stroke="#766e62" strokeWidth="1" strokeDasharray="4 5" />
        <path d={path([...outer, ...innerPts])} fill="#e1b964" fillOpacity=".3" stroke="#efcb83" strokeWidth="2" />
        <circle cx="190" cy="172" r="3" fill="#ffe4aa" />
        <text x="354" y="164" fill="#e6c482" fontSize="12">x</text><text x="197" y="23" fill="#e6c482" fontSize="12">y</text><text x="196" y="188" fill="#b6a47f" fontSize="11">O</text>
        <text x="16" y="330" fill="#c5b89b" fontSize="12">Footprint, viewed from above</text>
      </svg></div>
      <div className="space-y-4"><fieldset><legend className="mb-2 text-sm text-stone-300">Projection</legend><div className="grid grid-cols-2 gap-2">{(Object.keys(names) as Preset[]).map(key => <button key={key} type="button" aria-pressed={preset === key} onClick={() => setPreset(key)} className={`rounded-lg border px-3 py-2 text-xs font-semibold ${preset === key ? "border-gold-400 bg-gold-400/15 text-gold-300" : "border-white/15 text-stone-400 hover:border-gold-400/40"}`}>{names[key]}</button>)}</div></fieldset>
        <Slider label={preset === "offset" ? "Offset disk radius R" : "Outer radius R"} value={R} min={1} max={5} step={0.5} onChange={setR} />
        {preset === "annulus" && <Slider label="Inner radius" value={a} min={0.5} max={R - 0.5} step={0.5} onChange={setInner} />}
        <Slider label="Height" value={height} min={1} max={6} onChange={setHeight} />
        <div aria-live="polite" className="rounded-xl border border-gold-400/20 bg-black/25 p-4 text-sm leading-7 text-stone-300"><div className="overflow-x-auto"><Formula block>{formula}</Formula></div><p>Projected area: <strong className="text-gold-300">{fmt(area)} square units</strong></p><p>Volume: <strong className="text-gold-300">{fmt(area * height)} cubic units</strong></p><p className="text-xs text-stone-500">The Jacobian r is included in every integral.</p></div>
      </div>
    </div>
  </Frame>;
}

export function ParaboloidFiberExplorer() {
  const [R, setR] = useState(2);
  const [fiberPercent, setFiberPercent] = useState(50);
  const [n, setN] = useState(8);
  const H = R * R, fiberR = R * fiberPercent / 100, fiberFloor = fiberR * fiberR;
  const exact = Math.PI * R ** 4 / 2;
  const dr = R / n;
  const approximation = 2 * Math.PI * Array.from({length:n}, (_,i) => { const mid = (i + .5) * dr; return mid * (H - mid * mid) * dr; }).reduce((a,b) => a+b,0);
  const px = (r: number) => 190 + 135 * r / R;
  const py = (z: number) => 285 - 235 * z / H;
  const curvePoints = Array.from({length:81},(_,i)=>{const r = R * i / 80; return [px(r),py(r*r)];});
  const curve = curvePoints.map(([x,y],i)=>`${i===0?"M":"L"}${x.toFixed(2)},${y.toFixed(2)}`).join(" ");
  const fillRegion = `M${px(0)},${py(H)} L${px(R)},${py(H)} ` + curvePoints.slice().reverse().map(([x,y])=>`L${x.toFixed(2)},${y.toFixed(2)}`).join(" ") + " Z";
  return <Frame title="Paraboloid fiber & volume check" description="Explore z=r² beneath z=R². Move the vertical integration fiber and compare a midpoint cylindrical shell approximation with the exact triple-integral volume.">
    <div className="mt-6 grid gap-7 lg:grid-cols-2 lg:items-center">
      <div><svg viewBox="0 0 370 330" role="img" aria-label={`Meridian section of paraboloid floor z=r squared and plane z=${fmt(H)}, with highlighted vertical fiber at r=${fmt(fiberR)}`} className="w-full rounded-xl border border-gold-400/15 bg-black/30">
        <path d={`M${px(0)},${py(0)} L${px(R)},${py(H)} L${px(0)},${py(H)} Z`} fill="#c39a58" fillOpacity=".10" />
        <path d={fillRegion} fill="#e4bd75" fillOpacity=".23" stroke="none" />
        <path d={curve} stroke="#e4bc75" strokeWidth="2.5" fill="none" />
        <path d={`M${px(0)},${py(H)} H${px(R)}`} stroke="#f1d496" strokeWidth="2" />
        <line x1={px(fiberR)} y1={py(fiberFloor)} x2={px(fiberR)} y2={py(H)} stroke="#fff0b9" strokeWidth="5" strokeLinecap="round" />
        <path d="M190 25 V290 H350" stroke="#9e957f" fill="none" />
        <text x="198" y="34" fill="#efd49a" fontSize="12">z</text><text x="344" y="307" fill="#efd49a" fontSize="12">r</text><text x="230" y="42" fill="#efd49a" fontSize="12">z=R²</text><text x="264" y="255" fill="#efd49a" fontSize="12">z=r²</text><text x="12" y="316" fill="#b1a994" fontSize="11">Meridian section (rotate about z-axis)</text>
      </svg></div>
      <div className="space-y-4"><Slider label="Rim radius R" value={R} min={1} max={5} step={0.5} onChange={setR}/><Slider label="Fiber radial position (%)" value={fiberPercent} min={0} max={100} step={5} onChange={setFiberPercent}/><Slider label="Radial midpoint shells" value={n} min={2} max={40} onChange={setN}/>
        <div aria-live="polite" className="rounded-xl border border-gold-400/20 bg-black/25 p-4 text-sm leading-7 text-stone-300"><p>At radius <strong className="text-gold-300">{fmt(fiberR)}</strong>, the fiber goes from z=<strong className="text-gold-300">{fmt(fiberFloor)}</strong> to z=<strong className="text-gold-300">{fmt(H)}</strong>.</p><div className="overflow-x-auto"><Formula block>{String.raw`V=\int_0^{2\pi}\int_0^{${R}}\int_{r^2}^{${fmt(H)}}r\,dz\,dr\,d\theta=\frac{\pi(${R})^4}{2}`}</Formula></div><p>Exact volume: <strong className="text-gold-300">{fmt(exact)}</strong></p><p>Midpoint-shell approximation: <strong className="text-gold-300">{fmt(approximation)}</strong></p><p>Absolute error: <strong className="text-gold-300">{fmt(Math.abs(approximation-exact))}</strong></p><p className="text-xs text-stone-500">Midpoint shells use 2πr·(R²−r²) dr; as n grows, the approximation approaches the exact value.</p></div>
      </div>
    </div>
  </Frame>;
}
