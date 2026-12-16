"use client";

import { useId, useState } from "react";
import { Math as Formula } from "@/components/math";

const fmt = (value: number, places = 3) => Number(value.toFixed(places)).toString();
function Range({label, value, min, max, step = 1, onChange}:{label:string;value:number;min:number;max:number;step?:number;onChange:(n:number)=>void}) {
  const id=useId();
  return <div className="space-y-2"><div className="flex justify-between gap-3 text-sm text-stone-300"><label htmlFor={id}>{label}</label><output htmlFor={id} className="font-mono text-gold-300">{fmt(value)}</output></div><input id={id} type="range" min={min} max={max} step={step} value={value} onChange={event=>onChange(Number(event.target.value))} className="w-full accent-amber-400" /></div>;
}
function Frame({title, description, children}:{title:string;description:string;children:React.ReactNode}) {
  return <article className="panel min-w-0 rounded-2xl p-5 sm:p-7"><h3 className="serif text-2xl font-semibold">{title}</h3><p className="mt-2 text-sm leading-6 text-stone-400">{description}</p>{children}</article>;
}
const iso=(x:number,y:number,z:number):[number,number]=>[150+30*x-20*y,245-12*x-18*y-32*z];
const pts=(vertices:Array<[number,number,number]>)=>vertices.map(v=>iso(...v).join(",")).join(" ");
export function VolumeBoxExplorer() {
  const [a,setA]=useState(3),[b,setB]=useState(2),[c,setC]=useState(2),[nx,setNx]=useState(3),[ny,setNy]=useState(2),[nz,setNz]=useState(2);
  const cellVolume=a*b*c/(nx*ny*nz),volume=a*b*c;
  const cells=Array.from({length:nx*ny*nz},(_,i)=>{
    const x=i%nx, y=Math.floor(i/nx)%ny,z=Math.floor(i/(nx*ny));
    return {x,y,z};
  });
  return <Frame title="Riemann Box Explorer" description="Partition a rectangular solid into tiny cells. Each cell contributes its sampled value times ΔV; for f=1, the exact triple integral equals the box's volume.">
    <div className="mt-6 grid gap-7 lg:grid-cols-2 lg:items-center">
      <div><svg viewBox="0 0 360 290" role="img" aria-label={`Partition of a ${a} by ${b} by ${c} box into ${nx} by ${ny} by ${nz} rectangular cells`} className="w-full rounded-xl border border-gold-400/15 bg-black/30">
        <polygon points={pts([[0,0,0],[a,0,0],[a,b,0],[0,b,0]])} fill="#bca367" fillOpacity=".10" stroke="#867b63" />
        {cells.map(({x,y,z})=>{
          const x0=x*a/nx,x1=(x+1)*a/nx,y0=y*b/ny,y1=(y+1)*b/ny,z0=z*c/nz,z1=(z+1)*c/nz;
          return <g key={`${x}-${y}-${z}`} stroke="#d4ac61" strokeWidth=".6">
            <polygon points={pts([[x0,y0,z1],[x1,y0,z1],[x1,y1,z1],[x0,y1,z1]])} fill="#e9c779" fillOpacity={.16+.22*(z+1)/nz} />
            <polygon points={pts([[x1,y0,z0],[x1,y1,z0],[x1,y1,z1],[x1,y0,z1]])} fill="#c8a35d" fillOpacity=".16" />
            <polygon points={pts([[x0,y1,z0],[x1,y1,z0],[x1,y1,z1],[x0,y1,z1]])} fill="#e9c779" fillOpacity=".12" />
          </g>;
        })}
        <path d={`M${iso(0,0,0).join(' ')}L${iso(4.5,0,0).join(' ')}M${iso(0,0,0).join(' ')}L${iso(0,4,0).join(' ')}M${iso(0,0,0).join(' ')}L${iso(0,0,3.5).join(' ')}`} fill="none" stroke="#aba18a" strokeWidth="1.5" />
        <text x="289" y="207" fill="#e0be78" fontSize="14">x</text><text x="45" y="179" fill="#e0be78" fontSize="14">y</text><text x="158" y="123" fill="#e0be78" fontSize="14">z</text>
      </svg><p className="mt-2 text-xs text-stone-500">Oblique schematic, not to scale; all cell counts change with the sliders.</p></div>
      <div className="space-y-4"><div className="grid grid-cols-2 gap-x-5 gap-y-4"><Range label="x length" value={a} min={1} max={4} onChange={setA}/><Range label="x slices" value={nx} min={1} max={5} onChange={setNx}/><Range label="y length" value={b} min={1} max={4} onChange={setB}/><Range label="y slices" value={ny} min={1} max={5} onChange={setNy}/><Range label="z length" value={c} min={1} max={3} onChange={setC}/><Range label="z slices" value={nz} min={1} max={4} onChange={setNz}/></div>
        <div className="rounded-xl border border-gold-400/20 bg-black/25 p-4 text-sm leading-7 text-stone-300" aria-live="polite"><Formula block>{`\Delta V=\frac{${a}}{${nx}}\cdot\frac{${b}}{${ny}}\cdot\frac{${c}}{${nz}}=${fmt(cellVolume)}`}</Formula><Formula block>{`\iiint_B1\,dV=${nx*ny*nz}\Delta V=${volume}`}</Formula><p>Cells: <strong className="text-gold-300">{cells.length}</strong> · Exact volume: <strong className="text-gold-300">{volume} cubic units</strong></p></div>
      </div>
    </div>
  </Frame>;
}
const orders = [
  {id:"dz dy dx",outer:"x",middle:"y",inner:"z",formula:(L:number)=>`\\int_0^{${L}}\\int_0^{${L}-x}\\int_0^{${L}-x-y}1\\,dz\\,dy\\,dx`},
  {id:"dy dz dx",outer:"x",middle:"z",inner:"y",formula:(L:number)=>`\\int_0^{${L}}\\int_0^{${L}-x}\\int_0^{${L}-x-z}1\\,dy\\,dz\\,dx`},
  {id:"dz dx dy",outer:"y",middle:"x",inner:"z",formula:(L:number)=>`\\int_0^{${L}}\\int_0^{${L}-y}\\int_0^{${L}-x-y}1\\,dz\\,dx\\,dy`},
  {id:"dx dz dy",outer:"y",middle:"z",inner:"x",formula:(L:number)=>`\\int_0^{${L}}\\int_0^{${L}-y}\\int_0^{${L}-y-z}1\\,dx\\,dz\\,dy`},
  {id:"dy dx dz",outer:"z",middle:"x",inner:"y",formula:(L:number)=>`\\int_0^{${L}}\\int_0^{${L}-z}\\int_0^{${L}-x-z}1\\,dy\\,dx\\,dz`},
  {id:"dx dy dz",outer:"z",middle:"y",inner:"x",formula:(L:number)=>`\\int_0^{${L}}\\int_0^{${L}-z}\\int_0^{${L}-y-z}1\\,dx\\,dy\\,dz`},
] as const;
export function TetrahedronOrderExplorer() {
  const [L,setL]=useState(3),[orderIndex,setOrderIndex]=useState(0),[outerFraction,setOuterFraction]=useState(.35),[middleFraction,setMiddleFraction]=useState(.4);
  const order=orders[orderIndex];
  const coords:Record<string,number>={[order.outer]:L*outerFraction,[order.middle]:L*(1-outerFraction)*middleFraction,[order.inner]:0};
  const innerMax=L-coords[order.outer]-coords[order.middle];
  const getPoint=(t:number):[number,number,number]=>[order.inner==='x'?t:coords.x,order.inner==='y'?t:coords.y,order.inner==='z'?t:coords.z];
  const start=getPoint(0),end=getPoint(innerMax);
  const A=iso(L,0,0),B=iso(0,L,0),C=iso(0,0,L),O=iso(0,0,0);
  return <Frame title="Six Orders, One Solid" description="Change the iterated-integral order and slice positions. The gold segment is a fiber in the inner-variable direction; every order integrates the same first-octant tetrahedron.">
    <div className="mt-6 grid gap-7 lg:grid-cols-2 lg:items-center">
      <div><svg viewBox="0 0 360 290" role="img" aria-label={`First-octant tetrahedron with intercept ${L} and a highlighted ${order.inner}-direction integration fiber`} className="w-full rounded-xl border border-gold-400/15 bg-black/30">
        <polygon points={[O,A,B].map(p=>p.join(',')).join(' ')} fill="#8c7650" fillOpacity=".13" stroke="#a99c7f"/>
        <polygon points={[A,B,C].map(p=>p.join(',')).join(' ')} fill="#d9ac54" fillOpacity=".28" stroke="#e8be73" strokeWidth="2"/>
        <polygon points={[O,B,C].map(p=>p.join(',')).join(' ')} fill="#d4b16d" fillOpacity=".15" stroke="#aa976e"/>
        <polygon points={[O,A,C].map(p=>p.join(',')).join(' ')} fill="#d4b16d" fillOpacity=".12" stroke="#aa976e"/>
        <line x1={iso(...start)[0]} y1={iso(...start)[1]} x2={iso(...end)[0]} y2={iso(...end)[1]} stroke="#f9df9a" strokeWidth="6" strokeLinecap="round" />
        <circle cx={iso(...start)[0]} cy={iso(...start)[1]} r="4" fill="#fff3c4"/>
        <circle cx={iso(...end)[0]} cy={iso(...end)[1]} r="4" fill="#fff3c4"/>
        <text x={A[0]+8} y={A[1]+4} fill="#f2d49a" fontSize="12">x</text><text x={B[0]-15} y={B[1]+4} fill="#f2d49a" fontSize="12">y</text><text x={C[0]-3} y={C[1]-12} fill="#f2d49a" fontSize="12">z</text>
      </svg><p className="mt-2 text-xs text-stone-500">Gold fiber enters and leaves the same solid; a different choice of inner variable changes its direction.</p></div>
      <div className="space-y-5"><fieldset><legend className="mb-3 text-sm text-stone-300">Integration order (inner first)</legend><div className="grid grid-cols-2 gap-2">{orders.map((option,index)=><button type="button" key={option.id} onClick={()=>setOrderIndex(index)} aria-pressed={orderIndex===index} className={`rounded-lg border px-3 py-2 text-xs font-semibold ${orderIndex===index?"border-gold-400 bg-gold-400/15 text-gold-300":"border-white/15 text-stone-400 hover:border-gold-400/40"}`}>{option.id}</button>)}</div></fieldset>
        <Range label="Axis intercept L" value={L} min={1} max={4} onChange={setL}/><Range label={`${order.outer} outer position (%)`} value={Math.round(outerFraction*100)} min={0} max={95} step={5} onChange={v=>setOuterFraction(v/100)}/><Range label={`${order.middle} middle position of remaining span (%)`} value={Math.round(middleFraction*100)} min={0} max={100} step={5} onChange={v=>setMiddleFraction(v/100)}/>
        <div className="rounded-xl border border-gold-400/20 bg-black/25 p-4 text-sm leading-7 text-stone-300" aria-live="polite"><p>Projection: <strong className="text-gold-300">{order.outer}{order.middle}-plane</strong>; inner variable: <strong className="text-gold-300">{order.inner}</strong></p><p>Fiber: 0 to <strong className="text-gold-300">{fmt(innerMax)}</strong> at fixed {order.outer}={fmt(coords[order.outer])}, {order.middle}={fmt(coords[order.middle])}.</p><div className="overflow-x-auto"><Formula block>{order.formula(L)}</Formula></div><p>Volume: <strong className="text-gold-300">{fmt(L**3/6)} cubic units</strong>, regardless of order.</p></div>
      </div>
    </div>
  </Frame>;
}
export function TripleIntegralExampleDiagram({index}:{index:number}) {
  const box=[0,3,4,5,7].includes(index);
  return <div className="mt-5 max-w-[310px]"><svg viewBox="0 0 340 245" role="img" aria-label={box?"Schematic box with three perpendicular dimensions":"Tetrahedron with positive x, y and z intercepts"} className="w-full rounded-xl border border-gold-400/15 bg-black/25">
    {box?<><polygon points={pts([[0,0,0],[3,0,0],[3,2,0],[0,2,0]])} fill="#d5ac63" fillOpacity=".17" stroke="#e4bd72"/><polygon points={pts([[0,0,2],[3,0,2],[3,2,2],[0,2,2]])} fill="#e4bd72" fillOpacity=".30" stroke="#e4bd72"/>{[[0,0],[3,0],[3,2],[0,2]].map(([x,y])=><path key={`${x},${y}`} d={`M${iso(x,y,0)} L${iso(x,y,2)}`} stroke="#dec38c" strokeWidth="1.5"/>)}</>:<><polygon points={[iso(0,0,0),iso(3,0,0),iso(0,3,0)].map(p=>p.join(",")).join(" ")} fill="#d5ac63" fillOpacity=".17" stroke="#e4bd72"/><polygon points={[iso(0,0,3),iso(3,0,0),iso(0,3,0)].map(p=>p.join(",")).join(" ")} fill="#e4bd72" fillOpacity=".28" stroke="#e4bd72"/><path d={`M${iso(0,0,0)} L${iso(0,0,3)}`} stroke="#dec38c"/></>}
    <text x="278" y="207" fill="#e8ce91" fontSize="12">x</text><text x="52" y="189" fill="#e8ce91" fontSize="12">y</text><text x="160" y="130" fill="#e8ce91" fontSize="12">z</text><text x="10" y="235" fill="#938b79" fontSize="11">Solid (schematic)</text>
  </svg></div>;
}
