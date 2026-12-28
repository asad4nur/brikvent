import type { SVGProps } from "react";

// The cart logo, the same files the home page uses. An <svg> wrapper keeps the callers' sizing
// classes working. "dark" = for dark backgrounds (white lettering).
export default function Logo({
  tone = "light",
  ...props
}: SVGProps<SVGSVGElement> & { tone?: "light" | "dark" | "teal" }) {
  return (
    <svg width="129" height="40" viewBox="0 0 420 130" aria-label="Brikvent" role="img" {...props}>
      <image href={tone === "dark" ? "/home/logo-white.png" : "/home/logo-figma.png"} width="420" height="130" />
    </svg>
  );
}
