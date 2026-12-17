import type { Module } from "@/lib/content-types";

/** Stewart 15.7, based on pp. 1–4 of the harmonized 15.7–15.8 student notes and teacher answer key.
 * Section 15.8 spherical coordinates is intentionally NOT introduced as a separate lesson here.
 * Examples marked website extension go beyond the teacher-key worked examples.
 */
export const cylindricalModule: Module = {
  slug: "triple-integrals-cylindrical-coordinates",
  chapter: "Unit 15",
  section: "15.7",
  unit: "Multiple Integrals",
  number: 26,
  title: "Triple Integrals in Cylindrical Coordinates",
  eyebrow: "Turn a polar footprint into a three-dimensional solid",
  summary: "Convert a solid to cylindrical coordinates, build angular, radial, and vertical bounds, and evaluate triple integrals with the essential Jacobian factor r.",
  keywords: ["Stewart 15.7", "cylindrical coordinates", "triple integrals", "polar footprint", "Jacobian", "r dz dr dtheta", "paraboloid", "cylinder", "cone", "offset disk", "mass", "symmetry"],
  objectives: [
    "Convert x, y, z and surfaces between rectangular and cylindrical form.",
    "Explain why cylindrical volume elements contain the factor r.",
    "Read the xy-plane projection as an angle interval followed by radial bounds.",
    "Write vertical bounds from bottom and top surfaces and check their intersection.",
    "Evaluate volume, radial integrands, and variable-density mass in cylindrical coordinates.",
    "Use symmetry only when both the region and integrand justify it.",
    "Set up offset disks and first-quadrant solids without assuming a full 2π sweep.",
  ],
  signatureFormula: String.raw`\iiint_E f\,dV=\int_\alpha^\beta\!\int_{r_{\min}(\theta)}^{r_{\max}(\theta)}\!\int_{z_{\min}(r,\theta)}^{z_{\max}(r,\theta)} f(r\cos\theta,r\sin\theta,z)\,r\,dz\,dr\,d\theta`,
  keyIdeas: [
    { title: "Coordinate dictionary", explanation: "Keep the height z. Replace the xy-plane by polar radius and angle; choose the correct quadrant for θ, not just the inverse tangent value.", formula: String.raw`x=r\cos\theta,\quad y=r\sin\theta,\quad r^2=x^2+y^2,\quad z=z` },
    { title: "A wedge, not a rectangular box", explanation: "The tangential side of a tiny wedge is approximately r dθ. The volume is dr times that tangential length times dz. The Jacobian cannot be omitted.", formula: String.raw`dV=r\,dr\,d\theta\,dz`, note: "The differential factors may be reordered, but the bounds must follow the chosen order." },
    { title: "Angles → radius → height", explanation: "For dz dr dθ, select the angular sector, trace each ray from its inner radial curve to its outer one, then sweep z from floor to ceiling.", formula: String.raw`\alpha\le\theta\le\beta,\quad r_{\min}(\theta)\le r\le r_{\max}(\theta),\quad z_{\min}(r,\theta)\le z\le z_{\max}(r,\theta)` },
    { title: "Convert the whole problem", explanation: "Replace every occurrence of x²+y², x, y, and every boundary with cylindrical expressions; transform the integrand and multiply by r.", formula: String.raw`x^2+y^2=r^2,\quad z=x^2+y^2\ \Longrightarrow\ z=r^2` },
    { title: "Find the rim before the radius", explanation: "If a plane is above a paraboloid, their intersection determines the last radius at which the vertical height stays nonnegative.", formula: String.raw`z=r^2\text{ and }z=H\ \Longrightarrow\ 0\le r\le\sqrt H` },
    { title: "Polar projections are not always full disks", explanation: "An annulus begins at a positive radius, a quadrant limits the angle, and an offset disk can have a radius bound that depends on θ.", formula: String.raw`x^2+y^2\le2ax\ \Longrightarrow\ -\frac\pi2\le\theta\le\frac\pi2,\quad0\le r\le2a\cos\theta`, note: "For a>0; the origin is included at the radial lower bound." },
    { title: "Parity and physical meaning", explanation: "Symmetry may cancel an odd integrand, but only if the solid is invariant under the relevant reflection. Integrate density for mass, 1 for volume.", formula: String.raw`V=\iiint_E1\,dV,\qquad m=\iiint_E\delta\,dV` },
  ],
  workedExamples: [
    { title: "Paraboloid capped by a plane (teacher-key example)", prompt: "Find the volume above z=x²+y² and below z=4.", display: String.raw`E:\quad x^2+y^2\le z\le4`, steps: [
      { label: "Find the intersection", explanation: "At the rim z=r²=4, so the radius is 2.", math: String.raw`0\le r\le2` },
      { label: "Set the angle and height", explanation: "The solid makes a full rotation and the paraboloid is its floor.", math: String.raw`0\le\theta\le2\pi,\qquad r^2\le z\le4` },
      { label: "Add the Jacobian", explanation: "Integrate 1 over the solid; the transformed volume element is r dz dr dθ.", math: String.raw`V=\int_0^{2\pi}\int_0^2\int_{r^2}^4 r\,dz\,dr\,d\theta` },
      { label: "Evaluate and check", explanation: "The height 4−r² is nonnegative and drops to zero on the rim.", math: String.raw`V=2\pi\int_0^2(4-r^2)r\,dr=8\pi` },
    ], answer: String.raw`\boxed{8\pi}` },
    { title: "Paraboloid roof over the xy-plane (teacher-key guided setup)", prompt: "Set up the volume below z=9−x²−y² and above z=0; then evaluate.", steps: [
      { label: "Transform the surfaces", explanation: "The vertical roof becomes 9−r². Its intersection with the xy-plane is r=3.", math: String.raw`z_{\max}=9-r^2,\qquad0\le r\le3` },
      { label: "Describe the solid", explanation: "A complete circular footprint and nonnegative height.", math: String.raw`0\le\theta\le2\pi,\quad0\le z\le9-r^2` },
      { label: "Integrate", explanation: "The integrand 1 acquires the factor r.", math: String.raw`V=\int_0^{2\pi}\int_0^3\int_0^{9-r^2}r\,dz\,dr\,d\theta=\frac{81\pi}{2}` },
    ], answer: String.raw`\boxed{\frac{81\pi}{2}}` },
    { title: "Radial integrand on a cylinder (teacher-key example)", prompt: "Evaluate ∭E (x²+y²) dV for x²+y²≤4 and 0≤z≤3.", steps: [
      { label: "Transform integrand", explanation: "x²+y² becomes r², which must be multiplied by the Jacobian r.", math: String.raw`(x^2+y^2)\,dV=r^3\,dz\,dr\,d\theta` },
      { label: "Build the bounds", explanation: "Radius runs 0 to 2, and the height is 3 for all points in the disk.", math: String.raw`\int_0^{2\pi}\int_0^2\int_0^3 r^3\,dz\,dr\,d\theta` },
      { label: "Evaluate and bound-check", explanation: "The cylinder volume is 12π and the integrand ranges from 0 to 4.", math: String.raw`3(2\pi)\left[\frac{r^4}{4}\right]_0^2=24\pi\quad(0\le24\pi\le48\pi)` },
    ], answer: String.raw`\boxed{24\pi}` },
    { title: "Mass proportional to height (teacher-key extension)", prompt: "For the solid above z=r² and below z=4, find mass if density is δ=kz, k>0.", steps: [
      { label: "Reuse the geometry", explanation: "The solid is identical to the first example.", math: String.raw`0\le\theta\le2\pi,\quad0\le r\le2,\quad r^2\le z\le4` },
      { label: "Integrate density", explanation: "Multiply density kz by the cylindrical Jacobian r.", math: String.raw`m=k\int_0^{2\pi}\int_0^2\int_{r^2}^4zr\,dz\,dr\,d\theta` },
      { label: "Evaluate", explanation: "The z-integral gives (16−r⁴)/2, then integrate r.", math: String.raw`m=\pi k\int_0^2(16r-r^5)\,dr=\frac{64\pi k}{3}` },
    ], answer: String.raw`\boxed{\frac{64\pi k}{3}}` },
    { title: "An offset disk in polar form (teacher-key guided practice)", prompt: "Convert x²+y²≤2x to cylindrical radial and angle bounds.", steps: [
      { label: "Complete the square", explanation: "This is a disk with center (1,0) and radius 1.", math: String.raw`(x-1)^2+y^2\le1` },
      { label: "Transform the inequality", explanation: "Substitute x=r cosθ and divide by r for r>0 (also include r=0).", math: String.raw`r^2\le2r\cos\theta\ \Longrightarrow\ 0\le r\le2\cos\theta` },
      { label: "Require nonnegative radius", explanation: "cosθ≥0 on the right half-plane angular sweep.", math: String.raw`-\frac\pi2\le\theta\le\frac\pi2` },
    ], answer: String.raw`\boxed{-\frac\pi2\le\theta\le\frac\pi2,\quad0\le r\le2\cos\theta}` },
    { title: "A first-octant cylindrical volume (teacher-key mixed practice)", prompt: "Find the volume inside x²+y²≤16, below z=6, in the first octant.", steps: [
      { label: "Set the angular sector", explanation: "First octant means x,y,z≥0, so only the first-quadrant disk is used.", math: String.raw`0\le\theta\le\frac\pi2` },
      { label: "Set radius and height", explanation: "The circular wall has radius 4 and the vertical interval runs from 0 to 6.", math: String.raw`0\le r\le4,\qquad0\le z\le6` },
      { label: "Integrate", explanation: "Quarter circle area times height agrees with the integral.", math: String.raw`V=\int_0^{\pi/2}\int_0^4\int_0^6r\,dz\,dr\,d\theta=24\pi` },
    ], answer: String.raw`\boxed{24\pi}` },
    { title: "Angular symmetry (teacher-key concept check)", prompt: "Explain why ∭E xz dV is zero on the full cylinder x²+y²≤4, 0≤z≤3.", steps: [
      { label: "Check the region", explanation: "Reflecting x to −x leaves this cylinder unchanged.", math: String.raw`(x,y,z)\in E\iff(-x,y,z)\in E` },
      { label: "Check the integrand", explanation: "xz changes sign under this reflection. In cylindrical coordinates, xz=r z cosθ.", math: String.raw`\int_0^{2\pi}\cos\theta\,d\theta=0` },
      { label: "Conclude", explanation: "The integrand and the rest of the measure are symmetric, so signed contributions cancel.", math: String.raw`\iiint_E xz\,dV=\int_0^3\int_0^2\int_0^{2\pi}r^2z\cos\theta\,d\theta\,dr\,dz=0` },
    ], answer: String.raw`\boxed{0}` },
    { title: "Cone floor with cylindrical wall (teacher-key mixed setup)", prompt: "Set up ∭E (x²+y²+z) dV inside r=2, above z=r, and below z=4.", steps: [
      { label: "Transform the integrand", explanation: "x²+y²+z becomes r²+z.", math: String.raw`f=r^2+z` },
      { label: "Read the vertical fibers", explanation: "The cone z=r is below the horizontal plane z=4 for 0≤r≤2.", math: String.raw`0\le\theta\le2\pi,\quad0\le r\le2,\quad r\le z\le4` },
      { label: "Build the integral", explanation: "Include r with the transformed integrand.", math: String.raw`\iiint_E f\,dV=\int_0^{2\pi}\int_0^2\int_r^4(r^2+z)r\,dz\,dr\,d\theta` },
    ], answer: String.raw`\boxed{\int_0^{2\pi}\int_0^2\int_r^4(r^2+z)r\,dz\,dr\,d\theta}` },
  ],
  practice: [
    { id: "cy-1", prompt: "Paraboloid-to-plane volume", hint: "Find the rim from r²=H and include r.", solution: "Evaluate the height times the Jacobian over the circular footprint.", answer: String.raw`\text{See generated solution}` },
    { id: "cy-2", prompt: "Downward paraboloid volume", hint: "Use the root of H−r² to find the radial limit.", solution: "Integrate (H−r²)r over a full turn.", answer: String.raw`\text{See generated solution}` },
    { id: "cy-3", prompt: "Radial moment on a cylinder", hint: "The integrand r² becomes r³ with the Jacobian.", solution: "Separate the z, r, and θ integrals.", answer: String.raw`\text{See generated solution}` },
    { id: "cy-4", prompt: "Mass with height-dependent density", hint: "Multiply kz by the cylindrical Jacobian r.", solution: "Integrate z first on the capped paraboloid.", answer: String.raw`\text{See generated solution}` },
    { id: "cy-5", prompt: "First-quadrant cylinder", hint: "Use π/2, not 2π, for the angular span.", solution: "Quarter-disk area times height.", answer: String.raw`\text{See generated solution}` },
    { id: "cy-6", prompt: "Offset disk projection", hint: "Use r²≤2ar cosθ and require cosθ≥0.", solution: "Determine the angular sweep and ray length.", answer: String.raw`\text{See generated solution}` },
    { id: "cy-7", prompt: "Symmetry on a full cylinder", hint: "Check the region under x→−x and the odd factor.", solution: "The full angular integral of cosθ vanishes.", answer: String.raw`\text{See generated solution}` },
    { id: "cy-8", prompt: "Annular cylinder volume", hint: "The radial lower limit is positive.", solution: "Area of outer disk minus inner disk, times height.", answer: String.raw`\text{See generated solution}` },
  ],
  connections: ["triple-integrals", "double-integrals-polar-coordinates", "surface-area"],
};
