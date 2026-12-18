import Link from "next/link";
import { MapPin, Calendar, ArrowUpRight, MessageSquare } from "lucide-react";
import {
  AiBadge,
  CategoryBadge,
  PriorityBadge,
  StatusBadge,
} from "./StatusBadge";
import type { ComplaintItem } from "@/types";

export function ComplaintCard({ complaint }: { complaint: ComplaintItem }) {
  const formattedDate = new Date(complaint.createdAt).toLocaleDateString(
    "en-US",
    {
      month: "short",
      day: "numeric",
      year: "numeric",
    }
  );

  return (
    <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm hover:shadow-md hover:border-blue-200 transition-all flex flex-col justify-between gap-4">
      <div>
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
          <StatusBadge status={complaint.status} />
          <div className="flex items-center gap-1.5">
            {complaint.aiAssisted && <AiBadge />}
            <PriorityBadge priority={complaint.priority} />
          </div>
        </div>

        <Link
          href={`/complaints/${complaint.id}`}
          className="group block mb-2"
        >
          <h3 className="text-base font-bold text-slate-900 group-hover:text-blue-600 transition-colors line-clamp-2">
            {complaint.title}
          </h3>
        </Link>

        <div className="mb-3">
          <CategoryBadge category={complaint.category} />
        </div>

        <p className="text-sm text-slate-600 line-clamp-2 leading-relaxed">
          {complaint.description}
        </p>
      </div>

      <div className="pt-3 border-t border-slate-100 space-y-2">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
          <span className="inline-flex items-center gap-1 truncate max-w-[65%]">
            <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
            <span className="truncate">{complaint.location}</span>
          </span>
          <span className="inline-flex items-center gap-1 shrink-0">
            <Calendar className="w-3.5 h-3.5 text-slate-400" />
            {formattedDate}
          </span>
        </div>

        {complaint.adminRemarks && (
          <div className="flex items-start gap-1.5 bg-teal-50/70 border border-teal-100 rounded-lg px-2.5 py-1.5 text-xs text-teal-800">
            <MessageSquare className="w-3.5 h-3.5 text-teal-600 shrink-0 mt-0.5" />
            <span className="line-clamp-1">{complaint.adminRemarks}</span>
          </div>
        )}

        <Link
          href={`/complaints/${complaint.id}`}
          className="inline-flex items-center gap-1 text-xs font-semibold text-blue-600 hover:text-blue-700 pt-1"
        >
          View Details
          <ArrowUpRight className="w-3.5 h-3.5" />
        </Link>
      </div>
    </div>
  );
}
