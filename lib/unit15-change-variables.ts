import type { Module } from "@/lib/content-types";

/** Canonical Stewart 15.10; stable lesson slug, module number, and practice IDs retained. */
export const changeVariablesModule: Module = {
  slug: "change-of-variables-multiple-integrals", chapter: "Unit 15", section: "15.10", unit: "Multiple Integrals", number: 28,
  title: "Change of Variables in Multiple Integrals", eyebrow: "Straighten the region. Measure the local stretch.",
  summary: "Map skewed and curved regions to simpler coordinates; transform both the integrand and the area or volume element using an absolute Jacobian.",
  keywords: ["Stewart 15.10", "Jacobian", "inverse Jacobian", "transformation", "determinant", "linear", "nonlinear", "parallelogram", "ellipse", "hyperbola", "triple integral"],
  objectives: [
    "Map a planar region between coordinate systems, including all its boundaries.",
    "Compute a 2×2 Jacobian matrix and interpret the determinant as local signed area scale.",
    "Use the absolute value of the correct inverse or forward determinant.",
    "Transform a double integral over lines, hyperbolas, or ellipses into a simpler region.",
    "Transform both the original integrand and the area factor before evaluating.",
    "Apply the 3×3 determinant to a triple integral over an affine image of a box.",
    "Check one-to-one assumptions, signs, dimensions, and special-coordinate cases."
  ],
  signatureFormula: String.raw`\iint_R f(x,y)\,dA=\iint_S f(x(u,v),y(u,v))\left|\frac{\partial(x,y)}{\partial(u,v)}\right|du\,dv`,
  keyIdeas: [
    { title: "Region mapping", explanation: "The source S contains new-coordinate points, and its image R contains the original-coordinate points. Rewrite every boundary before integrating.", formula: String.raw`T(u,v)=(x(u,v),y(u,v)),\quad R=T(S)` },
    { title: "The derivative matrix", explanation: "The Jacobian columns are transformed coordinate directions; the determinant is their signed parallelogram area.", formula: String.raw`DT=\begin{bmatrix}x_u&x_v\\y_u&y_v\end{bmatrix},\quad J=x_uy_v-x_vy_u` },
    { title: "Absolute local scale", explanation: "Orientation reversal makes the determinant negative, not the physical area. A zero determinant locally collapses dimensions.", formula: String.raw`dA=|J|\,du\,dv` },
    { title: "Inverse Jacobian", explanation: "If new variables are stated as functions of old, invert the determinant at matching points, provided it is nonzero.", formula: String.raw`\left|\frac{\partial(x,y)}{\partial(u,v)}\right|=\frac1{\left|\partial(u,v)/\partial(x,y)\right|}` },
    { title: "Five-step method", explanation: "Choose useful new variables; transform boundaries; invert the map; compute absolute J; transform integrand and integrate. A smooth one-to-one map on the interior prevents double-counting.", formula: String.raw`\iint_R f\,dA\longrightarrow\iint_S f(T(u,v))\,|J|\,du\,dv` },
    { title: "Find boundary families", explanation: "Pairs of parallel lines suggest their linear expressions. Product hyperbolas and rays suggest xy and y/x; use the first quadrant to make the inverse unique.", formula: String.raw`u=x-y,\ v=x+y\quad\text{or}\quad u=xy,\ v=y/x` },
    { title: "Polar and ellipse special cases", explanation: "Scaling a polar disk by semiaxes a,b yields an ellipse. The Jacobian has the polar r and the additional ab factor.", formula: String.raw`x=ar\cos\theta,\quad y=br\sin\theta,\quad |J|=abr` },
    { title: "Three-dimensional change", explanation: "For a one-to-one smooth map from S in uvw-space to R in xyz-space, the 3×3 determinant is the local volume factor.", formula: String.raw`\iiint_R f\,dV=\iiint_S f(T(u,v,w))|\det DT|\,du\,dv\,dw` },
    { title: "Audit the answer", explanation: "Bounds must describe the new region and all old variables must disappear. For constant J, image measure equals source measure times |J|.", formula: String.raw`\operatorname{Area}(T(S))=|J|\,\operatorname{Area}(S)\quad(J\text{ constant})` },
  ],
  workedExamples: [
    { title: "Parallelogram to rectangle (teacher-key example)", prompt: "Integrate x−y over x−y=0,1 and x+y=1,3.", steps: [
      {label:"Straighten boundaries",explanation:"Let u=x−y and v=x+y. The image of the source rectangle is the given parallelogram.",math:String.raw`0\le u\le1,\quad1\le v\le3`},
      {label:"Compute inverse Jacobian",explanation:"Solving gives x=(u+v)/2 and y=(v−u)/2.",math:String.raw`\frac{\partial(x,y)}{\partial(u,v)}=\begin{vmatrix}1/2&1/2\\-1/2&1/2\end{vmatrix}=\frac12`},
      {label:"Transform everything",explanation:"x−y=u and dA=(1/2) du dv.",math:String.raw`\int_0^1\int_1^3 \frac{u}{2}\,dv\,du=\frac12`}
    ],answer:String.raw`\boxed{\frac12}`},
    { title: "Affine planar map (teacher-key guided problem)", prompt: "For x=3u+v, y=u+2v on 0≤u≤1, 0≤v≤2, integrate x+y over the image.", steps: [
      {label:"Find constant area factor",explanation:"The parallelogram has five times the source area.",math:String.raw`DT=\begin{bmatrix}3&1\\1&2\end{bmatrix},\quad |J|=5`},
      {label:"Transform the integrand",explanation:"Substitute both x and y.",math:String.raw`x+y=4u+3v`},
      {label:"Evaluate",explanation:"The source area is 2, and the image area is 10.",math:String.raw`\int_0^1\int_0^2 5(4u+3v)\,dv\,du=50`}
    ],answer:String.raw`\boxed{50}`},
    { title: "Hyperbolas and rays (teacher-key example)", prompt: "In the first quadrant between xy=1,3 and y=x,2x, evaluate ∫∫ x² dA.", steps: [
      {label:"Flatten the boundary curves",explanation:"Set u=xy and v=y/x. First-quadrant positivity makes the inverse unique.",math:String.raw`1\le u\le3,\ 1\le v\le2,\quad x=\sqrt{u/v},\quad y=\sqrt{uv}`},
      {label:"Invert the Jacobian",explanation:"The forward determinant is 2v; the required inverse factor is 1/(2v).",math:String.raw`|\partial(x,y)/\partial(u,v)|=\frac1{2v}`},
      {label:"Evaluate",explanation:"Transform x² to u/v, then multiply by the area factor.",math:String.raw`\int_1^3\int_1^2\frac{u}{2v^2}\,dv\,du=1`}
    ],answer:String.raw`\boxed{1}`},
    { title: "Difference of squares and product (teacher-key guided setup)", prompt: "In the first quadrant between x²−y²=1,4 and xy=1,3, determine dA in u=x²−y², v=xy.", steps: [
      {label:"Map four boundaries",explanation:"The nonlinear boundary families become a rectangular source region.",math:String.raw`1\le u\le4,\qquad1\le v\le3`},
      {label:"Find the forward determinant",explanation:"Differentiate the new variables with respect to the original ones.",math:String.raw`\frac{\partial(u,v)}{\partial(x,y)}=\begin{vmatrix}2x&-2y\\y&x\end{vmatrix}=2(x^2+y^2)`},
      {label:"Rewrite the inverse scale",explanation:"Since (x²+y²)²=u²+4v², choose the positive root.",math:String.raw`dA=\frac{du\,dv}{2\sqrt{u^2+4v^2}}`}
    ],answer:String.raw`\boxed{dA=\frac{du\,dv}{2\sqrt{u^2+4v^2}}}`},
    { title: "Elliptical disk (website extension)", prompt: "Find the area x²/a²+y²/b²≤1 using a,b>0.", steps: [
      {label:"Use a stretched polar disk",explanation:"Take 0≤r≤1 and 0≤θ≤2π.",math:String.raw`x=ar\cos\theta,\ y=br\sin\theta`},
      {label:"Jacobian",explanation:"The positive area factor includes polar r and stretch ab.",math:String.raw`J=\begin{vmatrix}a\cos\theta&-ar\sin\theta\\b\sin\theta&br\cos\theta\end{vmatrix}=abr`},
      {label:"Evaluate",explanation:"The ellipse scales a unit disk by ab.",math:String.raw`A=\int_0^{2\pi}\int_0^1 abr\,dr\,d\theta=\pi ab`}
    ],answer:String.raw`\boxed{\pi ab}`},
    { title: "Polar radial moment (website extension)", prompt: "Integrate x²+y² over the centered disk x²+y²≤R².", steps: [
      {label:"Convert region",explanation:"The radius spans 0 through R; angle makes a full turn.",math:String.raw`0\le r\le R,\quad0\le\theta\le2\pi`},
      {label:"Integrand plus scale",explanation:"Distance squared is r²; multiply by polar Jacobian r.",math:String.raw`(x^2+y^2)dA=r^3\,dr\,d\theta`},
      {label:"Evaluate",explanation:"The radial integral is R⁴/4.",math:String.raw`\int_0^{2\pi}\int_0^R r^3\,dr\,d\theta=\frac{\pi R^4}{2}`}
    ],answer:String.raw`\boxed{\frac{\pi R^4}{2}}`},
    { title: "Affine cube (teacher-key example)", prompt: "For [0,1]³ and x=u+v, y=v+w, z=u+w, integrate x+y+z over the image.", steps: [
      {label:"3×3 determinant",explanation:"The map doubles the source cube volume.",math:String.raw`DT=\begin{bmatrix}1&1&0\\0&1&1\\1&0&1\end{bmatrix},\quad J=2`},
      {label:"Transform integrand",explanation:"The sum of original coordinates is 2(u+v+w).",math:String.raw`(x+y+z)dV=4(u+v+w)\,du\,dv\,dw`},
      {label:"Integrate",explanation:"The mean of each source coordinate is 1/2.",math:String.raw`\int_0^1\int_0^1\int_0^1 4(u+v+w)\,dw\,dv\,du=6`}
    ],answer:String.raw`\boxed{6}`},
    { title: "3D guided map (teacher-key example)", prompt: "On 0≤u≤2, 0≤v≤1, 0≤w≤3, let x=u+2v, y=3v, z=2w−u. Integrate z.", steps: [
      {label:"3D Jacobian",explanation:"The source box volume is 6 and the image volume is 36.",math:String.raw`DT=\begin{bmatrix}1&2&0\\0&3&0\\-1&0&2\end{bmatrix},\quad J=6`},
      {label:"Transform height",explanation:"Substitute z=2w−u; multiply by the determinant.",math:String.raw`z\,dV=6(2w-u)\,du\,dv\,dw`},
      {label:"Integrate",explanation:"The image moment is 72.",math:String.raw`\int_0^2\int_0^1\int_0^3 6(2w-u)\,dw\,dv\,du=72`}
    ],answer:String.raw`\boxed{72}`},
  ],
  practice: Array.from({length:8},(_,i)=>({id:`cv-${i+1}`,prompt:["Parallelogram integral","Affine planar map","Hyperbolas and rays","Inverse nonlinear Jacobian","Ellipse area","Polar moment","Affine cube","3D transformed box"][i],hint:"Transform the bounds, integrand, and absolute Jacobian.",solution:"Follow the generated steps.",answer:String.raw`\text{See generated solution}`})),
  connections: ["triple-integrals-spherical-coordinates","triple-integrals-cylindrical-coordinates","double-integrals-polar-coordinates","triple-integrals"],
};
