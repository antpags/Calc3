"use client";

import { useId, useState } from "react";
import { Math as Formula } from "@/components/math";

const fmt = (n: number, digits = 3) => Number(n.toFixed(digits)).toString();
function Control({ label, value, min, max, step = 1, onChange }: { label: string; value: number; min: number; max: number; step?: number; onChange: (n: number) => void }) {
  const id = useId();
  return <div className="space-y-2"><div className="flex justify-between gap-3 text-sm text-stone-300"><label htmlFor={id}>{label}</label><output htmlFor={id} className="font-mono text-gold-300">{fmt(value)}</output></div><input id={id} className="w-full accent-amber-400" type="range" min={min} max={max} step={step} value={value} onChange={e => onChange(Number(e.target.value))}/></div>;
}
function Frame({ title, description, children }: { title: string; description: string; children: React.ReactNode }) {
  return <article className="panel min-w-0 rounded-2xl p-5 sm:p-7"><h3 className="serif text-2xl font-semibold">{title}</h3><p className="mt-2 text-sm leading-7 text-stone-400">{description}</p>{children}</article>;
}

/** A true affine map of a unit square, displaying the transformed grid and exact area. */
export function JacobianGridExplorer() {
  const [a,setA]=useState(2),[b,setB]=useState(1),[c,setC]=useState(0),[d,setD]=useState(2);
  const det=a*d-b*c;
  const map=(u:number,v:number): [number,number]=>[a*u+b*v,c*u+d*v];
  const pts=[[0,0],[1,0],[1,1],[0,1]] as const;
  const coords=pts.map(([u,v])=>map(u,v));
  const scale=22,ox=169,oy=167;
  const screen=([x,y]:readonly number[])=>`${fmt(ox+scale*x,2)},${fmt(oy-scale*y,2)}`;
  const polygon=coords.map(screen).join(" ");
  return <Frame title="Jacobian grid transformer" description="Change the four entries of a 2×2 linear transformation. Watch a unit square and its internal grid deform into a parallelogram. The signed determinant tracks orientation; its absolute value measures area, even when the shape flips.">
    <div className="mt-6 grid gap-7 lg:grid-cols-2">
      <svg viewBox="0 0 340 335" className="w-full rounded-xl border border-gold-400/15 bg-black/30" role="img" aria-label={`Image of the unit square under x=${a}u+(${b})v, y=${c}u+(${d})v, with determinant ${det} and exact area ${Math.abs(det)}`}>
        <path d="M14 167 H327 M169 12 V319" stroke="#948879" strokeDasharray="4 5"/>
        <text x="314" y="157" fill="#e8ce94" fontSize="13">x</text><text x="177" y="19" fill="#e8ce94" fontSize="13">y</text>
        <polygon points={polygon} fill="#c8a057" fillOpacity=".24" stroke="#f4d9a0" strokeWidth="2"/>
        {Array.from({length:5},(_,i)=>i/4).map(t=><g key={t} stroke="#f1c47c" strokeOpacity=".48"><line x1={ox+scale*map(t,0)[0]} y1={oy-scale*map(t,0)[1]} x2={ox+scale*map(t,1)[0]} y2={oy-scale*map(t,1)[1]}/><line x1={ox+scale*map(0,t)[0]} y1={oy-scale*map(0,t)[1]} x2={ox+scale*map(1,t)[0]} y2={oy-scale*map(1,t)[1]}/></g>)}
        {coords.map((p,i)=><g key={i}><circle cx={ox+scale*p[0]} cy={oy-scale*p[1]} r="3" fill="#ffe4aa"/><text x={ox+scale*p[0]+5} y={oy-scale*p[1]-7} fontSize="10" fill="#e4ca95">{["O","e₁","e₁+e₂","e₂"][i]}</text></g>)}
        <text x="16" y="317" fill="#af9f7b" fontSize="11">Golden grid = image of a unit square</text>
      </svg>
      <div className="space-y-4"><div className="grid grid-cols-2 gap-x-5 gap-y-4"><Control label="x: u coefficient a" value={a} min={-3} max={3} onChange={setA}/><Control label="x: v coefficient b" value={b} min={-3} max={3} onChange={setB}/><Control label="y: u coefficient c" value={c} min={-3} max={3} onChange={setC}/><Control label="y: v coefficient d" value={d} min={-3} max={3} onChange={setD}/></div>
        <div aria-live="polite" className="rounded-xl border border-gold-400/20 bg-black/25 p-4 text-sm leading-7 text-stone-300"><div className="overflow-x-auto"><Formula block>{String.raw`DT=\begin{bmatrix}${a}&${b}\\${c}&${d}\end{bmatrix},\quad\det DT=${det}`}</Formula></div><p>Signed determinant: <strong className="text-gold-300">{det}</strong></p><p>Image area of unit square: <strong className="text-gold-300">{Math.abs(det)}</strong> square units</p><p>Orientation: <strong>{det>0?"preserved":det<0?"reversed":"collapsed / singular"}</strong>.</p><p className="text-xs text-stone-500">{det===0?"The image collapses onto a line or point. This mapping cannot serve as an invertible two-dimensional substitution.":"The image is a parallelogram. Its area is the absolute determinant, not its signed value."}</p></div>
      </div>
    </div>
  </Frame>;
}

/** S=[1,3]×[1,2] mapped to first-quadrant region between xy levels and rays. */
export function CurvedRegionExplorer() {
  const [n,setN]=useState(8),[mode,setMode]=useState<"area"|"moment">("moment");
  const x=(u:number,v:number)=>Math.sqrt(u/v),y=(u:number,v:number)=>Math.sqrt(u*v);
  const ox=38,oy=284,k=85;
  const point=(u:number,v:number)=>`${fmt(ox+k*x(u,v),2)},${fmt(oy-k*y(u,v),2)}`;
  const curve=(pts:[number,number][])=>"M"+pts.map(([u,v])=>point(u,v)).join(" L");
  const samples=Array.from({length:51},(_,i)=>i/50);
  const border=[...samples.map(t=>[1+2*t,1] as [number,number]),...samples.map(t=>[3,1+t] as [number,number]),...samples.map(t=>[3-2*t,2] as [number,number]),...samples.map(t=>[1,2-t] as [number,number])];
  const sum=Array.from({length:n},(_,i)=>Array.from({length:n},(_,j)=>{
    const u=1+2*(i+.5)/n,v=1+(j+.5)/n;
    return (mode==="moment"?u/v:1)/(2*v)*(2/n)*(1/n);
  }).reduce((a,b)=>a+b,0)).reduce((a,b)=>a+b,0);
  const exact=mode==="moment"?1:Math.log(2);
  return <Frame title="Curved-region substitution explorer" description="The first-quadrant region bounded by xy=1,3 and y=x,2x is a rectangle 1≤u≤3, 1≤v≤2 under u=xy and v=y/x. See the exact curved image and compare midpoint Riemann sums with the transformed integral.">
    <div className="mt-6 grid gap-7 lg:grid-cols-2">
      <svg viewBox="0 0 355 327" className="w-full rounded-xl border border-gold-400/15 bg-black/30" role="img" aria-label="Curved image region between xy equals 1 and 3 and y equals x and 2x, with a grid in transformed coordinates">
        <path d="M15 284 H340 M38 315 V15" stroke="#918676" strokeDasharray="4 5"/><text x="332" y="276" fontSize="13" fill="#e7c98f">x</text><text x="46" y="18" fontSize="13" fill="#e7c98f">y</text>
        <path d={curve(border)+" Z"} fill="#c49c56" fillOpacity=".24" stroke="#f4d4a0" strokeWidth="2"/>
        {Array.from({length:n+1},(_,i)=>i/n).map(t=><g key={t} fill="none" stroke="#f1c27c" strokeOpacity=".3"><path d={curve(samples.map(s=>[1+2*t,1+s]))}/><path d={curve(samples.map(s=>[1+2*s,1+t]))}/></g>)}
        <text x="17" y="313" fill="#b6a987" fontSize="11">Images of u = const &amp; v = const</text>
      </svg>
      <div className="space-y-5"><fieldset><legend className="mb-2 text-sm text-stone-300">Integrand on original region</legend><div className="flex flex-wrap gap-2"><button type="button" aria-pressed={mode==="area"} onClick={()=>setMode("area")} className={`rounded-lg border px-3 py-2 text-xs font-semibold ${mode==="area"?"border-gold-400 bg-gold-400/15 text-gold-300":"border-white/15 text-stone-400"}`}>1 (area)</button><button type="button" aria-pressed={mode==="moment"} onClick={()=>setMode("moment")} className={`rounded-lg border px-3 py-2 text-xs font-semibold ${mode==="moment"?"border-gold-400 bg-gold-400/15 text-gold-300":"border-white/15 text-stone-400"}`}>x² (moment)</button></div></fieldset>
        <Control label="Midpoint subdivisions per axis" value={n} min={2} max={36} onChange={setN}/>
        <div aria-live="polite" className="rounded-xl border border-gold-400/20 bg-black/25 p-4 text-sm leading-7 text-stone-300"><div className="overflow-x-auto"><Formula block>{mode==="area"?String.raw`\int_1^3\int_1^2\frac1{2v}\,dv\,du=\ln2`:String.raw`\int_1^3\int_1^2\frac{u}{2v^2}\,dv\,du=1`}</Formula></div><p>Exact value: <strong className="text-gold-300">{fmt(exact,6)}</strong></p><p>{n}×{n} midpoint estimate: <strong className="text-gold-300">{fmt(sum,6)}</strong></p><p>Absolute error: <strong className="text-gold-300">{fmt(Math.abs(exact-sum),6)}</strong></p><p className="text-xs text-stone-500">Use |∂(x,y)/∂(u,v)|=1/(2v); multiplying by x²=u/v gives u/(2v²). Each grid cell has size (2/n)×(1/n).</p></div>
      </div>
    </div>
  </Frame>;
}
