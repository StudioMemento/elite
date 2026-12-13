"use client";
import { useMemo, useRef } from "react";
import { motion, useReducedMotion, useScroll, useTransform, type MotionValue } from "framer-motion";


type CharacterProps = {
  char: string; index: number; centerIndex: number; scrollYProgress: MotionValue<number>;
  travel?: number;
};

export function CharacterV1({ char, index, centerIndex, scrollYProgress, travel = 50 }: CharacterProps) {
  const d = index - centerIndex;
  const lean = Math.max(-65, Math.min(65, d * 15));
  const x = useTransform(scrollYProgress, [0, .27, .85, 1], [d * travel, 0, 0, -d * travel * .32]);
  const rotateX = useTransform(scrollYProgress, [0, .27, .85, 1], [lean, 0, 0, -lean * .42]);
  const opacity = useTransform(scrollYProgress, [0, .22, .89, 1], [.2, 1, 1, .42]);
  return <motion.span className="reveal-char" style={{ x, rotateX, opacity }}>{char}</motion.span>;
}

export function ScrollText({ children, className = "", detail = false }: {children: string; className?: string; detail?: boolean}) {
  const ref = useRef<HTMLSpanElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 104%", "end -8%"] });
  const words = useMemo(() => children.split(/\s+/).filter(Boolean), [children]);
  // Group by word so the final layout keeps native, responsive word wrapping.
  let start = 0;
  const total = detail ? words.length : words.join("").length;
  return <span ref={ref} className={"scroll-type "+className}>{reduce ? children : <>
    <span className="sr-only">{children}</span>
    <span aria-hidden="true">{words.map((word, i) => {
      const first = start;
      start += word.length;
      return <span key={i}>{i > 0 && " "}<span className="reveal-word">{detail
        ? <CharacterV1 char={word} index={i} centerIndex={(total - 1) / 2} scrollYProgress={scrollYProgress} travel={1.85}/>
        : Array.from(word).map((char, j) => <CharacterV1 key={j} char={char} index={first + j} centerIndex={(total - 1) / 2} scrollYProgress={scrollYProgress} travel={8} />)}
      </span></span>;
    })}</span>
  </>}</span>;
}
