import type {
  ComplaintCategory,
  ComplaintPriority,
  ComplaintStatus,
} from "@/types";

export const COMPLAINT_CATEGORIES: readonly ComplaintCategory[] = [
  "Road and pothole problems",
  "Garbage management",
  "Water supply issues",
  "Drainage problems",
  "Streetlight problems",
  "Other civic issues",
] as const;

export const PRIORITY_LEVELS: readonly ComplaintPriority[] = [
  "Low",
  "Medium",
  "High",
] as const;

export const COMPLAINT_STATUSES: readonly ComplaintStatus[] = [
  "Pending",
  "In Progress",
  "Resolved",
] as const;

export const CATEGORY_DETAILS: Record<
  ComplaintCategory,
  { shortName: string; description: string; color: string; badgeClass: string }
> = {
  "Road and pothole problems": {
    shortName: "Roads & Potholes",
    description:
      "Damaged roads, deep potholes, broken sidewalks, and unsafe traffic surfaces.",
    color: "#2563eb",
    badgeClass: "bg-blue-50 text-blue-700 border-blue-200",
  },
  "Garbage management": {
    shortName: "Garbage",
    description:
      "Overflowing bins, uncollected household waste, illegal dumping, and street litter.",
    color: "#0d9488",
    badgeClass: "bg-teal-50 text-teal-700 border-teal-200",
  },
  "Water supply issues": {
    shortName: "Water Supply",
    description:
      "Pipe bursts, low water pressure, contaminated supply, and irregular schedules.",
    color: "#0284c7",
    badgeClass: "bg-sky-50 text-sky-700 border-sky-200",
  },
  "Drainage problems": {
    shortName: "Drainage",
    description:
      "Blocked storm drains, waterlogging, sewage overflow, and open manholes.",
    color: "#4f46e5",
    badgeClass: "bg-indigo-50 text-indigo-700 border-indigo-200",
  },
  "Streetlight problems": {
    shortName: "Streetlights",
    description:
      "Non-functional street lamps, flickering lights, damaged poles, and dark stretches.",
    color: "#d97706",
    badgeClass: "bg-amber-50 text-amber-700 border-amber-200",
  },
  "Other civic issues": {
    shortName: "Other Issues",
    description:
      "Public park upkeep, stray hazards, noise violations, and general municipal needs.",
    color: "#64748b",
    badgeClass: "bg-slate-100 text-slate-700 border-slate-200",
  },
};

export const STATUS_STYLES: Record<
  ComplaintStatus,
  { badge: string; dot: string; chartColor: string }
> = {
  Pending: {
    badge: "bg-amber-50 text-amber-700 border-amber-200",
    dot: "bg-amber-500",
    chartColor: "#f59e0b",
  },
  "In Progress": {
    badge: "bg-blue-50 text-blue-700 border-blue-200",
    dot: "bg-blue-500",
    chartColor: "#2563eb",
  },
  Resolved: {
    badge: "bg-teal-50 text-teal-700 border-teal-200",
    dot: "bg-teal-500",
    chartColor: "#0d9488",
  },
};

export const PRIORITY_STYLES: Record<ComplaintPriority, string> = {
  Low: "bg-slate-100 text-slate-700 border-slate-200",
  Medium: "bg-amber-50 text-amber-700 border-amber-200",
  High: "bg-rose-50 text-rose-700 border-rose-200",
};
