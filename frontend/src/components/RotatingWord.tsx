import { useEffect, useState } from "react";

interface RotatingWordProps {
  words: string[];
  intervalMs?: number;
}

export function RotatingWord({ words, intervalMs = 2600 }: RotatingWordProps) {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (words.length <= 1) return;
    const id = window.setInterval(() => {
      setIndex((prev) => (prev + 1) % words.length);
    }, intervalMs);
    return () => window.clearInterval(id);
  }, [words, intervalMs]);

  const current = words[index] ?? "";

  return (
    <span className="inline-flex items-center overflow-hidden rounded-lg bg-orange-100/75 px-3 py-1 text-2xl font-bold text-slate-700 sm:text-3xl lg:text-4xl">
      {Array.from(current).map((char, idx) => (
        <span
          key={`${index}-${idx}`}
          style={{ animationDelay: `${idx * 25}ms` }}
          className="animate-char-reveal"
        >
          {char === " " ? "\u00A0" : char}
        </span>
      ))}
    </span>
  );
}
