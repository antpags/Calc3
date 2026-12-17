import type { Module } from "@/lib/content-types";

/** Stewart 15.8, harmonized Unit 15 student notes and teacher key pp. 5–8.
 * Additional parameterized examples are labeled as website extensions.
 */
export const sphericalModule: Module = {
  slug: "triple-integrals-spherical-coordinates",
  chapter: "Unit 15",
  section: "15.8",
  unit: "Multiple Integrals",
  number: 27,
  title: "Triple Integrals in Spherical Coordinates",
  eyebrow: "Rotate, tilt, and move outward from the origin",
  summary: "Choose spherical coordinates for balls, shells, and cones; interpret azimuth and inclination, build valid bounds, and evaluate with the Jacobian ρ² sinφ.",
  keywords: ["Stewart 15.8", "spherical coordinates", "triple integrals", "rho", "phi", "theta", "Jacobian", "ball", "hemisphere", "cone", "spherical shell", "first moment", "symmetry"],
  objectives: [
    "Convert x, y, z and surfaces among rectangular, cylindrical, and spherical coordinates.",
    "Distinguish the azimuth θ from the inclination φ measured downward from +z.",
    "Recognize spheres ρ=constant, half-planes θ=constant, and cones φ=constant.",
    "Explain both the ρ² and sinφ factors in the spherical volume element.",
    "Build bounds in θ, then φ, then ρ for balls, shells, and cone-restricted solids.",
    "Evaluate volumes and moments with fully transformed integrands.",
    "Use symmetry only after verifying the region and integrand, and choose coordinates by geometry.",
  ],
  signatureFormula: String.raw`\iiint_E f\,dV=\int_{\theta_0}^{\theta_1}\!\int_{\phi_0}^{\phi_1}\!\int_{\rho_0}^{\rho_1}f(\rho\sin\phi\cos\theta,\rho\sin\phi\sin\theta,\rho\cos\phi)\,\rho^2\sin\phi\,d\rho\,d\phi\,d\theta`,
  keyIdeas: [
    { title: "Coordinate dictionary", explanation: "The spherical radius is distance from the origin. The projected cylindrical radius r is ρ sinφ; height z is ρ cosφ.", formula: String.raw`x=\rho\sin\phi\cos\theta,\ y=\rho\sin\phi\sin\theta,\ z=\rho\cos\phi;\quad r=\rho\sin\phi` },
    { title: "Angles have different jobs", explanation: "θ rotates around the z-axis, as in polar coordinates. Stewart's φ tilts DOWN from +z: φ=0 points up, π/2 lies in the xy-plane, π points down.", formula: String.raw`0\le\theta\le2\pi,\quad0\le\phi\le\pi,\quad\rho\ge0` },
    { title: "Two-factor Jacobian", explanation: "A small cell has radial thickness dρ, polar arc ρ dφ, and azimuthal arc ρ sinφ dθ. Near the poles the azimuthal circle shrinks.", formula: String.raw`dV=\rho^2\sin\phi\,d\rho\,d\phi\,d\theta`, note: "Omitting sinφ or either power of ρ produces the wrong volume." },
    { title: "Read the coordinate surfaces", explanation: "A constant ρ is a centered sphere; constant θ is a vertical half-plane; constant φ is a cone. On the upper cone z=r, φ=π/4.", formula: String.raw`\rho=a\text{ (sphere)},\quad\theta=\alpha\text{ (half-plane)},\quad\phi=\beta\text{ (cone)}` },
    { title: "Rotate → tilt → travel radially", explanation: "For dρ dφ dθ choose azimuth first, then inclination, then the interval along each ray. Inner radial limits can depend only on φ and θ.", formula: String.raw`\theta_0\le\theta\le\theta_1,\ \phi_0\le\phi\le\phi_1,\ \rho_0(\theta,\phi)\le\rho\le\rho_1(\theta,\phi)` },
    { title: "Shifted spheres and a cone", explanation: "A sphere centered on the positive z-axis converts to an angle-dependent radial bound. Above z=r means φ≤π/4, not φ≥π/4.", formula: String.raw`x^2+y^2+z^2=2az\ \Longrightarrow\ \rho=2a\cos\phi,\quad z=r\Longrightarrow\phi=\frac\pi4` },
    { title: "Transform the integrand too", explanation: "Replace x²+y²+z² by ρ², z by ρ cosφ, and always multiply the transformed integrand by ρ² sinφ.", formula: String.raw`(x^2+y^2+z^2)\,dV=\rho^4\sin\phi\,d\rho\,d\phi\,d\theta` },
    { title: "Coordinate choice and symmetry", explanation: "Use spherical for centered balls, shells, and cones; cylindrical for z-axis footprints with easy vertical fibers; rectangular for boxes. Reflection can annihilate an odd moment only for a symmetric region.", formula: String.raw`\iiint_{\rho\le a}x\,dV=0,\qquad\iiint_{\substack{\rho\le a\\z\ge0}}z\,dV=\frac{\pi a^4}{4}` },
  ],
  workedExamples: [
    { title: "Volume of a centered ball (teacher-key example)", prompt: "Find the volume inside x²+y²+z²≤a², a>0.", steps: [
      { label: "Convert the ball", explanation: "The sphere is a constant-distance surface; a complete ball covers every direction.", math: String.raw`0\le\rho\le a,\quad0\le\phi\le\pi,\quad0\le\theta\le2\pi` },
      { label: "Include both Jacobian factors", explanation: "The transformed integrand is 1 and the volume element is ρ² sinφ.", math: String.raw`V=\int_0^{2\pi}\int_0^\pi\int_0^a\rho^2\sin\phi\,d\rho\,d\phi\,d\theta` },
      { label: "Separate and evaluate", explanation: "The radial, inclination, and azimuthal factors are a³/3, 2, and 2π.", math: String.raw`V=\frac{a^3}{3}\cdot2\cdot2\pi=\frac{4\pi a^3}{3}` },
    ], answer: String.raw`\boxed{\frac{4\pi a^3}{3}}` },
    { title: "Spherical shell above a cone (teacher-key guided setup)", prompt: "Describe 1≤x²+y²+z²≤9 above z=√(x²+y²); then evaluate its volume.", steps: [
      { label: "Shell surfaces", explanation: "Square roots of the distance-squared bounds give the inner and outer radii.", math: String.raw`1\le\rho\le3` },
      { label: "Interpret above", explanation: "Above the cone points toward +z, not away from it. z=r yields φ=π/4.", math: String.raw`0\le\phi\le\frac\pi4,\quad0\le\theta\le2\pi` },
      { label: "Build the integral", explanation: "The teacher key specifies these bounds; evaluating its volume is a website extension.", math: String.raw`V=\int_0^{2\pi}\int_0^{\pi/4}\int_1^3\rho^2\sin\phi\,d\rho\,d\phi\,d\theta` },
      { label: "Evaluate", explanation: "The radial factor is (27−1)/3, and the polar factor is 1−cos(π/4).", math: String.raw`V=\frac{52\pi}{3}\left(1-\frac{\sqrt2}{2}\right)` },
    ], answer: String.raw`\boxed{\frac{52\pi}{3}\left(1-\frac{\sqrt2}{2}\right)}` },
    { title: "Shifted sphere above a cone (teacher-key example)", prompt: "Find the volume inside x²+y²+z²=4z and above z=√(x²+y²).", steps: [
      { label: "Turn the sphere into a radial bound", explanation: "Apart from the origin, divide ρ²=4ρ cosφ by ρ; include ρ=0 as the lower limit.", math: String.raw`0\le\rho\le4\cos\phi` },
      { label: "Choose the cone angle", explanation: "The upper cone narrows toward +z; every azimuth is permitted.", math: String.raw`0\le\phi\le\frac\pi4,\quad0\le\theta\le2\pi` },
      { label: "Integrate radially", explanation: "The Jacobian contributes ρ² sinφ, not ρ² alone.", math: String.raw`V=\int_0^{2\pi}\int_0^{\pi/4}\int_0^{4\cos\phi}\rho^2\sin\phi\,d\rho\,d\phi\,d\theta` },
      { label: "Evaluate", explanation: "Substitute u=cosφ; the inclination factor is (1−(√2/2)⁴)/4=3/16.", math: String.raw`V=\frac{128\pi}{3}\int_0^{\pi/4}\cos^3\phi\sin\phi\,d\phi=8\pi` },
    ], answer: String.raw`\boxed{8\pi}` },
    { title: "First moment of an upper hemisphere (teacher-key example)", prompt: "Evaluate ∭E z dV for z≥0 inside the ball x²+y²+z²≤a².", steps: [
      { label: "Above the xy-plane", explanation: "Because z=ρcosφ≥0, tilt only through the upper hemisphere.", math: String.raw`0\le\phi\le\frac\pi2,\quad0\le\rho\le a,\quad0\le\theta\le2\pi` },
      { label: "Convert the integrand", explanation: "The z factor supplies one more ρ and cosφ.", math: String.raw`z\,dV=\rho^3\cos\phi\sin\phi\,d\rho\,d\phi\,d\theta` },
      { label: "Evaluate and check sign", explanation: "The radial factor is a⁴/4 and the inclination factor is 1/2. Every point has z≥0.", math: String.raw`\iiint_E z\,dV=(2\pi)\frac{a^4}{4}\frac12=\frac{\pi a^4}{4}` },
    ], answer: String.raw`\boxed{\frac{\pi a^4}{4}}` },
    { title: "Below a cone (teacher-key guided question)", prompt: "Set up the volume inside ρ=5 and below φ=π/3; evaluate as a website extension.", steps: [
      { label: "Correct the inclination orientation", explanation: "Below the upper cone means farther from +z, so φ starts at π/3 and continues to π.", math: String.raw`\frac\pi3\le\phi\le\pi` },
      { label: "Use a full azimuth and radial interval", explanation: "The sphere is centered at the origin.", math: String.raw`V=\int_0^{2\pi}\int_{\pi/3}^{\pi}\int_0^5\rho^2\sin\phi\,d\rho\,d\phi\,d\theta` },
      { label: "Evaluate", explanation: "The inclination integral is 1+cos(π/3)=3/2.", math: String.raw`V=2\pi\frac{125}{3}\frac32=125\pi` },
    ], answer: String.raw`\boxed{125\pi}` },
    { title: "Radial integrand on a ball (teacher-key guided practice)", prompt: "Evaluate ∭E (x²+y²+z²) dV on the ball of radius 2.", steps: [
      { label: "Convert the integrand and measure", explanation: "The integrand is ρ². Multiplication by the spherical Jacobian produces ρ⁴ sinφ.", math: String.raw`(x^2+y^2+z^2)\,dV=\rho^4\sin\phi\,d\rho\,d\phi\,d\theta` },
      { label: "Integrate", explanation: "All directions are included. Evaluating is a website extension to the teacher-key setup.", math: String.raw`I=\int_0^{2\pi}\int_0^\pi\int_0^2\rho^4\sin\phi\,d\rho\,d\phi\,d\theta` },
      { label: "Result", explanation: "The radial contribution is 2⁵/5 and the angular contribution is 4π.", math: String.raw`I=\frac{128\pi}{5}` },
    ], answer: String.raw`\boxed{\frac{128\pi}{5}}` },
    { title: "First-octant shell (teacher-key mixed practice)", prompt: "Evaluate the volume between ρ=2 and ρ=5 in the first octant.", steps: [
      { label: "Read the first octant", explanation: "x,y,z≥0 implies 0≤θ≤π/2 and 0≤φ≤π/2.", math: String.raw`0\le\theta\le\frac\pi2,\quad0\le\phi\le\frac\pi2` },
      { label: "Set the radial shell", explanation: "Both bounding spheres are centered at the origin.", math: String.raw`V=\int_0^{\pi/2}\int_0^{\pi/2}\int_2^5\rho^2\sin\phi\,d\rho\,d\phi\,d\theta` },
      { label: "Evaluate (website extension)", explanation: "The solid is exactly one eighth of the complete spherical shell.", math: String.raw`V=\frac18\cdot\frac{4\pi}{3}(125-8)=\frac{39\pi}{2}` },
    ], answer: String.raw`\boxed{\frac{39\pi}{2}}` },
    { title: "Symmetry and coordinate choice (teacher-key concept check)", prompt: "Why is ∭E x dV=0 for a centered ball? Would you choose spherical for x²+y²+2z²?", steps: [
      { label: "Check the region", explanation: "Reflecting x→−x preserves the centered ball while the integrand x changes sign.", math: String.raw`(x,y,z)\in E\iff(-x,y,z)\in E` },
      { label: "Confirm angular cancellation", explanation: "x becomes ρ sinφ cosθ; its θ integral is zero over a full turn.", math: String.raw`\iiint_E x\,dV=\int_0^{2\pi}\cos\theta\,d\theta\int_0^\pi\sin^2\phi\,d\phi\int_0^a\rho^3\,d\rho=0` },
      { label: "Compare coordinate expressions", explanation: "Cylindrical is r²+2z²; spherical is ρ²(1+cos²φ). Prefer the coordinates that simplify BOTH bounds and integrand.", math: String.raw`x^2+y^2+2z^2=r^2+2z^2=\rho^2(1+\cos^2\phi)` },
    ], answer: String.raw`\boxed{\iiint_E x\,dV=0}` },
  ],
  practice: [
    { id: "sp-1", prompt: "Ball volume", hint: "Full θ and φ intervals; include ρ² sinφ.", solution: "Integrate ρ² radially and sinφ over 0 to π.", answer: "\\text{See generated solution}" },
    { id: "sp-2", prompt: "Upper-hemisphere volume", hint: "The inclination stops at π/2.", solution: "Only half the full-ball volume remains.", answer: "\\text{See generated solution}" },
    { id: "sp-3", prompt: "Shell above a 45° cone", hint: "1≤ρ≤3 generalizes to a≤ρ≤b, and φ≤π/4.", solution: "Multiply the radial shell factor by 1−cos(π/4).", answer: "\\text{See generated solution}" },
    { id: "sp-4", prompt: "Shifted sphere above a cone", hint: "The spherical boundary is ρ=2a cosφ.", solution: "Integrate cos³φ sinφ from 0 to π/4.", answer: "\\text{See generated solution}" },
    { id: "sp-5", prompt: "First moment of a hemisphere", hint: "Convert z to ρ cosφ before multiplying by the Jacobian.", solution: "Separate the radial power ρ³ from cosφ sinφ.", answer: "\\text{See generated solution}" },
    { id: "sp-6", prompt: "Radial second moment", hint: "(x²+y²+z²) dV becomes ρ⁴ sinφ dρ dφ dθ.", solution: "Integrate ρ⁴ over a ball.", answer: "\\text{See generated solution}" },
    { id: "sp-7", prompt: "First-octant spherical shell", hint: "Both θ and φ range from 0 to π/2.", solution: "One eighth of the full shell is retained.", answer: "\\text{See generated solution}" },
    { id: "sp-8", prompt: "Odd integrand on a centered ball", hint: "Reflection x→−x leaves the region unchanged.", solution: "The angular cosθ factor integrates to zero.", answer: "\\text{See generated solution}" },
  ],
  connections: ["triple-integrals-cylindrical-coordinates", "triple-integrals", "double-integrals-polar-coordinates"],
};
