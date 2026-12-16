"use client";

import { useId, useState } from "react";
import { Math as Formula } from "@/components/math";

const TAU = 2 * Math.PI;
const fmt = (n: number, digits = 3) => Number(n.toFixed(digits)).toString();
const xy = (r: number, t: number, scale: number, origin = 170) => [origin + r * scale * Math.cos(t), origin - r * scale * Math.sin(t)] as const;
function regionPath(r0: number, r1: number, a: number, b: number, scale = 38) {
  const count = Math.max(12, Math.ceil((b - a) * 48));
  const outer = Array.from({ length: count + 1 }, (_, i) => xy(r1, a + (b-a) * i / count, scale));
  const inner = Array.from({ length: count + 1 }, (_, i) => xy(r0, b - (b-a) * i / count, scale));
  return `M${[...outer, ...inner].map(p=>p.join(",")).join("L")}Z`;
}
function PolarGrid({ children }: { children: React.ReactNode }) {
  return <svg viewBox="0 0 340 340" role="img" aria-label="Polar diagram with radial circles and Cartesian axes" className="w-full max-w-[390px] rounded-xl border border-gold-400/15 bg-black/30">
    {[1,2,3,4].map(r => <circle key={r} cx="170" cy="170" r={r*38} fill="none" stroke="#7c745f" strokeOpacity=".4" strokeDasharray="3 6" />)}
    <path d="M14 170H326 M170 14V326" stroke="#a6a29a" strokeWidth="1.2" />
    <text x="314" y="160" fill="#d6c28b" fontSize="12">x</text><text x="181" y="20" fill="#d6c28b" fontSize="12">y</text>
    {children}
    <circle cx="170" cy="170" r="2.5" fill="#e1bd71" />
  </svg>;
}
function Slider({ label, value, min, max, step, onChange, suffix = "" }: { label: string; value: number; min: number; max: number; step: number; onChange: (v:number)=>void; suffix?: string }) {
  const id=useId();
  return <div className="space-y-2"><div className="flex justify-between gap-3 text-sm text-stone-300"><label htmlFor={id}>{label}</label><output htmlFor={id} className="font-mono text-gold-300">{fmt(value)}{suffix}</output></div><input id={id} type="range" min={min} max={max} step={step} value={value} onChange={e=>onChange(Number(e.target.value))} className="w-full accent-amber-400" /></div>;
}
function Card({ title, intro, children }: { title: string; intro: string; children: React.ReactNode }) {
  return <article className="panel min-w-0 rounded-2xl p-5 sm:p-7"><h3 className="serif text-2xl font-semibold text-stone-100">{title}</h3><p className="mt-3 text-sm leading-6 text-stone-400">{intro}</p>{children}</article>;
}
export function PolarRegionExplorer() {
  const [r0, setR0] = useState(1);
  const [r1, setR1] = useState(3);
  const [start, setStart] = useState(0);
  const [sweep, setSweep] = useState(90);
  const a = start*Math.PI/180, b=(start+sweep)*Math.PI/180;
  const mid=(a+b)/2, p=xy(r1,mid,38);
  const area = .5 * (r1*r1-r0*r0)*(b-a);
  return <Card title="Polar Region Explorer" intro="Slide the radial and angular bounds. The gold region is swept exactly once as each ray travels from its inner radius to its outer radius.">
    <div className="mt-6 grid items-center gap-6 md:grid-cols-[1fr_1fr]">
      <div className="mx-auto w-full max-w-[390px]"><PolarGrid>
        <path d={regionPath(r0,r1,a,b)} fill="#c8a55b" fillOpacity=".34" stroke="#e8bd6f" strokeWidth="2" />
        <line x1="170" y1="170" x2={p[0]} y2={p[1]} stroke="#fbdf9d" strokeWidth="2" strokeDasharray="5 4" />
        <circle cx={p[0]} cy={p[1]} r="4" fill="#f2d58d" />
      </PolarGrid></div>
      <div className="space-y-5">
        <Slider label="Inner radius" value={r0} min={0} max={r1-.25} step={.25} onChange={setR0} />
        <Slider label="Outer radius" value={r1} min={r0+.25} max={4} step={.25} onChange={setR1} />
        <Slider label="Starting ray" value={start} min={-180} max={180} step={15} suffix="°" onChange={setStart} />
        <Slider label="Angle swept" value={sweep} min={15} max={360} step={15} suffix="°" onChange={setSweep} />
        <div className="rounded-xl border border-gold-400/20 bg-black/20 p-4 text-sm text-stone-300">
          <p>Bounds (angles in radians)</p>
          <div className="my-2"><Formula block>{`(${start})\\pi/180\\le\\theta\\le(${start+sweep})\\pi/180,\\quad ${fmt(r0)}\\le r\\le ${fmt(r1)}`}</Formula></div>
          <p>Area: <strong className="text-gold-300">{fmt(area)} square units</strong></p>
          <p className="mt-1 text-xs text-stone-500">A = ½ (outer² − inner²) × Δθ, with Δθ measured in radians.</p>
        </div>
      </div>
    </div>
  </Card>;
}

export function PolarAreaElementExplorer() {
  const [r,setR] = useState(1.5);
  const [dr,setDr] = useState(.5);
  const [dt,setDt] = useState(20);
  const theta=Math.PI/6, delta=dt*Math.PI/180;
  const exact=(r*dr+dr*dr/2)*delta, linear=r*dr*delta, err=exact-linear;
  const scale=38;
  return <Card title="Polar Area Element Explorer" intro="A narrow annular sector has exact area ½[(r+Δr)²−r²]Δθ. Increase the distance r and compare the exact sector with the rectangular approximation rΔrΔθ.">
    <div className="mt-6 grid items-center gap-6 md:grid-cols-[1fr_1fr]">
      <div className="mx-auto w-full max-w-[390px]"><PolarGrid>
        <path d={regionPath(r,r+dr,theta,theta+delta,scale)} fill="#d6ad5e" fillOpacity=".5" stroke="#ffda8e" strokeWidth="2" />
        <line x1="170" y1="170" x2={xy(r+dr,theta,scale)[0]} y2={xy(r+dr,theta,scale)[1]} stroke="#e8c98b" strokeWidth="1.5" />
        <text x="182" y="187" fontSize="12" fill="#f2da9b">r</text>
      </PolarGrid><p className="mt-2 text-center text-xs text-stone-500">Shown at θ = 30°; Δθ is converted to radians before computing area.</p></div>
      <div className="space-y-5">
        <Slider label="Starting radius r" value={r} min={.25} max={3} step={.25} onChange={v=>{setR(v);setDr(d=>Math.min(d,4-v));}} />
        <Slider label="Radial width Δr" value={dr} min={.1} max={4-r} step={.05} onChange={setDr} />
        <Slider label="Angular width Δθ" value={dt} min={5} max={60} step={5} suffix="°" onChange={setDt} />
        <div className="rounded-xl border border-gold-400/20 bg-black/20 p-4 text-sm leading-7 text-stone-300" aria-live="polite">
          <p>Exact sector area: <strong className="text-gold-300">{fmt(exact,5)}</strong></p>
          <p>First-order approximation rΔrΔθ: <strong className="text-gold-300">{fmt(linear,5)}</strong></p>
          <p>Difference ½(Δr)²Δθ: {fmt(err,5)}</p>
          <p>Relative error (vs exact): {fmt(100*err/exact,2)}%</p>
          <div className="mt-2"><Formula block>{String.raw`\lim_{\Delta r\to 0}\frac{\Delta A}{\Delta r\,\Delta\theta}=r`}</Formula></div>
        </div>
      </div>
    </div>
  </Card>;
}

type Shape="disk"|"annulus"|"offset-x"|"upper-half";
export function CartesianToPolarConverter() {
  const [shape,setShape] = useState<Shape>("disk");
  const [R,setR]=useState(2);
  const [inner,setInner]=useState(.75);
  const desc: Record<Shape,{name:string;cart:string;polar:string;detail:string}> = {
    disk: {name:"Centered disk",cart:`x^2+y^2\\le${fmt(R*R)}`,polar:`0\\le r\\le${fmt(R)},\\quad0\\le\\theta\\le2\\pi`,detail:"One complete turn fills the entire disk."},
    annulus:{name:"Annulus",cart:`${fmt(inner*inner)}\\le x^2+y^2\\le${fmt(R*R)}`,polar:`${fmt(inner)}\\le r\\le${fmt(R)},\\quad0\\le\\theta\\le2\\pi`,detail:"Every ray enters at the inner circle and leaves at the outer one."},
    "offset-x":{name:"Right-hand offset disk",cart:`x^2+y^2\\le${fmt(R)}x`,polar:`0\\le r\\le${fmt(R)}\\cos\\theta,\\quad-\\pi/2\\le\\theta\\le\\pi/2`,detail:"Center (R/2,0), radius R/2. Only angles with cos θ ≥ 0 are valid."},
    "upper-half":{name:"Upper semicircle",cart:`x^2+y^2\\le${fmt(R*R)},\\quad y\\ge0`,polar:`0\\le r\\le${fmt(R)},\\quad0\\le\\theta\\le\\pi`,detail:"The positive y condition selects the upper half-plane."},
  };
  const radii=(t:number) => shape==="offset-x" ? Math.max(0,R*Math.cos(t)) : R;
  const a=shape==="offset-x"?-Math.PI/2:0, b=shape==="upper-half"||shape==="offset-x"?Math.PI:TAU;
  const start=a,end=shape==="offset-x"?Math.PI/2:b;
  const count=190;
  const outer=Array.from({length:count+1},(_,i)=>xy(radii(start+(end-start)*i/count),start+(end-start)*i/count,38));
  const innerPts=Array.from({length:count+1},(_,i)=>xy(shape==="annulus"?inner:0,end-(end-start)*i/count,38));
  const path=`M${[...outer,...innerPts].map(p=>p.join(",")).join("L")}Z`;
  return <Card title="Cartesian-to-Polar Converter" intro="Choose a Cartesian region and change its size. The corresponding inequalities, angular sweep, and graph update together.">
    <div className="mt-6 grid items-center gap-6 md:grid-cols-[1fr_1fr]">
      <div className="mx-auto w-full max-w-[390px]"><PolarGrid><path d={path} fill="#c8a55b" fillOpacity=".4" stroke="#e4bd70" strokeWidth="2" /></PolarGrid></div>
      <div className="space-y-5">
        <div><label htmlFor="polar-shape" className="mb-2 block text-sm text-stone-300">Cartesian region</label><select id="polar-shape" value={shape} onChange={e=>setShape(e.target.value as Shape)} className="w-full rounded-lg border border-gold-400/30 bg-neutral-900 p-3 text-sm text-stone-100">
          {(Object.keys(desc) as Shape[]).map(s=><option value={s} key={s}>{desc[s].name}</option>)}
        </select></div>
        <Slider label={shape==="offset-x"?"Circle coefficient R":"Outer radius R"} value={R} min={1} max={4} step={.25} onChange={v=>{setR(v);setInner(n=>Math.min(n,v-.25));}} />
        {shape==="annulus"&&<Slider label="Inner radius" value={inner} min={.25} max={R-.25} step={.25} onChange={setInner} />}
        <div className="rounded-xl border border-gold-400/20 bg-black/20 p-4 text-sm text-stone-400">
          <p className="font-semibold text-gold-300">Cartesian</p><div className="my-3"><Formula block>{desc[shape].cart}</Formula></div>
          <p className="font-semibold text-gold-300">Polar (r ≥ 0)</p><div className="my-3"><Formula block>{desc[shape].polar}</Formula></div>
          <p className="leading-6">{desc[shape].detail}</p>
        </div>
      </div>
    </div>
  </Card>;
}

/** Original diagrams for the seven worked examples. Independent of the interactive controllers. */
export function PolarExampleDiagram({ index }: { index: number }) {
  const bounds: {inner:number;outer:number;from:number;to:number;label:string;offset?:boolean}[] = [
    {inner:0,outer:3,from:0,to:TAU,label:"Disk r ≤ 3"},
    {inner:1,outer:3,from:Math.PI/6,to:Math.PI/2,label:"Annular sector from π/6 to π/2, radii 1 through 3"},
    {inner:0,outer:2,from:0,to:Math.PI,label:"Upper semicircle r ≤ 2"},
    {inner:0,outer:2,from:0,to:TAU,label:"Disk r ≤ 2"},
    {inner:0,outer:4,from:-Math.PI/2,to:Math.PI/2,label:"Offset disk centered at (2,0), radius 2",offset:true},
    {inner:0,outer:5,from:0,to:TAU,label:"Symmetric disk r ≤ 5"},
    {inner:0,outer:3,from:0,to:TAU,label:"Paraboloid circular base r ≤ 3"},
  ];
  const region=bounds[index];
  if (!region) return null;
  const sampleCount=150;
  const scale=region.outer > 4 ? 30 : 38;
  const outer=Array.from({length:sampleCount+1},(_,i)=>{
    const a=region.from+(region.to-region.from)*i/sampleCount;
    return xy(region.offset?4*Math.max(0,Math.cos(a)):region.outer,a,scale);
  });
  const inner=Array.from({length:sampleCount+1},(_,i)=>xy(region.inner,region.to-(region.to-region.from)*i/sampleCount,scale));
  return <figure className="mt-4 flex flex-col items-center rounded-xl border border-gold-400/15 bg-black/20 p-3">
    <div className="w-full max-w-[240px]"><PolarGrid>
      <path d={`M${[...outer,...inner].map(p=>p.join(",")).join("L")}Z`} fill="#d2af64" fillOpacity=".3" stroke="#e1bf77" strokeWidth="2" />
    </PolarGrid></div>
    <figcaption className="mt-2 text-center text-xs text-stone-400">Region: {region.label}. Shaded area indicates the integration domain, not the surface height.</figcaption>
  </figure>;
}
