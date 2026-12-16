import type { Module } from "@/lib/content-types";

export const lagrangeMultipliersModule: Module = {
  slug: "lagrange-multipliers",
  chapter: "Unit 14",
  section: "14.8",
  unit: "Constrained Optimization",
  number: 20,
  title: "Lagrange Multipliers",
  eyebrow: "Optimize while staying on a constraint",
  summary:
    "Find constrained extrema by matching the objective's gradient with the constraint's normal direction, then compare every valid candidate.",
  keywords: [
    "Section 14.8",
    "Lagrange multipliers",
    "constrained optimization",
    "objective function",
    "constraint",
    "gradient",
    "absolute extrema",
  ],
  objectives: [
    "Identify the objective function and constraint equation in a constrained optimization problem.",
    "Explain geometrically why the objective and constraint gradients are parallel at a regular constrained extremum.",
    "Construct and solve a complete Lagrange system in two or three variables.",
    "Check special cases, compare candidate values, and state absolute extrema when the hypotheses support them.",
    "Recognize situations in which the standard Lagrange multiplier method is incomplete or does not apply.",
  ],
  signatureFormula: String.raw`\nabla f=\lambda\nabla g,\qquad g=c`,
  keyIdeas: [
    {
      title: "Objective and constraint",
      explanation:
        "The objective f is the quantity to maximize or minimize. The equation g=c restricts the allowed points to a curve or surface; only points satisfying the constraint may be compared.",
      formula: String.raw`\text{optimize }f(x,y,\ldots)\quad\text{subject to}\quad g(x,y,\ldots)=c`,
      note: "Write these two roles explicitly before differentiating. Mixing the objective and constraint is a common setup error.",
    },
    {
      title: "Why the gradients are parallel",
      explanation:
        "At a regular constrained extremum, every tangent direction to the constraint produces zero first-order change in f. Therefore ∇f is normal to the same tangent space as ∇g, so the two gradients are parallel.",
      formula: String.raw`\nabla f(P)=\lambda\nabla g(P)`,
      note: "The multiplier λ is a scale factor; it is not an extra coordinate and it need not be positive.",
    },
    {
      title: "Build the full system",
      explanation:
        "Match one gradient component at a time and keep the original constraint. For a three-variable problem, this produces four equations in x, y, z, and λ.",
      formula: String.raw`f_x=\lambda g_x,\quad f_y=\lambda g_y,\quad f_z=\lambda g_z,\quad g=c`,
      note: "Do not omit the constraint equation. The gradient equations alone usually describe points that are not feasible.",
    },
    {
      title: "Solve systematically",
      explanation:
        "Use symmetry, subtraction, substitution, or ratios to reduce the component equations. Before dividing by a variable or expression, separately test the case in which it equals zero.",
      formula: String.raw`\text{component equations}\longrightarrow\text{relations among variables}\longrightarrow\text{constraint}`, 
      note: "Dividing by x, y, z, or λ without checking zero can discard valid candidates.",
    },
    {
      title: "Candidates are not conclusions",
      explanation:
        "Substitute every real solution back into the constraint, evaluate f at each valid point, and compare values. On a compact constraint, a continuous objective has absolute maximum and minimum values.",
      formula: String.raw`f(P_1),\ f(P_2),\ldots\quad\Longrightarrow\quad f_{\min},\ f_{\max}`,
      note: "For constraints with endpoints, corners, inequality boundaries, or multiple pieces, include those additional candidates.",
    },
    {
      title: "Conditions and limitations",
      explanation:
        "The standard theorem assumes differentiability and a regular constraint, meaning ∇g is not zero at the candidate. A noncompact constraint may have no absolute maximum or minimum, and Lagrange equations may miss singular constraint points.",
      formula: String.raw`\nabla g(P)\ne\mathbf0\quad\text{for the regular-constraint theorem}`, 
      note: "If ∇g=0, inspect the point directly. If the feasible set is unbounded or not closed, also analyze end behavior.",
    },
  ],
  workedExamples: [
    {
      title: "Linear objective on a circle",
      prompt: "Find the absolute maximum and minimum of f(x,y)=3x+4y subject to x²+y²=25.",
      steps: [
        {
          label: "Identify the functions",
          explanation: "The objective is f=3x+4y and the constraint is g=x²+y²=25.",
          math: String.raw`\nabla f=\langle3,4\rangle,\qquad\nabla g=\langle2x,2y\rangle`,
        },
        {
          label: "Construct the Lagrange system",
          explanation: "Set corresponding gradient components equal and retain the circle equation.",
          math: String.raw`3=2\lambda x,\qquad4=2\lambda y,\qquad x^2+y^2=25`,
        },
        {
          label: "Solve the system",
          explanation: "The first two equations give x=3/(2λ) and y=2/λ. Substitution into the constraint determines λ.",
          math: String.raw`\frac9{4\lambda^2}+\frac4{\lambda^2}=25\Longrightarrow\lambda=\pm\frac12`,
        },
        {
          label: "Check and compare",
          explanation: "Both points lie on the circle. Evaluate the objective at each.",
          math: String.raw`f(3,4)=25,\qquad f(-3,-4)=-25`,
        },
      ],
      answer: String.raw`\text{Maximum }25\text{ at }(3,4);\qquad\text{minimum }-25\text{ at }(-3,-4)`,
    },
    {
      title: "Product objective on an ellipse",
      prompt: "Find the absolute extrema of f(x,y)=xy subject to x²+4y²=4.",
      steps: [
        {
          label: "Differentiate",
          explanation: "Use g=x²+4y² as the constraint function.",
          math: String.raw`\nabla f=\langle y,x\rangle,\qquad\nabla g=\langle2x,8y\rangle`,
        },
        {
          label: "Construct the system",
          explanation: "The Lagrange equations and constraint must hold together.",
          math: String.raw`y=2\lambda x,\qquad x=8\lambda y,\qquad x^2+4y^2=4`,
        },
        {
          label: "Check zero cases",
          explanation: "If x=0 or y=0, the two component equations cannot both hold at a point on the ellipse, so no candidate is lost before division.",
          math: String.raw`x=0\text{ or }y=0\quad\Longrightarrow\quad\text{no Lagrange solution}`, 
        },
        {
          label: "Solve the nonzero case",
          explanation: "Combining the first two equations gives 16λ²=1. The sign of λ determines whether x and y have the same or opposite signs.",
          math: String.raw`\lambda=\pm\frac14,\qquad y=\pm\frac x2,\qquad x=\pm\sqrt2`,
        },
        {
          label: "Compare values",
          explanation: "Same-sign coordinates give xy=1; opposite signs give xy=−1.",
          math: String.raw`f_{\max}=1,\qquad f_{\min}=-1`,
        },
      ],
      answer: String.raw`\text{Maximum }1\text{ at }(\sqrt2,1/\sqrt2),(-\sqrt2,-1/\sqrt2);\ \text{minimum }-1\text{ at }(\sqrt2,-1/\sqrt2),(-\sqrt2,1/\sqrt2)`,
    },
    {
      title: "Maximum-area rectangle with fixed perimeter",
      prompt: "A rectangle has perimeter 40. Use Lagrange multipliers to find its maximum possible area.",
      steps: [
        {
          label: "Model the problem",
          explanation: "Let x and y be nonnegative side lengths. Maximize A=xy subject to 2x+2y=40.",
          math: String.raw`A(x,y)=xy,\qquad g(x,y)=2x+2y=40`,
        },
        {
          label: "Construct the system",
          explanation: "Match the gradient of area with the normal to the perimeter line.",
          math: String.raw`y=2\lambda,\qquad x=2\lambda,\qquad2x+2y=40`,
        },
        {
          label: "Solve",
          explanation: "The first two equations show x=y. The constraint then fixes both side lengths.",
          math: String.raw`x=y=10`,
        },
        {
          label: "Interpret and check the boundary",
          explanation: "The square has area 100. Degenerate boundary rectangles with one side zero have area 0, so the interior candidate is the absolute maximum.",
          math: String.raw`A_{\max}=10\cdot10=100`,
        },
      ],
      answer: String.raw`10\text{ by }10\text{ square};\qquad A_{\max}=100`,
    },
    {
      title: "Closest point to the origin",
      prompt: "Find the point on x+2y=10 closest to the origin.",
      steps: [
        {
          label: "Choose a convenient objective",
          explanation: "Minimizing squared distance gives the same point as minimizing distance and avoids a square root.",
          math: String.raw`f(x,y)=x^2+y^2,\qquad g(x,y)=x+2y=10`,
        },
        {
          label: "Construct the system",
          explanation: "Set ∇f=λ∇g and keep the line equation.",
          math: String.raw`2x=\lambda,\qquad2y=2\lambda,\qquad x+2y=10`,
        },
        {
          label: "Solve",
          explanation: "Use x=λ/2 and y=λ in the constraint.",
          math: String.raw`\frac\lambda2+2\lambda=10\Longrightarrow\lambda=4\Longrightarrow(x,y)=(2,4)`,
        },
        {
          label: "Interpret",
          explanation: "The squared distance is 20, so the distance is 2√5. The line is closed and distance grows without bound along it, so this is the absolute minimum.",
          math: String.raw`d=\sqrt{2^2+4^2}=2\sqrt5`,
        },
      ],
      answer: String.raw`(2,4)\text{ is closest, at distance }2\sqrt5`,
    },
    {
      title: "Three variables with a plane constraint",
      prompt: "Minimize f(x,y,z)=x²+y²+z² subject to x+2y+2z=9.",
      steps: [
        {
          label: "Compute gradients",
          explanation: "The objective is squared distance from the origin; the constraint is a plane.",
          math: String.raw`\nabla f=\langle2x,2y,2z\rangle,\qquad\nabla g=\langle1,2,2\rangle`,
        },
        {
          label: "Construct the system",
          explanation: "There are three component equations plus the plane equation.",
          math: String.raw`2x=\lambda,\quad2y=2\lambda,\quad2z=2\lambda,\quad x+2y+2z=9`,
        },
        {
          label: "Solve",
          explanation: "Substitute x=λ/2, y=λ, and z=λ into the plane equation.",
          math: String.raw`\frac\lambda2+2\lambda+2\lambda=9\Longrightarrow\lambda=2\Longrightarrow(1,2,2)`,
        },
        {
          label: "Classify",
          explanation: "Squared distance is strictly convex, so the unique candidate is the absolute minimum. The unbounded plane has no maximum distance from the origin.",
          math: String.raw`f(1,2,2)=9,\qquad d_{\min}=3`,
        },
      ],
      answer: String.raw`\text{Absolute minimum }9\text{ at }(1,2,2);\qquad\text{no absolute maximum}`,
    },
    {
      title: "Three-variable product on a simplex",
      prompt: "Find the absolute maximum and minimum of xyz when x,y,z≥0 and x+y+z=12.",
      steps: [
        {
          label: "Solve the positive interior case",
          explanation: "For positive coordinates, use f=xyz and g=x+y+z.",
          math: String.raw`\langle yz,xz,xy\rangle=\lambda\langle1,1,1\rangle`,
        },
        {
          label: "Use symmetry",
          explanation: "Since x, y, and z are nonzero, yz=xz=xy implies x=y=z.",
          math: String.raw`x=y=z,\qquad x+y+z=12\Longrightarrow x=y=z=4`,
        },
        {
          label: "Evaluate the interior candidate",
          explanation: "The product at the symmetric point is 64.",
          math: String.raw`f(4,4,4)=64`,
        },
        {
          label: "Check special boundary cases",
          explanation: "If any coordinate is zero, the product is zero. The feasible simplex is closed and bounded, so comparing the interior and boundary values gives the absolute extrema.",
          math: String.raw`f_{\min}=0,\qquad f_{\max}=64`,
        },
      ],
      answer: String.raw`\text{Maximum }64\text{ at }(4,4,4);\qquad\text{minimum }0\text{ wherever }xyz=0`,
    },
  ],
  practice: [
    {
      id: "lag-1",
      prompt: "Find the absolute extrema of a linear objective on a circle.",
      hint: "Set the constant objective gradient parallel to the radial gradient of the circle.",
      solution: "Solve ∇f=λ∇g with the circle equation, then compare the two antipodal candidates.",
      answer: String.raw`\text{Generated from the displayed parameters.}`,
    },
    {
      id: "lag-2",
      prompt: "Find the absolute extrema of a product objective on a circle.",
      hint: "Write both component equations, check zero cases, and then compare the sign patterns.",
      solution: "Use the Lagrange system for xy subject to a circle and compare all four candidates.",
      answer: String.raw`\text{Generated from the displayed parameters.}`,
    },
    {
      id: "lag-3",
      prompt: "Maximize the area of a rectangle with fixed perimeter.",
      hint: "Use A=xy and 2x+2y=P; the Lagrange equations force equal side lengths.",
      solution: "Solve the area-perimeter Lagrange system and check the degenerate boundary.",
      answer: String.raw`\text{Generated from the displayed parameters.}`,
    },
    {
      id: "lag-4",
      prompt: "Find the point on a line closest to the origin.",
      hint: "Minimize x²+y² instead of the square-root distance.",
      solution: "Set the squared-distance gradient parallel to the line's normal vector.",
      answer: String.raw`\text{Generated from the displayed parameters.}`,
    },
    {
      id: "lag-5",
      prompt: "Minimize squared distance in three variables subject to a plane constraint.",
      hint: "Use ∇(x²+y²+z²)=λ∇g and solve all four equations.",
      solution: "The closest point lies in the direction of the plane's normal vector.",
      answer: String.raw`\text{Generated from the displayed parameters.}`,
    },
  ],
  connections: ["gradient", "directional-derivatives", "extrema-second-derivative-test", "double-integrals-rectangles"],
};
