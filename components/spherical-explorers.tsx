"use client";

import { useId, useState } from "react";
import { Math as Formula } from "@/components/math";

const fmt = (value: number, digits = 3) => Number(value.toFixed(digits)).toString();
const rad = (degrees: number) => degrees * Math.PI / 180;
function Slider({label,value,min,max,step=1,onChange}: {label:string;value:number;min:number;max:number;step?:number;onChange:(value:number)=>void}) {
  const id=useId();
  return <div className="space-y-2"><div className="flex items-center justify-between gap-3 text-sm text-stone-300"><label htmlFor={id}>{label}</label><output htmlFor={id} className="font-mono text-gold-300">{fmt(value)}</output></div><input id={id} type="range" min={min} max={max} step={step} value={value} onChange={e=>onChange(Number(e.target.value))} className="w-full accent-amber-400"/></div>;
}
function Frame({title,description,children}:{title:string;description:string;children:React.ReactNode}) {
  return <article className="panel min-w-0 rounded-2xl p-5 sm:p-7"><h3 className="serif text-2xl font-semibold">{title}</h3><p className="mt-2 text-sm leading-7 text-stone-400">{description}</p>{children}</article>;
}

/** Orthogonal projections give an exact geometrical explanation of Stewart's angle convention. */
export function SphericalAngleExplorer() {
  const [rho,setRho]=useState(3),[theta,setTheta]=useState(40),[phi,setPhi]=useState(55);
  const projected=rho*Math.sin(rad(phi)),z=rho*Math.cos(rad(phi));
  const x=projected*Math.cos(rad(theta)),y=projected*Math.sin(rad(theta));
  const p=rad(phi),t=rad(theta),originX=182,originY=166,scale=42;
  const meridianX=originX+scale*projected,meridianY=originY-scale*z;
  const topX=182+scale*x,topY=166-scale*y;
  return <Frame title="Spherical angle & coordinate explorer" description="Drag the distance, azimuth and inclination. The left panel shows the plane through the z-axis and the point; the right shows its xy-projection. φ is measured downward from +z (not upward from xy).">
    <div className="mt-6 grid gap-7 lg:grid-cols-2 lg:items-start">
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
        <svg viewBox="0 0 360 330" role="img" aria-label={`Meridian slice: distance ${fmt(rho)}, inclination ${phi} degrees from positive z, projected radius ${fmt(projected)}, height ${fmt(z)}`} className="w-full rounded-xl border border-gold-400/15 bg-black/30">
          <path d="M22 166 H336 M182 14 V305" stroke="#948879" strokeWidth="1" strokeDasharray="4 5"/>
          <circle cx={originX} cy={originY} r={scale*rho} fill="none" stroke="#ad8c57" strokeDasharray="3 5" opacity=".5"/>
          <path d={`M${originX} ${originY} L${meridianX} ${meridianY} L${meridianX} ${originY}`} fill="#d9ac62" fillOpacity=".14" stroke="#f4d9a0" strokeWidth="2"/>
          <circle cx={meridianX} cy={meridianY} r="5" fill="#ffe3aa"/>
          <path d={`M182 132 A34 34 0 ${phi>180?1:0} 1 ${182+34*Math.sin(p)} ${166-34*Math.cos(p)}`} stroke="#f1bb66" strokeWidth="2" fill="none"/>
          <text x="188" y="26" fontSize="13" fill="#f0d59c">z (+)</text><text x="303" y="154" fontSize="13" fill="#f0d59c">r</text><text x="201" y="144" fontSize="13" fill="#f0d59c">φ</text><text x="20" y="312" fontSize="12" fill="#bba879">Meridian: radial tilt from +z</text>
        </svg>
        <svg viewBox="0 0 360 330" role="img" aria-label={`Top view: theta ${theta} degrees around the z-axis; Cartesian xy projection (${fmt(x)}, ${fmt(y)})`} className="w-full rounded-xl border border-gold-400/15 bg-black/30">
          <path d="M22 166 H336 M182 14 V310" stroke="#948879" strokeWidth="1" strokeDasharray="4 5"/>
          <circle cx="182" cy="166" r={scale*projected} fill="none" stroke="#ad8c57" strokeDasharray="3 5" opacity=".5"/>
          <path d={`M182 166 L${topX} ${topY}`} stroke="#f4d9a0" strokeWidth="3"/>
          <circle cx={topX} cy={topY} r="5" fill="#ffe3aa"/>
          <path d={`M216 166 A34 34 0 ${theta>180?1:0} 0 ${182+34*Math.cos(t)} ${166-34*Math.sin(t)}`} stroke="#f1bb66" strokeWidth="2" fill="none"/>
          <text x="321" y="156" fontSize="13" fill="#f0d59c">x</text><text x="191" y="22" fontSize="13" fill="#f0d59c">y</text><text x="220" y="152" fontSize="13" fill="#f0d59c">θ</text><text x="24" y="312" fontSize="12" fill="#bba879">Top view: azimuth in xy-plane</text>
        </svg>
      </div>
      <div className="space-y-5"><Slider label="Distance ρ" value={rho} min={1} max={3} step={0.25} onChange={setRho}/><Slider label="Azimuth θ (degrees)" value={theta} min={0} max={360} step={5} onChange={setTheta}/><Slider label="Inclination φ (degrees)" value={phi} min={0} max={180} step={5} onChange={setPhi}/>
        <div aria-live="polite" className="rounded-xl border border-gold-400/20 bg-black/25 p-4 text-sm leading-7 text-stone-300"><p><strong className="text-gold-300">Point:</strong> ({fmt(x)}, {fmt(y)}, {fmt(z)})</p><p>Cylindrical radius: <strong className="text-gold-300">{fmt(projected)}</strong> = ρ sinφ</p><p>Height: <strong className="text-gold-300">{fmt(z)}</strong> = ρ cosφ</p><div className="overflow-x-auto"><Formula block>{String.raw`\rho^2=x^2+y^2+z^2,\qquad r=\rho\sin\phi`}</Formula></div><p className="text-xs text-stone-500">θ={theta}°; φ={phi}°. At the poles (φ=0° or 180°), the xy-projection collapses to the origin and θ does not uniquely identify the point.</p></div>
      </div>
    </div>
  </Frame>;
}

type Preset="ball"|"upper"|"cone"|"octant";
const labels:Record<Preset,string>={ball:"Full ball",upper:"Upper hemisphere",cone:"Above 45° cone",octant:"First-octant ball"};
/** Numerically integrates the correct spherical Jacobian over angular sectors. */
export function SphericalVolumeExplorer() {
  const [preset,setPreset]=useState<Preset>("ball"),[R,setR]=useState(3),[n,setN]=useState(8);
  const thetaSpan=preset==="octant"?Math.PI/2:2*Math.PI;
  const phiSpan=preset==="upper"||preset==="octant"?Math.PI/2:preset==="cone"?Math.PI/4:Math.PI;
  const radial=R**3/3;
  const exact=thetaSpan*(1-Math.cos(phiSpan))*radial;
  const dphi=phiSpan/n;
  const approximate=thetaSpan*radial*dphi*Array.from({length:n},(_,i)=>Math.sin((i+.5)*dphi)).reduce((a,b)=>a+b,0);
  const ox=172,oy=161,scale=117/R;
  const arc=Array.from({length:90},(_,i)=>{
    const phi=phiSpan*i/89;return [ox+scale*R*Math.sin(phi),oy-scale*R*Math.cos(phi)];
  });
  const shaded=`M${ox} ${oy} `+arc.map(([x,y])=>`L${fmt(x,2)} ${fmt(y,2)}`).join(" ")+" Z";
  const outer=String.raw`\int_0^{${preset==="octant"?String.raw`\pi/2`:String.raw`2\pi`}}\!\int_0^{${preset==="ball"?String.raw`\pi`:preset==="cone"?String.raw`\pi/4`:String.raw`\pi/2`}}\!\int_0^{${R}}\rho^2\sin\phi\,d\rho\,d\phi\,d\theta`;
  return <Frame title="Spherical sectors & Jacobian volume" description="Choose a solid, adjust its radius, and approximate the polar-angle accumulation by midpoint sectors. The exact integral and numerical result update together; the weighting sinφ is essential near the poles.">
    <div className="mt-6 grid gap-7 lg:grid-cols-2 lg:items-center"><svg viewBox="0 0 352 332" role="img" aria-label={`${labels[preset]} meridian projection with inclination from 0 to ${fmt(phiSpan*180/Math.PI)} degrees. Note that the first octant also restricts azimuth.`} className="w-full rounded-xl border border-gold-400/15 bg-black/30">
      <path d="M18 161 H333 M172 12 V313" stroke="#93826e" strokeDasharray="4 4"/>
      <circle cx={ox} cy={oy} r="117" stroke="#e4bd75" strokeDasharray="4 5" fill="none" opacity=".35"/>
      <path d={shaded} fill="#d9ac62" fillOpacity=".27" stroke="#f7d69a" strokeWidth="2"/>
      {Array.from({length:n+1},(_,i)=>{const a=phiSpan*i/n;return <path key={i} d={`M${ox} ${oy} L${fmt(ox+117*Math.sin(a),2)} ${fmt(oy-117*Math.cos(a),2)}`} stroke="#ebc782" strokeOpacity=".4"/>;})}
      <text x="181" y="24" fill="#f1d499" fontSize="13">+z (φ=0°)</text><text x="285" y="152" fill="#f1d499" fontSize="13">r</text><text x="14" y="322" fill="#b4aa95" fontSize="12">Meridian slice; θ rotates it in 3D</text>
    </svg>
      <div className="space-y-4"><fieldset><legend className="mb-2 text-sm text-stone-300">Solid</legend><div className="grid grid-cols-2 gap-2">{(Object.keys(labels) as Preset[]).map(key=><button key={key} type="button" aria-pressed={preset===key} onClick={()=>setPreset(key)} className={`rounded-lg border px-3 py-2 text-xs font-semibold ${preset===key?"border-gold-400 bg-gold-400/15 text-gold-300":"border-white/15 text-stone-400 hover:border-gold-400/40"}`}>{labels[key]}</button>)}</div></fieldset><Slider label="Sphere radius R" min={1} max={6} step={0.5} value={R} onChange={setR}/><Slider label="Polar midpoint sectors n" min={2} max={40} value={n} onChange={setN}/>
        <div aria-live="polite" className="rounded-xl border border-gold-400/20 bg-black/25 p-4 text-sm leading-7 text-stone-300"><div className="overflow-x-auto"><Formula block>{String.raw`V=`+outer}</Formula></div><p>Exact volume: <strong className="text-gold-300">{fmt(exact)}</strong></p><p>Midpoint sector estimate: <strong className="text-gold-300">{fmt(approximate)}</strong></p><p>Absolute error: <strong className="text-gold-300">{fmt(Math.abs(exact-approximate))}</strong></p><p className="text-xs text-stone-500">Numerical sum: (Δφ) Σ sin(φ midpoint) × (θ-span) × R³/3. This is a meridian cross-section; azimuth is restricted to 0–90° for the first octant.</p></div>
      </div>
    </div>
  </Frame>;
}
