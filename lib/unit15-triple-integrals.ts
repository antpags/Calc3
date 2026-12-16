import type { Module } from "@/lib/content-types";

/** Stewart 15.6, aligned to the harmonized 15.5–15.6 student notes and teacher key,
 * especially pages 4–8. The extra examples are labeled as website extensions.
 * Rectangular coordinates only: cylindrical/spherical elements follow in 15.7–15.8.
 */
export const tripleIntegralsModule: Module = {
  slug: "triple-integrals",
  chapter: "Unit 15",
  section: "15.6",
  unit: "Multiple Integrals",
  number: 25,
  title: "Triple Integrals",
  eyebrow: "Accumulate through a solid, one slice at a time",
  summary: "Interpret triple integrals as sums over tiny boxes; evaluate six possible integration orders, describe a solid from its projection, and compute volume, average value, and mass.",
  keywords: ["Stewart 15.6", "triple integral", "rectangular coordinates", "Fubini", "volume element", "iterated integral", "six orders", "tetrahedron", "solid", "density", "average value", "bounding surfaces", "projection"],
  objectives: [
    "Interpret a triple Riemann sum and the rectangular volume element ΔV = Δx Δy Δz.",
    "Read differentials inside-out and apply Fubini's theorem on a rectangular box.",
    "Describe a solid using a two-dimensional projection and top/bottom or other fiber bounds.",
    "Write and evaluate iterated integrals over boxes and nonrectangular solids.",
    "Reorder integration over a tetrahedron without changing its domain.",
    "Compute solid volume, the average value of a function, and mass from a density.",
    "Check bound dependencies, nonnegative volume, and physical units."
  ],
  signatureFormula: String.raw`\iiint_E f(x,y,z)\,dV=\iint_D\left[\int_{u_1(x,y)}^{u_2(x,y)}f(x,y,z)\,dz\right]dA`,
  keyIdeas: [
    {title:"A sum of tiny boxes",explanation:"Partition a solid into small rectangular cells. Multiply a sampled function value by a cell's volume; take the limit as cells become fine. With f=1, this sum measures volume.",formula:String.raw`\iiint_E f\,dV=\lim_{\|\mathcal P\|\to0}\sum f(x^*_{ijk},y^*_{ijk},z^*_{ijk})\,\Delta x\,\Delta y\,\Delta z`},
    {title:"Read the differential inside out",explanation:"In dx dy dz, x is integrated first while y and z are held fixed. On a rectangular box a continuous function can be integrated in any of the six orders.",formula:String.raw`\int_r^s\int_c^d\int_a^b f(x,y,z)\,dx\,dy\,dz` ,note:"For a general solid, each change of order also requires translating the bounds."},
    {title:"Choose a projection and a fiber",explanation:"For a z-simple solid, project the solid onto a region D in the xy-plane, then sweep z from the bottom surface to the top surface. The outer two variables describe D.",formula:String.raw`E=\{(x,y,z):(x,y)\in D,\ u_1(x,y)\le z\le u_2(x,y)\}`},
    {title:"Three choices for the inner variable",explanation:"Inner z uses an xy-projection; inner x uses a yz-projection; inner y uses an xz-projection. The inner bounds are the entry and exit surfaces along the chosen direction.",formula:String.raw`\begin{aligned}dz &: D_{xy}\text{ (bottom to top)}\\dx &: D_{yz}\text{ (back to front)}\\dy &: D_{xz}\text{ (side to side)}\end{aligned}`},
    {title:"The dependency rule",explanation:"Bounds for an inner variable may use only variables integrated later (farther right in the differential string); bounds for the outermost variable must be constants. Reinterpret the inequalities before rewriting in a new order.",formula:String.raw`\int_{x=a}^{b}\int_{y=g_1(x)}^{g_2(x)}\int_{z=h_1(x,y)}^{h_2(x,y)}f\,dz\,dy\,dx`},
    {title:"Volume, average, and density",explanation:"Integrate 1 for volume. Divide the integral of f by the solid's volume to obtain the average. Integrate density ρ for mass; these quantities carry different physical units.",formula:String.raw`V(E)=\iiint_E1\,dV,\quad f_{\mathrm{avg}}=\frac{1}{V(E)}\iiint_E f\,dV,\quad m=\iiint_E\rho\,dV`},
    {title:"Stay in rectangular coordinates",explanation:"This lesson uses dx dy dz without a coordinate-change Jacobian. Sections 15.7–15.8 introduce cylindrical and spherical substitutions and their different volume elements.",formula:String.raw`dV=dx\,dy\,dz\quad\text{(Cartesian / rectangular)}`,note:"Do not insert r or ρ² sinφ into a rectangular-coordinate integral."},
  ],
  workedExamples: [
    {title:"Affine integral over a box (teacher-key example)",prompt:"Evaluate the triple integral using dx dy dz, so x is the inner variable.",display:String.raw`\int_0^2\int_0^1\int_0^3(x+2y+z)\,dx\,dy\,dz`,steps:[
      {label:"Identify the box and order",explanation:"x runs 0 to 3, y runs 0 to 1, and z runs 0 to 2. The box has volume 6.",math:String.raw`B=[0,3]\times[0,1]\times[0,2]`},
      {label:"Integrate x",explanation:"Treat y and z as constants while integrating the innermost differential.",math:String.raw`\int_0^3(x+2y+z)\,dx=\frac92+6y+3z`},
      {label:"Integrate y",explanation:"The result is now a function of z alone.",math:String.raw`\int_0^1\left(\frac92+6y+3z\right)dy=\frac{15}{2}+3z`},
      {label:"Integrate z and check",explanation:"The box center is (3/2, 1/2, 1); the average value 7/2 times volume 6 is 21.",math:String.raw`\int_0^2\left(\frac{15}{2}+3z\right)dz=21`},
    ],answer:String.raw`\boxed{21}`},
    {title:"Volume of a first-octant tetrahedron (teacher-key example)",prompt:"Find the volume inside x+y+z≤1 and x,y,z≥0.",steps:[
      {label:"Project onto xy",explanation:"The xy-shadow is a right triangle with x+y≤1.",math:String.raw`D:\ 0\le x\le1,\quad0\le y\le1-x`},
      {label:"Find the vertical fiber",explanation:"The floor is z=0 and the roof is z=1−x−y.",math:String.raw`0\le z\le1-x-y`},
      {label:"Integrate z and y",explanation:"Integrating 1 first gives the vertical height.",math:String.raw`\int_0^1\int_0^{1-x}\int_0^{1-x-y}1\,dz\,dy\,dx=\int_0^1\frac{(1-x)^2}{2}\,dx`},
      {label:"Finish and verify",explanation:"The pyramid formula agrees: 1/3 × base area 1/2 × height 1.",math:String.raw`V=\left[-\frac{(1-x)^3}{6}\right]_0^1=\frac16`},
    ],answer:String.raw`\boxed{\frac16}`},
    {title:"Reorder the same tetrahedron (teacher-key example)",prompt:"Rewrite its volume integral in the order dy dx dz without changing E.",display:String.raw`E=\{x,y,z\ge0:\ x+y+z\le1\}`,steps:[
      {label:"Decode the solid",explanation:"The geometry is independent of the order: all three coordinates are nonnegative and their sum is at most 1.",math:String.raw`x\ge0,\ y\ge0,\ z\ge0,\ x+y+z\le1`},
      {label:"Project onto xz",explanation:"Because y is inner, keep x and z as outer coordinates.",math:String.raw`0\le z\le1,\quad0\le x\le1-z`},
      {label:"Write y-fibers",explanation:"For any point of the triangular xz-projection, y starts at 0 and ends at 1−x−z.",math:String.raw`\int_0^1\int_0^{1-z}\int_0^{1-x-z}1\,dy\,dx\,dz`},
      {label:"Check the value",explanation:"The new integral measures the same solid as the previous example.",math:String.raw`V=\int_0^1\frac{(1-z)^2}{2}\,dz=\frac16`},
    ],answer:String.raw`\boxed{\int_0^1\int_0^{1-z}\int_0^{1-x-z}1\,dy\,dx\,dz=\frac16}`},
    {title:"Linear average value on a box (teacher-key example)",prompt:"Find the average value of f=x+y+z on [0,1]×[0,2]×[0,3].",steps:[
      {label:"Find volume",explanation:"All bounds are constant.",math:String.raw`V=1\cdot2\cdot3=6`},
      {label:"Use separable averages",explanation:"Each coordinate is uniformly averaged over its interval.",math:String.raw`f_{\mathrm{avg}}=\frac12+\frac22+\frac32`},
      {label:"Verify via a triple integral",explanation:"The total integral equals volume times average, so it equals 18.",math:String.raw`\frac1{6}\int_0^1\int_0^2\int_0^3(x+y+z)\,dz\,dy\,dx=3`},
    ],answer:String.raw`\boxed{3}`},
    {title:"Guided box integral (teacher-key practice)",prompt:"Evaluate ∫₀¹ ∫₀² ∫₀³ (2x−y+z) dz dy dx.",steps:[
      {label:"Read the order",explanation:"z is integrated first and x last.",math:String.raw`\int_0^1\int_0^2\int_0^3(2x-y+z)\,dz\,dy\,dx`},
      {label:"Integrate in z",explanation:"Integrate constants 2x−y as 3(2x−y), and z as z²/2.",math:String.raw`\int_0^3(2x-y+z)\,dz=6x-3y+\frac92`},
      {label:"Integrate y and x",explanation:"The y terms −3y and the constant 9/2 cancel on the interval [0,2].",math:String.raw`\int_0^1\int_0^2\left(6x-3y+\frac92\right)dy\,dx=\int_0^1(12x+3)dx=9`},
    ],answer:String.raw`\boxed{9}`},
    {title:"Average of xyz on the unit cube (teacher-key practice)",prompt:"Compute the average value of xyz over [0,1]³.",steps:[
      {label:"Find volume",explanation:"The unit cube has volume 1.",math:String.raw`V=1`},
      {label:"Separate the integrals",explanation:"The three variables occur independently and have the same unit interval.",math:String.raw`\iiint_{[0,1]^3}xyz\,dV=\left(\int_0^1x\,dx\right)\left(\int_0^1y\,dy\right)\left(\int_0^1z\,dz\right)`},
      {label:"Evaluate",explanation:"Each one-variable integral is 1/2.",math:String.raw`f_{\mathrm{avg}}=\frac12\cdot\frac12\cdot\frac12=\frac18`},
    ],answer:String.raw`\boxed{\frac18}`},
    {title:"First-octant solid below a plane (teacher-key guided setup)",prompt:"Write dz dy dx bounds for the solid below z=4−x−y in the first octant.",steps:[
      {label:"Project onto the xy-plane",explanation:"Requiring z≥0 yields x+y≤4.",math:String.raw`D:\ 0\le x\le4,\quad0\le y\le4-x`},
      {label:"Find the vertical span",explanation:"Every vertical fiber starts at the xy-plane and ends at the sloping roof.",math:String.raw`0\le z\le4-x-y`},
      {label:"Write the integral",explanation:"The upper bound for z depends only on x and y; the bound for y depends only on x.",math:String.raw`\int_0^4\int_0^{4-x}\int_0^{4-x-y}1\,dz\,dy\,dx`},
      {label:"Optional volume check",explanation:"The tetrahedron's three positive intercepts are all 4; volume is 4³/6.",math:String.raw`V=\frac{4\cdot4\cdot4}{6}=\frac{32}{3}`},
    ],answer:String.raw`\boxed{\int_0^4\int_0^{4-x}\int_0^{4-x-y}1\,dz\,dy\,dx}`},
    {title:"Mass with a variable density (website extension)",prompt:"Find the mass of [0,2]×[0,3]×[0,1] with ρ(x,y,z)=2+x.",steps:[
      {label:"Describe the box",explanation:"The volume is 2·3·1=6 and density is everywhere positive.",math:String.raw`B=[0,2]\times[0,3]\times[0,1],\quad\rho=2+x`},
      {label:"Set up",explanation:"Mass is density integrated over volume, not just the geometric volume.",math:String.raw`m=\int_0^2\int_0^3\int_0^1(2+x)\,dz\,dy\,dx`},
      {label:"Evaluate",explanation:"Average density is 2 + midpoint-x = 3. Multiply by volume 6.",math:String.raw`m=3\int_0^2(2+x)dx=3[2x+x^2/2]_0^2=18`},
    ],answer:String.raw`\boxed{18\ \text{mass units}}`},
    {title:"Moment of a tetrahedron (website extension)",prompt:"Evaluate ∭E x dV for E={x,y,z≥0: x+y+z≤1}.",steps:[
      {label:"Find vertical height",explanation:"As in the tetrahedron volume example, the z-thickness is 1−x−y.",math:String.raw`\int_0^1\int_0^{1-x}\int_0^{1-x-y}x\,dz\,dy\,dx`},
      {label:"Integrate z and y",explanation:"Treat x as constant in the inner two integrals.",math:String.raw`\int_0^1\frac{x(1-x)^2}{2}\,dx`},
      {label:"Finish",explanation:"A tetrahedron of volume 1/6 has centroid x-coordinate 1/4, so its first moment is 1/24.",math:String.raw`\frac12\left(\frac12-\frac23+\frac14\right)=\frac1{24}`},
    ],answer:String.raw`\boxed{\frac1{24}}`},
  ],
  practice: Array.from({length:9},(_,index)=>({
    id:`ti-${index+1}`,
    prompt:["Affine integral over a rectangular box", "Separable monomial on a box", "First-octant tetrahedron volume", "Tetrahedron's x-moment", "Average of an affine function", "Mass with linearly varying density", "Change integration order", "Plane-bounded tetrahedron", "Symmetry on a centered box"][index],
    hint:"Use the generator's live bounds and work from the inner differential outward.",
    solution:"Reveal the computed solution and check every bound.",
    answer:String.raw`\text{See the generated result.}`,
  })),
  connections:["surface-area", "double-integrals-general-regions", "double-integrals-rectangles", "double-integrals-polar-coordinates"],
};
