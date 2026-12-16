import type { Module } from "@/lib/content-types";

/** Section 15.5 aligned to Stewart 15.5–15.6 harmonized student notes and teacher key.
 * Original curriculum examples: first-octant plane, z=xy unit disk, paraboloid R=2 guided check.
 * Additional website extensions are explicitly identified in their titles.
 */
export const surfaceAreaModule: Module = {
  slug: "surface-area",
  chapter: "Unit 15",
  section: "15.5",
  unit: "Multiple Integrals",
  number: 24,
  title: "Surface Area",
  eyebrow: "Project, differentiate, measure the tilt",
  summary: "Measure a smooth surface patch from its two-dimensional projection, choose the proper projection plane, and evaluate surface-area integrals on rectangles, triangles, disks, and annuli.",
  keywords: ["Stewart 15.5", "surface area", "surface patch", "projection", "partial derivatives", "tilt", "tangent plane", "double integrals", "polar coordinates", "first octant", "disk", "area element"],
  objectives: [
    "Identify the projection region and the appropriate coordinate plane for a graph surface.",
    "Explain why the surface-area element includes a local tilt factor.",
    "Compute both partial derivatives before substituting into the area formula.",
    "Set up rectangular or polar bounds that describe the entire projected region exactly once.",
    "Evaluate areas of planes over triangular and rectangular projections.",
    "Evaluate nonlinear graph areas above disks or annuli using polar coordinates.",
    "Check that the surface area is no smaller than its projected area, and distinguish area from volume.",
  ],
  signatureFormula: String.raw`A(S)=\iint_D\sqrt{1+f_x^2+f_y^2}\,dA\quad(z=f(x,y))`,
  keyIdeas: [
    {title:"Project first", explanation:"For a graph z=f(x,y), the surface patch casts a shadow onto a two-dimensional region D in the xy-plane. We integrate over D, not over a three-dimensional volume.", formula:String.raw`S=\{(x,y,f(x,y)):(x,y)\in D\}`},
    {title:"Tilt enlarges the projected area", explanation:"The tangent vectors to a graph are (1,0,fₓ) and (0,1,fᵧ). Their cross product has length √(1+fₓ²+fᵧ²), which scales a tiny area in the projection.", formula:String.raw`\|\mathbf r_x\times\mathbf r_y\|=\sqrt{1+f_x^2+f_y^2}`, note:"For a horizontal surface fₓ=fᵧ=0, the scale is 1. For a steeper tangent plane it is larger."},
    {title:"Use the right projection plane", explanation:"Solve the equation for a single dependent variable, differentiate with respect to the other two variables, and project into those two coordinates.", formula:String.raw`\begin{aligned}z=f(x,y)&:\ \sqrt{1+f_x^2+f_y^2}\,dx\,dy\\y=g(x,z)&:\ \sqrt{1+g_x^2+g_z^2}\,dx\,dz\\x=h(y,z)&:\ \sqrt{1+h_y^2+h_z^2}\,dy\,dz\end{aligned}`},
    {title:"Planes have constant tilt", explanation:"For z=ax+by+c, the partial derivatives are constants. Multiply the projected region's area by √(1+a²+b²). A first-octant plane projects onto a triangle, not a rectangle.", formula:String.raw`A(S)=\sqrt{1+a^2+b^2}\,A(D)`},
    {title:"Curved regions may favor polar coordinates", explanation:"For a circular projection, first calculate the derivative-based tilt factor. Then substitute x=r cosθ and y=r sinθ, including the extra r in dA.", formula:String.raw`A(S)=\int_\alpha^\beta\int_{r_1(\theta)}^{r_2(\theta)}\sqrt{1+f_x^2+f_y^2}\,r\,dr\,d\theta`, note:"The derivatives are evaluated at x=r cosθ, y=r sinθ inside the square root."},
    {title:"A reliable four-step setup", explanation:"(1) Solve for one variable, (2) sketch and describe its projection, (3) differentiate and simplify the tilt, (4) integrate using appropriate coordinates. Verify units are squared.", formula:String.raw`\text{Surface area}\ \ne\ \iint_D f(x,y)\,dA\quad\text{(signed volume)}`},
    {title:"Check against the shadow", explanation:"The square-root factor is always at least one for a real, smooth graph. Surface area equals projected area exactly when the gradient vanishes almost everywhere on D.", formula:String.raw`\sqrt{1+f_x^2+f_y^2}\ge1\quad\Longrightarrow\quad A(S)\ge A(D)`},
  ],
  workedExamples: [
    {title:"First-octant plane (teacher-key example)", prompt:"Find the surface area of the part of 3x+2y+z=6 in the first octant.", display:String.raw`3x+2y+z=6,\qquad x,y,z\ge0`, steps:[
      {label:"Solve and project",explanation:"The plane is a graph over the xy-plane, above the triangular shadow cut out by its axis intercepts.",math:String.raw`z=6-3x-2y,\quad D:\ 0\le x\le2,\ 0\le y\le3-\frac32x`},
      {label:"Compute the tilt",explanation:"Both derivatives are constant over the triangular region.",math:String.raw`f_x=-3,\ f_y=-2,\quad\sqrt{1+9+4}=\sqrt{14}`},
      {label:"Integrate and check",explanation:"The projected triangle has base 2 and height 3, so its area is 3.",math:String.raw`A=\int_0^2\int_0^{3-3x/2}\sqrt{14}\,dy\,dx=3\sqrt{14}`},
    ],answer:String.raw`\boxed{3\sqrt{14}}`},
    {title:"A plane above a rectangle (guided setup)",prompt:"Find the area of z=x+2y over 0≤x≤1 and 0≤y≤3.",steps:[
      {label:"Project",explanation:"The prescribed xy-domain is a 1 by 3 rectangle.",math:String.raw`D=[0,1]\times[0,3],\quad A(D)=3`},
      {label:"Find the scale",explanation:"The derivatives of a linear graph are its coefficients.",math:String.raw`f_x=1,\quad f_y=2,\quad\sqrt{1+1+4}=\sqrt6`},
      {label:"Evaluate",explanation:"Multiply the constant stretch by the rectangle's area.",math:String.raw`A=\int_0^1\int_0^3\sqrt6\,dy\,dx=3\sqrt6`},
    ],answer:String.raw`\boxed{3\sqrt6}`},
    {title:"The saddle z=xy above a unit disk (teacher-key example)",prompt:"Find the surface area of z=xy above the disk x²+y²≤1.",steps:[
      {label:"Project onto the disk",explanation:"The projection covers every angle and each radius from 0 to 1.",math:String.raw`D:\ 0\le r\le1,\quad0\le\theta\le2\pi`},
      {label:"Differentiate before converting",explanation:"The tilt depends only on the squared distance from the origin.",math:String.raw`f_x=y,\ f_y=x,\quad\sqrt{1+f_x^2+f_y^2}=\sqrt{1+r^2}`},
      {label:"Set up and substitute",explanation:"Do not forget the polar Jacobian r. Set u=1+r², du=2r dr.",math:String.raw`A=2\pi\int_0^1r\sqrt{1+r^2}\,dr=\frac{2\pi}{3}\left[(1+r^2)^{3/2}\right]_0^1`},
      {label:"Evaluate",explanation:"The exact result exceeds the unit disk's projected area π.",math:String.raw`A=\frac{2\pi}{3}(2\sqrt2-1)>\pi`},
    ],answer:String.raw`\boxed{\frac{2\pi}{3}(2\sqrt2-1)}`},
    {title:"Paraboloid above a disk (teacher-key guided check)",prompt:"Find the area of z=x²+y² above x²+y²≤4.",steps:[
      {label:"Project and differentiate",explanation:"The base is the radius-2 disk; the squared gradient is 4r².",math:String.raw`f_x=2x,\ f_y=2y,\quad\sqrt{1+f_x^2+f_y^2}=\sqrt{1+4r^2}`},
      {label:"Write the polar integral",explanation:"Use θ from 0 to 2π and r from 0 to 2.",math:String.raw`A=2\pi\int_0^2r\sqrt{1+4r^2}\,dr`},
      {label:"Make the substitution",explanation:"With u=1+4r², du=8r dr. The new bounds are u=1 and u=17.",math:String.raw`A=\frac{\pi}{4}\int_1^{17}u^{1/2}\,du=\frac{\pi}{6}(17^{3/2}-1)`},
      {label:"Check",explanation:"Because the projection area is 4π, the larger curved area is reasonable.",math:String.raw`A=\frac{\pi}{6}(17\sqrt{17}-1)>4\pi`},
    ],answer:String.raw`\boxed{\frac{\pi}{6}(17\sqrt{17}-1)}`},
    {title:"Other projection plane (website extension)",prompt:"Compute the area of y=x+2z over 0≤x≤2, 0≤z≤3.",steps:[
      {label:"Choose xz instead of xy",explanation:"The dependent variable is y; the domain is a rectangle in the xz-plane.",math:String.raw`g(x,z)=x+2z,\quad D_{xz}=[0,2]\times[0,3]`},
      {label:"Differentiate",explanation:"Compute partial derivatives with respect to x and z.",math:String.raw`g_x=1,\ g_z=2,\quad\sqrt{1+g_x^2+g_z^2}=\sqrt6`},
      {label:"Evaluate",explanation:"The projected area is 6, multiplied by its constant stretch.",math:String.raw`A=\int_0^2\int_0^3\sqrt6\,dz\,dx=6\sqrt6`},
    ],answer:String.raw`\boxed{6\sqrt6}`},
    {title:"A radial saddle over a larger disk (website extension)",prompt:"Find the area of z=x²−y² above x²+y²≤9.",steps:[
      {label:"Compute the gradient",explanation:"Even though z itself depends on angle, its gradient magnitude depends only on r.",math:String.raw`f_x=2x,\ f_y=-2y,\quad\sqrt{1+f_x^2+f_y^2}=\sqrt{1+4r^2}`},
      {label:"Use disk bounds",explanation:"The disk of radius 3 is fully symmetric.",math:String.raw`A=2\pi\int_0^3r\sqrt{1+4r^2}\,dr`},
      {label:"Evaluate",explanation:"Substitution u=1+4r² gives upper bound 37.",math:String.raw`A=\frac{\pi}{6}(37^{3/2}-1)=\frac{\pi}{6}(37\sqrt{37}-1)`},
    ],answer:String.raw`\boxed{\frac{\pi}{6}(37\sqrt{37}-1)}`},
    {title:"Sloped cone patch above an annulus (website extension)",prompt:"Find the area of z=2√(x²+y²) over 1≤x²+y²≤9.",steps:[
      {label:"Use an annular projection",explanation:"The domain stays away from the cone's apex, so the derivatives exist throughout it.",math:String.raw`1\le r\le3,\quad0\le\theta\le2\pi`},
      {label:"Differentiate away from r=0",explanation:"Here fₓ=2x/r and fᵧ=2y/r, so the tilt is constant.",math:String.raw`f_x=\frac{2x}{r},\quad f_y=\frac{2y}{r},\quad\sqrt{1+f_x^2+f_y^2}=\sqrt5`},
      {label:"Evaluate over the ring",explanation:"The projection area is π(9−1)=8π; multiply by √5.",math:String.raw`A=\int_0^{2\pi}\int_1^3\sqrt5\,r\,dr\,d\theta=8\pi\sqrt5`},
    ],answer:String.raw`\boxed{8\pi\sqrt5}`},
  ],
  practice: [
    {id:"sa-1",prompt:"Area of a plane above a rectangular region.",hint:"Use constant partial derivatives and multiply by the rectangle's area.",solution:"A=area(D)×√(1+a²+b²).",answer:String.raw`\text{See the generated area.}`},
    {id:"sa-2",prompt:"Area of a plane in the first octant.",hint:"Find the projected intercept triangle.",solution:"Triangle area times constant tilt factor.",answer:String.raw`\text{See the generated area.}`},
    {id:"sa-3",prompt:"Choose an xz or yz projection.",hint:"Differentiate only with respect to the independent coordinates.",solution:"Use the projection area times its tilt factor.",answer:String.raw`\text{See the generated area.}`},
    {id:"sa-4",prompt:"Area of z=cxy above a disk.",hint:"Convert the length of the gradient to polar form and include r dr dθ.",solution:"Use u=1+c²r² for the radial integral.",answer:String.raw`\text{See the generated area.}`},
    {id:"sa-5",prompt:"Paraboloid surface area above a disk.",hint:"The radial tilt is √(1+4c²r²).",solution:"Integrate the radial factor using substitution.",answer:String.raw`\text{See the generated area.}`},
    {id:"sa-6",prompt:"Set up a saddle surface-area integral over a disk.",hint:"Both squared partials combine to 4c²r².",solution:"Integrate over the disk with the polar area factor.",answer:String.raw`\text{See the generated area.}`},
    {id:"sa-7",prompt:"Area of a cone graph above an annulus.",hint:"Away from the origin, the gradient has constant length.",solution:"Area=√(1+c²) times annular projection area.",answer:String.raw`\text{See the generated area.}`},
    {id:"sa-8",prompt:"Compare a plane patch to its shadow.",hint:"Use the tilt ratio, not the surface height or a volume integral.",solution:"The ratio is √(1+a²+b²).",answer:String.raw`\text{See the generated ratio.}`},
  ],
  desmos: {
    title:"Explore a tilted plane and a paraboloid",
    description:"Compare the graph's tilt to the area of its shadow. Use the in-page tilt lab for an exact numerical area calculation.",
    url:"https://www.desmos.com/3d?embed",
    entries:["z=x+2y", "z=x^2+y^2", "z=xy"],
  },
  connections:["double-integrals-polar-coordinates","double-integrals-general-regions","double-integrals-rectangles","partial-derivatives"],
};
