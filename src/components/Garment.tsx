import type { Category } from "@/lib/products";

/**
 * Illustrated garment used as a stand-in until real product photos exist.
 * Swap for <Image> with your photos when they're ready.
 */
const SHAPES: Record<Category, { body: string; detail: string }> = {
  tee: {
    body: "M70 28 L46 36 L16 62 L36 90 L54 80 L54 180 L146 180 L146 80 L164 90 L184 62 L154 36 L130 28 Q100 50 70 28 Z",
    detail: "M80 32 Q100 46 120 32",
  },
  hoodie: {
    body: "M72 34 Q70 6 100 6 Q130 6 128 34 L154 40 L176 122 L156 128 L146 88 L146 180 L54 180 L54 88 L44 128 L24 122 L46 40 Z",
    detail: "M80 34 Q100 52 120 34 M66 140 L134 140 L140 170 L60 170 Z",
  },
  sweatshirt: {
    body: "M70 30 L46 38 L22 124 L44 130 L56 86 L56 180 L144 180 L144 86 L156 130 L178 124 L154 38 L130 30 Q100 50 70 30 Z",
    detail: "M56 170 L144 170 M25 114 L46 120 M175 114 L154 120",
  },
};

type Props = {
  kind: Category;
  color: string;
  ink?: string;
  word?: string;
  label?: string;
  className?: string;
};

export function Garment({ kind, color, ink = "#1F2233", word, label, className }: Props) {
  const shape = SHAPES[kind];
  return (
    <svg
      viewBox="0 0 200 200"
      className={className}
      {...(label ? { role: "img", "aria-label": label } : { "aria-hidden": true })}
    >
      <path d={shape.body} fill={color} stroke="#1F2233" strokeWidth="4" strokeLinejoin="round" />
      <path d={shape.detail} fill="none" stroke="#1F2233" strokeWidth="4" strokeLinejoin="round" />
      {word ? (
        <text
          x="100"
          y="114"
          textAnchor="middle"
          fontFamily="Fredoka, sans-serif"
          fontWeight="700"
          fontSize="14"
          fill={ink}
        >
          {word}
        </text>
      ) : null}
    </svg>
  );
}
