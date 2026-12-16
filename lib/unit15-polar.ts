import type { Module } from "@/lib/content-types";

/** Original Section 15.3 examples aligned with the harmonized Unit 15 notes/key.
 * Source: Stewart 15.3 student notes and teacher key (Unit 15 Standardized).
 */
export const polarModule: Module = {
  slug: "double-integrals-polar-coordinates",
  chapter: "Unit 15",
  section: "15.3",
  unit: "Multiple Integrals",
  number: 23,
  title: "Double Integrals in Polar Coordinates",
  eyebrow: "Read the ray, include the radius",
  summary: "Describe disks, sectors, annuli, and offset circles with angular and radial bounds, understand the polar area factor, and evaluate area, volume, and radial integrals.",
  keywords: ["Section 15.3", "polar coordinates", "polar region", "polar area element", "Jacobian", "double integral", "annular sector", "offset circle", "volume", "radial symmetry"],
  objectives: [
    "Recognize circles, annuli, and sectors where polar coordinates simplify the geometry.",
    "Convert between Cartesian and polar descriptions of curves and integrands.",
    "Select one angular interval and valid inner and outer radial bounds.",
    "Explain the factor r from the area of a thin polar cell.",
    "Evaluate polar double integrals, including radial functions.",
    "Use symmetry and average value over symmetric regions.",
    "Interpret double integrals as area, accumulated quantity, and volume.",
  ],
  signatureFormula: String.raw`\iint_D f(x,y)\,dA=\int_\alpha^\beta\!\int_{g_1(\theta)}^{g_2(\theta)}f(r\cos\theta,r\sin\theta)\,r\,dr\,d\theta`,
  keyIdeas: [
    { title: "A point is a radius and an angle", explanation: "Measure r from the origin and θ counterclockwise from the positive x-axis. Use r ≥ 0 and a continuous angle interval that sweeps the region once.", formula: String.raw`x=r\cos\theta,\quad y=r\sin\theta,\quad r^2=x^2+y^2`, note: "For angle recovery use the quadrant-aware atan2(y,x), not arctan(y/x) alone." },
    { title: "The area element widens with radius", explanation: "A cell between radii r and r+Δr and rays separated by Δθ is an annular sector. Its exact area approaches r Δr Δθ to first order.", formula: String.raw`\Delta A=\frac12((r+\Delta r)^2-r^2)\Delta\theta= r\Delta r\Delta\theta+\frac12(\Delta r)^2\Delta\theta`, note: "In the differential limit, dA=r dr dθ; omitting r gives the wrong weighting." },
    { title: "Read a representative ray", explanation: "Sweep θ from α to β. On each ray, enter the region at g₁(θ) and leave at g₂(θ). Split the angle interval if a boundary formula changes.", formula: String.raw`D=\{(r,\theta):\alpha\le\theta\le\beta,\ g_1(\theta)\le r\le g_2(\theta)\}`, note: "Check g₁ ≥ 0 and g₂ ≥ g₁ throughout the stated interval." },
    { title: "Three substitutions, not just one", explanation: "Convert the integrand, convert the region, and replace dA. Integrate in r first when bounds have the given polar form.", formula: String.raw`f(x,y)\mapsto f(r\cos\theta,r\sin\theta),\quad dA\mapsto r\,dr\,d\theta` },
    { title: "Circles, sectors, and offset circles", explanation: "Centered circles have constant r. An offset circle through the origin has an angle-dependent radius that must be nonnegative.", formula: String.raw`x^2+y^2=a^2\Rightarrow r=a,\quad x^2+y^2=2ax\Rightarrow r=2a\cos\theta` },
    { title: "Average value on a region", explanation: "Divide the total accumulation of a continuous quantity by the area. For a disk of radius a, the average of x²+y² is a²/2.", formula: String.raw`f_{\mathrm{avg}}=\frac1{A(D)}\iint_D f\,dA,\qquad (r^2)_{\mathrm{avg}}=\frac{a^2}{2}` },
    { title: "Area, volume, and symmetry", explanation: "Integrate 1 for area, top-minus-bottom height for nonnegative volume, or a signed quantity for accumulated mass. Odd integrands cancel on symmetric domains.", formula: String.raw`A(D)=\frac12\int_\alpha^\beta(g_2^2-g_1^2)\,d\theta,\qquad V=\iint_D h\,dA`, note: "Average value is (1/A) times the double integral when A>0." },
  ],
  workedExamples: [
    {
      title: "A weighted integral over a disk", prompt: "Evaluate the integral of 2+x²+y² over the disk x²+y²≤9.", display: String.raw`\iint_D(2+x^2+y^2)\,dA,\quad D:x^2+y^2\le9`,
      steps: [
        {label: "Identify the disk", explanation: "Every ray from the origin reaches radius 3; use one complete revolution.", math: String.raw`0\le\theta\le2\pi,\quad0\le r\le3`},
        {label: "Convert the integrand and area", explanation: "Replace x²+y² with r² and include the polar area factor.", math: String.raw`I=\int_0^{2\pi}\!\int_0^3(2+r^2)r\,dr\,d\theta`},
        {label: "Integrate in r", explanation: "Apply the power rule to 2r+r³.", math: String.raw`\int_0^3(2r+r^3)\,dr=\left[r^2+\frac{r^4}{4}\right]_0^3=\frac{117}{4}`},
        {label: "Finish and interpret", explanation: "The integrand is nonnegative, so the weighted accumulation must be positive.", math: String.raw`I=2\pi\cdot\frac{117}{4}=\frac{117\pi}{2}`},
      ], answer: String.raw`\boxed{\frac{117\pi}{2}}`,
    },
    {
      title: "An annular sector", prompt: "Integrate the constant density 2 between circles of radii 1 and 3, from θ=π/6 to θ=π/2.",
      steps: [
        {label: "Sketch the swept wedge", explanation: "The inner and outer arcs are r=1 and r=3. The angle width is π/3.", math: String.raw`\frac\pi6\le\theta\le\frac\pi2,\quad1\le r\le3`},
        {label: "Use the polar integral", explanation: "Constant density times the annular-sector area.", math: String.raw`I=\int_{\pi/6}^{\pi/2}\!\int_1^3 2r\,dr\,d\theta`},
        {label: "Evaluate", explanation: "Integrating 2r gives the squared-radius difference 9−1=8.", math: String.raw`I=(9-1)\left(\frac\pi2-\frac\pi6\right)=\frac{8\pi}{3}`},
      ], answer: String.raw`\boxed{\frac{8\pi}{3}}`,
    },
    {
      title: "Convert a Cartesian semicircle", prompt: "Evaluate the Cartesian integral over the upper semicircle of radius 2.", display: String.raw`\int_{-2}^{2}\int_{0}^{\sqrt{4-x^2}}(x^2+y^2)\,dy\,dx`,
      steps: [
        {label: "Recognize the geometry", explanation: "The upper half of x²+y²≤4 is one semicircle traced by θ from 0 to π.", math: String.raw`0\le\theta\le\pi,\quad0\le r\le2`},
        {label: "Rewrite the entire integral", explanation: "Convert x²+y² to r² and multiply by r.", math: String.raw`I=\int_0^\pi\!\int_0^2r^3\,dr\,d\theta`},
        {label: "Evaluate", explanation: "The radial antiderivative is r⁴/4.", math: String.raw`I=\int_0^\pi4\,d\theta=4\pi`},
      ], answer: String.raw`\boxed{4\pi}`,
    },
    {
      title: "A higher-power radial function", prompt: "Evaluate (x²+y²)² over the disk x²+y²≤4.",
      steps: [
        {label: "Choose polar bounds", explanation: "The disk has radius 2 and all angles.", math: String.raw`0\le r\le2,\quad0\le\theta\le2\pi`},
        {label: "Transform the integrand", explanation: "The radial function becomes r⁴, and dA supplies another r.", math: String.raw`I=\int_0^{2\pi}\!\int_0^2 r^5\,dr\,d\theta`},
        {label: "Evaluate the power", explanation: "Integrate r⁵ and then integrate the constant angular result.", math: String.raw`I=2\pi\left[\frac{r^6}{6}\right]_0^2=\frac{64\pi}{3}`},
      ], answer: String.raw`\boxed{\frac{64\pi}{3}}`,
    },
    {
      title: "An offset circle with a changing radius", prompt: "Find the area of the disk x²+y²≤4x.",
      steps: [
        {label: "Convert the boundary", explanation: "Substitute r²=4r cos θ. The boundary through the origin is r=4 cos θ.", math: String.raw`r=4\cos\theta,\quad-\frac\pi2\le\theta\le\frac\pi2`},
        {label: "Trace each ray", explanation: "Because r≥0, only angles with cos θ≥0 are allowed.", math: String.raw`0\le r\le4\cos\theta`},
        {label: "Set up area", explanation: "The outer radius depends on θ.", math: String.raw`A=\int_{-\pi/2}^{\pi/2}\!\int_0^{4\cos\theta}r\,dr\,d\theta=8\int_{-\pi/2}^{\pi/2}\cos^2\theta\,d\theta`},
        {label: "Evaluate and check", explanation: "The disk is centered at (2,0) with radius 2, so its area must be 4π.", math: String.raw`A=8\cdot\frac\pi2=4\pi`},
      ], answer: String.raw`\boxed{4\pi}`,
    },
    {
      title: "Symmetry avoids integration", prompt: "Evaluate the signed integral of xy over the disk x²+y²≤25.",
      steps: [
        {label: "Locate the symmetry", explanation: "Reflecting (x,y) across either axis keeps the radius-5 disk unchanged but changes the sign of xy.", math: String.raw`f(-x,y)=-f(x,y)`},
        {label: "Write the polar form", explanation: "The factor xy becomes r² cos θ sin θ, then multiply by r.", math: String.raw`I=\int_0^{2\pi}\!\int_0^5r^3\cos\theta\sin\theta\,dr\,d\theta`},
        {label: "Cancel paired points", explanation: "Equal-area reflections contribute opposite signs, so the total signed accumulation vanishes.", math: String.raw`\int_0^{2\pi}\cos\theta\sin\theta\,d\theta=0\Rightarrow I=0`},
      ], answer: String.raw`\boxed{0}`,
    },
    {
      title: "Volume below a paraboloid", prompt: "Find the volume beneath z=9−x²−y² and above the disk x²+y²≤9.",
      steps: [
        {label: "Confirm the height", explanation: "The paraboloid meets z=0 at r=3, so 9−r² is nonnegative across the base.", math: String.raw`0\le r\le3,\quad0\le\theta\le2\pi`},
        {label: "Set up volume", explanation: "Integrate height times polar area.", math: String.raw`V=\int_0^{2\pi}\!\int_0^3(9-r^2)r\,dr\,d\theta`},
        {label: "Compute the radial part", explanation: "Evaluate the positive radial antiderivative.", math: String.raw`\left[\frac{9r^2}{2}-\frac{r^4}{4}\right]_0^3=\frac{81}{4}`},
        {label: "Finish the volume", explanation: "Multiply by the complete angular sweep 2π.", math: String.raw`V=2\pi\cdot\frac{81}{4}=\frac{81\pi}{2}`},
      ], answer: String.raw`\boxed{\frac{81\pi}{2}}`,
    },
  ],
  practice: [
    {id:"pc-1",prompt:"Identify a region from polar bounds.",hint:"Read the inner and outer circles and the two bounding rays.",solution:"A new annular sector is selected with each generated problem.",answer:String.raw`\text{See the exact generated bounds.}`},
    {id:"pc-2",prompt:"Convert a Cartesian circle to polar form.",hint:"Use x²+y²=r² and x=r cosθ or y=r sinθ.",solution:"Solve the circle equation and restrict the angular sweep where the radius is nonnegative.",answer:String.raw`\text{See the generated radius.}`},
    {id:"pc-3",prompt:"Determine radial and angular bounds.",hint:"Take the nonnegative square roots of both radial inequalities.",solution:"Translate the annular region into a single angular interval and radial range.",answer:String.raw`\text{See the generated bounds.}`},
    {id:"pc-4",prompt:"Integrate powers over disks.",hint:"Remember the extra r in dA and use the power rule.",solution:"Integrate r^(2k+1) from 0 to the generated radius.",answer:String.raw`\text{See the generated exact integral.}`},
    {id:"pc-5",prompt:"Integrate over annular sectors.",hint:"The area is half the difference of squared radii times angle width.",solution:"Integrate cr over the specified polar bounds.",answer:String.raw`\text{See the generated exact value.}`},
    {id:"pc-6",prompt:"Convert a Cartesian disk integral.",hint:"The disk becomes r from 0 to R and θ from 0 to 2π; use u=r².",solution:"Evaluate the transformed exponential radial integral.",answer:String.raw`\text{See the transformed integral.}`},
    {id:"pc-7",prompt:"Integrate a radial distance function.",hint:"√(x²+y²)=r; multiply by r and integrate r².",solution:"Evaluate the accumulated radial quantity.",answer:String.raw`\text{See the generated exact value.}`},
    {id:"pc-8",prompt:"Find the volume over a circular base.",hint:"Check the height is nonnegative, then integrate (H−r²)r.",solution:"Compute paraboloid volume using the radius and height parameters.",answer:String.raw`\text{See the generated exact volume.}`},
  ],
  connections: ["double-integrals-general-regions", "double-integrals-rectangles"],
};
