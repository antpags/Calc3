import type { PracticeProblem } from "./content-types.js";
// Resolve the TypeScript source in Next/Webpack; the test compiler rewrites .ts to .js.
import { generateIntelligentProblem } from "./intelligent-practice.ts";
import { legacyLessonById } from "./lesson-practice-catalog.ts";
import { generateObjectiveProblem, objectiveArchetypeKey } from "./objective-archetypes.ts";

export type PracticeStep = {
  label: string;
  explanation: string;
  math?: string;
};

export type GeneratedPracticeProblem = PracticeProblem & {
  seed: number;
  parameters: Record<string, number | string | boolean>;
  steps: PracticeStep[];
};

type Body = Omit<GeneratedPracticeProblem, "id" | "seed">;
type Rng = ReturnType<typeof makeRng>;
type Generator = (rng: Rng) => Body;

function makeRng(seed: number) {
  let state = seed >>> 0;
  const next = () => {
    state += 0x6d2b79f5;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const int = (min: number, max: number) => Math.floor(next() * (max - min + 1)) + min;
  const pick = <T,>(items: readonly T[]) => items[int(0, items.length - 1)];
  const sign = () => (next() < 0.5 ? -1 : 1);
  const nonzero = (min = -5, max = 5) => {
    let value = 0;
    while (value === 0) value = int(min, max);
    return value;
  };
  return { next, int, pick, sign, nonzero };
}

function hash(text: string) {
  let value = 2166136261;
  for (let i = 0; i < text.length; i += 1) {
    value ^= text.charCodeAt(i);
    value = Math.imul(value, 16777619);
  }
  return value >>> 0;
}

export function initialPracticeSeed(id: string) {
  return hash(`mv-calculus:${id}:v1`);
}

export function nextPracticeSeed(previous: number) {
  let value = previous >>> 0;
  value ^= value << 13;
  value ^= value >>> 17;
  value ^= value << 5;
  return value >>> 0 || 0x9e3779b9;
}

function gcd(a: number, b: number): number {
  return b === 0 ? Math.abs(a) : gcd(b, a % b);
}

function fraction(numerator: number, denominator = 1) {
  if (denominator === 0) throw new Error("A generated denominator cannot be zero.");
  const sign = denominator < 0 ? -1 : 1;
  const n = numerator * sign;
  const d = Math.abs(denominator);
  const divisor = gcd(n, d);
  const reducedN = n / divisor;
  const reducedD = d / divisor;
  if (reducedD === 1) return String(reducedN);
  return `${reducedN < 0 ? "-" : ""}\\frac{${Math.abs(reducedN)}}{${reducedD}}`;
}

function rationalTerm(numerator: number, denominator: number, variable = "") {
  const value = fraction(numerator, denominator);
  if (variable && value === "1") return variable;
  if (variable && value === "-1") return `-${variable}`;
  return `${value}${variable}`;
}

function signedRational(numerator: number, denominator: number, variable = "") {
  if (numerator === 0) return "";
  const magnitude = rationalTerm(Math.abs(numerator), denominator, variable);
  return `${numerator > 0 ? "+" : "-"}${magnitude}`;
}

function decimal(value: number, places = 4) {
  return Number(value.toFixed(places)).toString();
}

function radical(value: number) {
  for (let factor = Math.floor(Math.sqrt(value)); factor >= 2; factor -= 1) {
    if (value % (factor * factor) === 0) {
      const remainder = value / (factor * factor);
      return remainder === 1 ? String(factor) : `${factor}\\sqrt{${remainder}}`;
    }
  }
  return value === 1 ? "1" : `\\sqrt{${value}}`;
}

function tuple(values: Array<number | string>) {
  return `\\langle${values.join(",")}\\rangle`;
}

function point(values: Array<number | string>) {
  return `(${values.join(",")})`;
}

function signed(value: number, variable = "") {
  if (value === 0) return "";
  const magnitude = Math.abs(value);
  const coefficient = magnitude === 1 && variable ? "" : String(magnitude);
  return `${value > 0 ? "+" : "-"}${coefficient}${variable}`;
}

function shifted(variable: string, center: number) {
  return `(${variable}${signed(-center)})`;
}

function coefficient(value: number, variable: string) {
  if (value === 1) return variable;
  if (value === -1) return `-${variable}`;
  return `${value}${variable}`;
}

function linear2(a: number, x: string, b: number, y: string) {
  const first = a === -1 ? `-${x}` : a === 1 ? x : `${a}${x}`;
  return `${first}${signed(b, y)}`;
}

function linear3(a: number, x: string, b: number, y: string, c: number, z: string) {
  return `${linear2(a, x, b, y)}${signed(c, z)}`;
}

function powerTerm(variable: string, exponent: number) {
  if (exponent === 0) return "";
  if (exponent === 1) return variable;
  return `${variable}^${exponent}`;
}

function monomial2(coefficientValue: number, xPower: number, yPower: number) {
  const variables = `${powerTerm("x", xPower)}${powerTerm("y", yPower)}`;
  if (!variables) return String(coefficientValue);
  return coefficient(coefficientValue, variables);
}

function cross(a: number[], b: number[]) {
  return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
}

function dot(a: number[], b: number[]) {
  return a.reduce((sum, value, index) => sum + value * b[index], 0);
}

function normSquared(vector: number[]) {
  return dot(vector, vector);
}

function body(
  parameters: Body["parameters"],
  prompt: string,
  display: string | undefined,
  hint: string,
  steps: PracticeStep[],
  answer: string,
): Body {
  return {
    parameters,
    prompt,
    display,
    hint,
    steps,
    solution: steps.map((step) => step.explanation).join(" "),
    answer,
  };
}

const triples = [
  [3, 4, 5],
  [5, 12, 13],
  [8, 15, 17],
] as const;

const triples3 = [
  [1, 2, 2, 3],
  [2, 3, 6, 7],
  [4, 4, 7, 9],
  [6, 6, 7, 11],
] as const;

const generators: Record<string, Generator> = {
  "u12c-1": (r) => {
    const [a, b, c] = r.pick(triples); const scale = r.int(1, 3); const p = [r.sign() * a * scale, r.sign() * b * scale, r.sign() * c * scale];
    const d2 = normSquared(p);
    return body({ p: p.join(","), d2 }, `Find the distance from the origin to P${point(p)}.`, undefined, "Use the three-dimensional distance formula.", [
      { label: "Set up", explanation: "Square each coordinate and add.", math: `d=\\sqrt{${p[0]}^2+${p[1]}^2+${p[2]}^2}` },
      { label: "Evaluate", explanation: `The sum of the squares is ${d2}.`, math: `d=\\sqrt{${d2}}` },
    ], `d=${radical(d2)}`);
  },
  "u12c-2": (r) => {
    const zeroIndex = r.int(0, 2); const coordinates = [r.nonzero(), r.nonzero(), r.nonzero()]; coordinates[zeroIndex] = 0;
    const planes = ["yz", "xz", "xy"]; const plane = planes[zeroIndex];
    return body({ zeroIndex, coordinates: coordinates.join(",") }, `State the coordinate plane containing the point ${point(coordinates)}.`, undefined, "A point lies in a coordinate plane when the omitted coordinate is zero.", [
      { label: "Inspect coordinates", explanation: `The ${["x", "y", "z"][zeroIndex]}-coordinate is zero.`, math: `${["x", "y", "z"][zeroIndex]}=0` },
      { label: "Name the plane", explanation: `Therefore the point lies in the ${plane}-plane.` },
    ], `\\text{The }${plane}\\text{-plane}`);
  },
  "u12c-3": (r) => {
    const center = [r.int(-5, 5), r.int(-5, 5), r.int(-5, 5)]; const radius = r.int(2, 9);
    const factor = (variable: string, value: number) => value === 0 ? variable : `(${variable}${signed(-value)})`;
    const equation = `${factor("x", center[0])}^2+${factor("y", center[1])}^2+${factor("z", center[2])}^2=${radius ** 2}`;
    return body({ center: center.join(","), radius }, "Find the center and radius of the sphere.", equation, "Compare with (x−h)²+(y−k)²+(z−ℓ)²=r².", [
      { label: "Read the shifts", explanation: "Reverse the signs inside the three squared factors.", math: `C=${point(center)}` },
      { label: "Take the square root", explanation: "The radius is the positive square root of the right side.", math: `r=\\sqrt{${radius ** 2}}=${radius}` },
    ], `C=${point(center)},\\qquad r=${radius}`);
  },
  "u12v-1": (r) => {
    const p = [r.int(-5, 5), r.int(-5, 5), r.int(-5, 5)]; const delta = [r.nonzero(-6, 6), r.nonzero(-6, 6), r.nonzero(-6, 6)]; const q = p.map((value, i) => value + delta[i]);
    return body({ p: p.join(","), q: q.join(",") }, `Find the vector from P${point(p)} to Q${point(q)}.`, undefined, "Compute Q−P component by component.", [
      { label: "Subtract endpoints", explanation: "Terminal point minus initial point gives the displacement.", math: `\\overrightarrow{PQ}=${tuple(q)}-${tuple(p)}` },
      { label: "Simplify", explanation: "Subtract corresponding coordinates.", math: `\\overrightarrow{PQ}=${tuple(delta)}` },
    ], `\\overrightarrow{PQ}=${tuple(delta)}`);
  },
  "u12v-2": (r) => {
    const [a, b, c, magnitude] = r.pick(triples3); const vector = [r.sign() * a, r.sign() * b, r.sign() * c];
    return body({ vector: vector.join(",") }, `Find the magnitude of ${tuple(vector)}.`, undefined, "Square the components, add, and take the square root.", [
      { label: "Use the norm", explanation: "The Euclidean norm is the square root of the sum of component squares.", math: `\\|\\mathbf v\\|=\\sqrt{(${vector[0]})^2+(${vector[1]})^2+(${vector[2]})^2}` },
      { label: "Evaluate", explanation: "Simplify the square root.", math: `\\|\\mathbf v\\|=${magnitude}` },
    ], String(magnitude));
  },
  "u12v-3": (r) => {
    const [a, b, c, magnitude] = r.pick(triples3); const vector = [r.sign() * a, r.sign() * b, r.sign() * c];
    return body({ vector: vector.join(",") }, `Find a unit vector in the direction of ${tuple(vector)}.`, undefined, "Divide the vector by its magnitude.", [
      { label: "Find the norm", explanation: "Compute the length of the given vector.", math: `\\|\\mathbf v\\|=${magnitude}` },
      { label: "Normalize", explanation: "Divide every component by the norm.", math: `\\mathbf u=\\frac{1}{${magnitude}}${tuple(vector)}` },
    ], `\\mathbf u=${tuple(vector.map((value) => fraction(value, magnitude)))}`);
  },
  "u12d-1": (r) => {
    const u = [r.nonzero(), r.nonzero(), r.nonzero()]; const v = [r.nonzero(), r.nonzero(), r.nonzero()]; const result = dot(u, v);
    return body({ u: u.join(","), v: v.join(",") }, "Compute the dot product.", `\\mathbf u=${tuple(u)},\\qquad\\mathbf v=${tuple(v)}`, "Multiply corresponding components and add.", [
      { label: "Multiply components", explanation: "Pair entries in the same positions.", math: `\\mathbf u\\cdot\\mathbf v=(${u[0]})(${v[0]})+(${u[1]})(${v[1]})+(${u[2]})(${v[2]})` },
      { label: "Add", explanation: "Combine the three products.", math: `\\mathbf u\\cdot\\mathbf v=${result}` },
    ], String(result));
  },
  "u12d-2": (r) => {
    const a = r.nonzero(-4, 4); const b = r.nonzero(-4, 4); const c = r.nonzero(-4, 4); const d = r.nonzero(-4, 4); const k = r.int(-5, 5); const e = -(a * c + b * d * k); const v = [c, d, e];
    return body({ a, b, c, d, e, k }, "Find k so the vectors are orthogonal.", `${tuple([a, `${b}k`, 1])}\\quad\\text{and}\\quad${tuple(v)}`, "Set the dot product equal to zero.", [
      { label: "Form the dot product", explanation: "Orthogonal vectors have dot product zero.", math: `${a * c}${signed(b * d, "k")}${signed(e)}=0` },
      { label: "Solve", explanation: "Isolate k in the linear equation.", math: `k=${k}` },
    ], `k=${k}`);
  },
  "u12d-3": (r) => {
    const v = r.pick([[1, 2, 2], [2, 1, 2], [2, 2, 1]] as const).map((value) => value * r.sign()); const multiplier = r.int(-3, 3) || 2; const perpendicular = [v[1], -v[0], 0]; const u = v.map((value, i) => multiplier * value + perpendicular[i]); const uv = dot(u, v); const vv = normSquared(v);
    return body({ u: u.join(","), v: v.join(",") }, "Find the vector projection of u onto v.", `\\mathbf u=${tuple(u)},\\qquad\\mathbf v=${tuple(v)}`, "Use projᵥu=((u·v)/(v·v))v.", [
      { label: "Compute the scalar", explanation: "Find both dot products in the projection coefficient.", math: `\\mathbf u\\cdot\\mathbf v=${uv},\\qquad\\mathbf v\\cdot\\mathbf v=${vv}` },
      { label: "Scale v", explanation: "Multiply v by the resulting coefficient.", math: `\\operatorname{proj}_{\\mathbf v}\\mathbf u=${fraction(uv, vv)}${tuple(v)}` },
    ], `\\operatorname{proj}_{\\mathbf v}\\mathbf u=${tuple(v.map((value) => fraction(uv * value, vv)))}`);
  },
  "u12x-1": (r) => {
    const a = [r.nonzero(), r.nonzero(), r.nonzero()]; const b = [r.nonzero(), r.nonzero(), r.nonzero()]; const result = cross(a, b);
    return body({ a: a.join(","), b: b.join(",") }, "Compute a×b.", `\\mathbf a=${tuple(a)},\\qquad\\mathbf b=${tuple(b)}`, "Use the determinant expansion and check the middle-component sign.", [
      { label: "Set up components", explanation: "Apply (a₂b₃−a₃b₂, a₃b₁−a₁b₃, a₁b₂−a₂b₁).", math: `\\mathbf a\\times\\mathbf b=${tuple([`(${a[1]})(${b[2]})-(${a[2]})(${b[1]})`, `(${a[2]})(${b[0]})-(${a[0]})(${b[2]})`, `(${a[0]})(${b[1]})-(${a[1]})(${b[0]})`])}` },
      { label: "Simplify", explanation: "Evaluate each component.", math: `\\mathbf a\\times\\mathbf b=${tuple(result)}` },
    ], tuple(result));
  },
  "u12x-2": (r) => {
    const p = [r.int(-3, 3), r.int(-3, 3), r.int(-3, 3)]; const a = r.int(2, 7); const b = r.int(2, 7); const q = [p[0] + a, p[1], p[2]]; const s = [p[0], p[1] + b, p[2]];
    return body({ p: p.join(","), q: q.join(","), r: s.join(",") }, `Find the area of the triangle with P${point(p)}, Q${point(q)}, and R${point(s)}.`, undefined, "The triangle area is one half the magnitude of PQ×PR.", [
      { label: "Build side vectors", explanation: "Use two sides with a common initial point.", math: `\\overrightarrow{PQ}=${tuple([a, 0, 0])},\\qquad\\overrightarrow{PR}=${tuple([0, b, 0])}` },
      { label: "Cross and halve", explanation: "The cross-product magnitude is the parallelogram area.", math: `A=\\frac12\\left\\|${tuple([0, 0, a * b])}\\right\\|=${fraction(a * b, 2)}` },
    ], `A=${fraction(a * b, 2)}`);
  },
  "u12x-3": (r) => {
    const a = [r.nonzero(-3, 3), r.nonzero(-3, 3), r.nonzero(-3, 3)]; const b = [r.nonzero(-3, 3), r.nonzero(-3, 3), r.nonzero(-3, 3)]; const coplanar = r.next() < 0.5; const c = coplanar ? a.map((value, i) => r.int(-2, 2) * value + b[i]) : [a[0] + b[0], a[1] + b[1], a[2] + b[2] + r.sign()]; const triple = dot(a, cross(b, c));
    return body({ a: a.join(","), b: b.join(","), c: c.join(",") }, "Determine whether the three vectors are coplanar.", `${tuple(a)},\\quad${tuple(b)},\\quad${tuple(c)}`, "Compute a scalar triple product.", [
      { label: "Evaluate the triple product", explanation: "Three vectors are coplanar exactly when a·(b×c)=0.", math: `\\mathbf a\\cdot(\\mathbf b\\times\\mathbf c)=${triple}` },
      { label: "Classify", explanation: triple === 0 ? "A zero triple product proves coplanarity." : "A nonzero triple product gives nonzero volume, so the vectors are not coplanar." },
    ], triple === 0 ? "\\text{Coplanar}" : "\\text{Not coplanar}");
  },
  "u12l-1": (r) => {
    const p = [r.int(-5, 5), r.int(-5, 5), r.int(-5, 5)]; const direction = [r.nonzero(), r.nonzero(), r.nonzero()]; const q = p.map((value, i) => value + direction[i]);
    return body({ p: p.join(","), q: q.join(",") }, `Parameterize the segment from P${point(p)} to Q${point(q)}.`, undefined, "Use P+t(Q−P), 0≤t≤1.", [
      { label: "Find the direction", explanation: "Subtract the initial point from the terminal point.", math: `\\overrightarrow{PQ}=${tuple(direction)}` },
      { label: "Parameterize", explanation: "Start at P and travel a fraction t of the displacement.", math: `\\mathbf r(t)=${tuple(p)}+t${tuple(direction)},\\quad0\\le t\\le1` },
    ], `\\mathbf r(t)=${tuple(p)}+t${tuple(direction)},\\quad0\\le t\\le1`);
  },
  "u12l-2": (r) => {
    const normal = r.pick([[1, 2, 2], [2, -2, 1], [3, 4, 0]] as const).map(Number); const normalLength = Math.sqrt(normSquared(normal)); const p = [r.int(-4, 4), r.int(-4, 4), r.int(-4, 4)]; const distance = r.int(1, 5); const constant = -dot(normal, p) + r.sign() * distance * normalLength; const numerator = Math.abs(dot(normal, p) + constant);
    return body({ normal: normal.join(","), point: p.join(","), constant, distance }, `Find the distance from ${point(p)} to the plane.`, `${linear3(normal[0], "x", normal[1], "y", normal[2], "z")}${signed(constant)}=0`, "Use |Ax₀+By₀+Cz₀+D|/√(A²+B²+C²).", [
      { label: "Substitute the point", explanation: "Evaluate the plane expression at the point and take its absolute value.", math: `|Ax_0+By_0+Cz_0+D|=${numerator}` },
      { label: "Divide by the normal length", explanation: `The normal has magnitude ${normalLength}.`, math: `d=\\frac{${numerator}}{${normalLength}}=${distance}` },
    ], `d=${distance}`);
  },
  "u12l-3": (r) => {
    const n = [r.nonzero(-4, 4), r.nonzero(-4, 4), r.nonzero(-4, 4)]; const d = r.nonzero(-8, 8); const scale = r.pick([-3, -2, 2, 3]); const coincident = r.next() < 0.5; const d2 = coincident ? scale * d : scale * d + r.sign() * r.int(1, 4);
    return body({ normal: n.join(","), d, scale, d2, coincident }, "Classify the two planes.", `${linear3(n[0], "x", n[1], "y", n[2], "z")}=${d},\\qquad${linear3(scale * n[0], "x", scale * n[1], "y", scale * n[2], "z")}=${d2}`, "Compare normal vectors, then compare the complete equations.", [
      { label: "Compare normals", explanation: `The second normal is ${scale} times the first, so the planes are parallel or coincident.` },
      { label: "Compare constants", explanation: coincident ? "The right side scales by the same factor, so both equations describe the same plane." : "The right side does not scale by the same factor, so the planes are distinct." },
    ], coincident ? "\\text{Coincident planes}" : "\\text{Distinct parallel planes}");
  },
  "u12q-1": (r) => {
    const missing = r.pick(["x", "y", "z"] as const); const present = ["x", "y", "z"].filter((item) => item !== missing); const a = r.int(2, 6); const b = r.next() < 0.5 ? a : r.int(2, 7); const rhs = (a * b) ** 2; const equation = `${b ** 2}${present[0]}^2+${a ** 2}${present[1]}^2=${rhs}`; const kind = a === b ? "Circular" : "Elliptic";
    return body({ missing, a, b }, "Classify the surface and state its direction of extension.", equation, "The missing variable identifies the direction of the cylinder.", [
      { label: "Identify the cross-section", explanation: `${equation} is ${kind.toLowerCase()} in the ${present.join("")}-plane.` },
      { label: "Use the missing variable", explanation: `${missing} is unrestricted, so the cross-section extends parallel to the ${missing}-axis.` },
    ], `\\text{${kind} cylinder parallel to the }${missing}\\text{-axis}`);
  },
  "u12q-2": (r) => {
    const axis = r.pick(["x", "y", "z"] as const); const twoSheets = r.next() < 0.5; const others = ["x", "y", "z"].filter((item) => item !== axis); const a = r.int(2, 5); const b = r.int(2, 5); const c = r.int(2, 5); const equation = twoSheets ? `\\frac{${axis}^2}{${a ** 2}}-\\frac{${others[0]}^2}{${b ** 2}}-\\frac{${others[1]}^2}{${c ** 2}}=1` : `\\frac{${others[0]}^2}{${b ** 2}}+\\frac{${others[1]}^2}{${c ** 2}}-\\frac{${axis}^2}{${a ** 2}}=1`;
    return body({ axis, twoSheets, a, b, c }, "Classify the surface and state its axis.", equation, "Count the positive and negative squared terms after the equation is set equal to 1.", [
      { label: "Inspect signs", explanation: twoSheets ? "One squared term is positive and two are negative: this is a two-sheet hyperboloid." : "Two squared terms are positive and one is negative: this is a one-sheet hyperboloid." },
      { label: "Identify the axis", explanation: `The distinguished ${axis}-term determines the ${axis}-axis.` },
    ], `\\text{Hyperboloid of ${twoSheets ? "two sheets" : "one sheet"} with }${axis}\\text{-axis}`);
  },
  "u12q-3": (r) => {
    const axis = r.pick(["x", "y", "z"] as const); const others = ["x", "y", "z"].filter((item) => item !== axis); const direction = r.sign(); const a = r.int(1, 6); const b = r.int(1, 6); const equation = `${direction < 0 ? "-" : ""}${axis}=${a}${others[0]}^2+${b}${others[1]}^2`;
    return body({ axis, direction, a, b }, "Classify the surface and state its opening direction.", equation, "The first-power variable is the axis; its sign determines the opening direction.", [
      { label: "Classify", explanation: "A first-power variable equal to a sum of positive squared terms describes an elliptic paraboloid." },
      { label: "Determine direction", explanation: `Solving for ${axis} shows that it opens in the ${direction > 0 ? "positive" : "negative"} ${axis}-direction.` },
    ], `\\text{Elliptic paraboloid opening in the }${direction > 0 ? "+" : "-"}${axis}\\text{ direction}`);
  },
  "v-1": (r) => {
    const a = r.nonzero(-4, 4); const b = r.nonzero(-4, 4); const c = r.nonzero(-4, 4); const t0 = r.int(-2, 2); const velocity = [2 * a * t0, b, 2 * c * t0]; const acceleration = [2 * a, 0, 2 * c]; const speed2 = normSquared(velocity);
    return body({ a, b, c, t0 }, `Find velocity, acceleration, and speed at t=${t0}.`, `\\mathbf r(t)=${tuple([`${a}t^2`, `${b}t`, `${c}t^2`])}`, "Differentiate componentwise, evaluate, and take the velocity magnitude.", [
      { label: "Differentiate", explanation: "Velocity is r′ and acceleration is r″.", math: `\\mathbf v(t)=${tuple([`${2 * a}t`, b, `${2 * c}t`])},\\quad\\mathbf a(t)=${tuple(acceleration)}` },
      { label: "Evaluate", explanation: `Substitute t=${t0}.`, math: `\\mathbf v(${t0})=${tuple(velocity)},\\quad\\mathbf a(${t0})=${tuple(acceleration)}` },
      { label: "Find speed", explanation: "Speed is the magnitude of velocity.", math: `\\|\\mathbf v(${t0})\\|=\\sqrt{${speed2}}` },
    ], `\\mathbf v(${t0})=${tuple(velocity)},\\quad\\mathbf a(${t0})=${tuple(acceleration)},\\quad\\text{speed}=\\sqrt{${speed2}}`);
  },
  "v-2": (r) => {
    const a = r.nonzero(-3, 3); const b = r.nonzero(-3, 3); const c = r.nonzero(-3, 3); const t0 = r.nonzero(-2, 2); const p = [a * t0, b * t0 ** 2, c * t0 ** 3]; const v = [a, 2 * b * t0, 3 * c * t0 ** 2];
    return body({ a, b, c, t0 }, `Find a vector equation of the tangent line at t=${t0}.`, `\\mathbf r(t)=${tuple([coefficient(a, "t"), coefficient(b, "t^2"), coefficient(c, "t^3")])}`, "Use r(t₀) as the point and r′(t₀) as the direction.", [
      { label: "Find the point", explanation: "Evaluate the curve at the target parameter.", math: `\\mathbf r(${t0})=${tuple(p)}` },
      { label: "Find the direction", explanation: "Differentiate and evaluate.", math: `\\mathbf r'(${t0})=${tuple(v)}` },
      { label: "Write the line", explanation: "Use point plus a new scalar times direction.", math: `\\mathbf L(s)=${tuple(p)}+s${tuple(v)}` },
    ], `\\mathbf L(s)=${tuple(p)}+s${tuple(v)}`);
  },
  "v-3": (r) => {
    const t0 = r.int(-3, 3); const a = r.int(1, 4); const b = r.int(1, 4); const first = `${a}t^2${signed(-2 * a * t0, "t")}`; const second = `${b}t^3${signed(-3 * b * t0, "t^2")}${signed(3 * b * t0 ** 2, "t")}`;
    return body({ t0, a, b }, "Determine all times when the particle is at rest.", `\\mathbf r(t)=${tuple([first, second, r.int(-5, 5)])}`, "Set every component of r′(t) equal to zero at the same time.", [
      { label: "Differentiate", explanation: "Factor the nonconstant velocity components.", math: `\\mathbf v(t)=${tuple([`${2 * a}${shifted("t", t0)}`, `${3 * b}${shifted("t", t0)}^2`, 0])}` },
      { label: "Solve simultaneously", explanation: "Both nonconstant components vanish only at the shared root.", math: `t=${t0}` },
    ], `t=${t0}`);
  },
  "a-1": (r) => {
    const [a, b, c] = r.pick(triples); const duration = r.int(1, 5); const start = r.int(-3, 2); const end = start + duration; const velocity = [r.sign() * a, r.sign() * b, 0];
    return body({ velocity: velocity.join(","), start, end }, `Find the arc length on ${start}≤t≤${end}.`, `\\mathbf r(t)=${tuple([`${velocity[0]}t`, `${velocity[1]}t`, c])}`, "This line has constant speed.", [
      { label: "Differentiate", explanation: "The velocity vector is constant.", math: `\\mathbf r'(t)=${tuple([velocity[0], velocity[1], 0])}` },
      { label: "Find speed", explanation: "Use the matching Pythagorean triple.", math: `\\|\\mathbf r'(t)\\|=${c}` },
      { label: "Integrate", explanation: "Multiply constant speed by the interval length.", math: `L=\\int_{${start}}^{${end}}${c}\\,dt=${c * duration}` },
    ], `L=${c * duration}`);
  },
  "a-2": (r) => {
    const [a, b, c] = r.pick(triples); const duration = r.int(2, 7); const start = r.int(-4, 1); const end = start + duration;
    return body({ a, b, c, start, end }, `Find the distance traveled from t=${start} to t=${end}.`, `\\mathbf r(t)=${tuple([`${a}t`, `${b}t`, r.int(-5, 5)])}`, "Distance traveled is the integral of speed.", [
      { label: "Find speed", explanation: "The derivative is constant and has magnitude from the Pythagorean triple.", math: `\\|\\mathbf r'(t)\\|=\\sqrt{${a ** 2}+${b ** 2}}=${c}` },
      { label: "Accumulate distance", explanation: "Integrate over the time interval.", math: `\\int_{${start}}^{${end}}${c}\\,dt=${c * duration}` },
    ], `L=${c * duration}`);
  },
  "a-3": (r) => {
    const [a, b, c] = r.pick(triples); const unit = r.next() < 0.5; const multiplier = unit ? 1 : r.int(2, 4); const denominator = c; const speed = multiplier;
    return body({ a, b, c, multiplier, unit }, "Is this a unit-speed parametrization?", `\\mathbf r(s)=${tuple([`${fraction(multiplier * a, denominator)}s`, `${fraction(multiplier * b, denominator)}s`, r.int(-5, 5)])}`, "Differentiate and compute the derivative magnitude.", [
      { label: "Differentiate", explanation: "The derivative is the constant direction vector." },
      { label: "Compute speed", explanation: "Use a²+b²=c².", math: `\\|\\mathbf r'(s)\\|=${speed}` },
      { label: "Decide", explanation: unit ? "The speed equals 1, so the parametrization is unit-speed." : "The speed is not 1, so the parametrization is not unit-speed." },
    ], unit ? "\\text{Yes}" : `\\text{No; speed }=${speed}`);
  },
  "c-1": (r) => {
    const radius = r.int(2, 8); const pitch = r.int(0, 5); const denominator = radius ** 2 + pitch ** 2;
    return body({ radius, pitch }, "Find the curvature of the curve for all t.", `\\mathbf r(t)=${tuple([`${radius}\\cos t`, `${radius}\\sin t`, `${pitch}t`])}`, "Use κ=||r′×r″||/||r′||³.", [
      { label: "Differentiate", explanation: "Compute velocity and acceleration.", math: `\\mathbf r'=${tuple([`-${radius}\\sin t`, `${radius}\\cos t`, pitch])},\\quad\\mathbf r''=${tuple([`-${radius}\\cos t`, `-${radius}\\sin t`, 0])}` },
      { label: "Use the helix simplification", explanation: "The derivative norms are constant.", math: `\\|\\mathbf r'\\|=\\sqrt{${denominator}},\\quad\\|\\mathbf r'\\times\\mathbf r''\\|=${radius}\\sqrt{${denominator}}` },
      { label: "Simplify", explanation: "Cancel the common square-root factor.", math: `\\kappa=${fraction(radius, denominator)}` },
    ], `\\kappa=${fraction(radius, denominator)}`);
  },
  "c-2": (r) => {
    const rho = r.int(2, 10); const denominator = 2 * rho;
    return body({ rho }, "Find the radius of curvature at the origin.", `y=\\frac{x^2}{${denominator}}`, "For y=f(x), use κ=|y″|/(1+(y′)²)^(3/2), then take the reciprocal.", [
      { label: "Differentiate", explanation: "Find the first two derivatives.", math: `y'=\\frac{x}{${rho}},\\qquad y''=\\frac1{${rho}}` },
      { label: "Evaluate curvature", explanation: "At x=0, the slope term vanishes.", math: `\\kappa(0)=\\frac1{${rho}}` },
      { label: "Take the reciprocal", explanation: "Radius of curvature is ρ=1/κ.", math: `\\rho=${rho}` },
    ], `\\rho=${rho}`);
  },
  "c-3": (r) => {
    const numerator = r.int(1, 5); const denominator = r.int(numerator + 1, 12);
    return body({ numerator, denominator }, `A plane curve has constant curvature ${fraction(numerator, denominator)}. Find the radius of its osculating circle.`, undefined, "Radius of curvature is the reciprocal of curvature.", [
      { label: "Use the reciprocal relationship", explanation: "Substitute the given curvature into ρ=1/κ.", math: `\\rho=\\frac{1}{${fraction(numerator, denominator)}}` },
      { label: "Simplify", explanation: "Invert the fraction.", math: `\\rho=${fraction(denominator, numerator)}` },
    ], `\\rho=${fraction(denominator, numerator)}`);
  },
  "t-1": (r) => {
    const radius = r.int(1, 6); const pitch = r.int(1, 6); const norm2 = radius ** 2 + pitch ** 2;
    return body({ radius, pitch }, "Find T at t=0.", `\\mathbf r(t)=${tuple([`${radius}\\cos t`, `${radius}\\sin t`, `${pitch}t`])}`, "Evaluate r′(0), then normalize.", [
      { label: "Find velocity", explanation: "Differentiate and substitute t=0.", math: `\\mathbf r'(0)=${tuple([0, radius, pitch])}` },
      { label: "Normalize", explanation: "Divide by the velocity magnitude.", math: `\\mathbf T(0)=\\frac1{\\sqrt{${norm2}}}${tuple([0, radius, pitch])}` },
    ], `\\mathbf T(0)=\\frac1{\\sqrt{${norm2}}}${tuple([0, radius, pitch])}`);
  },
  "t-2": (r) => {
    const radius = r.int(1, 6); const pitch = r.int(1, 6);
    return body({ radius, pitch }, `For r(t)=⟨${radius}cos t,${radius}sin t,${pitch}t⟩, find the osculating plane at t=0.`, undefined, "The osculating plane passes through r(0) and has normal r′(0)×r″(0).", [
      { label: "Find the point", explanation: "Evaluate the curve at zero.", math: `\\mathbf r(0)=${tuple([radius, 0, 0])}` },
      { label: "Find a normal", explanation: "A binormal direction is r′×r″.", math: `\\mathbf n\\parallel${tuple([0, -pitch, radius])}` },
      { label: "Write the plane", explanation: "Use n·((x,y,z)−r(0))=0.", math: `${-pitch}y${signed(radius, "z")}=0` },
    ], `${-pitch}y${signed(radius, "z")}=0`);
  },
  "t-3": (r) => {
    const speed = r.int(2, 8); const rate = r.int(-5, 5); const kNumerator = r.int(1, 5); const kDenominator = r.int(2, 8); const normalNumerator = kNumerator * speed ** 2;
    return body({ speed, rate, kNumerator, kDenominator }, `A particle has speed ${speed}, dv/dt=${rate}, and κ=${fraction(kNumerator, kDenominator)}. Find a_T and a_N.`, undefined, "Use a_T=dv/dt and a_N=κv².", [
      { label: "Tangential component", explanation: "Tangential acceleration is the rate of change of speed.", math: `a_T=${rate}` },
      { label: "Normal component", explanation: "Substitute curvature and speed into κv².", math: `a_N=${fraction(kNumerator, kDenominator)}(${speed})^2=${fraction(normalNumerator, kDenominator)}` },
    ], `a_T=${rate},\\qquad a_N=${fraction(normalNumerator, kDenominator)}`);
  },
  "u13m-1": (r) => {
    const a = r.nonzero(-4, 4); const b = r.nonzero(-4, 4); const c = r.nonzero(-4, 4); const t0 = r.int(-2, 2); const velocity = [2 * a * t0, b, 3 * c * t0 ** 2]; const speed2 = normSquared(velocity);
    return body({ a, b, c, t0 }, `Find v(t), a(t), and the speed at t=${t0}.`, `\\mathbf r(t)=${tuple([coefficient(a, "t^2"), coefficient(b, "t"), coefficient(c, "t^3")])}`, "Differentiate componentwise twice.", [
      { label: "Velocity", explanation: "Differentiate position once.", math: `\\mathbf v(t)=${tuple([`${2 * a}t`, b, `${3 * c}t^2`])}` },
      { label: "Acceleration", explanation: "Differentiate velocity.", math: `\\mathbf a(t)=${tuple([2 * a, 0, `${6 * c}t`])}` },
      { label: "Speed", explanation: "Evaluate velocity and take its magnitude.", math: `\\mathbf v(${t0})=${tuple(velocity)},\\quad\\|\\mathbf v(${t0})\\|=\\sqrt{${speed2}}` },
    ], `\\mathbf v(t)=${tuple([`${2 * a}t`, b, `${3 * c}t^2`])},\\quad\\mathbf a(t)=${tuple([2 * a, 0, `${6 * c}t`])},\\quad\\text{speed at }t=${t0}\\text{ is }\\sqrt{${speed2}}`);
  },
  "u13m-2": (r) => {
    const [a, b, c] = r.pick(triples); const k = r.nonzero(-4, 4); const velocity = [a, b, 0]; const acceleration = [-k * b, k * a, 0]; const normal = Math.abs(k) * c;
    return body({ velocity: velocity.join(","), acceleration: acceleration.join(",") }, `At one instant v=${tuple(velocity)} and a=${tuple(acceleration)}. Find a_T and a_N and describe the speed.`, undefined, "Use a_T=(v·a)/||v|| and a_N=||v×a||/||v||.", [
      { label: "Tangential part", explanation: "The dot product is zero.", math: `a_T=\\frac{\\mathbf v\\cdot\\mathbf a}{\\|\\mathbf v\\|}=0` },
      { label: "Normal part", explanation: "The acceleration is perpendicular to velocity, so all of it is normal.", math: `a_N=\\|\\mathbf a\\|=${normal}` },
      { label: "Interpret", explanation: "Because a_T=0, speed is momentarily constant." },
    ], `a_T=0,\\qquad a_N=${normal};\\qquad\\text{speed is momentarily constant}`);
  },
  "u13m-3": (r) => {
    const speed = r.int(2, 8); const kNum = r.int(1, 4); const kDen = r.int(2, 6); const tangential = r.nonzero(-6, 6); const normalNum = kNum * speed ** 2; const accelerationSquaredNum = tangential ** 2 * kDen ** 2 + normalNum ** 2;
    return body({ speed, kNum, kDen, tangential }, `A particle has speed ${speed}, curvature ${fraction(kNum, kDen)}, and a_T=${tangential}. Find a_N and ||a||, then interpret the sign of a_T.`, undefined, "Use a_N=κv² and ||a||=√(a_T²+a_N²).", [
      { label: "Normal acceleration", explanation: "Multiply curvature by speed squared.", math: `a_N=${fraction(normalNum, kDen)}` },
      { label: "Acceleration magnitude", explanation: "Tangential and normal components are perpendicular.", math: `\\|\\mathbf a\\|=\\sqrt{${tangential}^2+(${fraction(normalNum, kDen)})^2}=\\frac{\\sqrt{${accelerationSquaredNum}}}{${kDen}}` },
      { label: "Interpret", explanation: tangential > 0 ? "Positive tangential acceleration means the particle is speeding up." : "Negative tangential acceleration means the particle is slowing down." },
    ], `a_N=${fraction(normalNum, kDen)},\\qquad\\|\\mathbf a\\|=\\frac{\\sqrt{${accelerationSquaredNum}}}{${kDen}};\\qquad\\text{${tangential > 0 ? "speeding up" : "slowing down"}}`);
  },
  "m-1": (r) => {
    const a = r.int(1, 5); const b = r.int(1, 5); const radius = r.int(2, 7);
    return body({ a, b, radius }, "Find the domain.", `f(x,y)=\\ln(${radius ** 2}-${a}x^2-${b}y^2)`, "The argument of a logarithm must be strictly positive.", [
      { label: "Impose the restriction", explanation: "Set the logarithm's input greater than zero.", math: `${radius ** 2}-${a}x^2-${b}y^2>0` },
      { label: "Rearrange", explanation: "Write the domain as the interior of an ellipse.", math: `${a}x^2+${b}y^2<${radius ** 2}` },
    ], `${a}x^2+${b}y^2<${radius ** 2}`);
  },
  "m-2": (r) => {
    const a = r.int(1, 6); const b = r.int(1, 6);
    return body({ a, b }, "Describe the level curves for c>0.", `f(x,y)=\\sqrt{${a}x^2+${b}y^2}`, "Set f=c and square both sides.", [
      { label: "Set the level", explanation: "Replace the function value by c.", math: `\\sqrt{${a}x^2+${b}y^2}=c` },
      { label: "Square", explanation: "Because c>0, squaring preserves the level set.", math: `${a}x^2+${b}y^2=c^2` },
      { label: "Classify", explanation: a === b ? "These are circles centered at the origin." : "These are ellipses centered at the origin." },
    ], `${a}x^2+${b}y^2=c^2\\text{, ${a === b ? "circles" : "ellipses"} centered at the origin}`);
  },
  "m-3": (r) => {
    const a = r.int(1, 8);
    return body({ a }, "Determine the limit, or show that it does not exist.", `\\lim_{(x,y)\\to(0,0)}\\frac{x^2-${a}y^2}{x^2+${a}y^2}`, "Compare the paths y=0 and x=0.", [
      { label: "Path y=0", explanation: "Substitution gives a constant value away from the origin.", math: `\\frac{x^2}{x^2}=1` },
      { label: "Path x=0", explanation: "Substitution gives a different constant value.", math: `\\frac{-${a}y^2}{${a}y^2}=-1` },
      { label: "Compare", explanation: "Different path limits mean the two-variable limit does not exist." },
    ], "\\text{DNE}");
  },
  "p-1": (r) => {
    const a = r.int(2, 5); const b = r.int(2, 5); const sign = r.sign(); const inside = sign > 0 ? "x+y" : "x-y";
    return body({ a, b, sign }, "Find f_x and f_y.", `f(x,y)=x^{${a}}y^{${b}}+\\ln(${inside})`, "Hold the other independent variable constant in each partial derivative.", [
      { label: "Differentiate with respect to x", explanation: "Apply the power rule and the one-variable chain rule.", math: `f_x=${a}x^{${a - 1}}y^{${b}}+\\frac1{${inside}}` },
      { label: "Differentiate with respect to y", explanation: "Now treat x as constant.", math: `f_y=${b}x^{${a}}y^{${b - 1}}${sign > 0 ? "+" : "-"}\\frac1{${inside}}` },
    ], `f_x=${a}x^{${a - 1}}y^{${b}}+\\frac1{${inside}},\\qquad f_y=${b}x^{${a}}y^{${b - 1}}${sign > 0 ? "+" : "-"}\\frac1{${inside}}`);
  },
  "p-2": (r) => {
    const a = r.int(1, 5); const b = r.int(1, 5); const y0 = r.int(1, 5); const answer = a * y0 + b;
    return body({ a, b, y0 }, "Evaluate the indicated partial derivative.", `f(x,y,z)=${a}ye^{xz}+${b}x^2\\sin z,\\qquad f_z(1,${y0},0)`, "For f_z, treat x and y as constants.", [
      { label: "Differentiate", explanation: "Apply the chain rule to the exponential and differentiate sin z.", math: `f_z=${a}xye^{xz}+${b}x^2\\cos z` },
      { label: "Substitute", explanation: "Use e⁰=1 and cos 0=1.", math: `f_z(1,${y0},0)=${a}(${y0})+${b}=${answer}` },
    ], `f_z(1,${y0},0)=${answer}`);
  },
  "p-3": (r) => {
    const a = r.int(1, 5); const b = r.int(1, 5);
    return body({ a, b }, "Find f_xx, f_xy, f_yx, and f_yy.", `f(x,y)=${coefficient(a, "x^3y")}+${coefficient(b, "xy^2")}`, "Find the first partials, then differentiate again.", [
      { label: "First partials", explanation: "Differentiate with respect to x and y separately.", math: `f_x=${coefficient(3 * a, "x^2y")}+${coefficient(b, "y^2")},\\qquad f_y=${coefficient(a, "x^3")}+${coefficient(2 * b, "xy")}` },
      { label: "Second partials", explanation: "Differentiate each first partial once more.", math: `f_{xx}=${coefficient(6 * a, "xy")},\\quad f_{xy}=${coefficient(3 * a, "x^2")}+${coefficient(2 * b, "y")},\\quad f_{yx}=${coefficient(3 * a, "x^2")}+${coefficient(2 * b, "y")},\\quad f_{yy}=${coefficient(2 * b, "x")}` },
    ], `f_{xx}=${coefficient(6 * a, "xy")},\\quad f_{xy}=f_{yx}=${coefficient(3 * a, "x^2")}+${coefficient(2 * b, "y")},\\quad f_{yy}=${coefficient(2 * b, "x")}`);
  },
  "tp-1": (r) => {
    const [x0, z0, radius] = r.pick(triples); const sx = r.sign(); const sz = r.sign(); const x = sx * x0; const z = sz * z0;
    return body({ x, z, radius }, `Find the tangent plane at ${point([x, 0, z])}.`, `z=${sz < 0 ? "-" : ""}\\sqrt{${radius ** 2}-x^2-y^2}`, "For the sphere x²+y²+z²=R², the radius vector is normal to the tangent plane.", [
      { label: "Find a normal", explanation: "The gradient of x²+y²+z² is parallel to the radius vector.", math: `\\mathbf n=${tuple([x, 0, z])}` },
      { label: "Use point-normal form", explanation: "Expand n·((x,y,z)−P)=0.", math: `${x}x${signed(z, "z")}=${radius ** 2}` },
    ], `${x}x${signed(z, "z")}=${radius ** 2}`);
  },
  "tp-2": (r) => {
    const [a, b, c] = r.pick(triples); const p = [r.sign() * a, r.sign() * b, 0];
    return body({ p: p.join(","), radius: c }, `Find a vector equation of the normal line at ${point(p)}.`, `x^2+y^2+z^2=${c ** 2}`, "The gradient of the implicit surface gives a normal direction.", [
      { label: "Compute the gradient", explanation: "For F=x²+y²+z², ∇F=⟨2x,2y,2z⟩.", math: `\\nabla F${point(p)}=${tuple(p.map((value) => 2 * value))}` },
      { label: "Simplify the direction", explanation: "Any nonzero scalar multiple of the gradient works.", math: `\\mathbf n=${tuple(p)}` },
      { label: "Write the line", explanation: "Use point plus parameter times normal direction.", math: `\\mathbf r(t)=${tuple(p)}+t${tuple(p)}` },
    ], `\\mathbf r(t)=${tuple(p)}+t${tuple(p)}`);
  },
  "tp-3": (r) => {
    const a = r.int(1, 4); const b = r.int(1, 4); const dxHundredths = r.int(1, 4); const dyHundredths = r.int(-4, 4); const dx = dxHundredths / 100; const dy = dyHundredths / 100; const estimate = 1 + a * dx + b * dy;
    return body({ a, b, dx, dy }, `Find the linearization at (0,0), then estimate f(${decimal(dx, 2)},${decimal(dy, 2)}).`, `f(x,y)=e^{${coefficient(a, "x")}+${coefficient(b, "y")}}`, "Compute f, f_x, and f_y at the base point.", [
      { label: "Base-point data", explanation: "Evaluate the function and its first partials at the origin.", math: `f(0,0)=1,\\quad f_x(0,0)=${a},\\quad f_y(0,0)=${b}` },
      { label: "Linearization", explanation: "Use L=f(a,b)+f_x(a,b)(x−a)+f_y(a,b)(y−b).", math: `L(x,y)=1+${coefficient(a, "x")}+${coefficient(b, "y")}` },
      { label: "Estimate", explanation: "Substitute the nearby coordinates into L.", math: `f(${decimal(dx, 2)},${decimal(dy, 2)})\\approx${decimal(estimate, 4)}` },
    ], `L(x,y)=1+${coefficient(a, "x")}+${coefficient(b, "y")},\\qquad f(${decimal(dx, 2)},${decimal(dy, 2)})\\approx${decimal(estimate, 4)}`);
  },
  "tp-4": (r) => {
    const a = r.int(1, 5); const y0 = r.int(1, 5); const dxHundredths = r.nonzero(-5, 5); const dyHundredths = r.nonzero(-5, 5); const dx = dxHundredths / 100; const dy = dyHundredths / 100; const fx = a * y0 ** 2; const change = fx * dx;
    return body({ a, y0, dx, dy }, `Use differentials to estimate the change when x changes by ${decimal(dx, 2)} and y changes by ${decimal(dy, 2)} from (0,${y0}).`, `f(x,y)=${a}xy^2+\\cos x`, "Compute dz=f_x dx+f_y dy at the base point.", [
      { label: "Compute partials", explanation: "Differentiate the function.", math: `f_x=${a}y^2-\\sin x,\\qquad f_y=${2 * a}xy` },
      { label: "Evaluate", explanation: "At the base point, the y-part is zero.", math: `f_x(0,${y0})=${fx},\\qquad f_y(0,${y0})=0` },
      { label: "Apply the differential", explanation: "Substitute the coordinate changes.", math: `dz=${fx}(${decimal(dx, 2)})+0(${decimal(dy, 2)})=${decimal(change, 4)}` },
    ], `\\Delta f\\approx dz=${decimal(change, 4)}`);
  },
  "cl-1": (r) => {
    const a = r.int(1, 5); const b = r.int(1, 5);
    return body({ a, b }, "Find f_xy and f_yx, then verify Clairaut's theorem.", `f(x,y)=${coefficient(a, "x^3\\cos y")}+${coefficient(b, "y^3\\sin x")}`, "Compute the mixed partials independently and compare them.", [
      { label: "Differentiate x then y", explanation: "First find f_x, then differentiate it with respect to y.", math: `f_{xy}=-${3 * a}x^2\\sin y+${3 * b}y^2\\cos x` },
      { label: "Differentiate y then x", explanation: "Reverse the order.", math: `f_{yx}=-${3 * a}x^2\\sin y+${3 * b}y^2\\cos x` },
      { label: "Compare", explanation: "The expressions agree everywhere, as expected for this smooth function." },
    ], `f_{xy}=f_{yx}=-${3 * a}x^2\\sin y+${3 * b}y^2\\cos x`);
  },
  "cl-2": (r) => {
    const a = r.int(1, 5); const b = r.int(1, 5);
    return body({ a, b }, "Explain why Clairaut's theorem applies everywhere.", `f(x,y)=e^{${coefficient(a, "x^2")}+${coefficient(b, "y^2")}}`, "Check whether the second partial derivatives are continuous.", [
      { label: "Identify the building blocks", explanation: "Polynomials and the exponential function are smooth everywhere." },
      { label: "Use closure under composition", explanation: "Their composition has continuous partial derivatives of every order on ℝ²." },
      { label: "Apply Clairaut", explanation: "Continuous mixed second partials imply equality of the two orders." },
    ], `f_{xy}=f_{yx}\\text{ on }\\mathbb R^2\\text{ because }f\\in C^2(\\mathbb R^2)`);
  },
  "cl-3": (r) => {
    const trueStatement = r.next() < 0.5; const statement = trueStatement ? "If f_xy and f_yx are continuous in a neighborhood of (a,b), then f_xy(a,b)=f_yx(a,b)." : "If both first partial derivatives exist at (a,b), then f_xy(a,b)=f_yx(a,b).";
    return body({ trueStatement }, `True or false: ${statement}`, undefined, "Distinguish existence of first partials from continuity of mixed second partials.", [
      { label: "Recall the theorem", explanation: "Clairaut's standard sufficient condition is continuity of the mixed second partials near the point." },
      { label: "Evaluate the claim", explanation: trueStatement ? "The statement gives exactly that sufficient condition." : "Existence of first partials alone neither guarantees that the mixed partials exist nor that they are equal." },
    ], trueStatement ? "\\text{True}" : "\\text{False}");
  },
  "ch-1": (r) => {
    const power = r.int(1, 4); const xPower = r.int(1, 3); const q = r.int(1, 4); const resultCoefficient = power * xPower + q;
    const xExpression = power === 1 ? "x" : `x^{${power}}`; const tExpression = xPower === 1 ? "t" : `t^{${xPower}}`;
    const zx = power === 1 ? "y" : `${power}x^{${power - 1}}y`; const xp = xPower === 1 ? "1" : `${xPower}t^{${xPower - 1}}`;
    return body({ power, xPower, q }, "Find dz/dt at t=1.", `z=${xExpression}y,\\qquad x=${tExpression},\\qquad y=e^{${q}t}`, "Use dz/dt=z_x x′+z_y y′.", [
      { label: "Find derivatives", explanation: "Compute outer partials and inner derivatives.", math: `z_x=${zx},\\ z_y=${xExpression},\\ x'=${xp},\\ y'=${q}e^{${q}t}` },
      { label: "Evaluate at t=1", explanation: `At t=1, x=1 and y=e^${q}.`, math: `\\left.\\frac{dz}{dt}\\right|_{t=1}=(${power * xPower}+${q})e^{${q}}=${resultCoefficient}e^{${q}}` },
    ], `\\left.\\frac{dz}{dt}\\right|_{t=1}=${resultCoefficient}e^{${q}}`);
  },
  "ch-2": (r) => {
    const a = r.nonzero(-3, 3); const b = r.nonzero(-3, 3); const c = r.nonzero(-3, 3); const coefficientU = 2 + 2 * b ** 2; const coefficientV = -2 * a + 2 * b * c;
    return body({ a, b, c }, "Find ∂z/∂u.", `z=x^2+y^2,\\qquad x=u${signed(-a, "v")},\\qquad y=${coefficient(b, "u")}${signed(c, "v")}`, "Both x and y depend on u.", [
      { label: "Apply the chain rule", explanation: "Use z_u=z_x x_u+z_y y_u.", math: `z_u=2x(1)+2y(${b})` },
      { label: "Substitute x and y", explanation: "Replace the intermediate variables and collect like terms.", math: `z_u=${coefficientU}u${signed(coefficientV, "v")}` },
    ], `z_u=${coefficientU}u${signed(coefficientV, "v")}`);
  },
  "ch-3": (r) => {
    const variable = r.pick(["u", "v", "s"] as const);
    return body({ variable }, `Write the chain rule for w=f(x,y,z), where x, y, and z depend on ${variable}, to find dw/d${variable}.`, undefined, "Include one term for each path from the independent variable to w.", [
      { label: "Trace the dependencies", explanation: `Changes in ${variable} affect w through x, y, and z.` },
      { label: "Add the three contributions", explanation: "Multiply each outer partial by the matching inner derivative.", math: `\\frac{dw}{d${variable}}=f_x\\frac{dx}{d${variable}}+f_y\\frac{dy}{d${variable}}+f_z\\frac{dz}{d${variable}}` },
    ], `\\frac{dw}{d${variable}}=f_x\\frac{dx}{d${variable}}+f_y\\frac{dy}{d${variable}}+f_z\\frac{dz}{d${variable}}`);
  },
  "g-1": (r) => {
    const a = r.int(1, 5); const b = r.int(1, 5); const p = [r.nonzero(-2, 2), r.nonzero(-2, 2), r.nonzero(-2, 2)]; const gradient = [2 * a * p[0] * p[1], a * p[0] ** 2 + b * p[2] ** 2, 2 * b * p[1] * p[2]];
    return body({ a, b, p: p.join(",") }, "Find ∇f at the given point.", `f(x,y,z)=${coefficient(a, "x^2y")}+${coefficient(b, "yz^2")},\\qquad${point(p)}`, "Compute all three first partial derivatives before substituting.", [
      { label: "Find the gradient formula", explanation: "Differentiate with respect to x, y, and z.", math: `\\nabla f=${tuple([coefficient(2 * a, "xy"), `${coefficient(a, "x^2")}+${coefficient(b, "z^2")}`, coefficient(2 * b, "yz")])}` },
      { label: "Evaluate", explanation: "Substitute the coordinates into each component.", math: `\\nabla f${point(p)}=${tuple(gradient)}` },
    ], `\\nabla f${point(p)}=${tuple(gradient)}`);
  },
  "g-2": (r) => {
    const [a, b, c] = r.pick(triples); const scale = r.int(1, 3); const x = r.sign() * a * scale; const y = r.sign() * b * scale; const radius = c * scale; const rate = 2 * radius;
    return body({ x, y }, `Find the maximum rate of increase and its unit direction at ${point([x, y])}.`, `f(x,y)=x^2+y^2`, "The maximum rate is ||∇f|| and its direction is ∇f/||∇f||.", [
      { label: "Evaluate the gradient", explanation: "For f=x²+y², ∇f=⟨2x,2y⟩.", math: `\\nabla f${point([x, y])}=${tuple([2 * x, 2 * y])}` },
      { label: "Find the rate", explanation: "Take the gradient magnitude.", math: `\\|\\nabla f\\|=${rate}` },
      { label: "Normalize", explanation: "Divide the gradient by its magnitude.", math: `\\mathbf u=${tuple([fraction(x, radius), fraction(y, radius)])}` },
    ], `\\text{Maximum rate}=${rate},\\qquad\\mathbf u=${tuple([fraction(x, radius), fraction(y, radius)])}`);
  },
  "g-3": (r) => {
    const a = r.int(1, 5); const b = r.int(1, 5); const x = r.nonzero(-3, 3); const y = r.nonzero(-3, 3); const tangent = [b * y, -a * x];
    return body({ a, b, x, y }, `Find a tangent direction to the level curve through ${point([x, y])}.`, `f(x,y)=${a}x^2+${b}y^2`, "Choose a nonzero vector perpendicular to the gradient.", [
      { label: "Find the gradient", explanation: "The gradient is normal to the level curve.", math: `\\nabla f${point([x, y])}=${tuple([2 * a * x, 2 * b * y])}` },
      { label: "Rotate ninety degrees", explanation: "Swapping components and negating one produces a perpendicular vector.", math: `\\mathbf v=${tuple(tangent)}` },
      { label: "Verify", explanation: "Their dot product is zero.", math: `\\nabla f\\cdot\\mathbf v=0` },
    ], `\\mathbf v=${tuple(tangent)}\\text{ (or any nonzero scalar multiple)}`);
  },
  "d-1": (r) => {
    const a = r.int(1, 5); const b = r.int(1, 5); const x = r.nonzero(-3, 3); const y = r.nonzero(-3, 3); const [u, v, length] = r.pick(triples); const direction = [r.sign() * u, r.sign() * v]; const gradient = [2 * a * x, 2 * b * y]; const numerator = dot(gradient, direction);
    return body({ a, b, x, y, direction: direction.join(",") }, `Find the directional derivative at ${point([x, y])} in the direction ${tuple(direction)}.`, `f(x,y)=${a}x^2+${b}y^2`, "Normalize the direction before taking the dot product with the gradient.", [
      { label: "Evaluate the gradient", explanation: "Compute ∇f at the point.", math: `\\nabla f${point([x, y])}=${tuple(gradient)}` },
      { label: "Normalize the direction", explanation: "Divide by the direction vector's length.", math: `\\mathbf u=${tuple(direction.map((value) => fraction(value, length)))}` },
      { label: "Take the dot product", explanation: "Dᵤf=∇f·u.", math: `D_{\\mathbf u}f=${fraction(numerator, length)}` },
    ], `D_{\\mathbf u}f${point([x, y])}=${fraction(numerator, length)}`);
  },
  "d-2": (r) => {
    const a = r.int(1, 5); const b = r.int(1, 5); const x = r.nonzero(-3, 3); const y = r.nonzero(-3, 3); const gradient = [2 * a * x, 2 * b * y]; const perpendicular = [gradient[1], -gradient[0]]; const length2 = normSquared(perpendicular);
    return body({ a, b, x, y }, `Find a unit direction in which the directional derivative is zero at ${point([x, y])}.`, `f(x,y)=${a}x^2+${b}y^2`, "Choose a vector perpendicular to the gradient and normalize it.", [
      { label: "Evaluate the gradient", explanation: "The gradient controls directional derivatives.", math: `\\nabla f=${tuple(gradient)}` },
      { label: "Choose a perpendicular", explanation: "A perpendicular vector makes the dot product zero.", math: `\\mathbf v=${tuple(perpendicular)}` },
      { label: "Normalize", explanation: "Divide by its magnitude.", math: `\\mathbf u=\\frac1{\\sqrt{${length2}}}${tuple(perpendicular)}` },
    ], `\\mathbf u=\\pm\\frac1{\\sqrt{${length2}}}${tuple(perpendicular)}`);
  },
  "d-3": (r) => {
    const value = r.nonzero(-8, 8); const direction = r.pick(["north", "east", "the specified unit direction"] as const);
    return body({ value, direction }, `Interpret a directional derivative value of ${value} at a point in ${direction}.`, undefined, "Discuss the sign, instantaneous rate, and distance normalization.", [
      { label: "Use the sign", explanation: value > 0 ? "A positive value means the function increases in that direction." : "A negative value means the function decreases in that direction." },
      { label: "Use the magnitude", explanation: `The output changes at an instantaneous rate of ${Math.abs(value)} units per unit of distance.` },
    ], `\\text{The function ${value > 0 ? "increases" : "decreases"} at ${Math.abs(value)} output units per unit distance in ${direction}.}`);
  },
  "ex-1": (r) => {
    const kind = r.pick(["minimum", "maximum", "saddle"] as const); const a = r.int(1, 6); const c = r.int(1, 6); const fxx = kind === "maximum" ? -a : a; const fyy = kind === "saddle" || kind === "maximum" ? -c : c; const discriminant = fxx * fyy;
    return body({ kind, fxx, fyy }, "Classify a critical point whose Hessian is shown.", `H_f(a,b)=\\begin{pmatrix}${fxx}&0\\\\0&${fyy}\\end{pmatrix}`, "Compute D=f_xx f_yy−(f_xy)², then inspect f_xx when D>0.", [
      { label: "Compute D", explanation: "Use the determinant of the Hessian.", math: `D=(${fxx})(${fyy})-0^2=${discriminant}` },
      { label: "Classify", explanation: discriminant < 0 ? "D<0, so the Hessian is indefinite and the point is a saddle." : fxx > 0 ? "D>0 and f_xx>0, so the point is a local minimum." : "D>0 and f_xx<0, so the point is a local maximum." },
    ], `(a,b)\\text{ is a ${kind === "minimum" ? "local minimum" : kind === "maximum" ? "local maximum" : "saddle point"}}`);
  },
  "ex-2": (r) => {
    const h = r.int(-4, 4); const k = r.int(-4, 4); const a = r.nonzero(-5, 5); const b = a > 0 ? r.int(1, 5) : -r.int(1, 5); const c = r.int(-9, 9); const kind = a > 0 ? "minimum" : "maximum";
    return body({ h, k, a, b, c }, "Find and classify every critical point.", `f(x,y)=${a}${shifted("x", h)}^2${signed(b, `${shifted("y", k)}^2`)}${signed(c)}`, "Set both first partial derivatives to zero, then apply the Second Derivative Test.", [
      { label: "Solve the gradient equations", explanation: "Each derivative vanishes at the center of its square.", math: `f_x=${2 * a}${shifted("x", h)}=0,\\quad f_y=${2 * b}${shifted("y", k)}=0` },
      { label: "Critical point", explanation: "Solve for x and y.", math: `(x,y)=${point([h, k])}` },
      { label: "Classify", explanation: `D=(${2 * a})(${2 * b})>0 and f_xx=${2 * a}${a > 0 ? ">0" : "<0"}.`, math: `f(${h},${k})=${c}` },
    ], `${point([h, k])}\\text{ is a local ${kind}, with }f(${h},${k})=${c}`);
  },
  "ex-3": (r) => {
    const a = r.int(1, 6); const b = r.int(1, 6); const sign = r.sign();
    return body({ a, b, sign }, "State the conclusion of the Second Derivative Test at the origin.", `f(x,y)=${a}x^4${sign > 0 ? "+" : "-"}${b}y^4`, "Evaluate f_xx, f_yy, and f_xy at (0,0).", [
      { label: "Evaluate second partials", explanation: "Every second partial contains a factor x², y², or xy and vanishes at the origin.", math: `f_{xx}(0,0)=f_{yy}(0,0)=f_{xy}(0,0)=0` },
      { label: "Compute D", explanation: "The discriminant equals zero.", math: `D(0,0)=0` },
      { label: "Conclude", explanation: "When D=0, the Second Derivative Test is inconclusive." },
    ], `D(0,0)=0;\\quad\\text{the Second Derivative Test is inconclusive}`);
  },
  "ex-4": (r) => {
    const width = r.int(3, 7); const height = r.int(3, 7); const h = r.int(1, width - 1); const k = r.int(1, height - 1); const corners = [[0, 0], [width, 0], [0, height], [width, height]]; const values = corners.map(([x, y]) => (x - h) ** 2 + (y - k) ** 2); const max = Math.max(...values); const maxPoints = corners.filter((_, index) => values[index] === max);
    return body({ width, height, h, k }, `Find the absolute maximum and minimum on 0≤x≤${width}, 0≤y≤${height}.`, `f(x,y)=(x-${h})^2+(y-${k})^2`, "Check the interior critical point and the entire boundary, including corners.", [
      { label: "Interior", explanation: "The squared-distance function is minimized at its center.", math: `f(${h},${k})=0` },
      { label: "Boundary", explanation: "On a rectangle, the farthest boundary point from an interior center is a corner." },
      { label: "Compare corners", explanation: "Evaluate all four corners and retain every tie for the largest value.", math: corners.map((corner, index) => `f${point(corner)}=${values[index]}`).join(",\\quad") },
    ], `\\text{Absolute minimum }0\\text{ at }${point([h, k])};\\quad\\text{absolute maximum }${max}\\text{ at }${maxPoints.map((p) => point(p)).join(",")}`);
  },
  "lag-1": (r) => {
    const [baseA, baseB, norm] = r.pick(triples);
    const a = baseA * r.sign(); const b = baseB * r.sign(); const k = r.int(1, 4);
    const radius = k * norm; const maxX = k * a; const maxY = k * b; const maxValue = k * norm * norm;
    return body({ a, b, norm, k, radius, maxX, maxY, maxValue }, `Find the absolute extrema of f(x,y)=${linear2(a, "x", b, "y")} subject to x²+y²=${radius ** 2}.`, undefined, "Set the constant objective gradient parallel to ⟨2x,2y⟩; the candidates are antipodal points.", [
      { label: "Differentiate", explanation: "Compute the objective and constraint gradients.", math: `\\nabla f=${tuple([a, b])},\\qquad\\nabla g=${tuple(["2x", "2y"])}` },
      { label: "Construct the system", explanation: "Match components and retain the circle equation.", math: `${a}=2\\lambda x,\\qquad${b}=2\\lambda y,\\qquad x^2+y^2=${radius ** 2}` },
      { label: "Solve", explanation: "Because the objective normal has length equal to the chosen Pythagorean norm, the circle gives two antipodal candidates.", math: `(x,y)=${point([maxX, maxY])}\\text{ or }${point([-maxX, -maxY])}` },
      { label: "Compare", explanation: "Evaluate the linear objective at both candidates.", math: `f_{\\max}=${maxValue},\\qquad f_{\\min}=${-maxValue}` },
    ], `\\text{Maximum }${maxValue}\\text{ at }${point([maxX, maxY])};\\quad\\text{minimum }${-maxValue}\\text{ at }${point([-maxX, -maxY])}`);
  },
  "lag-2": (r) => {
    const s = r.int(1, 8); const radiusSquared = 2 * s * s; const extreme = s * s;
    return body({ s, radiusSquared, extreme }, `Find the absolute extrema of f(x,y)=xy subject to x²+y²=${radiusSquared}.`, undefined, "Use y=2λx and x=2λy. Check x=0 or y=0 before dividing.", [
      { label: "Construct the system", explanation: "Set ∇f=λ∇g and include the circle.", math: `y=2\\lambda x,\\qquad x=2\\lambda y,\\qquad x^2+y^2=${radiusSquared}` },
      { label: "Check zero cases", explanation: "A zero coordinate cannot satisfy both component equations at a point on this circle, so proceed with xy≠0." },
      { label: "Solve the nonzero case", explanation: "The component equations imply 4λ²=1, so y=±x. The constraint then gives |x|=|y|=s.", math: `(x,y)=(\\pm${s},\\pm${s})` },
      { label: "Compare", explanation: "Equal signs give the maximum product; opposite signs give the minimum product.", math: `f_{\\max}=${extreme},\\qquad f_{\\min}=${-extreme}` },
    ], `\\text{Maximum }${extreme}\\text{ at }(${s},${s}),(-${s},-${s});\\quad\\text{minimum }${-extreme}\\text{ at }(${s},-${s}),(-${s},${s})`);
  },
  "lag-3": (r) => {
    const side = r.int(3, 15); const perimeter = 4 * side; const maxArea = side * side;
    return body({ side, perimeter, maxArea }, `A rectangle has perimeter ${perimeter}. Find the side lengths that maximize area.`, undefined, "Maximize A=xy subject to 2x+2y equal to the given perimeter.", [
      { label: "Model", explanation: "Use side lengths x and y, objective A=xy, and the perimeter constraint.", math: `A=xy,\\qquad2x+2y=${perimeter}` },
      { label: "Construct the system", explanation: "The Lagrange equations make both side lengths equal to 2λ.", math: `y=2\\lambda,\\qquad x=2\\lambda` },
      { label: "Solve", explanation: "Substitute x=y into the perimeter constraint.", math: `x=y=${side}` },
      { label: "Check", explanation: "The interior square has positive area, while a degenerate boundary rectangle has area zero.", math: `A_{\\max}=${side}^2=${maxArea}` },
    ], `${side}\\text{ by }${side}\\text{ square};\\qquad A_{\\max}=${maxArea}`);
  },
  "lag-4": (r) => {
    const [baseA, baseB, norm] = r.pick(triples); const a = baseA * r.sign(); const b = baseB * r.sign(); const t = r.nonzero(-4, 4);
    const c = t * norm * norm; const x = t * a; const y = t * b; const minD2 = t * t * norm * norm; const distance = Math.abs(t) * norm;
    return body({ a, b, norm, t, c, x, y, minD2, distance }, `Find the point on ${linear2(a, "x", b, "y")}=${c} closest to the origin.`, undefined, "Minimize x²+y² and use the line's normal vector as ∇g.", [
      { label: "Choose the objective", explanation: "Squared distance has the same minimizing point as distance.", math: `f=x^2+y^2,\\qquad g=${linear2(a, "x", b, "y")}=${c}` },
      { label: "Construct the system", explanation: "Set the squared-distance gradient parallel to the line normal.", math: `2x=${a}\\lambda,\\qquad2y=${b}\\lambda` },
      { label: "Solve", explanation: "Substitute x=aλ/2 and y=bλ/2 into the line equation.", math: `(x,y)=${point([x, y])}` },
      { label: "Interpret", explanation: "Evaluate squared distance and then take the nonnegative square root.", math: `d^2=${minD2},\\qquad d=${distance}` },
    ], `${point([x, y])}\\text{ is closest, with }d=${distance}`);
  },
  "lag-5": (r) => {
    const [baseA, baseB, baseC, norm] = r.pick(triples3); const a = baseA * r.sign(); const b = baseB * r.sign(); const c = baseC * r.sign(); const t = r.nonzero(-4, 4);
    const planeConstant = t * norm * norm; const x = t * a; const y = t * b; const z = t * c; const minValue = t * t * norm * norm; const distance = Math.abs(t) * norm;
    return body({ a, b, c, norm, t, planeConstant, x, y, z, minValue, distance }, `Minimize f(x,y,z)=x²+y²+z² subject to ${linear3(a, "x", b, "y", c, "z")}=${planeConstant}.`, undefined, "Set ⟨2x,2y,2z⟩ parallel to the plane's normal vector.", [
      { label: "Compute gradients", explanation: "The objective is squared distance and the plane gradient is constant.", math: `\\nabla f=${tuple(["2x", "2y", "2z"])},\\qquad\\nabla g=${tuple([a, b, c])}` },
      { label: "Construct the system", explanation: "Match three components and retain the plane equation.", math: `2x=${a}\\lambda,\\quad2y=${b}\\lambda,\\quad2z=${c}\\lambda` },
      { label: "Solve", explanation: "Substitution into the plane equation gives the unique closest point.", math: `(x,y,z)=${point([x, y, z])}` },
      { label: "Interpret", explanation: "The strictly convex objective gives an absolute minimum; the unbounded plane has no maximum.", math: `f_{\\min}=${minValue},\\qquad d_{\\min}=${distance}` },
    ], `\\text{Minimum }${minValue}\\text{ at }${point([x, y, z])};\\quad\\text{no absolute maximum}`);
  },
  "di-1": (r) => {
    const m = r.int(2, 5); const n = r.int(2, 5); const p = 2 * r.nonzero(-2, 2); const q = 2 * r.nonzero(-2, 2); const c = r.int(-5, 5);
    const sum = p * n * m * m / 2 + q * m * n * n / 2 + c * m * n;
    return body({ m, n, p, q, c, sum }, `Use an ${m}×${n} partition of R=[0,${m}]×[0,${n}] and midpoint sample points to compute the Riemann sum for f(x,y)=${linear2(p, "x", q, "y")}${signed(c)}.`, undefined, "Every subrectangle is 1 by 1, so evaluate at (i−1/2,j−1/2) and add all mn values.", [
      { label: "Find subrectangle area", explanation: "The partition uses unit widths in both directions.", math: `\\Delta x=1,\\qquad\\Delta y=1,\\qquad\\Delta A=1` },
      { label: "Write the sample points", explanation: "The midpoint in column i and row j is (i−1/2,j−1/2).", math: `(x_{ij}^*,y_{ij}^*)=(i-\\tfrac12,j-\\tfrac12)` },
      { label: "Sum", explanation: "Use the arithmetic sums of the midpoint coordinates across all rows and columns.", math: `S=${p}(${n})\\frac{${m}^2}{2}+${q}(${m})\\frac{${n}^2}{2}+${c}(${m})(${n})` },
      { label: "Evaluate", explanation: "Because ΔA=1, the computed height sum is the Riemann sum.", math: `S=${sum}` },
    ], `S=${sum}`);
  },
  "di-2": (r) => {
    const x0 = r.int(-3, 1); const x1 = x0 + r.int(2, 6); const y0 = r.int(-3, 1); const y1 = y0 + r.int(2, 6); const p = r.nonzero(-4, 4); const q = r.nonzero(-4, 4); const c = r.int(-5, 5);
    const integrand = `${linear2(p, "x", q, "y")}${signed(c)}`;
    return body({ x0, x1, y0, y1, p, q, c }, `Set up ∬R f(x,y)dA in both orders for R=[${x0},${x1}]×[${y0},${y1}].`, `f(x,y)=${integrand}`, "On a rectangle, all four bounds are constants. The inner differential determines which pair goes inside.", [
      { label: "Order dy dx", explanation: "Use y-bounds on the inner integral and x-bounds on the outer integral.", math: `\\int_{${x0}}^{${x1}}\\int_{${y0}}^{${y1}}(${integrand})\\,dy\\,dx` },
      { label: "Order dx dy", explanation: "Reverse the nesting while keeping the same rectangular region.", math: `\\int_{${y0}}^{${y1}}\\int_{${x0}}^{${x1}}(${integrand})\\,dx\\,dy` },
    ], `\\int_{${x0}}^{${x1}}\\int_{${y0}}^{${y1}}(${integrand})\\,dy\\,dx=\\int_{${y0}}^{${y1}}\\int_{${x0}}^{${x1}}(${integrand})\\,dx\\,dy`);
  },
  "di-3": (r) => {
    const a = r.int(1, 6); const b = r.int(1, 6); const p = r.nonzero(-4, 4); const q = r.nonzero(-4, 4); const c = r.int(-5, 5); const resultNumerator = p * b * a * a + q * a * b * b + 2 * c * a * b;
    const integrand = `${linear2(p, "x", q, "y")}${signed(c)}`;
    return body({ a, b, p, q, c, resultNumerator }, "Evaluate the iterated integral in the order dy dx.", `\\int_0^{${a}}\\int_0^{${b}}(${integrand})\\,dy\\,dx`, "Treat x as a constant during the inner y-integration.", [
      { label: "Integrate in y", explanation: "Hold x constant and find an antiderivative with respect to y.", math: `\\left[${coefficient(p, "xy")}${signedRational(q, 2, "y^2")}${signed(c, "y")}\\right]_0^{${b}}=${coefficient(p * b, "x")}${signedRational(q * b * b, 2)}${signed(c * b)}` },
      { label: "Integrate in x", explanation: "Integrate the resulting affine function on [0,a].", math: `\\int_0^{${a}}\\left(${coefficient(p * b, "x")}${signedRational(q * b * b, 2)}${signed(c * b)}\\right)dx` },
      { label: "Evaluate", explanation: "Apply the outer bounds and simplify.", math: `I=${fraction(resultNumerator, 2)}` },
    ], `I=${fraction(resultNumerator, 2)}`);
  },
  "di-4": (r) => {
    const a = r.int(1, 6); const b = r.int(1, 6); const p = r.nonzero(-4, 4); const q = r.nonzero(-4, 4); const c = r.int(-5, 5); const resultNumerator = p * b * a * a + q * a * b * b + 2 * c * a * b;
    const integrand = `${linear2(p, "x", q, "y")}${signed(c)}`;
    return body({ a, b, p, q, c, resultNumerator }, "Evaluate the iterated integral in the order dx dy.", `\\int_0^{${b}}\\int_0^{${a}}(${integrand})\\,dx\\,dy`, "Treat y as a constant during the inner x-integration.", [
      { label: "Integrate in x", explanation: "Hold y constant and find an antiderivative with respect to x.", math: `\\left[${rationalTerm(p, 2, "x^2")}${signed(q, "xy")}${signed(c, "x")}\\right]_0^{${a}}=${rationalTerm(p * a * a, 2)}${signed(q * a, "y")}${signed(c * a)}` },
      { label: "Integrate in y", explanation: "Integrate the resulting affine function on [0,b].", math: `\\int_0^{${b}}\\left(${rationalTerm(p * a * a, 2)}${signed(q * a, "y")}${signed(c * a)}\\right)dy` },
      { label: "Evaluate", explanation: "Apply the outer bounds and simplify.", math: `I=${fraction(resultNumerator, 2)}` },
    ], `I=${fraction(resultNumerator, 2)}`);
  },
  "di-5": (r) => {
    const coefficientValue = r.int(1, 5); const xPower = r.int(0, 3); const yPower = r.int(0, 3); const a = r.int(1, 5); const b = r.int(1, 5);
    const resultNumerator = coefficientValue * a ** (xPower + 1) * b ** (yPower + 1); const resultDenominator = (xPower + 1) * (yPower + 1);
    const integrand = monomial2(coefficientValue, xPower, yPower);
    return body({ coefficientValue, xPower, yPower, a, b, resultNumerator, resultDenominator }, `Evaluate ∬R ${integrand} dA for R=[0,${a}]×[0,${b}].`, undefined, "Because the integrand is a product of an x-factor and a y-factor, separate the double integral.", [
      { label: "Factor", explanation: "Use the rectangular region to write a product of single integrals.", math: `\\iint_R${integrand}\\,dA=${coefficientValue}\\left(\\int_0^{${a}}${powerTerm("x", xPower) || "1"}\\,dx\\right)\\left(\\int_0^{${b}}${powerTerm("y", yPower) || "1"}\\,dy\\right)` },
      { label: "Integrate each factor", explanation: "Apply the power rule in each variable.", math: `${coefficientValue}\\left(\\frac{${a ** (xPower + 1)}}{${xPower + 1}}\\right)\\left(\\frac{${b ** (yPower + 1)}}{${yPower + 1}}\\right)` },
      { label: "Multiply", explanation: "Reduce the exact rational result.", math: `I=${fraction(resultNumerator, resultDenominator)}` },
    ], `I=${fraction(resultNumerator, resultDenominator)}`);
  },
  "di-6": (r) => {
    const k = r.int(1, 6); const dyFirst = r.next() < 0.5; const result = 2 * k;
    const display = dyFirst ? `\\iint_{[0,\\pi]\\times[0,1]}${k === 1 ? "" : k}x\\cos(xy)\\,dA` : `\\iint_{[0,1]\\times[0,\\pi]}${k === 1 ? "" : k}y\\cos(xy)\\,dA`;
    return body({ k, dyFirst, result }, "Choose the efficient order of integration, then evaluate.", display, dyFirst ? "Because x is the y-derivative of xy, integrate with respect to y first." : "Because y is the x-derivative of xy, integrate with respect to x first.", [
      { label: "Choose the order", explanation: dyFirst ? "Use dy dx so x cos(xy) has the direct antiderivative sin(xy)." : "Use dx dy so y cos(xy) has the direct antiderivative sin(xy).", math: dyFirst ? `\\int_0^\\pi\\int_0^1${k === 1 ? "" : k}x\\cos(xy)\\,dy\\,dx` : `\\int_0^\\pi\\int_0^1${k === 1 ? "" : k}y\\cos(xy)\\,dx\\,dy` },
      { label: "Evaluate the inner integral", explanation: "The selected variable makes the chain-rule factor already present.", math: dyFirst ? `${k}\\sin x` : `${k}\\sin y` },
      { label: "Finish", explanation: "The outer sine integral on [0,π] equals 2.", math: `I=${k}(2)=${result}` },
    ], `${dyFirst ? "dy\\,dx" : "dx\\,dy"}\\text{ is efficient};\\qquad I=${result}`);
  },
  "di-7": (r) => {
    const a = r.int(1, 5); const b = r.int(1, 5); const p = r.int(1, 4); const q = r.int(1, 4); const clearance = r.int(1, 6); const h = p * a + q * b + clearance;
    const resultNumerator = 2 * h * a * b - p * b * a * a - q * a * b * b;
    return body({ a, b, p, q, clearance, h, resultNumerator }, `Find the volume beneath z=${h}${signed(-p, "x")}${signed(-q, "y")} above R=[0,${a}]×[0,${b}].`, undefined, "Check the height at the corner (a,b), where this decreasing plane is lowest, then integrate the height.", [
      { label: "Check nonnegative height", explanation: "The minimum occurs at the far corner and equals the generated positive clearance.", math: `z(${a},${b})=${clearance}>0` },
      { label: "Set up", explanation: "Integrate the surface height over the rectangular base.", math: `V=\\int_0^{${a}}\\int_0^{${b}}(${h}${signed(-p, "x")}${signed(-q, "y")})\\,dy\\,dx` },
      { label: "Evaluate", explanation: "Apply Fubini's Theorem and simplify the exact value.", math: `V=${fraction(resultNumerator, 2)}` },
    ], `V=${fraction(resultNumerator, 2)}`);
  },
  "di-8": (r) => {
    const a = r.int(1, 5); const b = r.int(1, 5); const p = r.int(1, 4); const q = r.int(1, 4); const clearance = r.int(1, 6); const base = r.int(1, 5); const gapConstant = p * a + q * b + clearance; const topConstant = base + gapConstant;
    const resultNumerator = 2 * gapConstant * a * b - p * b * a * a - q * a * b * b;
    return body({ a, b, p, q, clearance, base, gapConstant, topConstant, resultNumerator }, `Find the volume between z=${topConstant}${signed(-p, "x")}${signed(-q, "y")} and z=${base} over R=[0,${a}]×[0,${b}].`, undefined, "Subtract bottom from top; the generated gap remains positive throughout the rectangle.", [
      { label: "Find the height difference", explanation: "Top minus bottom removes the constant base height.", math: `h(x,y)=${gapConstant}${signed(-p, "x")}${signed(-q, "y")}` },
      { label: "Check which surface is on top", explanation: "The smallest gap is at (a,b) and equals the positive clearance.", math: `h(${a},${b})=${clearance}>0` },
      { label: "Integrate", explanation: "Accumulate the positive vertical gap over the rectangle.", math: `V=\\int_0^{${a}}\\int_0^{${b}}(${gapConstant}${signed(-p, "x")}${signed(-q, "y")})\\,dy\\,dx=${fraction(resultNumerator, 2)}` },
    ], `V=${fraction(resultNumerator, 2)}`);
  },
  "di-9": (r) => {
    const a = r.int(1, 6); const b = r.int(1, 6); const p = r.nonzero(-4, 4); const q = r.nonzero(-4, 4); const c = r.int(-5, 5); const averageNumerator = 2 * c + p * a + q * b; const totalNumerator = averageNumerator * a * b;
    const integrand = `${linear2(p, "x", q, "y")}${signed(c)}`;
    return body({ a, b, p, q, c, averageNumerator, totalNumerator }, `Find the average value of f(x,y)=${integrand} on R=[0,${a}]×[0,${b}].`, undefined, "Compute the double integral, then divide by the rectangle's area ab.", [
      { label: "Find area", explanation: "Multiply the rectangle's side lengths.", math: `\\operatorname{Area}(R)=${a * b}` },
      { label: "Compute total accumulation", explanation: "Integrate the affine function over the rectangle.", math: `\\iint_Rf\\,dA=${fraction(totalNumerator, 2)}` },
      { label: "Divide by area", explanation: "Average value is total accumulation per unit area.", math: `f_{\\mathrm{avg}}=\\frac{1}{${a * b}}\\left(${fraction(totalNumerator, 2)}\\right)=${fraction(averageNumerator, 2)}` },
    ], `f_{\\mathrm{avg}}=${fraction(averageNumerator, 2)}`);
  },
  // Additive Section 15.2 families: legacy 73 generators and their IDs remain unchanged.
  "gr-1": (r) => {
    const k = r.int(1, 6);
    const areaNumerator = k ** 3;
    return body({ k, areaNumerator },
      `Find the area enclosed by y=x² and y=${k}x using Type I slices.`,
      undefined, "Set the curves equal, then integrate upper minus lower over x.", [
        { label: "Find intersections", explanation: "The curves meet at x=0 and x=k.", math: `x^2=${k}x\\Rightarrow x=0,${k}` },
        { label: "Describe D", explanation: "Each vertical slice starts on the parabola and ends on the line.", math: `0\\le x\\le${k},\\quad x^2\\le y\\le${k}x` },
        { label: "Integrate 1", explanation: "The slice height is upper minus lower.", math: `A=\\int_0^{${k}}\\int_{x^2}^{${k}x}1\\,dy\\,dx=\\int_0^{${k}}(${k}x-x^2)\\,dx` },
        { label: "Evaluate", explanation: "Use the power rule and report exact area.", math: `A=\\frac{${k}(${k})^2}{2}-\\frac{(${k})^3}{3}=${fraction(areaNumerator, 6)}` },
      ], `A=${fraction(areaNumerator, 6)}`);
  },
  "gr-2": (r) => {
    const s = r.int(1, 5), k = 2 * s * s, areaNumerator = 8 * s ** 3;
    return body({ s, k, areaNumerator },
      `Find the area bounded by x=y² and x=${k}−y² using Type II slices.`,
      undefined, "Use horizontal slices from x=y² (left) to x=k−y² (right).", [
        { label: "Intersect", explanation: "The intersections determine the outer y-interval.", math: `y^2=${k}-y^2\\Rightarrow y=\\pm${s}` },
        { label: "Set up", explanation: "Horizontal slices move left to right.", math: `A=\\int_{-${s}}^{${s}}\\int_{y^2}^{${k}-y^2}1\\,dx\\,dy` },
        { label: "Integrate", explanation: "Subtract left from right and integrate in y.", math: `A=\\int_{-${s}}^{${s}}(${k}-2y^2)\\,dy=${fraction(areaNumerator, 3)}` },
      ], `A=${fraction(areaNumerator, 3)}`);
  },
  "gr-3": (r) => {
    const k = r.int(1, 6), c = r.int(1, 6), resultNumerator = c * k ** 4;
    return body({ k, c, resultNumerator },
      `Evaluate the integral over D: 0≤x≤${k}, x²≤y≤${k}x.`,
      `${c}x`, "Integrate the constant-in-y factor cx over the slice height kx−x².", [
        { label: "Set up", explanation: "The parabola is below the line between their intersections.", math: `I=\\int_0^{${k}}\\int_{x^2}^{${k}x}${c}x\\,dy\\,dx` },
        { label: "Integrate in y", explanation: "Hold x fixed.", math: `I=\\int_0^{${k}}${c}x(${k}x-x^2)\\,dx` },
        { label: "Evaluate", explanation: "An antiderivative of ckx²−cx³ gives the exact result.", math: `I=${c}\\left[\\frac{${k}x^3}{3}-\\frac{x^4}{4}\\right]_0^{${k}}=${fraction(resultNumerator, 12)}` },
      ], `I=${fraction(resultNumerator, 12)}`);
  },
  "gr-4": (r) => {
    const k = r.int(1, 6), yMax = k * k;
    return body({ k, yMax },
      "Reverse the order of integration without evaluating the integral.",
      `\\int_0^{${k}}\\int_{x^2}^{${k}x}f(x,y)\\,dy\\,dx`,
      "Draw a horizontal slice; solve y≤kx and x²≤y for x.", [
        { label: "Identify D", explanation: "Vertical slices go from the parabola to the line.", math: `0\\le x\\le${k},\\quad x^2\\le y\\le${k}x` },
        { label: "Find horizontal bounds", explanation: "The y-range is 0 to k², the left boundary is y/k and the right boundary is √y.", math: `0\\le y\\le${yMax},\\qquad\\frac{y}{${k}}\\le x\\le\\sqrt y` },
        { label: "Reverse", explanation: "Integrate x first using the newly computed bounds.", math: `\\int_0^{${yMax}}\\int_{y/${k}}^{\\sqrt y}f(x,y)\\,dx\\,dy` },
      ], `\\int_0^{${yMax}}\\int_{y/${k}}^{\\sqrt y}f(x,y)\\,dx\\,dy`);
  },
  "gr-5": (r) => {
    const a = r.int(1, 5), b = r.int(1, 5), areaNumerator = 3 * a * a + 4 * a * b;
    return body({ a, b, areaNumerator },
      `Find the area of D whose lower boundary is y=0 and whose upper boundary is y=x+${a} on −${a}≤x≤0, then y=${a}(1−x²/${b ** 2}) on 0≤x≤${b}.`,
      undefined, "The upper curve changes formula at x=0, so split the x-integral there.", [
        { label: "Trace the slices", explanation: "Both upper formulas have height a at x=0; each meets y=0 at its outer endpoint.", math: `-${a}\\le x\\le0\\quad\\text{or}\\quad0\\le x\\le${b}` },
        { label: "Split the region", explanation: "Write a Type I integral for each piece.", math: `A=\\int_{-${a}}^0\\int_0^{x+${a}}1\\,dy\\,dx+\\int_0^{${b}}\\int_0^{${a}(1-x^2/${b ** 2})}1\\,dy\\,dx` },
        { label: "Compute each area", explanation: "The line contributes a²/2; the parabolic cap contributes 2ab/3.", math: `A=\\frac{${a ** 2}}2+\\frac{${2 * a * b}}3=${fraction(areaNumerator, 6)}` },
      ], `A=${fraction(areaNumerator, 6)}`);
  },
  "gr-6": (r) => {
    const b = r.int(1, 6), c = r.int(1, 6), resultNumerator = c * b ** 3;
    return body({ b, c, resultNumerator },
      `Find the volume beneath z=${c}x and above D: 0≤x≤${b}, 0≤y≤x.`,
      undefined, "Because x is nonnegative, the height cx is positive; integrate height over D.", [
        { label: "Set up volume", explanation: "The vertical slice has y from 0 to x.", math: `V=\\int_0^{${b}}\\int_0^x${c}x\\,dy\\,dx` },
        { label: "Integrate in y", explanation: "Multiply the height by the slice length x.", math: `V=\\int_0^{${b}}${c}x^2\\,dx` },
        { label: "Evaluate", explanation: "Apply the power rule to get positive volume.", math: `V=${c}\\left[\\frac{x^3}{3}\\right]_0^{${b}}=${fraction(resultNumerator, 3)}` },
      ], `V=${fraction(resultNumerator, 3)}`);
  },
  // Additive Section 15.3 families: existing 79 generators are unchanged.
  "pc-1": (r) => {
    const a = r.int(1, 4), b = a + r.int(1, 5), n = r.pick([2, 3, 4, 6] as const);
    const areaNumerator = b * b - a * a;
    return body({ a, b, n, areaNumerator },
      "Describe the polar region geometrically and find its area.",
      `0\\le\\theta\\le\\frac{\\pi}{${n}},\\qquad ${a}\\le r\\le ${b}`,
      "Follow a ray from its inner circle to its outer circle; sweep the ray through the angle interval.", [
        { label: "Read the two arcs", explanation: `The region lies outside radius ${a} and inside radius ${b}.`, math: `${a}\\le r\\le${b}` },
        { label: "Read the rays", explanation: `The first ray is the positive x-axis; the last is at π/${n}.`, math: `0\\le\\theta\\le\\pi/${n}` },
        { label: "Compute area", explanation: "The factor r is essential when integrating 1.", math: `A=\\int_0^{\\pi/${n}}\\int_${a}^${b}r\\,dr\\,d\\theta=\\frac{${areaNumerator}\\pi}{${2 * n}}` },
      ], `\\text{Annular sector};\\qquad A=${fraction(areaNumerator, 2 * n)}\\pi`);
  },
  "pc-2": (r) => {
    const a = r.int(1, 5), axis = r.pick(["x", "y"] as const);
    const trig = axis === "x" ? "\\cos\\theta" : "\\sin\\theta";
    const interval = axis === "x" ? "-\\pi/2\\le\\theta\\le\\pi/2" : "0\\le\\theta\\le\\pi";
    return body({ a, axis },
      "Convert the circle to polar form and give valid bounds for its interior.",
      `x^2+y^2=${2 * a}${axis}`,
      "Substitute r² for x²+y², cancel r for r>0, and keep the origin separately.", [
        { label: "Substitute", explanation: `Replace ${axis} by r times its angle function.`, math: `r^2=${2 * a}r${trig}` },
        { label: "Solve the outer radius", explanation: "The origin is also on the boundary; for r>0 divide by r.", math: `r=${2 * a}${trig}` },
        { label: "Restrict the angles", explanation: "The outer radius must be nonnegative to describe the entire disk once.", math: `${interval},\\quad0\\le r\\le${2 * a}${trig}` },
      ], `r=${2 * a}${trig},\\quad${interval}`);
  },
  "pc-3": (r) => {
    const a = r.int(1, 4), b = a + r.int(1, 5), n = r.pick([2, 3, 4, 6] as const);
    return body({ a, b, n },
      `Give polar bounds for the part of ${a * a}\\le x^2+y^2\\le${b * b} between the positive x-axis and the ray at θ=π/${n}.`, undefined,
      "Use r≥0, take square roots and read the given angular wedge.", [
        { label: "Convert radial bounds", explanation: "Nonnegative r turns squared-radius inequalities into ordinary bounds.", math: `${a}\\le r\\le${b}` },
        { label: "Choose the angular sweep", explanation: "The wedge starts at θ=0 and stops at the given ray.", math: `0\\le\\theta\\le\\pi/${n}` },
        { label: "Assemble", explanation: "Each ray meets one contiguous radial segment.", math: `\\int_0^{\\pi/${n}}\\int_${a}^${b}f(r\\cos\\theta,r\\sin\\theta)r\\,dr\\,d\\theta` },
      ], `0\\le\\theta\\le\\pi/${n},\\qquad ${a}\\le r\\le${b}`);
  },
  "pc-4": (r) => {
    const R = r.int(1, 4), k = r.int(1, 3), c = r.int(1, 5);
    const numerator = c * R ** (2 * k + 2), denominator = k + 1;
    return body({ R, k, c, numerator, denominator },
      `Evaluate the integral of ${c}(x²+y²)^${k} over the disk x²+y²≤${R * R}.`, undefined,
      "Use (x²+y²)^k=r^(2k) and multiply by the area factor r.", [
        { label: "Find bounds", explanation: `The centered disk has radius ${R}.`, math: `0\\le r\\le${R},\\quad 0\\le\\theta\\le2\\pi` },
        { label: "Convert", explanation: "The integrand and Jacobian combine to give a power of r.", math: `I=\\int_0^{2\\pi}\\int_0^${R}${c}r^{${2*k+1}}\\,dr\\,d\\theta` },
        { label: "Evaluate", explanation: "Use the power rule and the angular length 2π.", math: `I=2\\pi\\cdot\\frac{${c}(${R})^{${2*k+2}}}{${2*k+2}}=${fraction(numerator,denominator)}\\pi` },
      ], `I=${fraction(numerator, denominator)}\\pi`);
  },
  "pc-5": (r) => {
    const a = r.int(1, 4), b = a + r.int(1, 5), c = r.int(1, 5), n = r.pick([2,3,4,6] as const);
    const numerator = c * (b*b-a*a), denominator = 2*n;
    return body({ a,b,c,n,numerator,denominator },
      `Evaluate the integral of the constant density ${c} over the annular sector.`,
      `${a}\\le r\\le${b},\\quad0\\le\\theta\\le\\pi/${n}`,
      "Integrate cr with respect to r, then multiply by the angular width.", [
        { label: "Set up", explanation: "Include r in the area element.", math: `I=\\int_0^{\\pi/${n}}\\int_${a}^${b}${c}r\\,dr\\,d\\theta` },
        { label: "Radial integration", explanation: "Subtract the squares of the two radii.", math: `\\int_${a}^${b}${c}r\\,dr=${fraction(c*(b*b-a*a),2)}` },
        { label: "Evaluate", explanation: "Multiply by the angular width π/n.", math: `I=${fraction(numerator,denominator)}\\pi` },
      ], `I=${fraction(numerator,denominator)}\\pi`);
  },
  "pc-6": (r) => {
    const R = r.int(1, 4), square = R*R;
    return body({ R, square },
      "Convert the Cartesian integral into polar coordinates and evaluate exactly.",
      `\\int_{-${R}}^{${R}}\\int_{-\\sqrt{${square}-x^2}}^{\\sqrt{${square}-x^2}}e^{x^2+y^2}\\,dy\\,dx`,
      "The bounds describe the full disk. Substitute u=r² after converting.", [
        { label: "Recognize the disk", explanation: `The Cartesian slices fill the full disk of radius ${R}.`, math: `0\\le r\\le${R},\\quad0\\le\\theta\\le2\\pi` },
        { label: "Change coordinates", explanation: "The exponential becomes e^(r²) and dA contributes r.", math: `I=\\int_0^{2\\pi}\\int_0^${R}e^{r^2}r\\,dr\\,d\\theta` },
        { label: "Use substitution", explanation: "With u=r², du=2r dr.", math: `\\int_0^${R}e^{r^2}r\\,dr=\\frac12(e^{${square}}-1)` },
        { label: "Finish", explanation: "The angular integral supplies 2π.", math: `I=\\pi(e^{${square}}-1)` },
      ], `I=\\pi(e^{${square}}-1)`);
  },
  "pc-7": (r) => {
    const R = r.int(1, 5), c = r.int(1, 5), numerator = 2*c*R**3;
    return body({ R,c,numerator },
      `Evaluate the integral of ${c}√(x²+y²) over the disk of radius ${R}.`, undefined,
      "Distance from the origin is r; the polar area factor produces cr².", [
        { label: "Convert", explanation: "On r≥0, √(x²+y²)=r.", math: `I=\\int_0^{2\\pi}\\int_0^${R}${c}r^2\\,dr\\,d\\theta` },
        { label: "Integrate radial distance", explanation: "Integrate r² and evaluate at the outer circle.", math: `\\int_0^${R}${c}r^2\\,dr=\\frac{${c*R**3}}3` },
        { label: "Finish", explanation: "Multiply by 2π for the full disk.", math: `I=${fraction(numerator,3)}\\pi` },
      ], `I=${fraction(numerator,3)}\\pi`);
  },
  "pc-8": (r) => {
    const R = r.int(1, 5), clearance = r.int(0, 5), H = R*R+clearance;
    const numerator = 2*H*R*R-R**4;
    return body({ R,clearance,H,numerator },
      `Find the volume beneath z=${H}−x²−y² and above the disk x²+y²≤${R*R}.`, undefined,
      "Verify the height is nonnegative at the outer circle, then integrate (H−r²)r.", [
        { label: "Check height", explanation: "The paraboloid is lowest on the outer circle; its minimum is nonnegative.", math: `z_{\\min}=${H}-${R*R}=${clearance}\\ge0` },
        { label: "Set up volume", explanation: "The circular base spans all angles.", math: `V=\\int_0^{2\\pi}\\int_0^${R}(${H}-r^2)r\\,dr\\,d\\theta` },
        { label: "Integrate in r", explanation: "An antiderivative is Hr²/2−r⁴/4.", math: `\\int_0^${R}(${H}-r^2)r\\,dr=\\frac{${H*R*R}}2-\\frac{${R**4}}4` },
        { label: "Finish", explanation: "Multiply by 2π to obtain the exact nonnegative volume.", math: `V=${fraction(numerator,2)}\\pi` },
      ], `V=${fraction(numerator,2)}\\pi`);
  },
  // Additive Section 15.5 Surface Area; all 87 preexisting IDs and generators remain unchanged.
  "sa-1": (r) => {
    const a=r.int(1,4), b=r.int(1,4), width=r.int(1,5), height=r.int(1,5);
    const k=1+a*a+b*b, shadow=width*height;
    return body({a,b,width,height,k,shadow},
      `Find the surface area of z=${a}x+${b}y+3 over the rectangle 0≤x≤${width}, 0≤y≤${height}.`,undefined,
      "Differentiate the graph; a plane has a constant area-stretch factor.",[
      {label:"Project",explanation:"The shadow is a rectangle.",math:`D=[0,${width}]\\times[0,${height}],\\quad A(D)=${shadow}`},
      {label:"Compute gradient",explanation:"The height's constant term does not affect tilt.",math:`f_x=${a},\\quad f_y=${b},\\quad\\sqrt{1+f_x^2+f_y^2}=\\sqrt{${k}}`},
      {label:"Integrate",explanation:"The tilt factor is constant.",math:`A=\\int_0^{${width}}\\int_0^{${height}}\\sqrt{${k}}\\,dy\\,dx=${shadow}\\sqrt{${k}}`},
      ],`A=${shadow}\\sqrt{${k}}`);
  },
  "sa-2": (r) => {
    const a=r.int(1,4), b=r.int(1,4), h=r.int(2,8), k=1+a*a+b*b;
    const shadowNumerator=h*h, shadowDenominator=2*a*b;
    return body({a,b,h,k,shadowNumerator,shadowDenominator},
      `Find the surface area of ax+by+z=h in the first octant, with a=${a}, b=${b}, h=${h}.`,
      `${a}x+${b}y+z=${h},\\qquad x,y,z\\ge0`,"Project onto the intercept triangle, not onto its bounding rectangle.",[
      {label:"Solve and project",explanation:"Use the x- and y-intercepts on the z=0 plane.",math:`z=${h}-${a}x-${b}y,\\quad0\\le x\\le\\frac{${h}}{${a}},\\quad0\\le y\\le\\frac{${h}-${a}x}{${b}}`},
      {label:"Find triangle area",explanation:"Half the product of the projected intercepts.",math:`A(D)=\\frac12\\frac{${h}}{${a}}\\frac{${h}}{${b}}=${fraction(shadowNumerator,shadowDenominator)}`},
      {label:"Apply the scale",explanation:"The graph derivatives are -a and -b.",math:`A=\\sqrt{1+${a}^2+${b}^2}\\cdot A(D)=${fraction(shadowNumerator,shadowDenominator)}\\sqrt{${k}}`},
      ],`A=${fraction(shadowNumerator,shadowDenominator)}\\sqrt{${k}}`);
  },
  "sa-3": (r) => {
    const a=r.int(1,4),b=r.int(1,4),w=r.int(1,5),h=r.int(1,5),axis=r.pick(["x","y"] as const);
    const k=1+a*a+b*b,shadow=w*h;
    const dependent=axis, other=axis==="x"?"y":"x", plane=axis==="x"?"yz":"xz";
    const partials=axis==="x"?`h_y=${a},\\ h_z=${b}`:`g_x=${a},\\ g_z=${b}`;
    return body({a,b,w,h,k,shadow,axis},
      `Find the surface area of ${dependent}=${a}${other}+${b}z on the rectangle 0≤${other}≤${w}, 0≤z≤${h}.`,undefined,
      `Project onto the ${plane}-plane, not automatically the xy-plane.`,[
      {label:"Choose a projection",explanation:`${dependent} is the dependent coordinate, so use the ${plane}-plane.`,math:`D_{${plane}}:[0,${w}]\\times[0,${h}]`},
      {label:"Differentiate",explanation:"Only the independent coordinates appear in the area factor.",math:`${partials},\\quad\\sqrt{1+${a}^2+${b}^2}=\\sqrt{${k}}`},
      {label:"Find surface area",explanation:"Multiply the area of the projected rectangle by the constant scale.",math:`A=${w}\\cdot${h}\\sqrt{${k}}=${shadow}\\sqrt{${k}}`},
      ],`A=${shadow}\\sqrt{${k}}`);
  },
  "sa-4": (r) => {
    const c=r.int(1,4),R=r.int(1,5),q=c*c,K=1+q*R*R;
    return body({c,R,q,K},
      `Find the surface area of z=${c}xy over x²+y²≤${R*R}.`,undefined,
      "Compute fₓ and fᵧ, and then use r dr dθ over the disk.",[
      {label:"Differentiate",explanation:"The squared derivatives add to c²r².",math:`f_x=${c}y,\\ f_y=${c}x,\\quad\\sqrt{1+f_x^2+f_y^2}=\\sqrt{1+${q}r^2}`},
      {label:"Convert the disk",explanation:"Sweep all angles, with r from 0 to R.",math:`A=2\\pi\\int_0^{${R}}r\\sqrt{1+${q}r^2}\\,dr`},
      {label:"Substitute",explanation:"Use u=1+c²r², so du=2c²r dr.",math:`A=\\frac{2\\pi}{3(${q})}\\left[(1+${q}r^2)^{3/2}\\right]_0^{${R}}`},
      {label:"Evaluate",explanation:"Subtract the lower endpoint u=1.",math:`A=\\frac{2\\pi}{${3*q}}(${K}^{3/2}-1)`},
      ],`A=\\frac{2\\pi}{${3*q}}(${K}\\sqrt{${K}}-1)`);
  },
  "sa-5": (r) => {
    const c=r.int(1,4),R=r.int(1,4),q=4*c*c,K=1+q*R*R;
    return body({c,R,q,K},
      `Find the surface area of z=${c}(x²+y²) above x²+y²≤${R*R}.`,undefined,
      "The tilt is √(1+4c²r²). Include the polar Jacobian.",[
      {label:"Differentiate",explanation:"The two squared partials sum to 4c²r².",math:`f_x=${2*c}x,\\ f_y=${2*c}y,\\quad\\sqrt{1+f_x^2+f_y^2}=\\sqrt{1+${q}r^2}`},
      {label:"Project",explanation:"The shadow is a full disk of radius R.",math:`A=2\\pi\\int_0^{${R}}r\\sqrt{1+${q}r^2}\\,dr`},
      {label:"Integrate",explanation:"Use u=1+4c²r², so du=8c²r dr.",math:`A=\\frac{2\\pi}{${3*q}}\\left[(1+${q}r^2)^{3/2}\\right]_0^{${R}}`},
      {label:"Evaluate",explanation:"Subtract the lower endpoint value of 1.",math:`A=\\frac{2\\pi}{${3*q}}(${K}\\sqrt{${K}}-1)`},
      ],`A=\\frac{2\\pi}{${3*q}}(${K}\\sqrt{${K}}-1)`);
  },
  "sa-6": (r) => {
    const c=r.int(1,3),R=r.int(1,5),q=4*c*c,K=1+q*R*R;
    return body({c,R,q,K},
      `Find the surface area of z=${c}(x²−y²) above x²+y²≤${R*R}.`,undefined,
      "Though the graph changes sign, surface area is the integral of the positive tilt factor.",[
      {label:"Differentiate",explanation:"The minus sign disappears after squaring the y-partial.",math:`f_x=${2*c}x,\\ f_y=-${2*c}y,\\quad1+f_x^2+f_y^2=1+${q}r^2`},
      {label:"Set up",explanation:"Polar bounds cover the entire disk.",math:`A=\\int_0^{2\\pi}\\int_0^{${R}}\\sqrt{1+${q}r^2}\\,r\\,dr\\,d\\theta`},
      {label:"Evaluate",explanation:"Apply u=1+4c²r² as in the paraboloid area calculation.",math:`A=\\frac{2\\pi}{${3*q}}(${K}\\sqrt{${K}}-1)`},
      ],`A=\\frac{2\\pi}{${3*q}}(${K}\\sqrt{${K}}-1)`);
  },
  "sa-7": (r) => {
    const c=r.int(1,5),a=r.int(1,3),b=a+r.int(1,4),k=1+c*c,ring=b*b-a*a;
    return body({c,a,b,k,ring},
      `Find the area of z=${c}√(x²+y²) above the annulus ${a*a}≤x²+y²≤${b*b}.`,undefined,
      "The projection avoids the nonsmooth apex, so the tilt is constant.",[
      {label:"Check differentiability",explanation:"The annulus has r≥a>0, so both partial derivatives exist everywhere.",math:`${a}\\le r\\le${b},\\quad 0\\le\\theta\\le2\\pi`},
      {label:"Compute the tilt",explanation:"The gradient length is c.",math:`f_x=\\frac{${c}x}{r},\\quad f_y=\\frac{${c}y}{r},\\quad \\sqrt{1+f_x^2+f_y^2}=\\sqrt{${k}}`},
      {label:"Integrate",explanation:"Use the area of the annular shadow.",math:`A=\\sqrt{${k}}\\int_0^{2\\pi}\\int_${a}^${b}r\\,dr\\,d\\theta=${ring}\\pi\\sqrt{${k}}`},
      ],`A=${ring}\\pi\\sqrt{${k}}`);
  },
  "sa-8": (r) => {
    const a=r.int(1,5),b=r.int(0,5),width=r.int(1,6),height=r.int(1,6),k=1+a*a+b*b,shadow=width*height;
    return body({a,b,width,height,k,shadow},
      `A plane z=${a}x+${b}y+1 lies over a ${width} by ${height} rectangle. Find the actual area and the ratio of surface area to its shadow.`,undefined,
      "The ratio is the tangent-plane stretch, not the surface height.",[
      {label:"Shadow",explanation:"The rectangle's projected area is width times height.",math:`A(D)=${width}\\cdot${height}=${shadow}`},
      {label:"Scale",explanation:"The gradient gives the stretch at every point.",math:`f_x=${a},\\quad f_y=${b},\\quad\\text{scale}=\\sqrt{${k}}`},
      {label:"Area and ratio",explanation:"Divide the actual area by the shadow area to obtain the scale.",math:`A(S)=${shadow}\\sqrt{${k}},\\quad\\frac{A(S)}{A(D)}=\\sqrt{${k}}`},
      ],`A(S)=${shadow}\\sqrt{${k}},\\quad A(S)/A(D)=\\sqrt{${k}}`);
  },

  // Additive Stewart Section 15.6; previous 95 generator functions/IDs are untouched.
  "ti-1": (r) => {
    const a=r.int(1,4),b=r.int(1,4),c=r.int(1,4),p=r.int(1,4),q=r.int(1,4),s=r.int(1,4);
    const numerator=a*b*c*(p*a+q*b+s*c), result=numerator/2;
    return body({a,b,c,p,q,s,numerator,result},
      `Evaluate the triple integral over 0≤x≤${a}, 0≤y≤${b}, 0≤z≤${c}.`, String.raw`\int_0^{${c}}\int_0^{${b}}\int_0^{${a}}(${p}x+${q}y+${s}z)\,dx\,dy\,dz`,
      "Integrate x first; on a box each linear coordinate has average equal to its midpoint.",[
        {label:"Identify the box",explanation:"The box has volume abc.",math:String.raw`V=${a}\cdot${b}\cdot${c}=${a*b*c}`},
        {label:"Compute the average",explanation:"The mean of x on [0,a] is a/2, and likewise for y and z.",math:String.raw`\overline f=\frac{${p}(${a})+${q}(${b})+${s}(${c})}{2}`},
        {label:"Integrate",explanation:"Total integral equals volume times average.",math:String.raw`I=${fraction(numerator,2)}`},
      ],String.raw`\boxed{${fraction(numerator,2)}}`);
  },
  "ti-2": (r) => {
    const a=r.int(1,4),b=r.int(1,4),c=r.int(1,4),p=r.int(1,3),q=r.int(1,3),s=r.int(1,3),k=r.int(1,4);
    const numerator=k*a**(p+1)*b**(q+1)*c**(s+1),denominator=(p+1)*(q+1)*(s+1),result=numerator/denominator;
    return body({a,b,c,p,q,s,k,numerator,denominator,result},
      `Integrate a separable monomial over the rectangular box with side lengths ${a}, ${b}, and ${c}.`,String.raw`\int_0^{${a}}\int_0^{${b}}\int_0^{${c}}${k}x^{${p}}y^{${q}}z^{${s}}\,dz\,dy\,dx`,
      "Use Fubini: factor the integral into three one-variable power integrals.",[
        {label:"Separate",explanation:"Each bound is constant and the integrand is a product.",math:String.raw`I=${k}\left(\int_0^{${a}}x^{${p}}dx\right)\left(\int_0^{${b}}y^{${q}}dy\right)\left(\int_0^{${c}}z^{${s}}dz\right)`},
        {label:"Integrate powers",explanation:"Apply the power rule to each coordinate.",math:String.raw`I=${k}\frac{${a}^{${p+1}}}{${p+1}}\frac{${b}^{${q+1}}}{${q+1}}\frac{${c}^{${s+1}}}{${s+1}}`},
        {label:"Simplify",explanation:"Combine numerator and denominator exactly.",math:String.raw`I=${fraction(numerator,denominator)}`},
      ],String.raw`\boxed{${fraction(numerator,denominator)}}`);
  },
  "ti-3": (r) => {
    const L=r.int(1,8),numerator=L**3,result=numerator/6;
    return body({L,numerator,result},
      `Find the volume of the first-octant tetrahedron x+y+z≤${L}.`,undefined,
      `Project onto the xy triangle and integrate vertical height ${L}−x−y.`,[
        {label:"Project",explanation:"The shadow satisfies x+y≤L with nonnegative x and y.",math:String.raw`0\le x\le${L},\quad0\le y\le${L}-x`},
        {label:"Sweep vertically",explanation:"Each z-fiber starts at the floor and ends at the plane.",math:String.raw`V=\int_0^{${L}}\int_0^{${L}-x}\int_0^{${L}-x-y}1\,dz\,dy\,dx`},
        {label:"Evaluate",explanation:"For intercepts L,L,L, the tetrahedron volume is L³/6.",math:String.raw`V=\frac{${L}^3}{6}=${fraction(numerator,6)}`},
      ],String.raw`\boxed{${fraction(numerator,6)}}`);
  },
  "ti-4": (r) => {
    const L=r.int(1,7),k=r.int(1,5),numerator=k*L**4,denominator=24,result=numerator/denominator;
    return body({L,k,numerator,denominator,result},
      `Evaluate the x-moment of the tetrahedron x+y+z≤${L}, x,y,z≥0.`,String.raw`\iiint_E ${k}x\,dV`,
      "The centroid has x-coordinate L/4 and the tetrahedron's volume is L³/6.",[
        {label:"Set up",explanation:"Use the same triangular projection as the volume calculation.",math:String.raw`I=\int_0^{${L}}\int_0^{${L}-x}\int_0^{${L}-x-y}${k}x\,dz\,dy\,dx`},
        {label:"Integrate inner variables",explanation:"The y,z cross-section is a right triangle with area (L−x)²/2.",math:String.raw`I=\frac{${k}}2\int_0^{${L}}x(${L}-x)^2\,dx`},
        {label:"Finish",explanation:"The integral is k L⁴/24, also centroid x times mass at constant weight k.",math:String.raw`I=${fraction(numerator,denominator)}`},
      ],String.raw`\boxed{${fraction(numerator,denominator)}}`);
  },
  "ti-5": (r) => {
    const a=r.int(1,5),b=r.int(1,5),c=r.int(1,5),p=r.int(1,4),q=r.int(1,4),s=r.int(1,4),k=r.int(1,6);
    const numerator=2*k+p*a+q*b+s*c,denominator=2,result=numerator/denominator;
    return body({a,b,c,p,q,s,k,numerator,denominator,result},
      `Find the average value of f=${k}+${p}x+${q}y+${s}z over [0,${a}]×[0,${b}]×[0,${c}].`,undefined,
      "Divide the triple integral by volume, or evaluate the affine function at the box center.",[
        {label:"Volume",explanation:"Multiply the three side lengths.",math:String.raw`V=${a*b*c}`},
        {label:"Average",explanation:"For an affine function, the mean is its value at the center.",math:String.raw`\overline f=${k}+${p}\frac{${a}}2+${q}\frac{${b}}2+${s}\frac{${c}}2`},
        {label:"Simplify",explanation:"Combine into a single exact rational number.",math:String.raw`\overline f=${fraction(numerator,denominator)}`},
      ],String.raw`\boxed{${fraction(numerator,denominator)}}`);
  },
  "ti-6": (r) => {
    const a=r.int(1,5),b=r.int(1,5),c=r.int(1,4),rho=r.int(1,5),p=r.int(1,4),q=r.int(1,4);
    const numerator=a*b*c*(2*rho+p*a+q*b),denominator=2,mass=numerator/2;
    return body({a,b,c,rho,p,q,numerator,denominator,mass},
      `Find the mass of the box [0,${a}]×[0,${b}]×[0,${c}] with density ρ=${rho}+${p}x+${q}y.`,undefined,
      "Integrate density, not 1; multiply the average density by the volume.",[
        {label:"Volume and density",explanation:"The density is nonnegative throughout the box.",math:String.raw`V=${a*b*c},\quad\rho(x,y,z)=${rho}+${p}x+${q}y`},
        {label:"Set up mass",explanation:"There is no Jacobian in rectangular coordinates.",math:String.raw`m=\int_0^{${a}}\int_0^{${b}}\int_0^{${c}}(${rho}+${p}x+${q}y)\,dz\,dy\,dx`},
        {label:"Calculate",explanation:"Mass is volume times the mean density.",math:String.raw`m=${a*b*c}\left(${rho}+\frac{${p*a}}2+\frac{${q*b}}2\right)=${fraction(numerator,2)}`},
      ],String.raw`\boxed{${fraction(numerator,2)}}`);
  },
  "ti-7": (r) => {
    const L=r.int(2,8),order=r.pick(["dy dx dz","dx dy dz","dz dx dy"] as const),numerator=L**3,result=numerator/6;
    const bounds=order==="dy dx dz"?String.raw`\int_0^{${L}}\int_0^{${L}-z}\int_0^{${L}-x-z}1\,dy\,dx\,dz`:order==="dx dy dz"?String.raw`\int_0^{${L}}\int_0^{${L}-z}\int_0^{${L}-y-z}1\,dx\,dy\,dz`:String.raw`\int_0^{${L}}\int_0^{${L}-y}\int_0^{${L}-x-y}1\,dz\,dx\,dy`;
    return body({L,order,numerator,result},
      `Rewrite the volume of x+y+z≤${L}, x,y,z≥0, in the order ${order}, and evaluate it.`,undefined,
      "Read differentials left to right: the leftmost differential is inner; the rightmost is outer.",[
        {label:"Describe the same solid",explanation:"Use nonnegative coordinates with their sum at most L.",math:String.raw`E=\{x,y,z\ge0:\ x+y+z\le ${L}\}`},
        {label:"Choose new bounds",explanation:"Bounds of an inner variable use only the outer variables.",math:bounds},
        {label:"Confirm volume",explanation:"The integration order does not change the tetrahedron's volume.",math:String.raw`V=${fraction(numerator,6)}`},
      ],String.raw`\boxed{${bounds}=${fraction(numerator,6)}}`);
  },
  "ti-8": (r) => {
    const A=r.int(1,5),B=r.int(1,5),C=r.int(1,5),volume=A*B*C,denominator=6,result=volume/6;
    return body({A,B,C,volume,denominator,result},
      `Set up and find the volume in the first octant under x/${A}+y/${B}+z/${C}=1.`,undefined,
      "The triangular xy projection has intercepts A and B; z rises to C(1−x/A−y/B).",[
        {label:"Project",explanation:"The xy-shadow is triangular.",math:String.raw`0\le x\le${A},\quad0\le y\le${B}\left(1-\frac{x}{${A}}\right)`},
        {label:"Set z-bounds",explanation:"Height is nonnegative exactly over the triangular shadow.",math:String.raw`0\le z\le${C}\left(1-\frac{x}{${A}}-\frac{y}{${B}}\right)`},
        {label:"Integrate",explanation:"A tetrahedron with perpendicular intercepts A, B, C has volume ABC/6.",math:String.raw`V=\frac{${A}\cdot${B}\cdot${C}}6=${fraction(volume,6)}`},
      ],String.raw`\boxed{${fraction(volume,6)}}`);
  },
  "ti-9": (r) => {
    const a=r.int(1,5),b=r.int(1,4),c=r.int(1,4),k=r.int(1,5),power=r.pick([1,3,5] as const);
    return body({a,b,c,k,power,result:0},
      `Evaluate the triple integral of ${k}x y^${power} z² on the symmetric box [0,${a}]×[−${b},${b}]×[0,${c}].`,undefined,
      "An odd power of y integrated on a symmetric interval is zero.",[
        {label:"Identify symmetry",explanation:"The integrand changes sign when y is replaced by −y.",math:String.raw`f(x,-y,z)=-f(x,y,z)`},
        {label:"Integrate y first",explanation:"All other factors are constant in y.",math:String.raw`\int_{-${b}}^{${b}}y^{${power}}\,dy=0`},
        {label:"Finish",explanation:"The remaining x,z integrals are multiplied by zero.",math:String.raw`\iiint_B ${k}xy^{${power}}z^2\,dV=0`},
      ],String.raw`\boxed{0}`);
  },

  // Stewart 15.7: additive families; original 104 IDs are never renamed or modified.
  "cy-1": (rng) => {
    const R=rng.int(1,6), H=R**2, coefficient=R**4/2;
    return body({R,H,coefficient},`Find the volume above z=x²+y² and below z=${H}.`,undefined,
      "Intersect z=r² with z=H, and remember dV=r dz dr dθ.",[
        {label:"Rim",explanation:"The surfaces meet where r²=H.",math:String.raw`0\le r\le${R},\quad0\le\theta\le2\pi`},
        {label:"Set up",explanation:"The paraboloid is the bottom and the plane is the top.",math:String.raw`V=\int_0^{2\pi}\int_0^{${R}}\int_{r^2}^{${H}}r\,dz\,dr\,d\theta`},
        {label:"Evaluate",explanation:"Integrate the vertical height times r.",math:String.raw`V=2\pi\int_0^{${R}}(${H}-r^2)r\,dr=${fraction(R**4,2)}\pi`},
      ],String.raw`\boxed{${fraction(R**4,2)}\pi}`);
  },
  "cy-2": (rng) => {
    const R=rng.int(1,6),H=R**2,coefficient=R**4/2;
    return body({R,H,coefficient},`Find the volume below z=${H}−x²−y² and above z=0.`,undefined,
      "Use 0≤z≤H−r² and r from 0 to √H.",[
        {label:"Project",explanation:"The roof touches z=0 at r=R.",math:String.raw`0\le\theta\le2\pi,\quad0\le r\le${R}`},
        {label:"Set up",explanation:"The Jacobian contributes the additional factor r.",math:String.raw`V=\int_0^{2\pi}\int_0^{${R}}\int_0^{${H}-r^2}r\,dz\,dr\,d\theta`},
        {label:"Evaluate",explanation:"The vertical height is H−r².",math:String.raw`V=2\pi\int_0^{${R}}(${H}-r^2)r\,dr=${fraction(R**4,2)}\pi`},
      ],String.raw`\boxed{${fraction(R**4,2)}\pi}`);
  },
  "cy-3": (rng) => {
    const R=rng.int(1,6),H=rng.int(1,6),coefficient=H*R**4/2;
    return body({R,H,coefficient},`Evaluate ∭E (x²+y²) dV for x²+y²≤${R**2}, 0≤z≤${H}.`,undefined,
      "x²+y²=r²; multiply by the extra Jacobian r.",[
        {label:"Convert",explanation:"The integrand times the volume element is r³ dz dr dθ.",math:String.raw`(x^2+y^2)dV=r^3\,dz\,dr\,d\theta`},
        {label:"Bounds",explanation:"This is a full cylinder.",math:String.raw`I=\int_0^{2\pi}\int_0^{${R}}\int_0^{${H}}r^3\,dz\,dr\,d\theta`},
        {label:"Evaluate",explanation:"Multiply the radial fourth-power contribution by height and full angle.",math:String.raw`I=2\pi\cdot${H}\cdot\frac{${R}^4}{4}=${fraction(H*R**4,2)}\pi`},
      ],String.raw`\boxed{${fraction(H*R**4,2)}\pi}`);
  },
  "cy-4": (rng) => {
    const R=rng.int(1,5),H=R**2,k=rng.int(1,5),coefficient=k*R**6/3;
    return body({R,H,k,coefficient},`Find the mass above z=x²+y² and below z=${H}, with density δ=${k}z.`,undefined,
      "Use mass ∭δ dV, with r²≤z≤H.",[
        {label:"Describe solid",explanation:"The projection is the full disk up to the surface intersection.",math:String.raw`0\le\theta\le2\pi,\quad0\le r\le${R},\quad r^2\le z\le${H}`},
        {label:"Mass integral",explanation:"Transform density and include the Jacobian r.",math:String.raw`m=\int_0^{2\pi}\int_0^{${R}}\int_{r^2}^{${H}}${k}zr\,dz\,dr\,d\theta`},
        {label:"Evaluate",explanation:"First integrate z, then r. The result is kπR⁶/3.",math:String.raw`m=\pi(${k})\int_0^{${R}}(${H**2}r-r^5)\,dr=${fraction(k*R**6,3)}\pi`},
      ],String.raw`\boxed{${fraction(k*R**6,3)}\pi}`);
  },
  "cy-5": (rng) => {
    const R=rng.int(1,7),H=rng.int(1,7),coefficient=R**2*H/4;
    return body({R,H,coefficient},`Find the first-octant volume inside x²+y²≤${R**2} and below z=${H}.`,undefined,
      "Restrict the polar angle to the first quadrant.",[
        {label:"Angle",explanation:"x≥0 and y≥0 restrict θ to one quarter of the circle.",math:String.raw`0\le\theta\le\frac\pi2`},
        {label:"Bounds",explanation:"The cylinder has radius R and height H.",math:String.raw`V=\int_0^{\pi/2}\int_0^{${R}}\int_0^{${H}}r\,dz\,dr\,d\theta`},
        {label:"Evaluate",explanation:"Quarter disk area times height.",math:String.raw`V=\frac\pi4(${R})^2(${H})=${fraction(R**2*H,4)}\pi`},
      ],String.raw`\boxed{${fraction(R**2*H,4)}\pi}`);
  },
  "cy-6": (rng) => {
    const a=rng.int(1,6),H=rng.int(1,6),coefficient=a*a*H;
    return body({a,H,coefficient},`Find the volume of the vertical solid x²+y²≤${2*a}x, 0≤z≤${H}.`,undefined,
      "Convert the offset circle to r≤2a cosθ; cosθ must be nonnegative.",[
        {label:"Identify disk",explanation:"Complete the square in xy or convert its radial boundary.",math:String.raw`(x-${a})^2+y^2\le${a*a}`},
        {label:"Angular and radial bounds",explanation:"Only angles with cosθ≥0 contribute.",math:String.raw`-\frac\pi2\le\theta\le\frac\pi2,\quad0\le r\le${2*a}\cos\theta`},
        {label:"Volume",explanation:"Integrate r or use the disk area πa² times height.",math:String.raw`V=\int_{-\pi/2}^{\pi/2}\int_0^{${2*a}\cos\theta}\int_0^{${H}}r\,dz\,dr\,d\theta=${a*a*H}\pi`},
      ],String.raw`\boxed{${a*a*H}\pi}`);
  },
  "cy-7": (rng) => {
    const R=rng.int(1,7),H=rng.int(1,7),k=rng.int(1,5);
    return body({R,H,k,result:0},`Evaluate ∭E ${k}xz dV on x²+y²≤${R**2}, 0≤z≤${H}.`,undefined,
      "Reflect x↦−x; the solid stays unchanged but the integrand changes sign.",[
        {label:"Convert",explanation:"xz becomes rz cosθ; multiply by r again.",math:String.raw`(${k}xz)dV=${k}r^2z\cos\theta\,dz\,dr\,d\theta`},
        {label:"Check symmetry",explanation:"The full cylinder is symmetric under x→−x.",math:String.raw`\int_0^{2\pi}\cos\theta\,d\theta=0`},
        {label:"Conclude",explanation:"The other factors are finite and the angular contributions cancel.",math:String.raw`\iiint_E${k}xz\,dV=0`},
      ],String.raw`\boxed{0}`);
  },
  "cy-8": (rng) => {
    const a=rng.int(1,4),b=rng.int(a+1,a+6),H=rng.int(1,6),coefficient=H*(b*b-a*a);
    return body({a,b,H,coefficient},`Find the volume of ${a*a}≤x²+y²≤${b*b}, 0≤z≤${H}.`,undefined,
      "The radial interval is [a,b], not [0,b].",
      [{label:"Convert annulus",explanation:"The projection has a circular hole.",math:String.raw`${a}\le r\le${b},\quad0\le\theta\le2\pi`},
       {label:"Bounds",explanation:"The height is constant.",math:String.raw`V=\int_0^{2\pi}\int_${a}^{${b}}\int_0^{${H}}r\,dz\,dr\,d\theta`},
       {label:"Compute",explanation:"Subtract inner disk area from outer disk area, then multiply by height.",math:String.raw`V=${H}\pi(${b*b}-${a*a})=${coefficient}\pi`}],
      String.raw`\boxed{${coefficient}\pi}`);
  },

  // Stewart 15.8: additive spherical families; all 112 earlier IDs stay intact.
  "sp-1": (rng) => {
    const R=rng.int(1,7),coefficient=4*R**3/3;
    return body({R,coefficient},`Find the volume of the ball x²+y²+z²≤${R**2}.`,undefined,
      "The full ball covers all θ and φ, with 0≤ρ≤R.",[
      {label:"Bounds",explanation:"Every direction is included.",math:String.raw`0\le\theta\le2\pi,\quad0\le\phi\le\pi,\quad0\le\rho\le${R}`},
      {label:"Volume element",explanation:"Keep both Jacobian factors.",math:String.raw`V=\int_0^{2\pi}\int_0^\pi\int_0^{${R}}\rho^2\sin\phi\,d\rho\,d\phi\,d\theta`},
      {label:"Evaluate",explanation:"Multiply the radial contribution R³/3 by 4π.",math:String.raw`V=\frac43\pi(${R})^3=${fraction(4*R**3,3)}\pi`},
    ],String.raw`\boxed{${fraction(4*R**3,3)}\pi}`);
  },
  "sp-2": (rng) => {
    const R=rng.int(1,7),coefficient=2*R**3/3;
    return body({R,coefficient},`Find the volume of the upper hemisphere of radius ${R}, centered at the origin.`,undefined,
      "Above z=0 means cosφ≥0, so φ runs only to π/2.",[
      {label:"Inclination",explanation:"Upper half means angles at most 90° from +z.",math:String.raw`0\le\phi\le\frac\pi2`},
      {label:"Set up",explanation:"Retain every azimuth and the full radial interval.",math:String.raw`V=\int_0^{2\pi}\int_0^{\pi/2}\int_0^{${R}}\rho^2\sin\phi\,d\rho\,d\phi\,d\theta`},
      {label:"Evaluate",explanation:"Angular factor is 2π rather than 4π.",math:String.raw`V=2\pi\cdot\frac{${R}^3}{3}=${fraction(2*R**3,3)}\pi`},
    ],String.raw`\boxed{${fraction(2*R**3,3)}\pi}`);
  },
  "sp-3": (rng) => {
    const a=rng.int(1,4),b=rng.int(a+1,a+6),coefficient=2*(b**3-a**3)/3;
    return body({a,b,coefficient},`Find the volume of ${a*a}≤x²+y²+z²≤${b*b} above z=√(x²+y²).`,undefined,
      "The cone z=r sets 0≤φ≤π/4; radii range from a to b.",[
      {label:"Surfaces",explanation:"Spherical shells use constant radius; the upper cone limits inclination.",math:String.raw`${a}\le\rho\le${b},\quad0\le\phi\le\frac\pi4`},
      {label:"Set up",explanation:"The solid rotates around the z-axis.",math:String.raw`V=\int_0^{2\pi}\int_0^{\pi/4}\int_${a}^{${b}}\rho^2\sin\phi\,d\rho\,d\phi\,d\theta`},
      {label:"Evaluate",explanation:"Angular inclination contributes 1−√2/2.",math:String.raw`V=\frac{2\pi}{3}(${b**3}-${a**3})\left(1-\frac{\sqrt2}{2}\right)`},
    ],String.raw`\boxed{${fraction(2*(b**3-a**3),3)}\pi\left(1-\frac{\sqrt2}{2}\right)}`);
  },
  "sp-4": (rng) => {
    const a=rng.int(1,6),coefficient=a**3;
    return body({a,coefficient},`Find the volume inside x²+y²+z²=${2*a}z and above z=√(x²+y²).`,undefined,
      "The sphere becomes ρ=2a cosφ; above the cone means φ≤π/4.",[
      {label:"Radial boundary",explanation:"Divide ρ²=2aρcosφ by ρ away from the origin; include ρ=0.",math:String.raw`0\le\rho\le${2*a}\cos\phi`},
      {label:"Cone",explanation:"Above z=r is closer to +z.",math:String.raw`0\le\theta\le2\pi,\quad0\le\phi\le\frac\pi4`},
      {label:"Integrate",explanation:"The angular integral of cos³φ sinφ from 0 to π/4 is 3/16.",math:String.raw`V=\frac{2\pi}{3}(${2*a})^3\cdot\frac{3}{16}=${coefficient}\pi`},
    ],String.raw`\boxed{${coefficient}\pi}`);
  },
  "sp-5": (rng) => {
    const R=rng.int(1,6),coefficient=R**4/4;
    return body({R,coefficient},`Evaluate ∭E z dV over the upper hemisphere x²+y²+z²≤${R**2}, z≥0.`,undefined,
      "Use z=ρ cosφ and multiply by ρ² sinφ.",[
      {label:"Upper hemisphere",explanation:"z≥0 gives inclination 0 to π/2.",math:String.raw`0\le\rho\le${R},\quad0\le\phi\le\frac\pi2,\quad0\le\theta\le2\pi`},
      {label:"Convert the integrand",explanation:"The power of ρ becomes three.",math:String.raw`I=\int_0^{2\pi}\int_0^{\pi/2}\int_0^{${R}}\rho^3\cos\phi\sin\phi\,d\rho\,d\phi\,d\theta`},
      {label:"Evaluate",explanation:"Radial factor R⁴/4; inclination factor 1/2; azimuth 2π.",math:String.raw`I=2\pi\cdot\frac{${R}^4}{4}\cdot\frac12=${fraction(R**4,4)}\pi`},
    ],String.raw`\boxed{${fraction(R**4,4)}\pi}`);
  },
  "sp-6": (rng) => {
    const R=rng.int(1,6),coefficient=4*R**5/5;
    return body({R,coefficient},`Evaluate ∭E (x²+y²+z²) dV for the centered ball of radius ${R}.`,undefined,
      "The integrand transforms to ρ²; the complete integrand is ρ⁴ sinφ.",[
      {label:"Transform integrand",explanation:"Distance squared is ρ².",math:String.raw`(x^2+y^2+z^2)dV=\rho^4\sin\phi\,d\rho\,d\phi\,d\theta`},
      {label:"Bounds",explanation:"Full ball: all azimuth and inclination angles.",math:String.raw`I=\int_0^{2\pi}\int_0^\pi\int_0^{${R}}\rho^4\sin\phi\,d\rho\,d\phi\,d\theta`},
      {label:"Evaluate",explanation:"Radial integral gives R⁵/5, angular factors multiply to 4π.",math:String.raw`I=4\pi\frac{${R}^5}{5}=${fraction(4*R**5,5)}\pi`},
    ],String.raw`\boxed{${fraction(4*R**5,5)}\pi}`);
  },
  "sp-7": (rng) => {
    const a=rng.int(1,4),b=rng.int(a+1,a+6),coefficient=(b**3-a**3)/6;
    return body({a,b,coefficient},`Find the volume in the first octant between spherical radii ${a} and ${b}.`,undefined,
      "The first octant occupies a quarter of azimuth and half of inclination.",[
      {label:"Angles",explanation:"x,y,z≥0 means both θ and φ range from 0 to π/2.",math:String.raw`0\le\theta\le\frac\pi2,\quad0\le\phi\le\frac\pi2`},
      {label:"Integrate",explanation:"The radial bounds describe the shell.",math:String.raw`V=\int_0^{\pi/2}\int_0^{\pi/2}\int_${a}^{${b}}\rho^2\sin\phi\,d\rho\,d\phi\,d\theta`},
      {label:"Check with symmetry",explanation:"The octant is one eighth of the full shell.",math:String.raw`V=\frac18\cdot\frac{4\pi}{3}(${b**3}-${a**3})=${fraction(b**3-a**3,6)}\pi`},
    ],String.raw`\boxed{${fraction(b**3-a**3,6)}\pi}`);
  },
  "sp-8": (rng) => {
    const R=rng.int(1,7),k=rng.int(1,5),result=0;
    return body({R,k,result},`Evaluate ∭E ${k}x dV on the ball x²+y²+z²≤${R**2}.`,undefined,
      "Reflect x↦−x; the centered ball is invariant, but the integrand changes sign.",[
      {label:"Symmetry",explanation:"For every (x,y,z) the opposite-x point belongs to the same ball.",math:String.raw`f(-x,y,z)=-f(x,y,z)`},
      {label:"Convert",explanation:"x=ρ sinφ cosθ; multiply by ρ² sinφ.",math:String.raw`${k}x\,dV=${k}\rho^3\sin^2\phi\cos\theta\,d\rho\,d\phi\,d\theta`},
      {label:"Angular cancellation",explanation:"The azimuth makes a complete turn.",math:String.raw`\int_0^{2\pi}\cos\theta\,d\theta=0\quad\Longrightarrow\quad I=0`},
    ],String.raw`\boxed{0}`);
  },


  // Canonical Stewart 15.10: parameterized Jacobian families.
  "cv-1": (rng) => {
    const A=rng.int(1,5), B=rng.int(1,5), C=rng.int(0,4), n=A*A*B;
    return body({A,B,C,n,denominator:4},`Evaluate ∫∫R(x−y)dA where ${0}≤x−y≤${A}, ${C}≤x+y≤${C+B}.`,undefined,
      "Use u=x−y, v=x+y, with inverse Jacobian 1/2.",[
        {label:"Straighten the lines",explanation:"These two linear families form independent source bounds.",math:String.raw`0\le u\le${A},\quad ${C}\le v\le${C+B}`},
        {label:"Inverse and determinant",explanation:"Solve x=(u+v)/2 and y=(v−u)/2; area scale is 1/2.",math:String.raw`|J|=\frac12,\quad x-y=u`},
        {label:"Integrate",explanation:"The v interval has length B.",math:String.raw`\int_0^{${A}}\int_${C}^{${C+B}}\frac u2\,dv\,du=${fraction(n,4)}`}
      ],String.raw`\boxed{${fraction(n,4)}}`);
  },
  "cv-2": (rng) => {
    const U=rng.int(1,5),V=rng.int(1,5),n=5*(4*U*U*V+3*U*V*V);
    return body({U,V,n,denominator:2},`For x=3u+v, y=u+2v, 0≤u≤${U}, 0≤v≤${V}, integrate x+y on the image.`,undefined,
      "Use |J|=5 and x+y=4u+3v.",[
        {label:"Jacobian",explanation:"The mapping is linear and has constant area scaling.",math:String.raw`|J|=|3\cdot2-1\cdot1|=5`},
        {label:"New integrand",explanation:"Substitute the affine coordinates.",math:String.raw`x+y=4u+3v`},
        {label:"Integrate",explanation:"Evaluate two elementary monomials on a rectangle.",math:String.raw`\int_0^{${U}}\int_0^{${V}}5(4u+3v)\,dv\,du=${fraction(n,2)}`}
      ],String.raw`\boxed{${fraction(n,2)}}`);
  },
  "cv-3": (rng) => {
    const a=rng.int(1,3),b=rng.int(a+1,a+5),k=rng.int(2,5),n=(b*b-a*a)*(k-1),d=4*k;
    return body({a,b,k,n,denominator:d},`In the first quadrant bounded by xy=${a}, xy=${b}, y=x and y=${k}x, evaluate ∫∫R x² dA.`,undefined,
      "Set u=xy, v=y/x; x²=u/v and dA=du dv/(2v).",[
        {label:"Rectangular source",explanation:"First-quadrant positivity makes the inverse unique.",math:String.raw`${a}\le u\le${b},\quad1\le v\le${k}`},
        {label:"Inverse scale",explanation:"The forward Jacobian is 2v; invert it.",math:String.raw`|J|=\frac1{2v},\quad x^2=\frac uv`},
        {label:"Evaluate",explanation:"Separate u and v factors.",math:String.raw`\int_${a}^{${b}}\int_1^{${k}}\frac{u}{2v^2}\,dv\,du=${fraction(n,d)}`}
      ],String.raw`\boxed{${fraction(n,d)}}`);
  },
  "cv-4": (rng) => {
    const a=rng.int(1,3),b=rng.int(a+1,a+5),c=rng.int(1,3),d=rng.int(c+1,c+5),result=(b-a)*(d-c);
    return body({a,b,c,d,result},`In the first quadrant, let ${a}≤x²−y²≤${b}, ${c}≤xy≤${d}. Evaluate ∫∫R 2(x²+y²) dA.`,undefined,
      "Choose u=x²−y², v=xy. The weighted integrand cancels the inverse Jacobian.",[
        {label:"New rectangular region",explanation:"The repeated level expressions are the correct variables.",math:String.raw`${a}\le u\le${b},\quad${c}\le v\le${d}`},
        {label:"Inverse determinant",explanation:"The forward determinant is 2(x²+y²), positive in this region.",math:String.raw`dA=\frac{du\,dv}{2\sqrt{u^2+4v^2}}`},
        {label:"Cancellation",explanation:"The transformed function is 2√(u²+4v²); the product with dA is 1.",math:String.raw`\int_${a}^{${b}}\int_${c}^{${d}}1\,dv\,du=${result}`}
      ],String.raw`\boxed{${result}}`);
  },
  "cv-5": (rng) => {
    const a=rng.int(1,8),b=rng.int(1,8),coefficient=a*b;
    return body({a,b,coefficient},`Find the area of the ellipse x²/${a*a}+y²/${b*b}≤1.`,undefined,
      "Use x=a r cosθ, y=b r sinθ on the unit polar disk.",[
        {label:"Change coordinates",explanation:"Stretch the disk horizontally and vertically.",math:String.raw`x=${a}r\cos\theta,\quad y=${b}r\sin\theta`},
        {label:"Jacobian",explanation:"Multiplication by the semiaxes and polar radius is essential.",math:String.raw`|J|=${coefficient}r`},
        {label:"Evaluate",explanation:"Integrate r from 0 to 1 and θ through 2π.",math:String.raw`\int_0^{2\pi}\int_0^1 ${coefficient}r\,dr\,d\theta=${coefficient}\pi`}
      ],String.raw`\boxed{${coefficient}\pi}`);
  },
  "cv-6": (rng) => {
    const R=rng.int(1,7),coefficient=R**4/2;
    return body({R,coefficient},`Evaluate ∫∫R(x²+y²)dA on x²+y²≤${R*R}.`,undefined,
      "Polar substitution yields integrand r³, not r².",[
        {label:"Polar disk",explanation:"The radial limit is R.",math:String.raw`0\le r\le${R},\quad0\le\theta\le2\pi`},
        {label:"Transformed integrand",explanation:"Multiply distance squared r² by the polar determinant r.",math:String.raw`(x^2+y^2)dA=r^3\,dr\,d\theta`},
        {label:"Integrate",explanation:"The radial integral is R⁴/4.",math:String.raw`\int_0^{2\pi}\int_0^{${R}}r^3\,dr\,d\theta=${fraction(R**4,2)}\pi`}
      ],String.raw`\boxed{${fraction(R**4,2)}\pi}`);
  },
  "cv-7": (rng) => {
    const L=rng.int(1,6),result=6*L**4;
    return body({L,result},`For [0,${L}]³ with x=u+v, y=v+w, z=u+w, evaluate ∫∫∫R(x+y+z)dV.`,undefined,
      "Use 3×3 determinant 2; x+y+z=2(u+v+w).",[
        {label:"Volume Jacobian",explanation:"The coordinate vectors span a parallelepiped twice the source volume.",math:String.raw`\det\begin{bmatrix}1&1&0\\0&1&1\\1&0&1\end{bmatrix}=2`},
        {label:"Replace the integrand",explanation:"Both determinant and integrand contribute a factor 2.",math:String.raw`(x+y+z)dV=4(u+v+w)\,du\,dv\,dw`},
        {label:"Integrate",explanation:"Each of three variables contributes L⁴/2.",math:String.raw`\int_0^{${L}}\int_0^{${L}}\int_0^{${L}}4(u+v+w)\,dw\,dv\,du=${result}`}
      ],String.raw`\boxed{${result}}`);
  },
  "cv-8": (rng) => {
    const U=rng.int(1,4),V=rng.int(1,4),W=rng.int(U,U+5),result=6*U*V*W*W-3*U*U*V*W;
    return body({U,V,W,result},`For 0≤u≤${U}, 0≤v≤${V}, 0≤w≤${W}, with x=u+2v, y=3v, z=2w−u, integrate z over the image.`,undefined,
      "Use determinant 6 and z=2w−u.",[
        {label:"Volume Jacobian",explanation:"The image volume is six times the box volume.",math:String.raw`\det\begin{bmatrix}1&2&0\\0&3&0\\-1&0&2\end{bmatrix}=6`},
        {label:"Transform height",explanation:"The height coordinate is 2w−u, not w.",math:String.raw`z\,dV=6(2w-u)\,du\,dv\,dw`},
        {label:"Integrate",explanation:"Average z equals W−U/2 on this box.",math:String.raw`\int_0^{${U}}\int_0^{${V}}\int_0^{${W}}6(2w-u)\,dw\,dv\,du=${result}`}
      ],String.raw`\boxed{${result}}`);
  },

  // Unit 16.1: evaluating, interpreting, and differentiating vector fields.
  "u16vf-1": (r) => { const a=r.int(1,6),b=r.int(1,6),x=r.int(-4,4),y=r.int(-4,4);return body({a,b,x,y,resultX:a*x,resultY:b*y},`Evaluate F=⟨${a}x,${b}y⟩ at (${x},${y}).`,undefined,"Substitute the point in each component.",[{label:"Substitute",explanation:"Replace x and y with their values.",math:String.raw`\mathbf F(${x},${y})=\langle${a}(${x}),${b}(${y})\rangle`},{label:"Compute",explanation:"Scale each coordinate independently.",math:String.raw`\mathbf F=\langle${a*x},${b*y}\rangle`}],String.raw`\boxed{\langle${a*x},${b*y}\rangle}`);},
  "u16vf-2": (r) => {const x=r.int(1,5),y=r.int(1,5),z=r.int(1,5);return body({x,y,z,a:y*z,b:x*z,c:x*y},`Evaluate F=⟨yz,xz,xy⟩ at (${x},${y},${z}).`,undefined,"Multiply the correct pairs of coordinates.",[{label:"Substitute",explanation:"Keep x, y, z in the displayed order.",math:String.raw`\langle(${y})(${z}),(${x})(${z}),(${x})(${y})\rangle`},{label:"Compute",explanation:"Each component is a product of two given numbers.",math:String.raw`\langle${y*z},${x*z},${x*y}\rangle`}],String.raw`\boxed{\langle${y*z},${x*z},${x*y}\rangle}`);},
  "u16vf-3":(r)=>{const a=r.int(1,6),b=r.int(1,6),c=r.int(1,5);return body({a,b,c},`Find ∇f for f=${a}x²+${b}y²+${c}xy.`,undefined,"Differentiate each component while holding the other coordinate constant.",[{label:"x partial",explanation:"Differentiate polynomial terms in x.",math:String.raw`f_x=${2*a}x+${c}y`},{label:"y partial",explanation:"Differentiate polynomial terms in y.",math:String.raw`f_y=${c}x+${2*b}y`}],String.raw`\boxed{\nabla f=\langle${2*a}x+${c}y,${c}x+${2*b}y\rangle}`);},
  "u16vf-4":(r)=>{const a=r.int(1,6),b=r.int(1,6);return body({a,b},`Recover a scalar potential for F=⟨${2*a}x,${2*b}y⟩.`,undefined,"Integrate the first component and match the second.",[{label:"Integrate P",explanation:"An unknown function of y remains.",math:String.raw`f=${a}x^2+g(y)`},{label:"Match Q",explanation:"g′(y) equals the second component.",math:String.raw`g(y)=${b}y^2+C`}],String.raw`\boxed{f=${a}x^2+${b}y^2+C}`);},
  "u16vf-5":(r)=>{const x=r.int(1,6),y=r.int(1,6);return body({x,y,radX:x,radY:y,rotX:-y,rotY:x},`At (${x},${y}), evaluate radial A=⟨x,y⟩ and rotational B=⟨−y,x⟩.`,undefined,"Radial points outward; rotational turns each arrow 90° counterclockwise.",[{label:"Radial",explanation:"Copy the position coordinates.",math:String.raw`\mathbf A=\langle${x},${y}\rangle`},{label:"Rotational",explanation:"Swap coordinates and negate the old y.",math:String.raw`\mathbf B=\langle${-y},${x}\rangle`}],String.raw`\boxed{A=\langle${x},${y}\rangle,\ B=\langle${-y},${x}\rangle}`);},
  "u16vf-6":(r)=>{const a=r.int(1,6),b=r.int(1,6);return body({a,b,squared:a*a+b*b},`Find ||F(${a},${b})|| if F(x,y)=⟨x,y⟩.`,undefined,"Use the Euclidean norm.",[{label:"Square",explanation:"Add squared components.",math:String.raw`\|F\|^2=${a*a}+${b*b}=${a*a+b*b}`},{label:"Root",explanation:"Take the nonnegative square root.",math:String.raw`\|F\|=\sqrt{${a*a+b*b}}`}],String.raw`\boxed{\sqrt{${a*a+b*b}}}`);},
  "u16vf-7":(r)=>{const a=r.int(1,6),b=r.int(1,6),x=r.int(1,5),y=r.int(1,5);return body({a,b,x,y,gx:2*a*x,gy:2*b*y},`Evaluate ∇(${a}x²+${b}y²) at (${x},${y}).`,undefined,"Differentiate first, evaluate second.",[{label:"Differentiate",explanation:"Treat the other coordinate as constant.",math:String.raw`\nabla f=\langle${2*a}x,${2*b}y\rangle`},{label:"Evaluate",explanation:"Substitute x and y into both gradient components.",math:String.raw`\langle${2*a*x},${2*b*y}\rangle`}],String.raw`\boxed{\langle${2*a*x},${2*b*y}\rangle}`);},
  "u16vf-8":(r)=>{const k=r.int(1,7),R=r.int(1,6);return body({k,R,tx:0,ty:k*R},`For F=⟨−${k}y,${k}x⟩, find the arrow at (${R},0) and identify its rotation direction.`,undefined,"Evaluate on the positive x-axis.",[{label:"Evaluate",explanation:"At y=0, the first component vanishes.",math:String.raw`F(${R},0)=\langle0,${k*R}\rangle`},{label:"Interpret",explanation:"An upward arrow on the positive x-axis means counterclockwise rotation.",math:String.raw`\text{counterclockwise}`}],String.raw`\boxed{\langle0,${k*R}\rangle\text{, CCW}}`);},
  // Unit 16.2: ds vs dr, orientation, wire density, and 3D curves.
  "u16li-1":(r)=>{const L=r.int(1,6),k=r.int(1,5);return body({L,k,n:k*L*L},`Evaluate ∫C ${k}x ds on r(t)=⟨t,t⟩, 0≤t≤${L}.`,undefined,"Speed is √2, not 1.",[{label:"Speed",explanation:"Differentiate both components.",math:String.raw`ds=\sqrt2\,dt`},{label:"Integrate",explanation:"Substitute x=t.",math:String.raw`\int_0^{${L}}${k}t\sqrt2dt=${fraction(k*L*L,2)}\sqrt2`}],String.raw`\boxed{${fraction(k*L*L,2)}\sqrt2}`);},
  "u16li-2":(r)=>{const a=r.int(1,5),L=r.int(1,6),k=r.int(1,4);return body({a,L,k,squared:1+a*a,n:k*a*L*L},`Evaluate ∫C ${k}y ds for r(t)=⟨t,${a}t⟩, 0≤t≤${L}.`,undefined,"Multiply y(t) by speed √(1+a²).",[{label:"Arc length factor",explanation:"The derivative is ⟨1,a⟩.",math:String.raw`ds=\sqrt{${1+a*a}}dt`},{label:"Integrate",explanation:"Replace y with at.",math:String.raw`\int_0^{${L}}${k*a}t\sqrt{${1+a*a}}dt=${fraction(k*a*L*L,2)}\sqrt{${1+a*a}}`}],String.raw`\boxed{${fraction(k*a*L*L,2)}\sqrt{${1+a*a}}}`);},
  "u16li-3":(r)=>{const a=r.int(1,6),b=r.int(1,6),rho=r.int(1,6);return body({a,b,rho,length2:a*a+b*b},`Find mass of a wire from (0,0) to (${a},${b}) with constant density ${rho}.`,undefined,"Mass equals density times segment length.",[{label:"Parametrize",explanation:"The velocity is constant.",math:String.raw`\mathbf r(t)=\langle${a}t,${b}t\rangle,\quad0\le t\le1`},{label:"Integrate density",explanation:"Multiply density by speed.",math:String.raw`m=\int_0^1${rho}\sqrt{${a*a+b*b}}dt`}],String.raw`\boxed{${rho}\sqrt{${a*a+b*b}}}`);},
  "u16li-4":(r)=>{const p=r.int(1,6),q=r.int(1,6),a=r.int(1,5),b=r.int(1,5);return body({p,q,a,b,result:p*a+q*b},`Compute work of constant F=⟨${p},${q}⟩ on any curve from (0,0) to (${a},${b}).`,undefined,"A constant field dots with net displacement.",[{label:"Displacement",explanation:"Only the endpoints matter for a constant field.",math:String.raw`\Delta r=\langle${a},${b}\rangle`},{label:"Dot product",explanation:"Use components of force and displacement.",math:String.raw`W=${p}(${a})+${q}(${b})=${p*a+q*b}`}],String.raw`\boxed{${p*a+q*b}}`);},
  "u16li-5":(r)=>{const R=r.int(1,6),k=r.int(1,6);return body({R,k,coefficient:-k*R*R},`Work for F=⟨${k}y,−${k}x⟩ along the CCW quarter circle of radius ${R} (first quadrant).`,undefined,"Use r=⟨Rcos t,Rsin t⟩, 0≤t≤π/2.",[{label:"Dot with tangent",explanation:"The field opposes the CCW tangent.",math:String.raw`F(r)\cdot r'=-${k*R*R}`},{label:"Integrate",explanation:"Quarter turn has angle π/2.",math:String.raw`W=\int_0^{\pi/2}(-${k*R*R})dt=-${fraction(k*R*R,2)}\pi`}],String.raw`\boxed{-${fraction(k*R*R,2)}\pi}`);},
  "u16li-6":(r)=>{const L=r.int(1,7),p=r.int(1,7);return body({L,p,forward:p*L,reverse:-p*L},`Compute work of F=⟨${p},0⟩ from (0,0) to (${L},0) and on the reversed segment.`,undefined,"Reversing an oriented vector line integral changes its sign.",[{label:"Forward",explanation:"Integrate p dx along increasing x.",math:String.raw`W=${p}(${L})=${p*L}`},{label:"Reverse",explanation:"The endpoints are swapped.",math:String.raw`W_{-C}=-${p*L}`}],String.raw`\boxed{${p*L}\text{ forward},\ -${p*L}\text{ reverse}}`);},
  "u16li-7":(r)=>{const k=r.int(1,7),R=r.int(1,6);return body({k,R,coefficient:2*k*R*R},`Compute ∮C F·dr for F=⟨−${k}y,${k}x⟩ on CCW circle of radius ${R}.`,undefined,"The field is tangent to the circle.",[{label:"Dot product",explanation:"A full-turn parametrization gives a constant integrand.",math:String.raw`F(r)\cdot r'=${k*R*R}`},{label:"Evaluate",explanation:"Integrate t from 0 to 2π.",math:String.raw`W=\int_0^{2\pi}${k*R*R}dt=${2*k*R*R}\pi`}],String.raw`\boxed{${2*k*R*R}\pi}`);},
  "u16li-8":(r)=>{const a=r.int(1,5),b=r.int(1,5),L=r.int(1,5);return body({a,b,L,n:b*L*L,speed2:1+a*a+b*b},`Evaluate ∫C z ds for r(t)=⟨t,${a}t,${b}t⟩, 0≤t≤${L}.`,undefined,"Compute 3D speed, including z′.",[{label:"Speed",explanation:"All three coordinate derivatives contribute.",math:String.raw`\|r'\|=\sqrt{${1+a*a+b*b}}`},{label:"Integrate",explanation:"Along the curve, z=bt.",math:String.raw`\int_0^{${L}}${b}t\sqrt{${1+a*a+b*b}}dt=${fraction(b*L*L,2)}\sqrt{${1+a*a+b*b}}`}],String.raw`\boxed{${fraction(b*L*L,2)}\sqrt{${1+a*a+b*b}}}`);},
  // Unit 16.3: revised scalar-vs-vector practice and global topology.
  "u16ft-1":(r)=>{const a=r.int(1,5),L=r.int(1,6);return body({a,L,speed2:1+a*a},`Evaluate scalar ∫C y ds along r(t)=⟨t,${a}t⟩, 0≤t≤${L}; do NOT use FTLI.`,undefined,"FTLI concerns ∫F·dr, whereas ds requires speed.",[{label:"Scalar weight",explanation:"Substitute y=at.",math:String.raw`y(t)=${a}t,\quad ds=\sqrt{${1+a*a}}dt`},{label:"Integrate",explanation:"This is scalar accumulation.",math:String.raw`\int_0^{${L}}${a}t\sqrt{${1+a*a}}dt=${fraction(a*L*L,2)}\sqrt{${1+a*a}}`}],String.raw`\boxed{${fraction(a*L*L,2)}\sqrt{${1+a*a}}}`);},
  "u16ft-2":(r)=>{const a=r.int(1,5),b=r.int(1,5),X=r.int(1,5),Y=r.int(1,5);return body({a,b,X,Y,result:a*X*X+b*Y*Y},`F=⟨${2*a}x,${2*b}y⟩. Find potential and work (0,0)→(${X},${Y}).`,undefined,"Integrate the x-component, then match f_y.",[{label:"Potential",explanation:"The field is a gradient of a quadratic.",math:String.raw`f=${a}x^2+${b}y^2`},{label:"Endpoint difference",explanation:"Subtract f(0,0) from f(X,Y).",math:String.raw`W=${a*X*X}+${b*Y*Y}=${a*X*X+b*Y*Y}`}],String.raw`\boxed{${a*X*X+b*Y*Y}}`);},
  "u16ft-3":(r)=>{const a=r.int(1,6),b=r.int(1,6);return body({a,b,result:a},`F=⟨eˣ cos y,−eˣ sin y+${2*b}y⟩. From (0,0) to (ln ${a+1},0), find work.`,undefined,"Use potential eˣ cos y+b y²; here both endpoints have y=0.",[{label:"Potential",explanation:"Differentiate to verify both components.",math:String.raw`f=e^x\cos y+${b}y^2`},{label:"Endpoints",explanation:"The terminal exponential is a+1 and the initial exponential is 1.",math:String.raw`W=${a+1}-1=${a}`}],String.raw`\boxed{${a}}`);},
  "u16ft-4":(r)=>{const a=r.int(1,5),b=r.int(1,5),c=r.int(1,5);return body({a,b,c,result:a*b+b*c+c*a},`Compute conservative work of F=⟨y+z,x+z,x+y⟩ from origin to (${a},${b},${c}).`,undefined,"A potential is xy+xz+yz.",[{label:"Potential check",explanation:"Its three partial derivatives reproduce the field.",math:String.raw`f=xy+xz+yz`},{label:"Endpoint",explanation:"The potential at origin is zero.",math:String.raw`W=${a*b}+${a*c}+${b*c}=${a*b+a*c+b*c}`}],String.raw`\boxed{${a*b+a*c+b*c}}`);},
  "u16ft-5":(r)=>{const a=r.int(1,5),b=r.int(1,5);return body({a,b,result:0},`For gradient F=∇(${a}x²+${b}y²), find ∮C F·dr around any closed curve in R².`,undefined,"Potential is defined throughout the plane.",[{label:"Check gradient",explanation:"The field is conservative everywhere.",math:String.raw`F=\nabla(${a}x^2+${b}y^2)`},{label:"Closed endpoints",explanation:"Start and end coincide, so potential differences cancel.",math:String.raw`\oint_C F\cdot dr=0`}],String.raw`\boxed{0}`);},
  "u16ft-6":(r)=>{const a=r.int(1,6),b=r.int(1,6);return body({a,b,difference:a},`For F=⟨${a}y,0⟩, compare P_y and Q_x on R². Conservative?`,undefined,"Differentiate the opposite components.",[{label:"Cross partials",explanation:"P changes with y; Q is constantly zero.",math:String.raw`P_y=${a},\quad Q_x=0`},{label:"Conclude",explanation:"The necessary equality fails.",math:String.raw`${a}\ne0\Rightarrow\text{not conservative}`}],String.raw`\boxed{\text{not conservative}}`);},
  "u16ft-7":(r)=>{const a=r.int(1,6),L=r.int(1,7);return body({a,L,forward:a*L,reverse:-a*L},`Find work of F=⟨${a},0⟩ along a segment (0,0)→(${L},0), then reverse it.`,undefined,"Use the direction-dependent dr integral.",[{label:"Forward",explanation:"A constant field dotted with displacement.",math:String.raw`W=${a*L}`},{label:"Reversed",explanation:"Swap endpoints, negate displacement.",math:String.raw`W_{-C}=-${a*L}`}],String.raw`\boxed{${a*L},\ -${a*L}}`);},
  "u16ft-8":(r)=>{const R=r.int(1,7),k=r.int(1,6);return body({R,k,coefficient:2*k},`For G=${k}⟨−y/r²,x/r²⟩ on R²\\{0}, find CCW circulation around circle radius ${R}. Is G globally conservative?`,undefined,"The origin is absent; a closed loop can wind around it.",[{label:"Direct parametrization",explanation:"The dot product simplifies to the constant k.",math:String.raw`G(r(t))\cdot r'(t)=${k}`},{label:"Loop and topology",explanation:"Nonzero work around a loop rules out a global potential.",math:String.raw`W=\int_0^{2\pi}${k}dt=${2*k}\pi`}],String.raw`\boxed{${2*k}\pi\text{; not globally conservative}}`);},
  // Unit 16.4: revised circulation / flux / holes curriculum.
  "u16gt-1":(r)=>{const a=r.int(1,5),b=r.int(1,5),p=r.int(1,6),q=r.int(1,6);return body({a,b,p,q,result:(p+q)*a*b},`CCW rectangle [0,${a}]×[0,${b}]: ∮(−${p}y dx+${q}x dy).`,undefined,"Calculate Qx−Py; multiply by rectangle area.",[{label:"Curl",explanation:"Derivative of qx is q; derivative of −py is −p.",math:String.raw`Q_x-P_y=${q}+${p}=${p+q}`},{label:"Green",explanation:"Area of the rectangle is ab.",math:String.raw`W=(${p+q})(${a*b})=${(p+q)*a*b}`}],String.raw`\boxed{${(p+q)*a*b}}`);},
  "u16gt-2":(r)=>{const R=r.int(1,7),p=r.int(1,6),q=r.int(1,6);return body({R,p,q,coefficient:(p+q)*R*R},`Evaluate ∮(−${p}y dx+${q}x dy) on CCW circle x²+y²=${R*R}.`,undefined,"Curl is constant; area is πR².",[{label:"Curl",explanation:"Qx−Py=p+q.",math:String.raw`Q_x-P_y=${p+q}`},{label:"Disk",explanation:"Multiply by the disk area.",math:String.raw`W=${p+q}\pi(${R}^2)=${(p+q)*R*R}\pi`}],String.raw`\boxed{${(p+q)*R*R}\pi}`);},
  "u16gt-3":(r)=>{const a=r.int(1,6),b=r.int(1,6),k=r.int(1,6);return body({a,b,k,n:-k*a*a*b},`Clockwise triangle (0,0),(${a},0),(0,${b}): evaluate ∮ ${k}x² dy.`,undefined,"Qx=2kx; integrate over triangle, then reverse sign.",[{label:"Curl",explanation:"P=0 and Q=kx².",math:String.raw`Q_x-P_y=${2*k}x`},{label:"Orientation",explanation:"For the triangle, ∬x dA=a²b/6.",math:String.raw`W_{CW}=-${2*k}\frac{${a*a*b}}6=-${fraction(k*a*a*b,3)}`}],String.raw`\boxed{-${fraction(k*a*a*b,3)}}`);},
  "u16gt-4":(r)=>{const a=r.int(1,7),b=r.int(1,7);return body({a,b,coefficient:a*b},`Find area enclosed by x=${a}cos t,y=${b}sin t (CCW), via the boundary formula.`,undefined,"Integrate (x y′−y x′)/2.",[{label:"Derivative",explanation:"For an ellipse, the integrand is the constant ab.",math:String.raw`xy'-yx'=${a*b}`},{label:"Area",explanation:"Integrate half the constant over 2π.",math:String.raw`A=\frac12\int_0^{2\pi}${a*b}dt=${a*b}\pi`}],String.raw`\boxed{${a*b}\pi}`);},
  "u16gt-5":(r)=>{const a=r.int(1,6),b=r.int(1,6),p=r.int(1,6),q=r.int(1,6);const result=p*a*a*b+q*a*b*b;return body({a,b,p,q,result},`Outward flux of F=⟨${p}x²,${q}y²⟩ across rectangle [0,${a}]×[0,${b}].`,undefined,"Flux uses Px+Qy, not Qx−Py.",[{label:"Divergence",explanation:"Differentiate each component in its own coordinate.",math:String.raw`P_x+Q_y=${2*p}x+${2*q}y`},{label:"Double integral",explanation:"Integrate over the rectangle.",math:String.raw`\iint_D(${2*p}x+${2*q}y)dA=${result}`}],String.raw`\boxed{${result}}`);},
  "u16gt-6":(r)=>{const R=r.int(1,6),p=r.int(1,6);return body({R,p,coefficient:-2*p*R*R},`Clockwise circle radius ${R}: ∮(−${p}y dx+${p}x dy).`,undefined,"Negate the CCW circulation.",[{label:"Curl",explanation:"Both partial derivatives contribute p.",math:String.raw`Q_x-P_y=${2*p}`},{label:"Reverse",explanation:"Multiply by πR² and negate.",math:String.raw`W=-${2*p*R*R}\pi`}],String.raw`\boxed{-${2*p*R*R}\pi}`);},
  "u16gt-7":(r)=>{const a=r.int(1,4),b=r.int(a+1,a+5),k=r.int(1,6);return body({a,b,k,result:0},`For G=${k}⟨−y/r²,x/r²⟩, evaluate positive total boundary circulation of annulus ${a}≤r≤${b}.`,undefined,"Use outer CCW and inner CW. The field is smooth on the annulus.",[{label:"Boundary components",explanation:"Each CCW circle contributes 2πk; inner orientation is reversed.",math:String.raw`W_{\rm outer}=${2*k}\pi,\quad W_{\rm inner}=-${2*k}\pi`},{label:"Combine",explanation:"Zero curl on the annulus agrees with the cancellation.",math:String.raw`W_{\partial D}=0`}],String.raw`\boxed{0}`);},
  "u16gt-8":(r)=>{const R=r.int(1,7),k=r.int(1,6);return body({R,k,coefficient:2*k},`For G=${k}⟨−y/r²,x/r²⟩ on CCW circle radius ${R}, can Green be applied to the filled disk? Find work directly.`,undefined,"The origin is a singularity; Green cannot be applied to a disk containing it.",[{label:"Domain",explanation:"G has a singularity at (0,0), which lies inside the circle.",math:String.raw`(0,0)\notin\mathrm{dom}(G)`},{label:"Direct computation",explanation:"On a circle G·r′=k.",math:String.raw`\oint G\cdot dr=${2*k}\pi`}],String.raw`\boxed{${2*k}\pi\text{; filled-disk Green invalid}}`);},
  // Unit 16.5: curl is a vector; divergence a scalar.
  "u16cd-1":(r)=>{const k=r.int(1,7);return body({k},`Compute curl of F=⟨0,0,${k}xy⟩.`,undefined,"Only R has nonzero derivatives.",[{label:"First component",explanation:"Ry=kx.",math:String.raw`R_y=${k}x`},{label:"Middle sign",explanation:"Pz−Rx=−ky; third is zero.",math:String.raw`\nabla\times F=\langle${k}x,-${k}y,0\rangle`}],String.raw`\boxed{\langle${k}x,-${k}y,0\rangle}`);},
  "u16cd-2":(r)=>{const a=r.int(1,5),b=r.int(1,5),c=r.int(1,5);return body({a,b,c},`Compute divergence of F=⟨${a}x²,${b}y²,${c}z²⟩.`,undefined,"Differentiate matching components only.",[{label:"Partials",explanation:"Each power is squared.",math:String.raw`P_x=${2*a}x,\ Q_y=${2*b}y,\ R_z=${2*c}z`},{label:"Sum",explanation:"Divergence is a scalar field.",math:String.raw`\nabla\cdot F=${2*a}x+${2*b}y+${2*c}z`}],String.raw`\boxed{${2*a}x+${2*b}y+${2*c}z}`);},
  "u16cd-3":(r)=>{const k=r.int(1,8);return body({k,curlZ:2*k,div:0},`Find curl and divergence of F=⟨−${k}y,${k}x,0⟩.`,undefined,"Rotation without expansion.",[{label:"Curl",explanation:"Qx−Py=k−(−k).",math:String.raw`\nabla\times F=\langle0,0,${2*k}\rangle`},{label:"Divergence",explanation:"Diagonal partials all vanish.",math:String.raw`\nabla\cdot F=0`}],String.raw`\boxed{\nabla\times F=\langle0,0,${2*k}\rangle,\ \nabla\cdot F=0}`);},
  "u16cd-4":(r)=>{const a=r.int(1,6),b=r.int(1,6),c=r.int(1,6);return body({a,b,c},`Find curl of gradient ∇(${a}xy+${b}yz+${c}xz).`,undefined,"For a C² potential, curl of the gradient is zero.",[{label:"Gradient",explanation:"Compute all three first partial derivatives.",math:String.raw`\nabla f=\langle${a}y+${c}z,${a}x+${b}z,${b}y+${c}x\rangle`},{label:"Curl",explanation:"Mixed partials cancel pairwise.",math:String.raw`\nabla\times\nabla f=\mathbf0`}],String.raw`\boxed{\mathbf0}`);},
  "u16cd-5":(r)=>{const a=r.int(1,6),b=r.int(1,6),c=r.int(1,6);return body({a,b,c},`Find curl of F=⟨${a}y,${b}z,${c}x⟩.`,undefined,"Remember the middle component is Pz−Rx.",[{label:"Cross derivatives",explanation:"Ry=0,Qz=b; Pz=0,Rx=c; Qx=0,Py=a.",math:String.raw`R_y-Q_z=-${b},\ P_z-R_x=-${c},\ Q_x-P_y=-${a}`},{label:"Assemble",explanation:"Curl has three components.",math:String.raw`\nabla\times F=\langle-${b},-${c},-${a}\rangle`}],String.raw`\boxed{\langle-${b},-${c},-${a}\rangle}`);},
  "u16cd-6":(r)=>{const a=r.int(1,5),b=r.int(1,5),c=r.int(1,5),x=r.int(1,4),y=r.int(1,4),z=r.int(1,4);return body({a,b,c,x,y,z,result:2*a*x+2*b*y+2*c*z},`At (${x},${y},${z}), evaluate divergence of F=⟨${a}x²,${b}y²,${c}z²⟩.`,undefined,"Compute a scalar expression, then substitute the point.",[{label:"Divergence",explanation:"Partial derivatives in corresponding coordinates.",math:String.raw`\nabla\cdot F=${2*a}x+${2*b}y+${2*c}z`},{label:"Evaluate",explanation:"Insert given x,y,z.",math:String.raw`\nabla\cdot F=${2*a*x+2*b*y+2*c*z}`}],String.raw`\boxed{${2*a*x+2*b*y+2*c*z}}`);},
  "u16cd-7":(r)=>{const a=r.int(1,7),b=r.int(1,7),c=r.int(1,7);return body({a,b,c,result:2*(a+b+c)},`Compute Laplacian of f=${a}x²+${b}y²+${c}z².`,undefined,"Laplacian is the sum of the unmixed second partial derivatives.",[{label:"Second derivatives",explanation:"Each squared coordinate contributes a constant.",math:String.raw`f_{xx}=${2*a},\ f_{yy}=${2*b},\ f_{zz}=${2*c}`},{label:"Sum",explanation:"This also equals divergence of the gradient.",math:String.raw`\nabla^2f=${2*(a+b+c)}`}],String.raw`\boxed{${2*(a+b+c)}}`);},
  "u16cd-8":(r)=>{const k=r.int(1,6),h=r.int(1,6);return body({k,h,div:2*h,curl:2*k},`For F=⟨${h}x−${k}y,${k}x+${h}y,0⟩, find divergence and curl.`,undefined,"Split expansion (h) and rotation (k) terms.",[{label:"Divergence",explanation:"Diagonal derivatives are h and h.",math:String.raw`\nabla\cdot F=${2*h}`},{label:"Curl",explanation:"Qx−Py=k−(−k)=2k.",math:String.raw`\nabla\times F=\langle0,0,${2*k}\rangle`}],String.raw`\boxed{\nabla\cdot F=${2*h},\quad\nabla\times F=\langle0,0,${2*k}\rangle}`);},

};

export const generatedPracticeIds = Object.freeze(Object.keys(generators));

/** Stable access to the exact alpha.1 generators, for independent regression checks. */
export function generateLegacyPracticeProblem(id: string, seed: number, fallback?: PracticeProblem): GeneratedPracticeProblem {
  const generator = generators[id];
  if (!generator) {
    if (!fallback) throw new Error(`No practice generator or fallback exists for ${id}.`);
    return {
      ...fallback,
      seed,
      parameters: {},
      steps: [
        { label: "Work", explanation: fallback.solution },
        { label: "Answer", explanation: "Compare your result with the computed answer.", math: fallback.answer },
      ],
    };
  }
  return { id, seed, ...generator(makeRng(seed)) };
}

/** Every original card remains under its original ID, while each new draw selects
 * one of the curriculum-aligned, independently solved archetypes in its lesson.
 * The original 168 generator bodies are unchanged and can still be validated
 * separately by generateLegacyPracticeProblem.
 */
export function generatePracticeProblem(id: string, seed: number, fallback?: PracticeProblem): GeneratedPracticeProblem {
  const intelligent = generateIntelligentProblem(id, seed);
  if (intelligent) return intelligent;
  const objective = generateObjectiveProblem(id, seed);
  if (objective) {
    const entry = legacyLessonById.get(id);
    return {...objective, parameters:{...objective.parameters,section:entry?.lesson.section ?? ''}};
  }
  if (objectiveArchetypeKey(id, seed)) {
    const original = generateLegacyPracticeProblem(id, seed, fallback);
    const entry = legacyLessonById.get(id);
    const variant = entry?.lesson.variants[entry.index];
    return {...original, parameters: {...original.parameters,
      archetype: variant?.objective ?? id, archetypeKey:id,
      learningObjective: variant?.objective ?? id, difficulty: variant?.difficulty ?? 2,
      section: entry?.lesson.section ?? ''}};
  }
  const entry = legacyLessonById.get(id);
  if (!entry) return generateLegacyPracticeProblem(id, seed, fallback);
  const variants = entry.lesson.variants;
  const index = ((seed >>> 0) + entry.index) % variants.length;
  const variant = variants[index];
  // The requested ID and progress storage never change, even when the exercise
  // is mathematically sourced from another existing family in the same lesson.
  const exercise = generateLegacyPracticeProblem(variant.id, seed, fallback);
  return {
    ...exercise,
    id,
    parameters: {
      ...exercise.parameters,
      archetype: variant.objective,
      archetypeKey: variant.id,
      learningObjective: variant.objective,
      difficulty: variant.difficulty,
      section: entry.lesson.section,
    },
  };
}
