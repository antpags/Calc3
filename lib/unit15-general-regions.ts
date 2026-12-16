import type { Module } from "@/lib/content-types";

/** Section 15.2. Adapted against the harmonized Unit 15 student notes and teacher key.
 * Source mapping and editorial rules: docs/HARMONIZED-LESSON-STANDARD.md.
 * This is an additive record: all existing module slugs, numbers and practice IDs stay intact.
 */
export const generalRegionsModule: Module = {
  slug: "double-integrals-general-regions",
  chapter: "Unit 15",
  section: "15.2",
  unit: "Multiple Integrals",
  number: 22,
  title: "Double Integrals over General Regions",
  eyebrow: "Read the region, then integrate",
  summary: "Use vertical or horizontal slices to describe curved regions, set up and evaluate double integrals, reverse the order, and split a region when its boundary changes.",
  keywords: ["Section 15.2", "Type I region", "Type II region", "vertical slice", "horizontal slice", "general region", "nonrectangular region", "reversing integration order", "split integral", "area between curves", "volume between surfaces"],
  objectives: [
    "Identify Type I (vertical-slice) and Type II (horizontal-slice) descriptions of a region.",
    "Determine correct outer and inner limits from curves and their intersections.",
    "Evaluate a double integral over a curved region using inside-out integration.",
    "Reverse the order of integration by re-describing the region, not just swapping differentials.",
    "Split an integral when the upper, lower, left, or right boundary changes.",
    "Find area and volume over a general region with double integrals.",
  ],
  signatureFormula: String.raw`\iint_D f\,dA=\int_a^b\!\int_{g_1(x)}^{g_2(x)}f\,dy\,dx`,
  keyIdeas: [
    {
      title: "Type I: vertical slices",
      explanation: "Choose an x-value, then travel upward from the lower curve to the upper curve. The outer x-interval runs left to right.",
      formula: String.raw`D=\{(x,y):a\le x\le b,\ g_1(x)\le y\le g_2(x)\}`,
      note: "Integrate dy first and dx second. A boundary function may depend on x.",
    },
    {
      title: "Type II: horizontal slices",
      explanation: "Choose a y-value, then travel rightward from the left curve to the right curve. The outer y-interval runs bottom to top.",
      formula: String.raw`\iint_D f\,dA=\int_c^d\!\int_{h_1(y)}^{h_2(y)}f(x,y)\,dx\,dy`,
      note: "Use dx first and dy second; left/right boundaries are functions of y.",
    },
    {
      title: "Bounds describe geometry",
      explanation: "Sketch the region and find intersections. Choose a typical slice, identify its entry and exit curves, and only then write the integral.",
      formula: String.raw`\text{outer interval}\;\longrightarrow\;\text{inner lower/upper limits}`,
      note: "Changing the order requires new limits. Simply exchanging dx and dy changes the region.",
    },
    {
      title: "Choosing an efficient order",
      explanation: "Prefer the direction that describes the region with fewer pieces and makes the inner antiderivative manageable.",
      formula: String.raw`\int_a^b\!\int_{g_1(x)}^{g_2(x)} f\,dy\,dx\;=\;\int_c^d\!\int_{h_1(y)}^{h_2(y)} f\,dx\,dy`,
      note: "These expressions are equal when they cover the same region and the required integrability conditions hold.",
    },
    {
      title: "Split when a boundary switches",
      explanation: "If one vertical or horizontal slice cannot use the same pair of boundary formulas throughout, partition the outer interval at the switch.",
      formula: String.raw`\iint_D f\,dA=\iint_{D_1}f\,dA+\iint_{D_2}f\,dA`,
      note: "The pieces may share a boundary but must not overlap in area.",
    },
    {
      title: "Area and volume",
      explanation: "Integrating 1 measures the region's area. Integrating a nonnegative top-minus-bottom height gives volume between surfaces.",
      formula: String.raw`A(D)=\iint_D1\,dA,\qquad V=\iint_D(z_{\rm top}-z_{\rm bottom})\,dA`,
      note: "Check which surface is above the other on the entire region before computing volume.",
    },
  ],
  workedExamples: [
    {
      title: "Type I setup: a parabola and a line",
      prompt: "Let D be bounded by y=x² and y=2−x. Set up ∬D (x+2y) dA with vertical slices.",
      steps: [
        { label: "Intersect the curves", explanation: "Equate the y-values to find the leftmost and rightmost x-values.", math: String.raw`x^2=2-x\Rightarrow(x+2)(x-1)=0\Rightarrow x=-2,1` },
        { label: "Read the vertical slice", explanation: "Between these intersections the parabola is lower and the line is upper.", math: String.raw`-2\le x\le1,\qquad x^2\le y\le 2-x` },
        { label: "Write the integral", explanation: "The inner differential is dy, so the y-bounds depend on x.", math: String.raw`\int_{-2}^1\int_{x^2}^{2-x}(x+2y)\,dy\,dx` },
      ],
      answer: String.raw`\int_{-2}^1\int_{x^2}^{2-x}(x+2y)\,dy\,dx`,
    },
    {
      title: "Area between the same curves",
      prompt: "Find the area between y=x² and y=2−x.",
      steps: [
        { label: "Use the Type I bounds", explanation: "The x-interval and the two boundary curves were established above.", math: String.raw`A=\int_{-2}^1\int_{x^2}^{2-x}1\,dy\,dx` },
        { label: "Integrate vertically", explanation: "The inner integral computes height of each vertical slice.", math: String.raw`A=\int_{-2}^1(2-x-x^2)\,dx` },
        { label: "Evaluate", explanation: "Use the outer endpoints −2 and 1.", math: String.raw`A=\left[2x-\frac{x^2}{2}-\frac{x^3}{3}\right]_{-2}^{1}=\frac92` },
      ],
      answer: String.raw`A=\frac92`,
    },
    {
      title: "Type II setup: two sideways parabolas",
      prompt: "Let D be bounded by x=y² and x=2−y². Set up ∬D 3xy dA using horizontal slices.",
      steps: [
        { label: "Find the y-intersections", explanation: "Solve the equality of the two x-coordinates.", math: String.raw`y^2=2-y^2\Rightarrow y^2=1\Rightarrow -1\le y\le1` },
        { label: "Locate left and right", explanation: "For every y from −1 to 1, x=y² is the left boundary.", math: String.raw`y^2\le x\le2-y^2` },
        { label: "Write the order dx dy", explanation: "Use horizontal slices and integrate x first.", math: String.raw`\int_{-1}^1\int_{y^2}^{2-y^2}3xy\,dx\,dy` },
      ],
      answer: String.raw`\int_{-1}^1\int_{y^2}^{2-y^2}3xy\,dx\,dy`,
    },
    {
      title: "Evaluate on a curved region",
      prompt: "Evaluate ∬D 6x dA where 0≤x≤2 and x²≤y≤2x.",
      steps: [
        { label: "Translate D into bounds", explanation: "The lower boundary is y=x² and the upper boundary is y=2x.", math: String.raw`I=\int_0^2\int_{x^2}^{2x}6x\,dy\,dx` },
        { label: "Integrate y", explanation: "Keep x constant during the inner step.", math: String.raw`I=\int_0^2 6x(2x-x^2)\,dx=\int_0^2(12x^2-6x^3)\,dx` },
        { label: "Evaluate x", explanation: "Compute the final one-variable integral.", math: String.raw`I=\left[4x^3-\tfrac32x^4\right]_0^2=32-24=8` },
      ],
      answer: String.raw`I=8`,
    },
    {
      title: "Reverse an order of integration",
      prompt: "Reverse the displayed double integral without evaluating it.",
      display: String.raw`\int_0^1\int_{x^2}^x f(x,y)\,dy\,dx`,
      steps: [
        { label: "Describe the original region", explanation: "Draw the parabola below the line between x=0 and x=1.", math: String.raw`0\le x\le1,\quad x^2\le y\le x` },
        { label: "Read a horizontal slice", explanation: "The region ranges from y=0 to y=1. Solve y≤x and x²≤y for x.", math: String.raw`0\le y\le1,\quad y\le x\le\sqrt y` },
        { label: "Rewrite in dx dy", explanation: "Keep the same region with the correct inner x-limits.", math: String.raw`\int_0^1\int_y^{\sqrt y}f(x,y)\,dx\,dy` },
      ],
      answer: String.raw`\int_0^1\int_y^{\sqrt y}f(x,y)\,dx\,dy`,
    },
    {
      title: "Split at a changing boundary",
      prompt: "Describe ∬D f dA in vertical slices for D above y=0: its upper boundary follows y=x+2 on −2≤x≤0, then y=2−x² on 0≤x≤√2.",
      steps: [
        { label: "Check the joining point", explanation: "At x=0, both upper formulas equal 2. The relevant boundary changes at x=0.", math: String.raw`h(x)=\begin{cases}x+2&-2\le x\le0\\2-x^2&0\le x\le\sqrt2\end{cases}` },
        { label: "Write two vertical-slice integrals", explanation: "The lower boundary y=0 stays fixed; the upper formula changes at x=0.", math: String.raw`\int_{-2}^0\int_0^{x+2}f\,dy\,dx+\int_0^{\sqrt2}\int_0^{2-x^2}f\,dy\,dx` },
      ],
      answer: String.raw`\int_{-2}^0\int_0^{x+2}f\,dy\,dx+\int_0^{\sqrt2}\int_0^{2-x^2}f\,dy\,dx`,
    },
    {
      title: "Volume over a triangular region",
      prompt: "Find the volume beneath z=3x above D: 0≤x≤2, 0≤y≤x.",
      steps: [
        { label: "Identify the height and the region", explanation: "The height z=3x is nonnegative throughout the triangle.", math: String.raw`V=\int_0^2\int_0^x3x\,dy\,dx` },
        { label: "Integrate inside-out", explanation: "Integrating in y multiplies the height by the slice length x.", math: String.raw`V=\int_0^2 3x^2\,dx` },
        { label: "Evaluate", explanation: "Apply the power rule.", math: String.raw`V=\left[x^3\right]_0^2=8` },
      ],
      answer: String.raw`V=8`,
    },
  ],
  practice: [
    { id: "gr-1", prompt: "Set up a Type I region and find its area.", hint: "Intersect the curves and subtract lower from upper.", solution: "Each version generates its own boundary equations and computes an exact area.", answer: String.raw`\text{See the computed result.}` },
    { id: "gr-2", prompt: "Describe a Type II region and find its area.", hint: "Integrate right minus left over the y-interval.", solution: "The computed steps use the generated left and right boundary functions.", answer: String.raw`\text{See the computed result.}` },
    { id: "gr-3", prompt: "Evaluate an integral over a curved region.", hint: "Integrate dy first, treating x as constant.", solution: "The computed steps evaluate each generated integral exactly.", answer: String.raw`\text{See the computed result.}` },
    { id: "gr-4", prompt: "Reverse the order for a region between a line and parabola.", hint: "Sketch a horizontal slice and solve both inequalities for x.", solution: "The steps compute the correct new inner and outer bounds.", answer: String.raw`\text{See the computed result.}` },
    { id: "gr-5", prompt: "Split an integral at a piecewise boundary.", hint: "Make one integral on each x-interval where the upper boundary has one formula.", solution: "The generated answer splits at the join and verifies the area.", answer: String.raw`\text{See the computed result.}` },
    { id: "gr-6", prompt: "Compute volume over a triangular base.", hint: "Integrate the positive height over the triangle, inside-out.", solution: "The generated steps calculate an exact volume.", answer: String.raw`\text{See the computed result.}` },
  ],
  connections: ["double-integrals-rectangles", "multivariable-functions"],
};
