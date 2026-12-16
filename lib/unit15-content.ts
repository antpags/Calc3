import type { Module } from "@/lib/content-types";

export const unit15Modules: Module[] = [
  {
    slug: "double-integrals-rectangles",
    chapter: "Unit 15",
    section: "15.1",
    unit: "Multiple Integrals",
    number: 21,
    title: "Double Integrals over Rectangles",
    eyebrow: "Accumulate over area",
    summary:
      "Build double integrals from two-dimensional Riemann sums, evaluate iterated integrals in either order, and use them for average value and volume.",
    keywords: [
      "Section 15.1",
      "double integral",
      "Riemann sum",
      "rectangular partition",
      "Fubini's Theorem",
      "iterated integral",
      "signed volume",
      "average value",
    ],
    objectives: [
      "Translate a rectangular partition and sample points into a double Riemann sum.",
      "Interpret a double integral as accumulated signed volume over a rectangle.",
      "Use Fubini's Theorem to evaluate dy dx and dx dy iterated integrals.",
      "Treat the non-integration variable as a constant and select an efficient order when possible.",
      "Compute average value, volume beneath a surface, and volume between surfaces.",
      "Use geometry to determine where intersecting surfaces switch top and bottom before integrating.",
    ],
    signatureFormula: String.raw`\iint_R f\,dA=\lim_{m,n\to\infty}\sum_{i=1}^{m}\sum_{j=1}^{n}f(x_{ij}^*,y_{ij}^*)\,\Delta A`,
    keyIdeas: [
      {
        title: "From one-dimensional sums to area sums",
        explanation:
          "A single-variable Riemann sum adds height times interval width. In two dimensions, partition a rectangle into subrectangles and add height times subrectangle area.",
        formula: String.raw`\sum f(x_i^*)\,\Delta x\quad\longrightarrow\quad\sum_i\sum_j f(x_{ij}^*,y_{ij}^*)\,\Delta A`,
      },
      {
        title: "Rectangular partitions and sample points",
        explanation:
          "For R=[a,b]×[c,d], divide the x-interval into m pieces and the y-interval into n pieces. Choose one sample point in each subrectangle.",
        formula: String.raw`\Delta x=\frac{b-a}{m},\qquad\Delta y=\frac{d-c}{n},\qquad\Delta A=\Delta x\,\Delta y`,
        note: "A finite Riemann sum is an approximation. The double integral is the limit as the largest subrectangle dimensions approach zero.",
      },
      {
        title: "Definition and signed volume",
        explanation:
          "When the limit exists, it defines the double integral. Positive function values contribute volume above the xy-plane, while negative values subtract volume below it.",
        formula: String.raw`\iint_R f(x,y)\,dA`,
        note: "If f≥0, the integral is ordinary volume beneath z=f and above R. If f changes sign, the integral is net signed volume.",
      },
      {
        title: "Properties, bounds, and estimates",
        explanation:
          "Double integrals are linear, additive over nonoverlapping regions, and preserve inequalities. Minimum and maximum values bound the integral over a rectangle.",
        formula: String.raw`m\le f\le M\Longrightarrow m\,\operatorname{Area}(R)\le\iint_R f\,dA\le M\,\operatorname{Area}(R)`,
        note: "These bounds are useful for checking whether a computed value has a reasonable sign and size.",
      },
      {
        title: "Fubini's Theorem and iterated integrals",
        explanation:
          "For a continuous function on a rectangle, evaluate the double integral by integrating one variable at a time. Either order gives the same value.",
        formula: String.raw`\iint_R f\,dA=\int_a^b\!\int_c^d f(x,y)\,dy\,dx=\int_c^d\!\int_a^b f(x,y)\,dx\,dy`,
      },
      {
        title: "One variable is constant during each step",
        explanation:
          "In an inner dy integral, x behaves like a constant. In an inner dx integral, y behaves like a constant. After evaluating the inner bounds, integrate the resulting one-variable expression.",
        formula: String.raw`\int_c^d x^2y\,dy=x^2\left[\frac{y^2}{2}\right]_c^d`,
        note: "A frequent error is to differentiate or integrate the wrong variable inside the inner integral.",
      },
      {
        title: "Choose an efficient order and use separability",
        explanation:
          "On a rectangle the bounds stay constant, so choose the order that gives the simpler antiderivative. If f(x,y)=p(x)q(y), the double integral factors into two single integrals.",
        formula: String.raw`\iint_R p(x)q(y)\,dA=\left(\int_a^b p(x)\,dx\right)\left(\int_c^d q(y)\,dy\right)`,
      },
      {
        title: "Average value and volume",
        explanation:
          "Divide total accumulation by area to find average value. For volume between surfaces, integrate top minus bottom only after determining which surface is higher on each part of the region.",
        formula: String.raw`f_{\mathrm{avg}}=\frac1{\operatorname{Area}(R)}\iint_R f\,dA,\qquad V=\iint_R(\text{top}-\text{bottom})\,dA`,
        note: "If the surfaces intersect inside R, split R where the identity of the top surface changes; otherwise signed cancellation can produce an incorrect volume.",
      },
    ],
    workedExamples: [
      {
        title: "A double Riemann sum",
        prompt: "Approximate the integral of f(x,y)=x+2y over [0,2]×[0,2] using a 2×2 partition and upper-right sample points.",
        steps: [
          {
            label: "Find the subrectangle dimensions",
            explanation: "Each coordinate interval has length 2 and is divided into two equal pieces.",
            math: String.raw`\Delta x=1,\qquad\Delta y=1,\qquad\Delta A=1`,
          },
          {
            label: "List the sample points",
            explanation: "The upper-right corners are (1,1), (1,2), (2,1), and (2,2).",
            math: String.raw`(x_{ij}^*,y_{ij}^*)=(1,1),(1,2),(2,1),(2,2)`,
          },
          {
            label: "Evaluate the heights",
            explanation: "Substitute each sample point into f=x+2y.",
            math: String.raw`f=3,5,4,6`,
          },
          {
            label: "Add height times area",
            explanation: "Every subrectangle has area 1.",
            math: String.raw`S=\bigl(3+5+4+6\bigr)(1)=18`,
          },
        ],
        answer: String.raw`S=18`,
      },
      {
        title: "Evaluate in the order dy dx",
        prompt: "Evaluate the iterated integral over 0≤x≤2 and 1≤y≤3.",
        display: String.raw`\int_0^2\int_1^3(3x^2+2y)\,dy\,dx`,
        steps: [
          {
            label: "Integrate with respect to y",
            explanation: "Treat x as a constant during the inner integral.",
            math: String.raw`\int_1^3(3x^2+2y)\,dy=\left[3x^2y+y^2\right]_1^3=6x^2+8`,
          },
          {
            label: "Integrate with respect to x",
            explanation: "Use the result of the inner integral as the outer integrand.",
            math: String.raw`\int_0^2(6x^2+8)\,dx=\left[2x^3+8x\right]_0^2`,
          },
          {
            label: "Evaluate",
            explanation: "Substitute the outer bounds.",
            math: String.raw`16+16=32`,
          },
        ],
        answer: String.raw`32`,
      },
      {
        title: "Evaluate in the order dx dy",
        prompt: "Evaluate the iterated integral over −1≤x≤2 and 0≤y≤3.",
        display: String.raw`\int_0^3\int_{-1}^2(2x+y)\,dx\,dy`,
        steps: [
          {
            label: "Integrate with respect to x",
            explanation: "Treat y as a constant in the inner integral.",
            math: String.raw`\int_{-1}^2(2x+y)\,dx=\left[x^2+xy\right]_{-1}^{2}=3+3y`,
          },
          {
            label: "Integrate with respect to y",
            explanation: "Now integrate the one-variable expression.",
            math: String.raw`\int_0^3(3+3y)\,dy=\left[3y+\frac32y^2\right]_0^3`,
          },
          {
            label: "Evaluate",
            explanation: "The exact value is a clean rational number.",
            math: String.raw`9+\frac{27}{2}=\frac{45}{2}`,
          },
        ],
        answer: String.raw`\frac{45}{2}`,
      },
      {
        title: "Use a separable integrand",
        prompt: "Evaluate ∬R x²eʸ dA for R=[0,3]×[0,ln 2].",
        steps: [
          {
            label: "Recognize the product",
            explanation: "The integrand is a function of x times a function of y, and the region is a rectangle.",
            math: String.raw`x^2e^y=p(x)q(y)`,
          },
          {
            label: "Factor the integral",
            explanation: "Apply the separable-integrand property.",
            math: String.raw`\iint_Rx^2e^y\,dA=\left(\int_0^3x^2\,dx\right)\left(\int_0^{\ln2}e^y\,dy\right)`,
          },
          {
            label: "Evaluate both factors",
            explanation: "The first factor is 9 and the second is 1.",
            math: String.raw`\left[\frac{x^3}{3}\right]_0^3\left[e^y\right]_0^{\ln2}=9(2-1)=9`,
          },
        ],
        answer: String.raw`9`,
      },
      {
        title: "Choose the efficient order",
        prompt: "Evaluate ∬R x cos(xy) dA on R=[0,π]×[0,1].",
        steps: [
          {
            label: "Inspect the integrand",
            explanation: "Because x is the derivative of xy with respect to y, integrating dy first uses a direct substitution.",
            math: String.raw`\int_0^\pi\int_0^1x\cos(xy)\,dy\,dx`,
          },
          {
            label: "Integrate with respect to y",
            explanation: "Treat x as constant; an antiderivative is sin(xy).",
            math: String.raw`\int_0^1x\cos(xy)\,dy=\left[\sin(xy)\right]_0^1=\sin x`,
          },
          {
            label: "Finish the outer integral",
            explanation: "Integrate sin x on [0,π].",
            math: String.raw`\int_0^\pi\sin x\,dx=2`,
          },
        ],
        answer: String.raw`2`,
      },
      {
        title: "Average value over a rectangle",
        prompt: "Find the average value of f(x,y)=2x+3y+1 on R=[0,4]×[0,2].",
        steps: [
          {
            label: "Find the area",
            explanation: "The rectangle has side lengths 4 and 2.",
            math: String.raw`\operatorname{Area}(R)=8`,
          },
          {
            label: "Compute the total integral",
            explanation: "Integrate the affine function over the rectangle.",
            math: String.raw`\int_0^4\int_0^2(2x+3y+1)\,dy\,dx=64`,
          },
          {
            label: "Divide by area",
            explanation: "Average value is total accumulation per unit area.",
            math: String.raw`f_{\mathrm{avg}}=\frac{64}{8}=8`,
          },
        ],
        answer: String.raw`f_{\mathrm{avg}}=8`,
      },
      {
        title: "Volume beneath a surface",
        prompt: "Find the volume beneath z=12−x−2y and above R=[0,4]×[0,3].",
        steps: [
          {
            label: "Check the sign",
            explanation: "The smallest height occurs at (4,3) and equals 2, so the surface stays above the rectangle.",
            math: String.raw`12-4-2(3)=2>0`,
          },
          {
            label: "Set up the volume integral",
            explanation: "Height times area accumulates volume.",
            math: String.raw`V=\int_0^4\int_0^3(12-x-2y)\,dy\,dx`,
          },
          {
            label: "Evaluate",
            explanation: "Integrate first in y and then in x.",
            math: String.raw`V=\int_0^4(27-3x)\,dx=108-24=84`,
          },
        ],
        answer: String.raw`V=84`,
      },
      {
        title: "Intersecting surfaces: determine top before integrating",
        prompt: "Find the volume between z=4−x² and z=2+x above R=[−2,2]×[0,3].",
        steps: [
          {
            label: "Find the intersections",
            explanation: "Set the surface heights equal. The curves meet at x=−2 and x=1 for every y.",
            math: String.raw`4-x^2=2+x\Longrightarrow x^2+x-2=0\Longrightarrow x=-2,1`,
          },
          {
            label: "Identify the top surface",
            explanation: "At x=0, 4−x² is higher. For 1<x≤2, 2+x is higher, so split at x=1.",
            math: String.raw`\text{top}=4-x^2\text{ on }[-2,1],\qquad\text{top}=2+x\text{ on }[1,2]`,
          },
          {
            label: "Construct the split volume integral",
            explanation: "Use top minus bottom on each subrectangle.",
            math: String.raw`V=\int_0^3\!\left[\int_{-2}^{1}(2-x-x^2)\,dx+\int_{1}^{2}(x^2+x-2)\,dx\right]dy`,
          },
          {
            label: "Evaluate and interpret",
            explanation: "The x-integrals are 9/2 and 11/6. Their sum is 19/3, and the y-interval has length 3.",
            math: String.raw`V=3\left(\frac92+\frac{11}{6}\right)=19`,
          },
        ],
        answer: String.raw`V=19`,
      },
    ],
    practice: [
      {
        id: "di-1",
        prompt: "Compute a midpoint double Riemann sum on a rectangular grid.",
        hint: "Find Δx, Δy, and ΔA, evaluate at every midpoint, and add.",
        solution: "The generated steps use the same rectangle, partition, sample points, and affine function as the prompt.",
        answer: String.raw`\text{Generated from the displayed parameters.}`,
      },
      {
        id: "di-2",
        prompt: "Set up a double integral over a rectangle in both orders.",
        hint: "Constant rectangle bounds remain constant in either order.",
        solution: "The generated answer writes equivalent dy dx and dx dy integrals.",
        answer: String.raw`\text{Generated from the displayed parameters.}`,
      },
      {
        id: "di-3",
        prompt: "Evaluate an iterated integral in the order dy dx.",
        hint: "Treat x as a constant during the inner integration with respect to y.",
        solution: "The generated steps compute the inner antiderivative, apply y-bounds, and then integrate in x.",
        answer: String.raw`\text{Generated from the displayed parameters.}`,
      },
      {
        id: "di-4",
        prompt: "Evaluate an iterated integral in the order dx dy.",
        hint: "Treat y as a constant during the inner integration with respect to x.",
        solution: "The generated steps compute the inner antiderivative, apply x-bounds, and then integrate in y.",
        answer: String.raw`\text{Generated from the displayed parameters.}`,
      },
      {
        id: "di-5",
        prompt: "Evaluate a separable double integral.",
        hint: "Factor the integral into an x-integral times a y-integral.",
        solution: "The generated steps evaluate both one-variable factors and multiply them.",
        answer: String.raw`\text{Generated from the displayed parameters.}`,
      },
      {
        id: "di-6",
        prompt: "Select the more efficient order of integration.",
        hint: "Look for a factor that is the derivative of the inner expression in one variable.",
        solution: "The generated explanation identifies the direct substitution and the more efficient order.",
        answer: String.raw`\text{Generated from the displayed parameters.}`,
      },
      {
        id: "di-7",
        prompt: "Find volume beneath a surface over a rectangle.",
        hint: "First check that the generated height stays nonnegative on the entire rectangle.",
        solution: "The generated steps integrate the height function and verify its minimum value.",
        answer: String.raw`\text{Generated from the displayed parameters.}`,
      },
      {
        id: "di-8",
        prompt: "Find volume between two surfaces over a rectangle.",
        hint: "Integrate top minus bottom and check that the difference stays positive.",
        solution: "The generated steps construct and evaluate the height-difference integral.",
        answer: String.raw`\text{Generated from the displayed parameters.}`,
      },
      {
        id: "di-9",
        prompt: "Find the average value of a function over a rectangle.",
        hint: "Divide the double integral by the rectangle's area.",
        solution: "The generated steps compute total accumulation and divide by area.",
        answer: String.raw`\text{Generated from the displayed parameters.}`,
      },
    ],
    connections: ["multivariable-functions", "partial-derivatives", "lagrange-multipliers"],
  },
];
