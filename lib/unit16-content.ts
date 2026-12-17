import type { Module, WorkedExample, PracticeProblem } from "@/lib/content-types";

// Unit 16 follows the revised, harmonized student packets. Teacher keys were used
// for mathematical validation but are not published in the student-facing site.
const ex = (title: string, prompt: string, answer: string, steps: WorkedExample["steps"], display?: string): WorkedExample => ({title,prompt,display,steps,answer});
const step = (label: string, explanation: string, math?: string) => ({label,explanation,math});
const cards = (prefix: string, titles: string[], hints: string[]): PracticeProblem[] =>
  titles.map((prompt, index) => ({id:`u16${prefix}-${index+1}`,prompt,hint:hints[index],solution:"Generate a fresh version and reveal the computed steps.",answer:String.raw`\text{See generated solution}`}));

export const unit16Modules: Module[] = [
  {
    slug:"vector-fields",chapter:"Unit 16",section:"16.1",unit:"Vector Calculus",number:29,
    title:"Vector Fields",eyebrow:"Arrows attached to space",summary:"Interpret and sketch vector fields, evaluate them pointwise, distinguish radial from rotational flow, and connect gradients with potentials.",
    keywords:["Stewart 16.1","vector fields","gradient fields","potential","radial","rotation","source","sink","conservative"],
    objectives:["Evaluate 2D and 3D fields at points and interpret components.","Sketch representative arrows and recognize radial versus rotational patterns.","Compute gradients and recognize equipotential curves.","Recover elementary scalar potentials and check by differentiation.","Relate physical flow, velocity, and force fields to vector notation."],
    signatureFormula:String.raw`\mathbf F(x,y)=\langle P(x,y),Q(x,y)\rangle,\quad \nabla f=\langle f_x,f_y\rangle`,
    keyIdeas:[
      {title:"Vector at every point",explanation:"A field assigns a direction and magnitude to each point in its domain, rather than tracing one curve.",formula:String.raw`\mathbf F:\mathbb R^2\supset D\to\mathbb R^2`},
      {title:"Draw the arrow at its base point",explanation:"Substitute the point into the component functions; arrow length is proportional to magnitude, or normalized for clarity.",formula:String.raw`\mathbf F(a,b)=\langle P(a,b),Q(a,b)\rangle`},
      {title:"Radial and rotational benchmarks",explanation:"The first field points away from the origin; the second is tangent to concentric circles with counterclockwise orientation.",formula:String.raw`\langle x,y\rangle\quad\text{vs.}\quad\langle-y,x\rangle`},
      {title:"Gradient direction",explanation:"The gradient points in the direction of steepest increase and is perpendicular to a regular level curve.",formula:String.raw`\mathbf F=\nabla f,\quad \nabla f\perp\{f=c\}`},
      {title:"Potential check",explanation:"Finding a candidate f is not enough: verify every partial derivative equals its corresponding vector component.",formula:String.raw`f_x=P,\qquad f_y=Q`},
      {title:"A preview of conservative fields",explanation:"Gradient fields have zero work around closed curves when the potential is defined throughout the path; Section 16.3 formalizes this.",formula:String.raw`\mathbf F=\nabla f\implies\oint_C\mathbf F\cdot d\mathbf r=0`},
    ],
    workedExamples:[
      ex("Evaluate a rotational field","Find F(2,−1) for F(x,y)=⟨−y,x⟩.",String.raw`\boxed{\mathbf F(2,-1)=\langle1,2\rangle}`,[step("Substitute coordinates","Replace x by 2 and y by −1.",String.raw`\mathbf F(2,-1)=\langle-(-1),2\rangle`),step("Interpret","The vector points right and up, with length √5.",String.raw`\|\mathbf F(2,-1)\|=\sqrt5`)]),
      ex("Gradient and level curves","For f=x²y+3y, find ∇f at (1,2).",String.raw`\boxed{\nabla f(1,2)=\langle4,4\rangle}`,[step("Differentiate in x","Hold y constant.",String.raw`f_x=2xy`),step("Differentiate in y","Hold x constant.",String.raw`f_y=x^2+3`),step("Evaluate","Insert x=1,y=2; the arrow is normal to the level curve.",String.raw`\nabla f(1,2)=\langle4,4\rangle`)]),
      ex("Recover a potential","Find f for F=⟨2x,2y⟩.",String.raw`\boxed{f=x^2+y^2+C}`,[step("Integrate P","Integrate 2x with respect to x; allow an arbitrary g(y).",String.raw`f=x^2+g(y)`),step("Match Q","f_y=g′(y)=2y, giving g(y)=y²+C.",String.raw`\nabla f=\langle2x,2y\rangle`)]),
      ex("Compare radial and tangential fields","At (0,2), compare A=⟨x,y⟩ with B=⟨−y,x⟩.",String.raw`\boxed{\mathbf A(0,2)=\langle0,2\rangle,\quad\mathbf B(0,2)=\langle-2,0\rangle}`,[step("Radial","A points straight away from the origin.",String.raw`\mathbf A(0,2)=\langle0,2\rangle`),step("Rotational","B points left, tangent to the circle of radius 2.",String.raw`\mathbf B(0,2)=\langle-2,0\rangle`)]),
      ex("Three-dimensional field","Evaluate F=⟨yz,xz,xy⟩ at (1,2,3).",String.raw`\boxed{\langle6,3,2\rangle}`,[step("Compute components","Keep coordinate order x,y,z fixed.",String.raw`yz=6,\quad xz=3,\quad xy=2`),step("Interpret","Each arrow has three spatial components.",String.raw`\mathbf F(1,2,3)=\langle6,3,2\rangle`)]),
    ],
    practice:cards("vf",["Evaluate a planar field","Evaluate a three-dimensional field","Find a polynomial gradient","Recover a separated potential","Radial versus rotational arrows","Magnitude of a field","Evaluate a gradient at a point","Identify a rotation direction"],["Substitute the coordinates.","Compute each component separately.","Differentiate holding the other variable fixed.","Integrate the first component and match the second.","Compare ⟨x,y⟩ and ⟨−y,x⟩.","Use the Pythagorean norm.","Evaluate both partial derivatives.","Look at the field at (R,0)."]),
    resources:[
      {label:"Section 16.1 student notes",href:"/handouts/unit16/section-16-1-vector-fields-student.pdf"},
    ],
    connections:["line-integrals","fundamental-theorem-line-integrals","curl-and-divergence","gradient"],
  },
  {
    slug:"line-integrals",chapter:"Unit 16",section:"16.2",unit:"Vector Calculus",number:30,
    title:"Line Integrals",eyebrow:"Accumulate along a curve",summary:"Choose the correct differential, parametrize a path, and compute scalar line integrals, work, oriented components, and wire mass.",
    keywords:["Stewart 16.2","line integral","ds","dr","work","orientation","wire","mass","piecewise","parametrization"],
    objectives:["Parametrize segments, arcs, and spatial curves.","Compute ds as speed times dt and evaluate scalar line integrals.","Evaluate vector-field work using F(r(t))·r′(t).","Distinguish how path reversal affects ds and dr integrals.","Set up mass and moments for a wire with variable density."],
    signatureFormula:String.raw`\int_C f\,ds=\int_a^b f(\mathbf r(t))\|\mathbf r'(t)\|dt,\qquad\int_C\mathbf F\cdot d\mathbf r=\int_a^b\mathbf F(\mathbf r(t))\cdot\mathbf r'(t)dt`,
    keyIdeas:[
      {title:"Scalar accumulation",explanation:"For f ds, multiply the scalar density by speed; this does not change sign under reversal of direction.",formula:String.raw`ds=\sqrt{x'(t)^2+y'(t)^2+z'(t)^2}\,dt`},
      {title:"Work is tangent-sensitive",explanation:"A vector field contributes only its tangential component; reversing orientation negates the work.",formula:String.raw`\int_C P\,dx+Q\,dy+R\,dz=\int_a^b(Px'+Qy'+Rz')dt`},
      {title:"Parametrize a segment",explanation:"From A to B, use linear interpolation for 0≤t≤1. Reversing endpoints reverses orientation.",formula:String.raw`\mathbf r(t)=\mathbf A+t(\mathbf B-\mathbf A)`},
      {title:"Piecewise curves",explanation:"Break the path at corners and add each integral, with compatible orientation.",formula:String.raw`\int_{C_1\cup C_2}=\int_{C_1}+\int_{C_2}`},
      {title:"Mass of a wire",explanation:"For nonnegative line density ρ, integrate with ds—not dx or dy—to obtain physical mass.",formula:String.raw`m=\int_C\rho\,ds`},
      {title:"Choosing a differential",explanation:"First identify whether the problem asks for scalar accumulation, work, or a specific differential; then calculate the corresponding derivative.",formula:String.raw`ds=\|\mathbf r'\|dt,\quad dx=x'dt,\quad d\mathbf r=\mathbf r'dt`},
    ],
    workedExamples:[
      ex("Scalar line integral on a diagonal","Find ∫C x ds for r(t)=⟨t,t⟩, 0≤t≤2.",String.raw`\boxed{2\sqrt2}`,[step("Speed","r′=⟨1,1⟩, so ds=√2 dt.",String.raw`\|\mathbf r'\|=\sqrt2`),step("Integrate","On C, x=t.",String.raw`\int_0^2 t\sqrt2\,dt=2\sqrt2`)]),
      ex("Line density on a segment","Find ∫C y ds for r(t)=⟨t,2t⟩, 0≤t≤1.",String.raw`\boxed{\sqrt5}`,[step("Evaluate density and speed","y=2t, r′=⟨1,2⟩.",String.raw`ds=\sqrt5\,dt`),step("Integrate","Nonnegative scalar integral does not depend on direction.",String.raw`\int_0^1 2t\sqrt5\,dt=\sqrt5`)]),
      ex("Orientation-sensitive work on an arc","Compute work for F=⟨y,−x⟩ on the CCW unit quarter-circle.",String.raw`\boxed{-\frac\pi2}`,[step("Parametrize","Use r(t)=⟨cos t,sin t⟩, 0≤t≤π/2.",String.raw`\mathbf r'=\langle-\sin t,\cos t\rangle`),step("Dot with tangent","F(r)=⟨sin t,−cos t⟩, giving −1.",String.raw`\mathbf F(\mathbf r)\cdot\mathbf r'=-1`),step("Evaluate","The integral is negative; reverse the path to change its sign.",String.raw`\int_0^{\pi/2}-1\,dt=-\frac\pi2`)]),
      ex("Direct work for a gradient-like field","For F=⟨2x,2y⟩ and r(t)=⟨t,t²⟩, 0≤t≤1, compute work directly.",String.raw`\boxed{2}`,[step("Substitute","F(r)=⟨2t,2t²⟩ and r′=⟨1,2t⟩.",String.raw`\mathbf F\cdot\mathbf r'=2t+4t^3`),step("Integrate","Later compare this with the potential difference in 16.3.",String.raw`\int_0^1(2t+4t^3)\,dt=2`)]),
      ex("Circular work","For F=⟨−y,x⟩, traverse the CCW circle of radius R.",String.raw`\boxed{2\pi R^2}`,[step("Parametrize circle","r(t)=⟨Rcos t,Rsin t⟩, 0≤t≤2π.",String.raw`\mathbf r'=\langle-R\sin t,R\cos t\rangle`),step("Compute work","F(r)=r′, so the dot product is R².",String.raw`\int_0^{2\pi}R^2\,dt=2\pi R^2`)]),
      ex("Scalar integral in space","Compute ∫C z ds for r(t)=⟨t,0,t⟩, 0≤t≤2.",String.raw`\boxed{2\sqrt2}`,[step("Speed in 3D","r′=⟨1,0,1⟩ and z=t.",String.raw`ds=\sqrt2\,dt`),step("Evaluate","Integrate along the full spatial segment.",String.raw`\int_0^2 t\sqrt2\,dt=2\sqrt2`)]),
    ],
    practice:cards("li",["Scalar integral on a diagonal","Scalar integral along a sloped segment","Constant density wire mass","Work of a constant field","Work along a quarter-circle","Orientation reversal of work","Planar rotation on a full circle","Scalar integral in three dimensions"],["Compute speed before integrating.","Substitute y(t) and |r′(t)|.","Mass is density times arc length.","A constant field dots with total displacement.","Parametrize with cosine and sine.","Only dr-dependent work changes sign.","Parametrize a CCW circle of radius R.","Include the z derivative in speed."]),
    resources:[
      {label:"Section 16.2 student notes",href:"/handouts/unit16/section-16-2-line-integrals-student.pdf"},
    ],
    connections:["vector-fields","fundamental-theorem-line-integrals","greens-theorem","arc-length"],
  },
  {
    slug:"fundamental-theorem-line-integrals",chapter:"Unit 16",section:"16.3",unit:"Vector Calculus",number:31,
    title:"Fundamental Theorem of Line Integrals",eyebrow:"Potential, endpoints, and topology",summary:"Use conservative fields to replace path calculations with endpoint differences, while distinguishing local curl tests from global potential existence; includes the revised geometry-and-topology practice.",
    keywords:["Stewart 16.3","FTLI","conservative","path independent","potential","simply connected","punctured plane","orientation","curl free"],
    objectives:["Recognize and verify conservative fields in 2D and 3D.","Construct a potential by integrating one component and matching the others.","Evaluate conservative work by endpoint subtraction.","Distinguish orientation effects for scalar and vector line integrals.","Check domain topology before turning a mixed-partials test into a global conclusion."],
    signatureFormula:String.raw`\mathbf F=\nabla f\Longrightarrow\int_C\mathbf F\cdot d\mathbf r=f(\mathbf r(b))-f(\mathbf r(a))`,
    keyIdeas:[
      {title:"Endpoint theorem",explanation:"If one smooth potential is defined along the full path, work only depends on the endpoints—not the route.",formula:String.raw`\int_C\nabla f\cdot d\mathbf r=f(B)-f(A)`},
      {title:"Closed paths",explanation:"A conservative field has zero work around every closed path in the domain of its potential.",formula:String.raw`\oint_C\nabla f\cdot d\mathbf r=0`},
      {title:"Mixed-partial test",explanation:"On an open simply connected planar domain, continuous first partial derivatives and Py=Qx guarantee a global potential. Without the domain condition, equality need not suffice.",formula:String.raw`P_y=Q_x\quad\text{(necessary; sufficient with domain hypotheses)}`},
      {title:"Recovering a potential",explanation:"Integrate P with respect to x, keeping an unknown g(y), then match f_y=Q and verify. In 3D, also match f_z=R.",formula:String.raw`f(x,y)=\int P(x,y)dx+g(y)`},
      {title:"The punctured-plane trap",explanation:"The angular field has zero planar curl away from the origin but has nonzero circulation around the missing point, so no global single-valued potential exists there.",formula:String.raw`\mathbf G=\left\langle\frac{-y}{x^2+y^2},\frac{x}{x^2+y^2}\right\rangle,\quad\oint_{|\mathbf r|=1}\mathbf G\cdot d\mathbf r=2\pi`},
      {title:"Orientation and differential",explanation:"Scalar ds integrals remain unchanged when a path is reversed. Vector work integrals reverse sign.",formula:String.raw`\int_{-C}f\,ds=\int_C f\,ds,\qquad\int_{-C}\mathbf F\cdot d\mathbf r=-\int_C\mathbf F\cdot d\mathbf r`},
      {title:"A hole does not always destroy a potential",explanation:"Failure of simple connectivity removes a general sufficiency guarantee, but some punctured-domain fields still have a global single-valued potential. Prove or disprove conservativeness for the particular field.",formula:String.raw`\nabla(xy+\ln(x^2+y^2))=\left\langle y+\frac{2x}{x^2+y^2},x+\frac{2y}{x^2+y^2}\right\rangle`},
    ],
    workedExamples:[
      ex("Find a potential from two components","F=⟨2xy+4,x²+6y⟩; compute work from (0,1) to (2,−1).",String.raw`\boxed{4}`,[step("Integrate the x-component","Keep an unknown function of y.",String.raw`f=x^2y+4x+g(y)`),step("Match the y-component","The derivative is x²+g′(y), so g′=6y.",String.raw`f=x^2y+4x+3y^2`),step("Subtract endpoints","Compute 7−3.",String.raw`f(2,-1)-f(0,1)=7-3=4`)]),
      ex("Exponential potential","F=⟨eˣ cos y,−eˣ sin y+2y⟩; work from (0,0) to (ln 2,π).",String.raw`\boxed{\pi^2-3}`,[step("Find potential","Integrating the first component gives eˣ cos y+g(y).",String.raw`f=e^x\cos y+y^2`),step("Endpoint calculation","At the end, f=−2+π²; at start, f=1.",String.raw`\Delta f=(-2+\pi^2)-1=\pi^2-3`)]),
      ex("Conservative work in 3D","F=⟨2xy+z,x²+2y,x⟩ from (1,0,0) to (2,1,3).",String.raw`\boxed{11}`,[step("Recover f","Integrate and match all three partials.",String.raw`f=x^2y+xz+y^2`),step("Check","f_x=2xy+z, f_y=x²+2y, f_z=x.",String.raw`\nabla f=\mathbf F`),step("Endpoint difference","End value 4+6+1=11; start 0.",String.raw`f(B)-f(A)=11`)]),
      ex("A puncture changes the result","On R²\\{0}, compare upper and lower unit semicircles from (1,0) to (−1,0) for G=⟨−y/r²,x/r²⟩.",String.raw`\boxed{W_{\rm upper}=\pi,\quad W_{\rm lower}=-\pi}`,[step("Upper arc","r=(cos t,sin t), 0≤t≤π. The dot product equals +1.",String.raw`\int_0^\pi1\,dt=\pi`),step("Lower arc","r=(cos t,−sin t) gives dot product −1.",String.raw`\int_0^\pi-1\,dt=-\pi`),step("Explain","Py=Qx off the origin, but the punctured plane is not simply connected; there is no global potential.")]),
      ex("Zero closed-curve work","For F=⟨cos x cos y,−sin x sin y⟩ on R², find work around the unit square.",String.raw`\boxed{0}`,[step("Find potential","Differentiate f=sin x cos y to recover both components.",String.raw`\nabla(\sin x\cos y)=\mathbf F`),step("Use FTLI","The square is a closed path, so start and end coincide.",String.raw`\oint_C\mathbf F\cdot d\mathbf r=0`)]),
      ex("A puncture that still admits a potential","For r²=x²+y², K=⟨y+2x/r²,x+2y/r²⟩ on the punctured plane R²\\{(0,0)}, find work (1,0)→(0,2).",String.raw`\boxed{\ln4}`,[step("Find a global potential","Because r²=x²+y² is positive on the punctured plane, the logarithm is well-defined.",String.raw`f=xy+\ln(x^2+y^2)`),step("Check components","The gradient matches both rational and polynomial terms.",String.raw`\nabla f=\left\langle y+\frac{2x}{x^2+y^2},x+\frac{2y}{x^2+y^2}\right\rangle`),step("Endpoints","f(0,2)=ln4 and f(1,0)=0.",String.raw`W=\ln4`)]),
      ex("Direct method checks FTLI","F=⟨2xy+y,x²+x⟩, r(t)=⟨t,t⟩, 0≤t≤1.",String.raw`\boxed{2}`,[step("Direct work","F(r)=⟨2t²+t,t²+t⟩, r′=⟨1,1⟩.",String.raw`\int_0^1(3t^2+2t)dt=2`),step("Potential","Use f=x²y+xy.",String.raw`f(1,1)-f(0,0)=2`)]),
    ],
    practice:cards("ft",["Compute a scalar integral before invoking FTLI","Recover polynomial potential and work","Exponential potential","Three-dimensional potential","Conservative closed-loop work","Direct test for nonconservative work","Orientation reversal","Punctured-plane path comparison"],["A scalar ds integral requires speed, not potential subtraction.","Integrate P and match Q.","Try an exponential-trigonometric potential.","Verify all three partial derivatives.","Both endpoints coincide.","Compare Py and Qx.","For work, reverse the sign.","Two routes around a missing point can differ even when curl is zero locally."]),
    resources:[
      {label:"Section 16.3 harmonized notes",href:"/handouts/unit16/section-16-3-ftli-student.pdf"},
      {label:"Section 16.3 revised 15-question practice",href:"/handouts/unit16/section-16-3-revised-practice.pdf"},
    ],
    connections:["line-integrals","greens-theorem","curl-and-divergence","vector-fields"],
  },
  {
    slug:"greens-theorem",chapter:"Unit 16",section:"16.4",unit:"Vector Calculus",number:32,
    title:"Green’s Theorem",eyebrow:"A boundary records the interior",summary:"Transform closed planar circulation into scalar curl over a region; use the revised treatment of orientation, outward flux, area, holes, and singularities.",
    keywords:["Stewart 16.4","Green theorem","positive orientation","clockwise","counterclockwise","holes","flux","divergence","circulation","area"],
    objectives:["Identify positive orientation for exterior and interior boundary components.","Apply the circulation form with Qx−Py and a correctly signed region integral.","Use Green’s theorem for area and the outward flux form.","Calculate over rectangles, circles, triangles and annuli.","Check smoothness on the actual region; avoid filling singular holes."],
    signatureFormula:String.raw`\oint_{\partial D}P\,dx+Q\,dy=\iint_D\left(Q_x-P_y\right)dA`,
    keyIdeas:[
      {title:"Five checks before Green",explanation:"Identify P,Q; confirm closed piecewise-smooth boundary; inspect smoothness over the region; orient the boundary; compute Qx−Py.",formula:String.raw`\oint_C P\,dx+Q\,dy=\iint_D(Q_x-P_y)dA`},
      {title:"Keep the region on your left",explanation:"For positive orientation, outer edges traverse counterclockwise; inner edges of holes traverse clockwise. Reversing the whole boundary reverses the sign.",formula:String.raw`\oint_{-C}\mathbf F\cdot d\mathbf r=-\oint_C\mathbf F\cdot d\mathbf r`},
      {title:"Circulation vs outward flux",explanation:"Circulation uses scalar curl; flux uses planar divergence. Do not swap the derivative combinations.",formula:String.raw`\oint_C(P\,dy-Q\,dx)=\iint_D(P_x+Q_y)dA`},
      {title:"Area from the boundary",explanation:"Choosing P=−y/2, Q=x/2 makes scalar curl one.",formula:String.raw`A(D)=\frac12\oint_C(x\,dy-y\,dx)`},
      {title:"Multiple boundary components",explanation:"For an annulus, use the signed sum of outer and inner components. Green applies on the annular region when the field is C¹ on a neighborhood of it.",formula:String.raw`\partial D=C_{\rm outer}^{\rm CCW}+C_{\rm inner}^{\rm CW}`},
      {title:"Singularities are not removable by wishful thinking",explanation:"If F is undefined at a point, Green cannot be applied to a filled disk containing that point. You may apply it to an annulus that excludes it.",formula:String.raw`\mathbf G=\left\langle-\frac y{x^2+y^2},\frac x{x^2+y^2}\right\rangle`},
    ],
    workedExamples:[
      ex("Rectangle and constant curl","CCW boundary of 0≤x≤2, 0≤y≤1; evaluate ∮(−y dx+x dy).",String.raw`\boxed{4}`,[step("Curl","P=−y and Q=x.",String.raw`Q_x-P_y=1-(-1)=2`),step("Region area","Rectangle area is 2.",String.raw`\iint_D2\,dA=2(2)=4`)]),
      ex("Circle and converted circulation","CCW x²+y²=4; evaluate ∮(−2y dx+3x dy).",String.raw`\boxed{20\pi}`,[step("Curl","Qx−Py=3−(−2)=5.",String.raw`Q_x-P_y=5`),step("Disk","Area π(2²)=4π.",String.raw`\oint_C=5\cdot4\pi=20\pi`)]),
      ex("Clockwise triangle","CW triangle with vertices (0,0),(3,0),(0,2); integrate xy dx+x² dy.",String.raw`\boxed{-3}`,[step("Curl","P=xy, Q=x²; curl=x.",String.raw`Q_x-P_y=2x-x=x`),step("Region","For 0≤x≤3, 0≤y≤2−2x/3.",String.raw`\int_0^3\int_0^{2-2x/3}x\,dy\,dx=3`),step("Orientation","Clockwise reverses positive orientation.",String.raw`\oint_{C_{\rm CW}}=-3`)]),
      ex("Find ellipse area with boundary work","x=3cos t, y=2sin t, 0≤t≤2π.",String.raw`\boxed{6\pi}`,[step("Use area formula","For CCW parametrization, A=1/2∫(xy′−yx′)dt.",String.raw`xy'-yx'=6\cos^2t+6\sin^2t=6`),step("Integrate","Half of 6 over a full turn is 6π.",String.raw`A=\frac12\int_0^{2\pi}6dt=6\pi`)]),
      ex("Outward flux of a nonlinear field","F=⟨x²,y²⟩, outward flux across 0≤x≤2,0≤y≤1.",String.raw`\boxed{6}`,[step("Divergence","Use Px+Qy, not Qx−Py.",String.raw`\nabla\cdot\mathbf F=2x+2y`),step("Integrate over rectangle","Each variable is independent.",String.raw`\int_0^2\int_0^1(2x+2y)dy\,dx=4+2=6`)]),
      ex("Hole and singularity check","G=⟨−y/r²,x/r²⟩ around 1≤r≤2; use both positively oriented annular boundaries.",String.raw`\boxed{\oint_{\partial D}\mathbf G\cdot d\mathbf r=0}`,[step("Use correct region","The annulus excludes the origin, so the field is smooth on the region.",String.raw`Q_x-P_y=0\quad(r>0)`),step("Orientation","Outer CCW gives +2π; inner CW gives −2π.",String.raw`2\pi-2\pi=0`),step("Warning","The outer circle alone has +2π work; do not fill the singular hole.")]),
    ],
    practice:cards("gt",["Circulation around a rectangle","Circulation around a disk","Clockwise triangle","Area via boundary integral","Outward flux over a rectangle","Circle with reversed orientation","Annulus with a hole","Diagnose a singularity"],["Compute Qx−Py and area.","Constant curl times disk area.","Calculate the CCW result and negate it.","Use (x dy−y dx)/2.","Use Px+Qy.","Clockwise reverses circulation.","Outer CCW, inner CW.","Green requires C¹ throughout the actual region."]),
    resources:[
      {label:"Section 16.4 revised student notes",href:"/handouts/unit16/section-16-4-greens-student-revised.pdf"},
    ],
    connections:["fundamental-theorem-line-integrals","curl-and-divergence","line-integrals","double-integrals-general-regions"],
  },
  {
    slug:"curl-and-divergence",chapter:"Unit 16",section:"16.5",unit:"Vector Calculus",number:33,
    title:"Curl and Divergence",eyebrow:"Local spin and local spread",summary:"Compute and interpret 3D curl and divergence, relate planar curl/flux to Green’s theorem, and distinguish local derivative tests from global topology.",
    keywords:["Stewart 16.5","curl","divergence","irrotational","solenoidal","incompressible","Laplacian","gradient","identities"],
    objectives:["Compute curl and divergence of C¹ vector fields in three dimensions.","Interpret curl direction by the right-hand rule and divergence sign as local outflow or inflow.","Identify irrotational and divergence-free fields independently.","Verify curl(grad f)=0 and div(curl F)=0 under C² hypotheses.","Connect scalar planar curl to Green’s circulation theorem and planar divergence to flux."],
    signatureFormula:String.raw`\nabla\times\mathbf F=\langle R_y-Q_z,\ P_z-R_x,\ Q_x-P_y\rangle,\qquad\nabla\cdot\mathbf F=P_x+Q_y+R_z`,
    keyIdeas:[
      {title:"Curl: a vector",explanation:"Curl measures infinitesimal circulation and points along the local rotation axis. Pay special attention to the sign of the middle component.",formula:String.raw`\nabla\times\mathbf F=\langle R_y-Q_z,P_z-R_x,Q_x-P_y\rangle`},
      {title:"Divergence: a scalar",explanation:"Divergence measures infinitesimal outward flow per unit volume, not rotation. A field may have zero divergence without being stationary.",formula:String.raw`\nabla\cdot\mathbf F=P_x+Q_y+R_z`},
      {title:"Planar Green connection",explanation:"For F=⟨P,Q,0⟩ independent of z, curl has just a k-component, which is exactly Green’s circulation integrand.",formula:String.raw`(\nabla\times\mathbf F)_z=Q_x-P_y`},
      {title:"Two different classifications",explanation:"Irrotational means zero curl; solenoidal or divergence-free means zero divergence. Neither generally implies the other.",formula:String.raw`\nabla\times\mathbf F=\mathbf0,\qquad\nabla\cdot\mathbf F=0`},
      {title:"Second-derivative identities",explanation:"Assuming continuous second partial derivatives gives cancellation of mixed partials.",formula:String.raw`\nabla\times(\nabla f)=\mathbf0,\quad\nabla\cdot(\nabla\times\mathbf F)=0`},
      {title:"Laplacian",explanation:"Divergence of a gradient is the sum of unmixed second partial derivatives.",formula:String.raw`\nabla\cdot(\nabla f)=\nabla^2f=f_{xx}+f_{yy}+f_{zz}`},
      {title:"Domain warning",explanation:"Curl-free need not imply a globally defined scalar potential when the field lives on a domain with a hole. Compare Section 16.3.",formula:String.raw`\nabla\times\mathbf F=0\not\implies\mathbf F=\nabla f\text{ globally}`},
    ],
    workedExamples:[
      ex("Rigid rotation","Compute curl and divergence of F=⟨−y,x,0⟩.",String.raw`\boxed{\nabla\times\mathbf F=\langle0,0,2\rangle,\quad\nabla\cdot\mathbf F=0}`,[step("Curl","The only nonzero curl component is Qx−Py.",String.raw`Q_x-P_y=1-(-1)=2`),step("Divergence","All diagonal derivatives are zero.",String.raw`P_x+Q_y+R_z=0`)]),
      ex("Curl-free gradient","For F=⟨yz,xz,xy⟩, compute curl and find a potential.",String.raw`\boxed{\nabla\times\mathbf F=0,\quad f=xyz+C}`,[step("Curl components","Ry−Qz=x−x=0; Pz−Rx=y−y=0; Qx−Py=z−z=0.",String.raw`\nabla\times\mathbf F=\mathbf0`),step("Find potential","Differentiate xyz in all three coordinates.",String.raw`\nabla(xyz)=\langle yz,xz,xy\rangle`)]),
      ex("The middle component matters","Compute curl of F=⟨xz,xy,yz⟩.",String.raw`\boxed{\langle z,x,y\rangle}`,[step("Component one","Ry−Qz=z−0.",String.raw`R_y-Q_z=z`),step("Component two","Pz−Rx=x−0=x.",String.raw`P_z-R_x=x`),step("Component three","Qx−Py=y−0=y.",String.raw`Q_x-P_y=y`)]),
      ex("Divergence at a point","F=⟨x²y,yz²,xz⟩; evaluate divergence at (1,2,3).",String.raw`\boxed{14}`,[step("Partial derivatives","Px=2xy, Qy=z², Rz=x.",String.raw`\nabla\cdot\mathbf F=2xy+z^2+x`),step("Evaluate","2·1·2+9+1=14, positive local outflow.",String.raw`\nabla\cdot\mathbf F(1,2,3)=14`)]),
      ex("Curl of a vertical field","F=⟨0,0,xy⟩.",String.raw`\boxed{\nabla\times\mathbf F=\langle x,-y,0\rangle}`,[step("Assign components","P=Q=0, R=xy.",String.raw`R_y=x,\quad R_x=y`),step("Insert signs","Middle component equals Pz−Rx=−y.",String.raw`\nabla\times\mathbf F=\langle x,-y,0\rangle`)]),
      ex("Compare local spin and expansion","For A=⟨x,y,z⟩ and B=⟨−y,x,0⟩, find both diagnostics.",String.raw`\boxed{\nabla\cdot A=3,\ \nabla\times A=0;\quad\nabla\cdot B=0,\ \nabla\times B=\langle0,0,2\rangle}`,[step("Radial field","Coordinate derivatives on the diagonal each contribute one; cross-partials vanish.",String.raw`\nabla\cdot A=3,\quad\nabla\times A=0`),step("Rotational field","Cross-partial difference is 2; divergence vanishes.",String.raw`\nabla\cdot B=0,\quad\nabla\times B=2\mathbf k`)]),
    ],
    practice:cards("cd",["Curl of a vertical field","Divergence of a polynomial field","Rigid rotation diagnostics","Gradient and zero curl","Curl of a linear 3D field","Divergence at a point","Laplacian of a scalar polynomial","Classify rotation versus expansion"],["Use Ry−Qz, Pz−Rx, Qx−Py.","Add the matching-coordinate partials.","Rigid rotation has curl but no divergence.","Differentiate a scalar potential.","Track the minus sign in the middle component.","First differentiate, then evaluate.","Sum fxx, fyy, and fzz.","Compute curl and divergence independently."]),
    resources:[
      {label:"Section 16.5 student notes",href:"/handouts/unit16/section-16-5-curl-divergence-student.pdf"},
    ],
    connections:["greens-theorem","fundamental-theorem-line-integrals","vector-fields","gradient"],
  },
];
