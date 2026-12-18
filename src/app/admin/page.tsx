"use client";

import React, { useState, useEffect, useCallback, useRef, Suspense } from "react";
import Link from "next/link";
import { useSearchParams, useRouter } from "next/navigation";
import {
  FileText,
  Clock,
  Wrench,
  CheckCircle2,
  Search,
  Trash2,
  Edit3,
  Eye,
  Users,
  ShieldCheck,
  Loader2,
  X,
  AlertTriangle,
} from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { ComplaintCharts } from "@/components/ComplaintCharts";
import {
  AiBadge,
  CategoryBadge,
  PriorityBadge,
  StatusBadge,
} from "@/components/StatusBadge";
import {
  CATEGORY_DETAILS,
  COMPLAINT_CATEGORIES,
  COMPLAINT_STATUSES,
  PRIORITY_LEVELS,
} from "@/lib/constants";
import type {
  ComplaintCategory,
  ComplaintItem,
  ComplaintStatus,
} from "@/types";

interface AdminUserRow {
  id: string;
  name: string;
  email: string;
  role: string;
  createdAt: string;
  _count: { complaints: number };
}

interface AdminStats {
  total: number;
  pending: number;
  inProgress: number;
  resolved: number;
  byCategory: { category: string; count: number }[];
}

function AdminDashboardContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const tabParam = searchParams.get("tab");
  const activeTab: "overview" | "complaints" | "users" =
    tabParam === "complaints"
      ? "complaints"
      : tabParam === "users"
      ? "users"
      : "overview";

  const [complaints, setComplaints] = useState<ComplaintItem[]>([]);
  const [stats, setStats] = useState<AdminStats>({
    total: 0,
    pending: 0,
    inProgress: 0,
    resolved: 0,
    byCategory: [],
  });
  const [users, setUsers] = useState<AdminUserRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const hasInitializedRef = useRef(false);

  // Filters
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("All");
  const [statusFilter, setStatusFilter] = useState("All");
  const [priorityFilter, setPriorityFilter] = useState("All");

  // Edit Modal state
  const [editingComplaint, setEditingComplaint] =
    useState<ComplaintItem | null>(null);
  const [editStatus, setEditStatus] = useState<ComplaintStatus>("Pending");
  const [editRemarks, setEditRemarks] = useState("");
  const [savingEdit, setSavingEdit] = useState(false);

  // Delete Modal state
  const [deletingComplaint, setDeletingComplaint] =
    useState<ComplaintItem | null>(null);
  const [deleting, setDeleting] = useState(false);

  const loadComplaints = useCallback(async () => {
    try {
      const params = new URLSearchParams({ scope: "all" });
      if (search.trim()) params.set("search", search.trim());
      if (categoryFilter !== "All") params.set("category", categoryFilter);
      if (statusFilter !== "All") params.set("status", statusFilter);
      if (priorityFilter !== "All") params.set("priority", priorityFilter);

      const res = await fetch(`/api/complaints?${params.toString()}`, {
        cache: "no-store",
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to fetch complaints.");
      setComplaints(data.complaints || []);
      if (data.stats) setStats(data.stats);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load data.");
    }
  }, [search, categoryFilter, statusFilter, priorityFilter]);

  const loadUsers = useCallback(async () => {
    try {
      const res = await fetch("/api/admin/users", { cache: "no-store" });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to fetch users.");
      setUsers(data.users || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load users.");
    }
  }, []);

  useEffect(() => {
    if (!hasInitializedRef.current) {
      hasInitializedRef.current = true;
      let active = true;
      async function init() {
        setLoading(true);
        await Promise.all([loadComplaints(), loadUsers()]);
        if (active) setLoading(false);
      }
      init();
      return () => {
        active = false;
      };
    }

    const timer = setTimeout(() => {
      loadComplaints();
    }, 180);
    return () => clearTimeout(timer);
  }, [loadComplaints, loadUsers]);

  const setTab = (tab: "overview" | "complaints" | "users") => {
    if (tab === "overview") {
      router.push("/admin");
    } else {
      router.push(`/admin?tab=${tab}`);
    }
  };

  const openEditModal = (c: ComplaintItem) => {
    setEditingComplaint(c);
    setEditStatus(c.status);
    setEditRemarks(c.adminRemarks || "");
  };

  const handleSaveUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingComplaint) return;
    setSavingEdit(true);
    try {
      const res = await fetch(`/api/complaints/${editingComplaint.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          status: editStatus,
          adminRemarks: editRemarks.trim(),
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Update failed.");
      setEditingComplaint(null);
      await loadComplaints();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to update.");
    } finally {
      setSavingEdit(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deletingComplaint) return;
    setDeleting(true);
    try {
      const res = await fetch(`/api/complaints/${deletingComplaint.id}`, {
        method: "DELETE",
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Delete failed.");
      setDeletingComplaint(null);
      await Promise.all([loadComplaints(), loadUsers()]);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to delete.");
    } finally {
      setDeleting(false);
    }
  };

  const statCards = [
    {
      label: "Total Complaints",
      value: stats.total,
      icon: FileText,
      iconBg: "bg-blue-50 text-blue-600",
    },
    {
      label: "Pending",
      value: stats.pending,
      icon: Clock,
      iconBg: "bg-amber-50 text-amber-600",
    },
    {
      label: "In Progress",
      value: stats.inProgress,
      icon: Wrench,
      iconBg: "bg-indigo-50 text-indigo-600",
    },
    {
      label: "Resolved",
      value: stats.resolved,
      icon: CheckCircle2,
      iconBg: "bg-teal-50 text-teal-600",
    },
  ];

  return (
    <AppShell
      requiredRole="ADMIN"
      title="Administrator Command Center"
      subtitle="Monitor citywide civic complaints, update resolution statuses, and manage users"
    >
      <div className="space-y-6">
        {/* Top Tab Navigation */}
        <div className="flex flex-wrap items-center justify-between gap-4 bg-white rounded-2xl border border-slate-200 p-2 shadow-sm">
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => setTab("overview")}
              className={`px-4 py-2 rounded-xl text-sm font-semibold transition-colors ${
                activeTab === "overview"
                  ? "bg-blue-600 text-white shadow-sm"
                  : "text-slate-600 hover:bg-slate-100"
              }`}
            >
              Overview & Analytics
            </button>
            <button
              type="button"
              onClick={() => setTab("complaints")}
              className={`px-4 py-2 rounded-xl text-sm font-semibold transition-colors ${
                activeTab === "complaints"
                  ? "bg-blue-600 text-white shadow-sm"
                  : "text-slate-600 hover:bg-slate-100"
              }`}
            >
              All Complaints ({stats.total})
            </button>
            <button
              type="button"
              onClick={() => setTab("users")}
              className={`px-4 py-2 rounded-xl text-sm font-semibold transition-colors ${
                activeTab === "users"
                  ? "bg-blue-600 text-white shadow-sm"
                  : "text-slate-600 hover:bg-slate-100"
              }`}
            >
              Registered Users ({users.length})
            </button>
          </div>
          <span className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-teal-50 text-teal-700 text-xs font-semibold">
            <ShieldCheck className="w-3.5 h-3.5" />
            Protected Admin View
          </span>
        </div>

        {error && (
          <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-700 text-sm">
            {error}
          </div>
        )}

        {loading ? (
          <div className="flex items-center justify-center py-20 gap-3 text-slate-500">
            <Loader2 className="w-6 h-6 animate-spin text-blue-600" />
            <span className="text-sm font-medium">
              Loading administrator workspace...
            </span>
          </div>
        ) : (
          <>
            {/* OVERVIEW TAB */}
            {activeTab === "overview" && (
              <div className="space-y-6">
                {/* Summary KPI Cards */}
                <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
                  {statCards.map((card) => {
                    const Icon = card.icon;
                    return (
                      <div
                        key={card.label}
                        className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm flex items-center justify-between"
                      >
                        <div>
                          <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                            {card.label}
                          </p>
                          <p className="text-3xl font-extrabold text-slate-900 mt-1.5">
                            {card.value}
                          </p>
                        </div>
                        <div
                          className={`w-12 h-12 rounded-2xl ${card.iconBg} flex items-center justify-center`}
                        >
                          <Icon className="w-6 h-6" />
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Category-wise Statistics Grid */}
                <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
                  <h3 className="text-base font-bold text-slate-900 mb-4">
                    Category-Wise Complaint Volume
                  </h3>
                  <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
                    {stats.byCategory.map((item) => {
                      const info =
                        CATEGORY_DETAILS[item.category as ComplaintCategory];
                      return (
                        <div
                          key={item.category}
                          className="rounded-xl border border-slate-200/80 bg-slate-50/80 p-3.5"
                        >
                          <p className="text-xs font-semibold text-slate-600 line-clamp-1">
                            {info?.shortName || item.category}
                          </p>
                          <p className="text-2xl font-extrabold text-slate-900 mt-1">
                            {item.count}
                          </p>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Charts */}
                <ComplaintCharts
                  pending={stats.pending}
                  inProgress={stats.inProgress}
                  resolved={stats.resolved}
                  byCategory={stats.byCategory}
                />

                {/* Recent Complaints Quick Action Table */}
                <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
                  <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
                    <div>
                      <h3 className="text-base font-bold text-slate-900">
                        Recent Complaints
                      </h3>
                      <p className="text-xs text-slate-500">
                        Latest submissions requiring triage or follow-up
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setTab("complaints")}
                      className="text-sm font-semibold text-blue-600 hover:text-blue-700"
                    >
                      Manage All →
                    </button>
                  </div>
                  <ComplaintsAdminTable
                    complaints={complaints.slice(0, 5)}
                    onEdit={openEditModal}
                    onDelete={setDeletingComplaint}
                  />
                </div>
              </div>
            )}

            {/* ALL COMPLAINTS TAB */}
            {activeTab === "complaints" && (
              <div className="space-y-5">
                <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm flex flex-col lg:flex-row gap-3">
                  <div className="relative flex-1">
                    <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={search}
                      onChange={(e) => setSearch(e.target.value)}
                      placeholder="Search complaints by title, location, or description..."
                      className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/30"
                    />
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <select
                      value={categoryFilter}
                      onChange={(e) => setCategoryFilter(e.target.value)}
                      className="px-3 py-2.5 rounded-xl border border-slate-200 bg-white text-sm text-slate-700"
                    >
                      <option value="All">All Categories</option>
                      {COMPLAINT_CATEGORIES.map((cat) => (
                        <option key={cat} value={cat}>
                          {cat}
                        </option>
                      ))}
                    </select>
                    <select
                      value={statusFilter}
                      onChange={(e) => setStatusFilter(e.target.value)}
                      className="px-3 py-2.5 rounded-xl border border-slate-200 bg-white text-sm text-slate-700"
                    >
                      <option value="All">All Statuses</option>
                      {COMPLAINT_STATUSES.map((st) => (
                        <option key={st} value={st}>
                          {st}
                        </option>
                      ))}
                    </select>
                    <select
                      value={priorityFilter}
                      onChange={(e) => setPriorityFilter(e.target.value)}
                      className="px-3 py-2.5 rounded-xl border border-slate-200 bg-white text-sm text-slate-700"
                    >
                      <option value="All">All Priorities</option>
                      {PRIORITY_LEVELS.map((p) => (
                        <option key={p} value={p}>
                          {p}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
                  {complaints.length === 0 ? (
                    <div className="p-12 text-center text-sm text-slate-500">
                      No complaints match your current filters.
                    </div>
                  ) : (
                    <ComplaintsAdminTable
                      complaints={complaints}
                      onEdit={openEditModal}
                      onDelete={setDeletingComplaint}
                    />
                  )}
                </div>
              </div>
            )}

            {/* REGISTERED USERS TAB */}
            {activeTab === "users" && (
              <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
                <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Users className="w-5 h-5 text-blue-600" />
                    <h3 className="text-base font-bold text-slate-900">
                      Registered Citizens & Administrators
                    </h3>
                  </div>
                  <span className="text-xs font-semibold text-slate-500">
                    Total: {users.length}
                  </span>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="border-b border-slate-200 bg-slate-50/80 text-xs font-semibold uppercase tracking-wider text-slate-500">
                        <th className="py-3.5 px-5">Name</th>
                        <th className="py-3.5 px-4">Email</th>
                        <th className="py-3.5 px-4">Role</th>
                        <th className="py-3.5 px-4">Complaints Submitted</th>
                        <th className="py-3.5 px-5">Joined Date</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 text-sm">
                      {users.map((u) => (
                        <tr key={u.id} className="hover:bg-slate-50/70">
                          <td className="py-3.5 px-5 font-semibold text-slate-900">
                            {u.name}
                          </td>
                          <td className="py-3.5 px-4 text-slate-600">
                            {u.email}
                          </td>
                          <td className="py-3.5 px-4">
                            <span
                              className={`inline-flex px-2.5 py-0.5 rounded-full text-xs font-semibold border ${
                                u.role === "ADMIN"
                                  ? "bg-teal-50 text-teal-700 border-teal-200"
                                  : "bg-blue-50 text-blue-700 border-blue-200"
                              }`}
                            >
                              {u.role}
                            </span>
                          </td>
                          <td className="py-3.5 px-4 font-semibold text-slate-700">
                            {u._count.complaints}
                          </td>
                          <td className="py-3.5 px-5 text-xs text-slate-500">
                            {new Date(u.createdAt).toLocaleDateString()}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </>
        )}
      </div>

      {/* Edit Status & Remarks Modal */}
      {editingComplaint && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm">
          <div className="bg-white rounded-3xl border border-slate-200 shadow-xl max-w-lg w-full p-6 space-y-5">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h3 className="text-lg font-bold text-slate-900">
                  Update Complaint Status
                </h3>
                <p className="text-xs text-slate-500 mt-0.5 line-clamp-1">
                  {editingComplaint.title}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setEditingComplaint(null)}
                className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveUpdate} className="space-y-4">
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1.5">
                  Resolution Status
                </label>
                <select
                  value={editStatus}
                  onChange={(e) =>
                    setEditStatus(e.target.value as ComplaintStatus)
                  }
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-300 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/30"
                >
                  {COMPLAINT_STATUSES.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1.5">
                  Administrative Remarks
                </label>
                <textarea
                  rows={4}
                  value={editRemarks}
                  onChange={(e) => setEditRemarks(e.target.value)}
                  placeholder="Enter inspection findings, crew dispatch notes, or completion summary..."
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/30"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setEditingComplaint(null)}
                  className="px-4 py-2 rounded-xl border border-slate-200 text-sm font-semibold text-slate-600 hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={savingEdit}
                  className="px-5 py-2 rounded-xl text-sm font-semibold text-white bg-gradient-to-r from-blue-600 to-teal-600 hover:from-blue-700 hover:to-teal-700 disabled:opacity-60"
                >
                  {savingEdit ? "Saving..." : "Save Changes"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deletingComplaint && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm">
          <div className="bg-white rounded-3xl border border-slate-200 shadow-xl max-w-md w-full p-6 space-y-4">
            <div className="flex items-center gap-3 text-rose-600">
              <div className="w-10 h-10 rounded-full bg-rose-50 flex items-center justify-center shrink-0">
                <AlertTriangle className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-slate-900">
                  Delete Complaint?
                </h3>
                <p className="text-xs text-slate-500">
                  This action permanently removes the record from SQLite.
                </p>
              </div>
            </div>
            <p className="text-sm text-slate-600 bg-slate-50 rounded-xl p-3 border border-slate-200">
              &ldquo;{deletingComplaint.title}&rdquo;
            </p>
            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setDeletingComplaint(null)}
                className="px-4 py-2 rounded-xl border border-slate-200 text-sm font-semibold text-slate-600 hover:bg-slate-50"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmDelete}
                disabled={deleting}
                className="px-4 py-2 rounded-xl text-sm font-semibold text-white bg-rose-600 hover:bg-rose-700 disabled:opacity-60"
              >
                {deleting ? "Deleting..." : "Delete Complaint"}
              </button>
            </div>
          </div>
        </div>
      )}
    </AppShell>
  );
}

function ComplaintsAdminTable({
  complaints,
  onEdit,
  onDelete,
}: {
  complaints: ComplaintItem[];
  onEdit: (c: ComplaintItem) => void;
  onDelete: (c: ComplaintItem) => void;
}) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-left border-collapse">
        <thead>
          <tr className="border-b border-slate-200 bg-slate-50/80 text-xs font-semibold uppercase tracking-wider text-slate-500">
            <th className="py-3.5 px-5">Complaint & Citizen</th>
            <th className="py-3.5 px-4">Category</th>
            <th className="py-3.5 px-4">Priority</th>
            <th className="py-3.5 px-4">Status</th>
            <th className="py-3.5 px-4">Date</th>
            <th className="py-3.5 px-5 text-right">Actions</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100 text-sm">
          {complaints.map((c) => (
            <tr key={c.id} className="hover:bg-slate-50/70">
              <td className="py-4 px-5 max-w-xs">
                <div className="flex items-center gap-2">
                  <Link
                    href={`/complaints/${c.id}`}
                    className="font-semibold text-slate-900 hover:text-blue-600 truncate"
                  >
                    {c.title}
                  </Link>
                  {c.aiAssisted && <AiBadge />}
                </div>
                <p className="text-xs text-slate-500 mt-0.5 truncate">
                  {c.user?.name || "Citizen"} • {c.location}
                </p>
              </td>
              <td className="py-4 px-4 whitespace-nowrap">
                <CategoryBadge category={c.category} />
              </td>
              <td className="py-4 px-4 whitespace-nowrap">
                <PriorityBadge priority={c.priority} />
              </td>
              <td className="py-4 px-4 whitespace-nowrap">
                <StatusBadge status={c.status} />
              </td>
              <td className="py-4 px-4 whitespace-nowrap text-xs text-slate-500">
                {new Date(c.createdAt).toLocaleDateString()}
              </td>
              <td className="py-4 px-5 text-right whitespace-nowrap">
                <div className="inline-flex items-center gap-1.5">
                  <Link
                    href={`/complaints/${c.id}`}
                    className="p-2 rounded-lg text-slate-500 hover:text-blue-600 hover:bg-blue-50 transition-colors"
                    title="View details"
                  >
                    <Eye className="w-4 h-4" />
                  </Link>
                  <button
                    type="button"
                    onClick={() => onEdit(c)}
                    className="p-2 rounded-lg text-slate-500 hover:text-teal-600 hover:bg-teal-50 transition-colors"
                    title="Update status & remarks"
                  >
                    <Edit3 className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onDelete(c)}
                    className="p-2 rounded-lg text-slate-500 hover:text-rose-600 hover:bg-rose-50 transition-colors"
                    title="Delete complaint"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default function AdminDashboardPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center bg-slate-50">
          <Loader2 className="w-8 h-8 text-blue-600 animate-spin" />
        </div>
      }
    >
      <AdminDashboardContent />
    </Suspense>
  );
}
