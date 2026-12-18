import Link from "next/link";

interface CivicLogoProps {
  href?: string;
  size?: "sm" | "md" | "lg";
  light?: boolean;
}

export function CivicLogo({
  href = "/",
  size = "md",
  light = false,
}: CivicLogoProps) {
  const iconSize =
    size === "sm" ? "h-8 w-8" : size === "lg" ? "h-11 w-11" : "h-9 w-9";
  const textSize =
    size === "sm" ? "text-lg" : size === "lg" ? "text-2xl" : "text-xl";

  return (
    <Link href={href} className="inline-flex items-center gap-2.5 group">
      <div
        className={`${iconSize} rounded-xl bg-gradient-to-br from-blue-600 to-teal-500 flex items-center justify-center shadow-sm group-hover:shadow-md transition-shadow`}
      >
        <svg
          viewBox="0 0 24 24"
          fill="none"
          className="w-5 h-5 text-white"
          stroke="currentColor"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M3 21h18" />
          <path d="M5 21V7l7-4 7 4v14" />
          <path d="M9 21v-6h6v6" />
          <path d="M9 10h.01" />
          <path d="M15 10h.01" />
        </svg>
      </div>
      <div className="flex flex-col leading-none">
        <span
          className={`${textSize} font-bold tracking-tight ${
            light ? "text-white" : "text-slate-900"
          }`}
        >
          Civic<span className={light ? "text-teal-300" : "text-teal-600"}>Connect</span>
        </span>
      </div>
    </Link>
  );
}
