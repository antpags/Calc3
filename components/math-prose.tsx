import { Fragment } from "react";
import { Math } from "@/components/math";
import { splitMathProse } from "@/lib/math-prose";

/** Preserve text nodes and render only math islands through KaTeX. */
export function MathProse({ children, className = "" }: { children: string; className?: string }) {
  return (
    <span className={`math-prose ${className}`}>
      {splitMathProse(children).map((segment, i) => (
        <Fragment key={i}>
          {segment.kind === "text" ? segment.value : <Math>{segment.value}</Math>}
        </Fragment>
      ))}
    </span>
  );
}
