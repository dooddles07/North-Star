import Link from "next/link";
import { cn } from "@/lib/utils";

/** Four-point compass star. Inline SVG so it inherits currentColor. */
export function StarMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden className={cn("size-5", className)}>
      <path d="M12 0 L14.2 9.8 L24 12 L14.2 14.2 L12 24 L9.8 14.2 L0 12 L9.8 9.8 Z" fill="currentColor" />
    </svg>
  );
}

export function Logo({ className }: { className?: string }) {
  return (
    <Link
      href="/"
      className={cn("group flex items-center gap-2.5 text-chrome", className)}
      aria-label="North Star home"
    >
      <StarMark className="size-5 text-signal transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:rotate-90" />
      <span className="font-display text-sm font-bold leading-none">North Star</span>
    </Link>
  );
}
