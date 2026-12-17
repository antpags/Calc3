/**
 * Render mathematical islands in authored prose and seeded exercise text with
 * KaTeX. All surrounding prose remains real text (never innerHTML).
 *
 * Authors can write explicit $...$, \\(...\\), or \\[...\\] LaTeX; the
 * legacy content also contains short Unicode/ASCII math islands. Only
 * high-confidence islands are detected automatically. This is deliberately
 * not a general natural-language-to-LaTeX converter.
 */
type Segment = { kind: "text" | "math"; value: string; block?: boolean };

const alphabet: Record<string, string> = {
  "∮": "\\oint ", "∯": "\\oiint ", "∫": "\\int ", "∬": "\\iint ", "∭": "\\iiint ",
  "∇": "\\nabla ", "∂": "\\partial ", "∑": "\\sum", "∞": "\\infty", "∈": "\\in ",
  "∉": "\\notin ", "∪": "\\cup ", "∩": "\\cap ", "∅": "\\varnothing",
  "≤": "\\le ", "≥": "\\ge ", "≠": "\\ne ", "≈": "\\approx ", "≡": "\\equiv ",
  "→": "\\to ", "⇒": "\\Rightarrow ", "↦": "\\mapsto ", "±": "\\pm ",
  "×": "\\times ", "·": "\\cdot ", "⋅": "\\cdot ", "−": "-", "÷": "\\div ",
  "⟨": "\\langle ", "⟩": "\\rangle ", "‖": "\\|", "∥": "\\parallel ",
  "π": "\\pi ", "θ": "\\theta ", "φ": "\\phi ", "ϕ": "\\varphi ", "ρ": "\\rho ",
  "λ": "\\lambda ", "κ": "\\kappa ", "Δ": "\\Delta ", "δ": "\\delta ",
  "ε": "\\varepsilon ", "α": "\\alpha ", "β": "\\beta ", "γ": "\\gamma ",
  "ℝ": "\\mathbb{R}", "°": "^{\\circ}",
  "′": "^{\\prime}", "″": "^{\\prime\\prime}", "‴": "^{\\prime\\prime\\prime}",
};
const superscript: Record<string, string> = {
  "⁰": "0", "¹": "1", "²": "2", "³": "3", "⁴": "4", "⁵": "5", "⁶": "6", "⁷": "7", "⁸": "8", "⁹": "9", "ⁿ": "n", "ˣ": "x", "⁻": "-", "⁺": "+",
};
const subscript: Record<string, string> = {
  "₀":"0", "₁":"1", "₂":"2", "₃":"3", "₄":"4", "₅":"5", "₆":"6", "₇":"7", "₈":"8", "₉":"9",
  "ₓ":"x", "ᵧ":"y", "ₜ":"t", "ₙ":"n", "ₖ":"k", "₊":"+", "₋":"-", "ₐ":"a", "ₑ":"e", "ₕ":"h", "ᵢ":"i", "ⱼ":"j", "ᵣ":"r", "ᵤ":"u", "ᵥ":"v", "ₛ":"s",
};

/** Pure conversion to support independent deterministic regression checks. */
export function unicodeToLatex(value: string): string {
  let converted = "";
  for (let i = 0; i < value.length; i++) {
    const character = value[i];
    if (superscript[character]) {
      let exponent = "";
      while (i < value.length && superscript[value[i]]) exponent += superscript[value[i++]];
      i--;
      converted += `^{${exponent}}`;
    } else if (subscript[character]) {
      let sub = "";
      while (i < value.length && subscript[value[i]]) sub += subscript[value[i++]];
      i--;
      converted += `_{${sub}}`;
    } else if (character === "√") {
      // Root applies to the immediately following numeral or parenthesized expression.
      const tail = value.slice(i + 1);
      const arg = tail.match(/^\(([^()]*)\)/) || tail.match(/^[A-Za-z0-9]+/);
      if (arg) {
        const full = arg[0];
        converted += `\\sqrt{${unicodeToLatex(full.startsWith("(") ? full.slice(1, -1) : full)}}`;
        i += full.length;
      } else converted += "\\sqrt{}";
    } else converted += alphabet[character] ?? character;
  }
  return converted;
}

const mathSignal = /[=+*/^_∮∯∫∬∭∇∂∑≤≥≠≈→⇒±×·⋅πθφϕρλκΔδ∞√⟨⟩²³⁴⁵⁶⁷⁸⁹ˣ₀-₉ₓᵧ′″‴]|(?:[a-zA-Z]\([^)]*[,)]|\([+-]?\d+(?:\s*,\s*[+-]?\d+)+\))/;
const primarySymbol = /[∮∯∫∬∭∇∂∑√πθφϕρλκΔδ∞≤≥≠≈→⇒⟨⟩²³⁴⁵⁶⁷⁸⁹ˣ′″‴]/;
const wordBoundary = /^(?:and|or|on|in|at|to|for|from|with|where|when|then|as|if|the|a|an|of|by|over|under|along|subject|given|whose|find|compute|evaluate|use|let|is|are|be|that|which|has|have|its|each|all|any|into|about|while|between|through|circle|rectangle|triangle|point|curve|plane|radius|vector|field|function|integral|region|equation|values|coordinates|direction|clockwise|counterclockwise|CCW|CW)$/i;
const bareMathToken = /^(?:[a-zA-Z]|[+\-]?\d+(?:\.\d+)?|d[xyztrA]|[,()[\]{}=+\-×*/]|\\[a-zA-Z]+)[)\]},;:!?.]*$/;

function isMathToken(token: string) {
  const core = token.replace(/^[“"']+|[.!?;:“"']+$/g, "");
  if (!core || wordBoundary.test(core)) return false;
  if (mathSignal.test(core)) return true;
  if (/^\([^)]*,[^)]*\)[.,;:]?$/.test(core)) return true;
  return /^\\(?:frac|int|oint|sqrt|mathbf|nabla|cdot|langle|rangle)/.test(core);
}

function isContinuation(token: string) {
  const core = token.replace(/[.,;:!?]+$/, "");
  return !wordBoundary.test(core) && (isMathToken(core) || bareMathToken.test(core) || /^[+\-]?\d+(?:\.\d+)?$/.test(core) || /^[+\-]?\d+[a-zA-Z](?:[²³])?$/.test(core));
}

function takeLegacyMath(text: string): Segment[] {
  const tokens = text.match(/\s+|\S+/g) ?? [];
  const segments: Segment[] = [];
  let prose = "";
  let math = "";
  const flushMath = () => {
    if (!math) return;
    const trailing = math.match(/[.!?;,]+$/)?.[0] ?? "";
    const core = math.slice(0, math.length - trailing.length).trimEnd();
    if (core && (primarySymbol.test(core) || mathSignal.test(core) || /\([^)]*,[^)]*\)/.test(core))) {
      if (prose) { segments.push({ kind: "text", value: prose }); prose = ""; }
      segments.push({ kind: "math", value: unicodeToLatex(core) });
      prose += trailing;
    } else prose += math;
    math = "";
  };
  for (let i = 0; i < tokens.length; i++) {
    const token = tokens[i];
    if (/^\s+$/.test(token)) {
      if (math) {
        const upcoming = tokens[i + 1];
        if (upcoming && (isContinuation(upcoming) || /^[-−]\d/.test(upcoming))) math += token;
        else { flushMath(); prose += token; }
      } else prose += token;
      continue;
    }
    if (isMathToken(token)) {
      if (!math) {
        // Recover a directly preceding single-letter variable when applicable.
        const prev = prose.match(/(?:^|\s)([a-zA-Z])\s+$/);
        if (prev && !wordBoundary.test(prev[1])) {
          prose = prose.slice(0, -prev[1].length - 1);
          math = prev[1] + " ";
        }
      }
      math += token;
    } else if (math && (isContinuation(token) || /^[-−]\d/.test(token))) math += token;
    else { flushMath(); prose += token; }
  }
  flushMath();
  if (prose) segments.push({ kind: "text", value: prose });
  return segments;
}

export function splitMathProse(value: string): Segment[] {
  // Escaped delimiters and dollar delimiters are deliberate editorial markup.
  const explicit = /(\\\[[\s\S]*?\\\]|\\\([\s\S]*?\\\)|\$\$[\s\S]*?\$\$|(?<!\\)\$[^$\n]+\$)/g;
  const result: Segment[] = [];
  let from = 0;
  for (const match of value.matchAll(explicit)) {
    if (match.index > from) result.push(...takeLegacyMath(value.slice(from, match.index)));
    const item = match[0];
    const block = item.startsWith("\\[") || item.startsWith("$$");
    const offset = 2 * Number(block || item.startsWith("\\("));
    result.push({ kind: "math", value: item.slice(offset || 1, -(offset || 1)), block });
    from = match.index + item.length;
  }
  if (from < value.length) result.push(...takeLegacyMath(value.slice(from)));
  return result;
}

