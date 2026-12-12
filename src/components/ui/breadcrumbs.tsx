import Link from "next/link";
import { ChevronRight } from "lucide-react";

export function Breadcrumbs({
  items,
}: {
  items: { href?: string; label: string }[];
}) {
  return (
    <nav aria-label="Remah" className="mb-6">
      <ol className="flex flex-wrap items-center gap-1 text-xs text-cocoa-500">
        {items.map((item, index) => (
          <li key={`${item.label}-${index}`} className="flex items-center gap-1">
            {item.href ? (
              <Link href={item.href} className="transition-colors hover:text-plum-700">
                {item.label}
              </Link>
            ) : (
              <span aria-current="page" className="text-cocoa-600">
                {item.label}
              </span>
            )}
            {index < items.length - 1 ? (
              <ChevronRight aria-hidden="true" size={12} className="text-mauve" />
            ) : null}
          </li>
        ))}
      </ol>
    </nav>
  );
}
