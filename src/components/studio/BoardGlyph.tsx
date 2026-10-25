import { cn } from "@/lib/utils";

const PATHS = {
  fish: "M20 2C29.5 2 37 14 37 29C37 43 33.5 52 28.5 57L20 50L11.5 57C6.5 52 3 43 3 29C3 14 10.5 2 20 2Z",
  splinter:
    "M20 2C27 2 33 12 33.5 27C34 42 30 54 24.5 60C23 61.5 21.5 62 20 62C18.5 62 17 61.5 15.5 60C10 54 6 42 6.5 27C7 12 13 2 20 2Z",
  gun: "M20 1C24 5 29 14 29.5 28C30 43 26 55 21.5 62C21 63 19 63 18.5 62C14 55 10 43 10.5 28C11 14 16 5 20 1Z",
} as const;

export function BoardGlyph({
  variant,
  className,
}: {
  variant: keyof typeof PATHS;
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 40 64"
      fill="none"
      aria-hidden
      className={cn("h-full w-auto", className)}
    >
      <path d={PATHS[variant]} fill="currentColor" opacity="0.06" />
      <path
        d={PATHS[variant]}
        fill="none"
        stroke="currentColor"
        strokeWidth="1.25"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function FinGlyph({ count, className }: { count: number; className?: string }) {
  const positions =
    count === 2
      ? [8, 26]
      : count === 3
        ? [5, 18, 31]
        : [4, 13, 24, 33];
  return (
    <svg viewBox="0 0 40 26" fill="none" aria-hidden className={cn("h-6 w-auto", className)}>
      {positions.map((x, index) => {
        const lean = x < 20 ? 1 : -1;
        return (
          <path
            key={x}
            d={`M${x} 24 C${x + 1.2} 16 ${x + 3.6} 7 ${x + 5.2 + lean * 1.8} 2 C${x + 7.2} 8 ${x + 8} 16 ${x + 7.4} 24 Z`}
            fill="currentColor"
            opacity={index === 1 && count === 3 ? 0.65 : 1}
          />
        );
      })}
    </svg>
  );
}
