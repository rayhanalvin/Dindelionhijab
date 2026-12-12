import type { ReactNode } from "react";
import Link from "next/link";
import { cn } from "@/lib/cn";

export function Section({
  id,
  className,
  children,
  tint = "cream",
}: {
  id?: string;
  className?: string;
  children: ReactNode;
  tint?: "cream" | "white" | "blush" | "plum";
}) {
  const tintClass = {
    cream: "bg-cream",
    white: "bg-white",
    blush: "bg-plum-50",
    plum: "bg-plum-600 text-cream",
  }[tint];
  return (
    <section id={id} className={cn("py-14 md:py-20", tintClass, className)}>
      <div className="wrap">{children}</div>
    </section>
  );
}

export function SectionHeading({
  eyebrow,
  title,
  body,
  action,
  align = "left",
  invert = false,
}: {
  eyebrow?: string;
  title: string;
  body?: string;
  action?: { href: string; label: string };
  align?: "left" | "center";
  invert?: boolean;
}) {
  return (
    <div
      className={cn(
        "mb-8 flex flex-col gap-4 md:flex-row md:items-end md:justify-between",
        align === "center" && "md:flex-col md:items-center md:text-center",
      )}
    >
      <div className={cn("max-w-2xl", align === "center" && "mx-auto text-center")}>
        {eyebrow ? (
          <p
            className={cn(
              "mb-2 text-xs font-medium tracking-[0.2em] uppercase",
              invert ? "text-plum-200" : "text-mauve",
            )}
          >
            {eyebrow}
          </p>
        ) : null}
        <h2 className={invert ? "text-cream" : undefined}>{title}</h2>
        {body ? (
          <p className={cn("measure mt-3 text-sm", invert ? "text-plum-100" : "text-cocoa-600")}>
            {body}
          </p>
        ) : null}
      </div>
      {action ? (
        <Link
          href={action.href}
          className={cn(
            "link-underline shrink-0 text-sm font-medium",
            invert && "text-plum-100",
          )}
        >
          {action.label}
        </Link>
      ) : null}
    </div>
  );
}

export function Prose({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div className={cn("measure space-y-4 text-sm leading-relaxed text-cocoa-600", className)}>
      {children}
    </div>
  );
}
