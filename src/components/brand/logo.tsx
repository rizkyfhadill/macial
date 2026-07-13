import { cn } from "@/lib/utils";

export function Logo({
  className,
  showText = true,
  size = "md",
}: {
  className?: string;
  showText?: boolean;
  size?: "sm" | "md" | "lg";
}) {
  const sizes = {
    sm: { box: "h-7 w-7", text: "text-lg" },
    md: { box: "h-9 w-9", text: "text-xl" },
    lg: { box: "h-11 w-11", text: "text-2xl" },
  };
  const s = sizes[size];
  return (
    <div className={cn("flex items-center gap-2.5", className)}>
      <div
        className={cn(
          "relative grid place-items-center rounded-xl bg-gradient-to-br from-brand-500 to-brand-600 shadow-glow",
          s.box
        )}
      >
        <svg
          viewBox="0 0 24 24"
          fill="none"
          className="h-1/2 w-1/2 text-white"
          stroke="currentColor"
          strokeWidth={2.5}
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M4 7h16M4 12h10M4 17h7" />
          <circle cx="18" cy="15" r="2.5" fill="currentColor" stroke="none" />
        </svg>
      </div>
      {showText && (
        <span className={cn("font-bold tracking-tight text-ink", s.text)}>
          Macial
        </span>
      )}
    </div>
  );
}
