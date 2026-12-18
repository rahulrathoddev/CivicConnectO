import {
  Clock,
  Wrench,
  CheckCircle2,
  AlertTriangle,
  Sparkles,
} from "lucide-react";
import {
  CATEGORY_DETAILS,
  PRIORITY_STYLES,
  STATUS_STYLES,
} from "@/lib/constants";
import type {
  ComplaintCategory,
  ComplaintPriority,
  ComplaintStatus,
} from "@/types";

export function StatusBadge({ status }: { status: ComplaintStatus }) {
  const style = STATUS_STYLES[status] || STATUS_STYLES.Pending;

  const Icon =
    status === "Resolved"
      ? CheckCircle2
      : status === "In Progress"
      ? Wrench
      : Clock;

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold border ${style.badge}`}
    >
      <Icon className="w-3.5 h-3.5" />
      {status}
    </span>
  );
}

export function PriorityBadge({ priority }: { priority: ComplaintPriority }) {
  const style = PRIORITY_STYLES[priority] || PRIORITY_STYLES.Medium;

  return (
    <span
      className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md text-xs font-semibold border ${style}`}
    >
      {priority === "High" && <AlertTriangle className="w-3 h-3" />}
      {priority} Priority
    </span>
  );
}

export function CategoryBadge({ category }: { category: ComplaintCategory }) {
  const info =
    CATEGORY_DETAILS[category] || CATEGORY_DETAILS["Other civic issues"];

  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-md text-xs font-medium border ${info.badgeClass}`}
    >
      {category}
    </span>
  );
}

export function AiBadge() {
  return (
    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold bg-gradient-to-r from-blue-50 to-teal-50 text-blue-700 border border-blue-200">
      <Sparkles className="w-3 h-3 text-teal-600" />
      AI Enhanced
    </span>
  );
}
