import {
  generatePracticeProblem,
  generateLegacyPracticeProblem,
  generatedPracticeIds,
  initialPracticeSeed,
  nextPracticeSeed,
} from "../lib/practice-generators.js";

const expectedIds = [
  "u12c-1", "u12c-2", "u12c-3", "u12v-1", "u12v-2", "u12v-3",
  "u12d-1", "u12d-2", "u12d-3", "u12x-1", "u12x-2", "u12x-3",
  "u12l-1", "u12l-2", "u12l-3", "u12q-1", "u12q-2", "u12q-3",
  "v-1", "v-2", "v-3", "a-1", "a-2", "a-3", "c-1", "c-2", "c-3",
  "t-1", "t-2", "t-3", "u13m-1", "u13m-2", "u13m-3",
  "m-1", "m-2", "m-3", "p-1", "p-2", "p-3", "tp-1", "tp-2", "tp-3", "tp-4",
  "cl-1", "cl-2", "cl-3", "ch-1", "ch-2", "ch-3", "g-1", "g-2", "g-3",
  "d-1", "d-2", "d-3", "ex-1", "ex-2", "ex-3", "ex-4",
  "lag-1", "lag-2", "lag-3", "lag-4", "lag-5",
  "di-1", "di-2", "di-3", "di-4", "di-5", "di-6", "di-7", "di-8", "di-9",
  "gr-1", "gr-2", "gr-3", "gr-4", "gr-5", "gr-6",
  "pc-1", "pc-2", "pc-3", "pc-4", "pc-5", "pc-6", "pc-7", "pc-8",
  "sa-1", "sa-2", "sa-3", "sa-4", "sa-5", "sa-6", "sa-7", "sa-8",
  "ti-1", "ti-2", "ti-3", "ti-4", "ti-5", "ti-6", "ti-7", "ti-8", "ti-9",
  "cy-1", "cy-2", "cy-3", "cy-4", "cy-5", "cy-6", "cy-7", "cy-8",
  "sp-1", "sp-2", "sp-3", "sp-4", "sp-5", "sp-6", "sp-7", "sp-8",
  "cv-1", "cv-2", "cv-3", "cv-4", "cv-5", "cv-6", "cv-7", "cv-8",
  ...["vf","li","ft","gt","cd"].flatMap(prefix=>Array.from({length:8},(_,i)=>`u16${prefix}-${i+1}`)),
].sort();

const actualIds = [...generatedPracticeIds].sort();
// The alpha prototypes are additional cards, not changes to the baseline 168.
if (JSON.stringify(actualIds) !== JSON.stringify(expectedIds)) {
  const missing = expectedIds.filter((id) => !actualIds.includes(id));
  const extra = actualIds.filter((id) => !expectedIds.includes(id));
  throw new Error(`Generator coverage mismatch. Missing: ${missing.join(", ") || "none"}. Extra: ${extra.join(", ") || "none"}.`);
}

const newIds = new Set([
  "lag-1", "lag-2", "lag-3", "lag-4", "lag-5",
  "di-1", "di-2", "di-3", "di-4", "di-5", "di-6", "di-7", "di-8", "di-9",
  "gr-1", "gr-2", "gr-3", "gr-4", "gr-5", "gr-6",
  "pc-1", "pc-2", "pc-3", "pc-4", "pc-5", "pc-6", "pc-7", "pc-8",
  "sa-1", "sa-2", "sa-3", "sa-4", "sa-5", "sa-6", "sa-7", "sa-8",
  "ti-1", "ti-2", "ti-3", "ti-4", "ti-5", "ti-6", "ti-7", "ti-8", "ti-9",
  "cy-1", "cy-2", "cy-3", "cy-4", "cy-5", "cy-6", "cy-7", "cy-8",
  "sp-1", "sp-2", "sp-3", "sp-4", "sp-5", "sp-6", "sp-7", "sp-8",
  "cv-1", "cv-2", "cv-3", "cv-4", "cv-5", "cv-6", "cv-7", "cv-8",
  ...["vf","li","ft","gt","cd"].flatMap(prefix=>Array.from({length:8},(_,i)=>`u16${prefix}-${i+1}`)),
]);

type Generated = ReturnType<typeof generatePracticeProblem>;

function numeric(problem: Generated, key: string) {
  const value = problem.parameters[key];
  if (typeof value !== "number" || !Number.isFinite(value)) {
    throw new Error(`Generator ${problem.id} has an invalid numeric parameter ${key}.`);
  }
  return value;
}

function exact(actual: number, expected: number, problem: Generated, label: string) {
  if (actual !== expected) {
    throw new Error(`Generator ${problem.id} failed ${label}: expected ${expected}, received ${actual}, seed ${problem.seed}.`);
  }
}

function validateNewMathematics(problem: Generated) {
  const p = (key: string) => numeric(problem, key);
  switch (problem.id) {
    case "u16vf-1": exact(p("resultX"),p("a")*p("x"),problem,"field x");exact(p("resultY"),p("b")*p("y"),problem,"field y"); break;
    case "u16li-4": exact(p("result"),p("p")*p("a")+p("q")*p("b"),problem,"constant force work");break;
    case "u16ft-2": exact(p("result"),p("a")*p("X")**2+p("b")*p("Y")**2,problem,"endpoint potential difference");break;
    case "u16gt-1": exact(p("result"),(p("p")+p("q"))*p("a")*p("b"),problem,"Green rectangle");break;
    case "u16gt-5": exact(p("result"),p("p")*p("a")**2*p("b")+p("q")*p("a")*p("b")**2,problem,"flux rectangle");break;
    case "u16cd-6": exact(p("result"),2*(p("a")*p("x")+p("b")*p("y")+p("c")*p("z")),problem,"point divergence");break;
    case "cv-1": exact(p("n")/p("denominator"),p("A")**2*p("B")/4,problem,"parallelogram integral"); break;
    case "cv-2": exact(p("n")/p("denominator"),5*(4*p("U")**2*p("V")+3*p("U")*p("V")**2)/2,problem,"linear mapped integral"); break;
    case "cv-3": exact(p("n")/p("denominator"),(p("b")**2-p("a")**2)*(p("k")-1)/(4*p("k")),problem,"hyperbolic integral"); break;
    case "cv-4": exact(p("result"),(p("b")-p("a"))*(p("d")-p("c")),problem,"inverse cancellation"); break;
    case "cv-5": exact(p("coefficient"),p("a")*p("b"),problem,"ellipse area / pi"); break;
    case "cv-6": exact(p("coefficient"),p("R")**4/2,problem,"polar moment / pi"); break;
    case "cv-7": exact(p("result"),6*p("L")**4,problem,"3D cube"); break;
    case "cv-8": exact(p("result"),6*p("U")*p("V")*p("W")*(p("W")-p("U")/2),problem,"3D box"); break;
    case "sp-1": exact(p("coefficient"),4*p("R")**3/3,problem,"ball volume / pi"); break;
    case "sp-2": exact(p("coefficient"),2*p("R")**3/3,problem,"upper hemisphere volume / pi"); break;
    case "sp-3": exact(p("coefficient"),2*(p("b")**3-p("a")**3)/3,problem,"cone-limited shell radial factor / pi"); break;
    case "sp-4": exact(p("coefficient"),p("a")**3,problem,"shifted sphere cone volume / pi"); break;
    case "sp-5": exact(p("coefficient"),p("R")**4/4,problem,"upper hemisphere moment / pi"); break;
    case "sp-6": exact(p("coefficient"),4*p("R")**5/5,problem,"ball radial moment / pi"); break;
    case "sp-7": exact(p("coefficient"),(p("b")**3-p("a")**3)/6,problem,"first octant shell / pi"); break;
    case "sp-8": exact(p("result"),0,problem,"odd x spherical symmetry"); break;
    case "cy-1": case "cy-2":
      exact(p("coefficient"),p("R")**4/2,problem,"cylindrical paraboloid volume / pi");
      exact(p("H"),p("R")**2,problem,"paraboloid rim intersection");
      break;
    case "cy-3":
      exact(p("coefficient"),p("H")*p("R")**4/2,problem,"cylindrical radial moment / pi");
      break;
    case "cy-4":
      exact(p("H"),p("R")**2,problem,"density paraboloid rim");
      exact(p("coefficient"),p("k")*p("R")**6/3,problem,"height density mass / pi");
      break;
    case "cy-5":
      exact(p("coefficient"),p("H")*p("R")**2/4,problem,"quarter cylinder volume / pi");
      break;
    case "cy-6":
      exact(p("coefficient"),p("a")**2*p("H"),problem,"offset disk volume / pi");
      break;
    case "cy-7":
      exact(p("result"),0,problem,"odd x symmetry");
      break;
    case "cy-8":
      exact(p("coefficient"),(p("b")**2-p("a")**2)*p("H"),problem,"annular cylinder volume / pi");
      if (!(p("a")>0&&p("b")>p("a"))) throw new Error("Invalid annular radii");
      break;
    case "ti-1":
      exact(p("result"), p("a")*p("b")*p("c")*(p("p")*p("a")+p("q")*p("b")+p("s")*p("c"))/2, problem,"affine box integral");
      break;
    case "ti-2":
      exact(p("result"),p("k")*p("a")**(p("p")+1)*p("b")**(p("q")+1)*p("c")**(p("s")+1)/((p("p")+1)*(p("q")+1)*(p("s")+1)),problem,"power integral");
      break;
    case "ti-3": case "ti-7":
      exact(p("result"),p("L")**3/6,problem,"tetrahedron volume");
      break;
    case "ti-4":
      exact(p("result"),p("k")*p("L")**4/24,problem,"tetrahedron moment");
      break;
    case "ti-5":
      exact(p("result"),p("k")+(p("p")*p("a")+p("q")*p("b")+p("s")*p("c"))/2,problem,"box average");
      break;
    case "ti-6":
      exact(p("mass"),p("a")*p("b")*p("c")*(p("rho")+p("p")*p("a")/2+p("q")*p("b")/2),problem,"box mass");
      break;
    case "ti-8":
      exact(p("result"),p("A")*p("B")*p("C")/6,problem,"plane intercept volume");
      break;
    case "ti-9":
      exact(p("result"),0,problem,"odd symmetry");
      if (p("power")%2!==1) throw new Error("Symmetry exponent must be odd");
      break;
    case "sa-1": case "sa-8":
      exact(p("k"), 1+p("a")**2+p("b")**2, problem, "planar scale squared");
      exact(p("shadow"),p("width")*p("height"),problem,"rectangular shadow");
      break;
    case "sa-2":
      exact(p("k"),1+p("a")**2+p("b")**2,problem,"octant plane tilt");
      exact(p("shadowNumerator")/p("shadowDenominator"),p("h")**2/(2*p("a")*p("b")),problem,"intercept shadow triangle");
      break;
    case "sa-3":
      if (!["x","y"].includes(String(problem.parameters.axis))) throw new Error("Invalid projection axis");
      exact(p("k"),1+p("a")**2+p("b")**2,problem,"alternate plane tilt");
      exact(p("shadow"),p("w")*p("h"),problem,"alternate rectangle area");
      break;
    case "sa-4": case "sa-5": case "sa-6":
      exact(p("q"), (problem.id==="sa-4"?1:4)*p("c")**2, problem,"radial gradient factor");
      exact(p("K"),1+p("q")*p("R")**2,problem,"radial bound substitution");
      if (!(p("K")>1)) throw new Error("Invalid radial upper bound");
      break;
    case "sa-7":
      exact(p("k"),1+p("c")**2,problem,"cone slope");
      exact(p("ring"),p("b")**2-p("a")**2,problem,"annular shadow");
      if (!(p("a")>0 && p("b")>p("a"))) throw new Error("Apex must not lie in annulus");
      break;

    case "pc-1":
      exact(p("areaNumerator"), p("b")**2-p("a")**2, problem, "sector radial area numerator");
      if (!(p("a")>=1 && p("b")>p("a") && p("n")>0)) throw new Error(`Invalid pc-1 bounds at ${problem.seed}`);
      break;
    case "pc-2":
      if (!["x", "y"].includes(String(problem.parameters.axis)) || p("a")<=0) throw new Error(`Invalid offset circle ${problem.seed}`);
      break;
    case "pc-3":
      if (!(p("a")>=1 && p("b")>p("a") && p("n")>0)) throw new Error(`Invalid polar bounds at ${problem.seed}`);
      break;
    case "pc-4":
      exact(p("numerator") / p("denominator"), p("c")*p("R")**(2*p("k")+2)/(p("k")+1), problem, "radial disk moment");
      break;
    case "pc-5":
      exact(p("numerator") / p("denominator"), p("c")*(p("b")**2-p("a")**2)/(2*p("n")), problem, "annular density integral");
      break;
    case "pc-6":
      exact(p("square"), p("R")**2, problem, "full Cartesian disk radius");
      break;
    case "pc-7":
      exact(p("numerator")/3, 2*p("c")*p("R")**3/3, problem, "radial distance integral");
      break;
    case "pc-8":
      exact(p("H"), p("R")**2+p("clearance"), problem, "nonnegative paraboloid height");
      exact(p("numerator")/2, p("H")*p("R")**2-p("R")**4/2, problem, "paraboloid volume");
      break;
    case "gr-1":
      exact(p("areaNumerator"), p("k") ** 3, problem, "Type I area numerator");
      break;
    case "gr-2":
      exact(p("k"), 2 * p("s") ** 2, problem, "Type II meeting coordinates");
      exact(p("areaNumerator"), 8 * p("s") ** 3, problem, "Type II area numerator");
      break;
    case "gr-3":
      exact(p("resultNumerator"), p("c") * p("k") ** 4, problem, "curved integral numerator");
      break;
    case "gr-4":
      exact(p("yMax"), p("k") ** 2, problem, "reversed order y boundary");
      break;
    case "gr-5":
      exact(p("areaNumerator"), 3 * p("a") ** 2 + 4 * p("a") * p("b"), problem, "split area numerator");
      break;
    case "gr-6":
      exact(p("resultNumerator"), p("c") * p("b") ** 3, problem, "triangular volume numerator");
      break;
    case "lag-1":
      exact(p("radius"), p("k") * p("norm"), problem, "circle radius");
      exact(p("maxX"), p("k") * p("a"), problem, "maximum x-coordinate");
      exact(p("maxY"), p("k") * p("b"), problem, "maximum y-coordinate");
      exact(p("maxX") ** 2 + p("maxY") ** 2, p("radius") ** 2, problem, "circle constraint");
      exact(p("a") * p("maxX") + p("b") * p("maxY"), p("maxValue"), problem, "linear objective value");
      break;
    case "lag-2":
      exact(p("radiusSquared"), 2 * p("s") ** 2, problem, "product circle constraint");
      exact(p("extreme"), p("s") ** 2, problem, "product extrema");
      break;
    case "lag-3":
      exact(p("perimeter"), 4 * p("side"), problem, "rectangle perimeter");
      exact(p("maxArea"), p("side") ** 2, problem, "maximum rectangle area");
      break;
    case "lag-4":
      exact(p("a") * p("x") + p("b") * p("y"), p("c"), problem, "line constraint");
      exact(p("x") ** 2 + p("y") ** 2, p("minD2"), problem, "closest-point squared distance");
      exact(p("distance") ** 2, p("minD2"), problem, "closest-point distance");
      break;
    case "lag-5":
      exact(p("a") * p("x") + p("b") * p("y") + p("c") * p("z"), p("planeConstant"), problem, "plane constraint");
      exact(p("x") ** 2 + p("y") ** 2 + p("z") ** 2, p("minValue"), problem, "three-variable objective");
      exact(p("distance") ** 2, p("minValue"), problem, "three-variable distance");
      break;
    case "di-1":
      exact(p("sum"), p("p") * p("n") * p("m") ** 2 / 2 + p("q") * p("m") * p("n") ** 2 / 2 + p("c") * p("m") * p("n"), problem, "midpoint Riemann sum");
      break;
    case "di-2":
      if (!(p("x1") > p("x0") && p("y1") > p("y0"))) {
        throw new Error(`Generator ${problem.id} produced invalid rectangle bounds for seed ${problem.seed}.`);
      }
      break;
    case "di-3":
    case "di-4":
      exact(p("resultNumerator"), p("p") * p("b") * p("a") ** 2 + p("q") * p("a") * p("b") ** 2 + 2 * p("c") * p("a") * p("b"), problem, "affine double integral");
      break;
    case "di-5":
      exact(p("resultNumerator"), p("coefficientValue") * p("a") ** (p("xPower") + 1) * p("b") ** (p("yPower") + 1), problem, "separable numerator");
      exact(p("resultDenominator"), (p("xPower") + 1) * (p("yPower") + 1), problem, "separable denominator");
      break;
    case "di-6":
      exact(p("result"), 2 * p("k"), problem, "efficient-order integral");
      break;
    case "di-7":
      exact(p("h") - p("p") * p("a") - p("q") * p("b"), p("clearance"), problem, "surface clearance");
      exact(p("resultNumerator"), 2 * p("h") * p("a") * p("b") - p("p") * p("b") * p("a") ** 2 - p("q") * p("a") * p("b") ** 2, problem, "volume beneath surface");
      break;
    case "di-8":
      exact(p("gapConstant") - p("p") * p("a") - p("q") * p("b"), p("clearance"), problem, "between-surfaces clearance");
      exact(p("topConstant"), p("base") + p("gapConstant"), problem, "top surface constant");
      exact(p("resultNumerator"), 2 * p("gapConstant") * p("a") * p("b") - p("p") * p("b") * p("a") ** 2 - p("q") * p("a") * p("b") ** 2, problem, "volume between surfaces");
      break;
    case "di-9":
      exact(p("averageNumerator"), 2 * p("c") + p("p") * p("a") + p("q") * p("b"), problem, "average-value numerator");
      exact(p("totalNumerator"), p("averageNumerator") * p("a") * p("b"), problem, "average-value total");
      break;
  }
}

let generated = 0;
let mathematicallyValidated = 0;
for (const id of actualIds) {
  let seed = initialPracticeSeed(id);
  const signatures = new Set<string>();

  for (let index = 0; index < 200; index += 1) {
    const problem = generateLegacyPracticeProblem(id, seed);
    if (!problem.prompt || !problem.answer || !problem.hint || problem.steps.length < 2) {
      throw new Error(`Generator ${id} returned an incomplete problem for seed ${seed}.`);
    }

    const values = [
      problem.prompt,
      problem.answer,
      ...(problem.display ? [problem.display] : []),
      ...problem.steps.flatMap((step) => [step.explanation, ...(step.math ? [step.math] : [])]),
    ];
    if (values.some((value) => /NaN|undefined|Infinity/.test(value))) {
      throw new Error(`Generator ${id} returned an invalid numeric value for seed ${seed}.`);
    }

    if (newIds.has(id)) {
      validateNewMathematics(problem);
      mathematicallyValidated += 1;
    }

    signatures.add(`${problem.prompt}|${problem.display ?? ""}|${problem.answer}`);
    seed = nextPracticeSeed(seed);
    generated += 1;
  }

  if (signatures.size < 2) {
    throw new Error(`Generator ${id} did not vary across 200 seeds.`);
  }
}

console.log(`Validated ${generated} instances across all ${actualIds.length} practice generators.`);
console.log(`Mathematically validated ${mathematicallyValidated} instances across all ${newIds.size} new generator families.`);
