import type { ReactNode } from "react";

export function ErrorState({
  title,
  body,
  action,
}: {
  title: string;
  body?: string;
  action?: ReactNode;
}) {
  return (
    <div className="card flex flex-col items-center gap-3 border-[#a83b3b]/30 px-6 py-12 text-center">
      <h3 className="text-[#a83b3b]">{title}</h3>
      {body ? <p className="measure text-sm text-cocoa-600">{body}</p> : null}
      {action}
    </div>
  );
}
