"use client";

import { useId, useState } from "react";
import { Math as Formula } from "@/components/math";

const fmt = (n: number, digits = 3) => Number(n.toFixed(digits)).toString();
function Control({ label, value, min, max, step = 1, onChange }: {label:string;value:number;min:number;max:number;step?:number;onChange:(n:number)=>void}) {
  const id=useId();
  return <div className="space-y-2"><div className="flex justify-between gap-3 text-sm text-stone-300"><label htmlFor={id}>{label}</label><output htmlFor={id} className="font-mono text-gold-300">{fmt(value)}</output></div><input id={id} className="w-full accent-amber-400" type="range" min={min} max={max} step={step} value={value} onChange={e=>onChange(Number(e.target.value))}/></div>;
}
function Frame({ title, description, children }: {title:string;description:string;children:React.ReactNode}) {
  return <article className="panel min-w-0 rounded-2xl p-5 sm:p-7"><h3 className="serif text-2xl font-semibold">{title}</h3><p className="mt-2 text-sm leading-6 text-stone-400">{description}</p>{children}</article>;
}
// Oblique projection of local (u,v,z) for a legible, dependency-free surface-patch diagram.
const pt = (x:number,y:number,z:number) => `${145+31*x-18*y},${233-12*x-17*y-24*z}`;
function polygon(points:Array<[number,number,number]>) {return points.map(v=>pt(...v)).join(" ");}
export function SurfaceTiltExplorer() {
  const [a,setA]=useState(1), [b,setB]=useState(2), [width,setWidth]=useState(2), [height,setHeight]=useState(2);
  const [plane,setPlane]=useState<"xy"|"xz"|"yz">("xy");
  const tilt=Math.sqrt(1+a*a+b*b), shadow=width*height;
  const corners: Array<[number,number]>=[[0,0],[width,0],[width,height],[0,height]];
  const projected=corners.map(([x,y])=>[x,y,0] as [number,number,number]);
  const diagramHeight=Math.max(1,a*width+b*height);
  const lifted=corners.map(([x,y])=>[x,y,4*(a*x+b*y)/diagramHeight] as [number,number,number]);
  const f=plane==="xy"?"f":plane==="xz"?"g":"h";
  const formula=plane==="xy"?`z=${a}x+${b}y`:plane==="xz"?`y=${a}x+${b}z`:`x=${a}y+${b}z`;
  const integrand=`\\sqrt{1+${f}_{${plane[0]}}^2+${f}_{${plane[1]}}^2}=\\sqrt{${1+a*a+b*b}}`;
  return <Frame title="Projection & Tilt Explorer" description="Choose which coordinate is dependent. Change two slopes and the shadow dimensions; compare the gold surface patch to its dashed projected rectangle. Diagram uses local oblique coordinates for every projection choice.">
    <div className="mt-5 grid items-center gap-7 lg:grid-cols-[1fr_1fr]">
      <div><svg viewBox="0 0 380 300" role="img" aria-label={`Oblique diagram: gold slanted surface over a dashed ${plane}-plane rectangle`} className="w-full rounded-xl border border-gold-400/15 bg-black/30">
        <path d={`M${pt(0,0,0)} L${pt(6,0,0)} M${pt(0,0,0)} L${pt(0,6,0)} M${pt(0,0,0)} L${pt(0,0,3)}`} stroke="#77736a" strokeWidth="1.4" />
        <polygon points={polygon(projected)} fill="#8f8a7b" fillOpacity=".12" stroke="#aaa18a" strokeDasharray="5 4" strokeWidth="2" />
        {projected.map((v,i)=><path key={i} d={`M${pt(...v)} L${pt(...lifted[i])}`} stroke="#e1bd71" strokeOpacity=".6" strokeDasharray="4 5" />)}
        <polygon points={polygon(lifted)} fill="#d5aa5b" fillOpacity=".42" stroke="#f4d18c" strokeWidth="2" />
        <text x="272" y="230" fontSize="13" fill="#e4cf9c">{plane[0]}</text><text x="34" y="147" fontSize="13" fill="#e4cf9c">{plane[1]}</text><text x="159" y="128" fontSize="13" fill="#e4cf9c">dependent</text>
      </svg><p className="mt-2 text-xs text-stone-500">Gold = surface; dashed gray = shadow; vertical dashed segments show displacement from the chosen projection plane.</p></div>
      <div className="space-y-4">
        <fieldset><legend className="mb-2 text-sm text-stone-300">Project onto</legend><div className="flex flex-wrap gap-2">{(["xy","xz","yz"] as const).map(v=><button type="button" key={v} onClick={()=>setPlane(v)} aria-pressed={v===plane} className={`rounded-full border px-4 py-2 text-xs font-semibold ${v===plane?"border-gold-400 bg-gold-400/15 text-gold-300":"border-white/15 text-stone-400"}`}>{v}-plane</button>)}</div></fieldset>
        <Control label="First partial derivative" value={a} min={0} max={3} step={.5} onChange={setA}/>
        <Control label="Second partial derivative" value={b} min={0} max={3} step={.5} onChange={setB}/>
        <Control label="Projected width" value={width} min={1} max={4} onChange={setWidth}/>
        <Control label="Projected height" value={height} min={1} max={4} onChange={setHeight}/>
        <div className="rounded-xl border border-gold-400/20 bg-black/25 p-4 text-sm leading-7 text-stone-300" aria-live="polite"><Formula block>{formula}</Formula><Formula block>{integrand}</Formula>
          <p>Shadow: <strong className="text-gold-300">{fmt(shadow)}</strong> square units</p><p>Tilt factor: <strong className="text-gold-300">{fmt(tilt)}</strong></p><p>Surface area: <strong className="text-gold-300">{fmt(shadow*tilt)}</strong> square units</p>
          <p className="mt-1 text-xs text-stone-500">Changing the height&apos;s constant term would move the patch but leave its area unchanged.</p>
        </div>
      </div>
    </div>
  </Frame>;
}
export function RadialSurfaceAreaExplorer() {
  const [R,setR]=useState(2),[c,setC]=useState(1);
  const Q=4*c*c, K=1+Q*R*R, area=2*Math.PI/(3*Q)*(Math.pow(K,1.5)-1), shadow=Math.PI*R*R;
  return <Frame title="Curved Surface & Polar Area Explorer" description="Choose the coefficient and radius of a paraboloid z=c(x²+y²). Compare the circular shadow with the enlarged curved area; the displayed result is evaluated from the exact antiderivative.">
    <div className="mt-5 grid items-center gap-7 lg:grid-cols-[1fr_1fr]">
      <div><svg viewBox="0 0 360 245" role="img" aria-label="Circle projection at left and paraboloid radial height profile at right" className="w-full rounded-xl border border-gold-400/15 bg-black/30">
        <circle cx="83" cy="109" r="53" fill="#d4ac61" fillOpacity=".24" stroke="#f0c976" strokeWidth="2"/><path d="M25 109H140 M83 51V166" stroke="#999181" strokeWidth="1" strokeDasharray="4 4"/><text x="49" y="187" fill="#c8c0ae" fontSize="12">disk D</text>
        <path d="M175 200H330 M183 208V50" stroke="#aaa18a" strokeWidth="1.2"/><path d={"M"+Array.from({length:40},(_,i)=>{const t=i/39;return `${183+139*t},${200-120*t*t}`}).join("L")} stroke="#ecc478" strokeWidth="3" fill="none"/><path d="M183 200H322" stroke="#d1b478" strokeDasharray="4 4"/><text x="216" y="225" fill="#c8c0ae" fontSize="11">radius r</text><text x="184" y="36" fill="#c8c0ae" fontSize="11">height z</text>
      </svg><p className="mt-2 text-xs text-stone-500">The radial cross section rises quadratically; its derivative makes the surface area exceed the disk area.</p></div>
      <div className="space-y-5"><Control label="Radius R" value={R} min={1} max={5} onChange={setR}/><Control label="Coefficient c" value={c} min={.5} max={3} step={.5} onChange={setC}/>
        <div className="rounded-xl border border-gold-400/20 bg-black/25 p-4 text-sm leading-7 text-stone-300" aria-live="polite">
          <Formula block>{`A=2\\pi\\int_0^{${R}}r\\sqrt{1+${fmt(Q)}r^2}\\,dr`}</Formula>
          <Formula block>{`=\\frac{2\\pi}{${fmt(3*Q)}}\\left[(${fmt(K)})^{3/2}-1\\right]`}</Formula>
          <p>Projected area: <strong className="text-gold-300">{fmt(shadow)} square units</strong></p>
          <p>Curved area: <strong className="text-gold-300">{fmt(area)} square units</strong></p>
          <p>Area ÷ shadow: <strong className="text-gold-300">{fmt(area/shadow)}</strong></p>
        </div>
      </div>
    </div>
  </Frame>;
}
export function SurfaceExampleDiagram({index}:{index:number}) {
  const triangular=index===0;
  const ring=index===6;
  return <div className="mt-5 max-w-[280px]"><svg viewBox="0 0 260 210" className="w-full rounded-xl border border-gold-400/15 bg-black/25" role="img" aria-label={triangular?"First-octant plane projected onto a triangle with x and y intercepts":ring?"Annular projected domain between concentric circles":"Projected disk or rectangle for the surface-area example"}>
    <path d="M23 177H237 M130 195V20" stroke="#777568" strokeWidth="1.2"/><text x="231" y="168" fontSize="12" fill="#d6c28b">x</text><text x="137" y="28" fontSize="12" fill="#d6c28b">y</text>
    {triangular?<polygon points="130,177 215,177 130,47" fill="#bca05f" fillOpacity=".42" stroke="#f2ce84" strokeWidth="2"/>:ring?<><circle cx="130" cy="105" r="70" stroke="#e5bb6a" strokeWidth="2" fill="#c7a057" fillOpacity=".32"/><circle cx="130" cy="105" r="28" fill="#141310" stroke="#e5bb6a" strokeWidth="2"/></>:index===1||index===4?<rect x="130" y="60" width="85" height="117" stroke="#f2ce84" strokeWidth="2" fill="#bca05f" fillOpacity=".42"/>:<circle cx="130" cy="105" r="69" stroke="#f2ce84" strokeWidth="2" fill="#bca05f" fillOpacity=".42"/>}
    <text x="12" y="202" fill="#8f8b80" fontSize="10">Projected region (schematic)</text>
  </svg></div>;
}
