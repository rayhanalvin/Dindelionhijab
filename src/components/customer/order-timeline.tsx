import { Check } from "lucide-react";
import type { OrderView } from "@/lib/types";
import { ORDER_STATUS_FLOW, ORDER_STATUS_LABEL, ORDER_STATUS_DESCRIPTION } from "@/lib/types";
import { formatDateTime } from "@/lib/format";

export function OrderTimeline({ order }: { order: OrderView }) {
  const currentIndex = ORDER_STATUS_FLOW.indexOf(order.status);
  const isFinalOther = order.status === "CANCELLED" || order.status === "REFUNDED";
  const eventByStatus = new Map((order.events ?? []).map((e) => [e.status, e]));

  if (isFinalOther) {
    return (
      <div>
        <p className="rounded-[8px] border border-[#a83b3b]/30 bg-[#a83b3b]/5 px-3 py-2 text-sm text-[#8a3131]">
          {ORDER_STATUS_LABEL[order.status]}: {ORDER_STATUS_DESCRIPTION[order.status]}
        </p>
        {(order.events ?? []).length > 0 ? (
          <ol className="mt-4 space-y-3 text-sm text-cocoa-600">
            {order.events?.map((event) => (
              <li key={event.id}>
                <span className="block text-xs text-cocoa-500">{formatDateTime(event.createdAt)}</span>
                <span className="font-medium text-cocoa-700">{event.label}</span>
                {event.note ? <span className="block text-xs text-cocoa-500">{event.note}</span> : null}
              </li>
            ))}
          </ol>
        ) : order.resiHistory ? (
          <ol className="mt-4 space-y-2 text-sm text-cocoa-600">
            {order.resiHistory.map((step) => (
              <li key={step.time}>
                <span className="block text-xs text-cocoa-500">
                  {formatDateTime(step.time)}
                </span>
                {step.description}
              </li>
            ))}
          </ol>
        ) : null}
      </div>
    );
  }

  return (
    <ol className="relative space-y-6 border-l border-plum-100 pl-6">
      {ORDER_STATUS_FLOW.map((status, index) => {
        const done = index <= currentIndex;
        const event = eventByStatus.get(status);
        return (
          <li key={status} className="relative">
            <span
              className={`absolute -left-[31px] flex h-5 w-5 items-center justify-center rounded-full border ${
                done
                  ? "border-plum-600 bg-plum-600 text-cream"
                  : "border-mauve bg-cream text-transparent"
              }`}
            >
              <Check aria-hidden="true" size={12} />
            </span>
            <p
              className={`text-sm font-medium ${
                done ? "text-cocoa-800" : "text-cocoa-500"
              }`}
            >
              {ORDER_STATUS_LABEL[status]}
            </p>
            <p className="text-xs text-cocoa-500">{ORDER_STATUS_DESCRIPTION[status]}</p>
            {done && event ? (
              <p className="mt-1 text-xs text-cocoa-500">{formatDateTime(event.createdAt)}</p>
            ) : null}
            {done && event?.note ? (
              <p className="mt-1 text-xs text-cocoa-600">{event.note}</p>
            ) : null}
            {status === "SHIPPED" && done && (event?.resi ?? order.resi) ? (
              <p className="mt-2 text-xs text-cocoa-600">
                Resi {event?.resi ?? order.resi}
                {(event?.courier ?? order.courier)
                  ? ` (${event?.courier ?? order.courier} ${order.courierService ?? ""})`
                  : ""}
              </p>
            ) : null}
          </li>
        );
      })}
      {order.resiHistory ? (
        <li className="text-xs text-cocoa-500">
          <p className="mb-2 font-medium text-cocoa-600">Riwayat Pengiriman</p>
          <ol className="space-y-2">
            {order.resiHistory.map((step) => (
              <li key={step.time}>
                <span className="block">{formatDateTime(step.time)}</span>
                {step.description}
              </li>
            ))}
          </ol>
        </li>
      ) : null}
    </ol>
  );
}
