import { useRef } from 'react';
import { motion, useScroll, useTransform, type MotionValue } from 'motion/react';

interface CharProps {
  char: string;
  progress: MotionValue<number>;
  range: [number, number];
}

function ScrollChar({ char, progress, range }: CharProps) {
  const opacity = useTransform(progress, range, [0.2, 1]);
  return (
    <span className="relative inline-block whitespace-pre">
      <span className="opacity-20">{char}</span>
      <motion.span style={{ opacity }} className="absolute inset-0">
        {char}
      </motion.span>
    </span>
  );
}

interface AnimatedTextProps {
  text: string;
  className?: string;
}

export function AnimatedText({ text, className = '' }: AnimatedTextProps) {
  const containerRef = useRef<HTMLParagraphElement | null>(null);
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start 0.85', 'end 0.25'],
  });

  const chars = Array.from(text);
  const total = chars.length;

  return (
    <p ref={containerRef} className={className}>
      {chars.map((char, i) => {
        const start = Math.max(0, i / total - 0.1);
        const end = Math.min(1, i / total + 0.05);
        return (
          <ScrollChar
            key={`${i}-${char}`}
            char={char}
            progress={scrollYProgress}
            range={[start, end]}
          />
        );
      })}
    </p>
  );
}
