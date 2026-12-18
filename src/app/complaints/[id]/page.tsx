"use client";

import React, { useState, useEffect, useCallback } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft,
  MapPin,
  Calendar,
  Clock,
  User,
  MessageSquare,
  Loader2,
  AlertCircle,
  CheckCircle2,
  ShieldCheck,
} from "lucide-react";
import { AppShell } from "@/components/AppShell";
import {
  AiBadge,
  CategoryBadge,
  PriorityBadge,
  StatusBadge,
} from "@/components/StatusBadge";
import { COMPLAINT_STATUSES } from "@/lib/constants";
import { useAuth } from "@/context/AuthContext";
import type { ComplaintItem, ComplaintStatus } from "@/types";

export default function ComplaintDetailsPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const { user } = useAuth();

  const [complaint, setComplaint] = useState<ComplaintItem | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Admin inline update state
  const [nextStatus, setNextStatus] = useState<ComplaintStatus>("Pending");
  const [remarksInput, setRemarksInput] = useState("");
  const [updating, setUpdating] = useState(false);
  const [updateMessage, setUpdateMessage] = useState("");

  const loadComplaint = useCallback(async () => {
    if (!id) return;
    setLoading(true);
    setError("");
    try {
      const res = await fetch(`/api/complaints/${id}`, { cache: "no-store" });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to load complaint details.");
      }
      setComplaint(data.complaint);
      setNextStatus(data.complaint.status);
      setRemarksInput(data.complaint.adminRemarks || "");
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to load complaint."
      );
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    loadComplaint();
  }, [loadComplaint]);

  const handleAdminUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!complaint) return;
    setUpdating(true);
    setUpdateMessage("");
    setError("");

    try {
      const res = await fetch(`/api/complaints/${complaint.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          status: nextStatus,
          adminRemarks: remarksInput.trim(),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to update status.");
      }
      setComplaint(data.complaint);
      setUpdateMessage("Status and administrative remarks updated.");
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to update complaint."
      );
    } finally {
      setUpdating(false);
    }
  };

  const backLink = user?.role === "ADMIN" ? "/admin" : "/complaints";

  return (
    <AppShell
      title="Complaint Details"
      subtitle="Full issue breakdown, official status timeline, and administrative remarks"
    >
      <div className="max-w-5xl mx-auto space-y-6">
        <div className="flex items-center justify-between">
          <Link
            href={backLink}
            className="inline-flex items-center gap-2 text-sm font-semibold text-slate-600 hover:text-blue-600 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            {user?.role === "ADMIN"
              ? "Back to Admin Dashboard"
              : "Back to My Complaints"}
          </Link>
        </div>

        {loading ? (
          <div className="flex items-center justify-center py-24 gap-3 text-slate-500">
            <Loader2 className="w-6 h-6 animate-spin text-blue-600" />
            <span className="text-sm font-medium">
              Loading complaint details...
            </span>
          </div>
        ) : error && !complaint ? (
          <div className="bg-white rounded-2xl border border-rose-200 p-8 text-center space-y-3">
            <AlertCircle className="w-8 h-8 text-rose-500 mx-auto" />
            <p className="text-base font-semibold text-rose-700">{error}</p>
            <button
              type="button"
              onClick={() => router.push(backLink)}
              className="px-4 py-2 rounded-xl bg-slate-900 text-white text-sm font-semibold"
            >
              Return
            </button>
          </div>
        ) : complaint ? (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Left / Main Column */}
            <div className="lg:col-span-2 space-y-6">
              <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6 sm:p-8 space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex flex-wrap items-center gap-2">
                    <StatusBadge status={complaint.status} />
                    <PriorityBadge priority={complaint.priority} />
                    {complaint.aiAssisted && <AiBadge />}
                  </div>
                  <span className="text-xs font-mono text-slate-400">
                    ID: {complaint.id.slice(0, 10)}
                  </span>
                </div>

                <div>
                  <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 leading-snug">
                    {complaint.title}
                  </h2>
                  <div className="mt-3">
                    <CategoryBadge category={complaint.category} />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-slate-50 rounded-2xl p-4 border border-slate-200/70 text-sm">
                  <div className="flex items-start gap-2.5">
                    <MapPin className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
                    <div>
                      <p className="text-xs font-semibold text-slate-400 uppercase">
                        Location
                      </p>
                      <p className="font-medium text-slate-800">
                        {complaint.location}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-start gap-2.5">
                    <Calendar className="w-4 h-4 text-teal-600 shrink-0 mt-0.5" />
                    <div>
                      <p className="text-xs font-semibold text-slate-400 uppercase">
                        Submission Date
                      </p>
                      <p className="font-medium text-slate-800">
                        {new Date(complaint.createdAt).toLocaleString()}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-start gap-2.5">
                    <Clock className="w-4 h-4 text-indigo-600 shrink-0 mt-0.5" />
                    <div>
                      <p className="text-xs font-semibold text-slate-400 uppercase">
                        Date Observed
                      </p>
                      <p className="font-medium text-slate-800">
                        {new Date(complaint.incidentDate).toLocaleDateString()}
                      </p>
                    </div>
                  </div>
                  {complaint.user && (
                    <div className="flex items-start gap-2.5">
                      <User className="w-4 h-4 text-slate-500 shrink-0 mt-0.5" />
                      <div>
                        <p className="text-xs font-semibold text-slate-400 uppercase">
                          Reported By
                        </p>
                        <p className="font-medium text-slate-800">
                          {complaint.user.name}
                        </p>
                      </div>
                    </div>
                  )}
                </div>

                <div>
                  <h3 className="text-sm font-bold uppercase tracking-wider text-slate-400 mb-2">
                    Issue Description
                  </h3>
                  <p className="text-sm sm:text-base text-slate-700 leading-relaxed whitespace-pre-line">
                    {complaint.description}
                  </p>
                </div>

                {complaint.imageUrl && (
                  <div>
                    <h3 className="text-sm font-bold uppercase tracking-wider text-slate-400 mb-2">
                      Attached Photo Evidence
                    </h3>
                    <div className="rounded-2xl overflow-hidden border border-slate-200 bg-slate-50">
                      <img
                        src={complaint.imageUrl}
                        alt={complaint.title}
                        className="w-full max-h-96 object-contain"
                      />
                    </div>
                  </div>
                )}

                {/* Admin Remarks Highlight */}
                <div className="rounded-2xl bg-teal-50/70 border border-teal-200 p-5">
                  <div className="flex items-center gap-2 text-teal-800 font-bold text-sm mb-1.5">
                    <MessageSquare className="w-4 h-4 text-teal-600" />
                    Latest Administrative Remarks
                  </div>
                  <p className="text-sm text-teal-900 leading-relaxed">
                    {complaint.adminRemarks
                      ? complaint.adminRemarks
                      : "No official remarks have been posted yet. Municipal staff will review this complaint shortly."}
                  </p>
                </div>
              </div>
            </div>

            {/* Right Column: Status History + Optional Admin Controls */}
            <div className="space-y-6">
              {user?.role === "ADMIN" && (
                <div className="bg-white rounded-3xl border border-blue-200 shadow-sm p-6 space-y-4">
                  <div className="flex items-center gap-2 text-blue-700 font-bold text-sm">
                    <ShieldCheck className="w-5 h-5" />
                    Update Resolution Status
                  </div>

                  {error && (
                    <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-700">
                      {error}
                    </div>
                  )}

                  {updateMessage && (
                    <div className="flex items-center gap-2 p-3 rounded-xl bg-teal-50 border border-teal-200 text-xs text-teal-800 font-medium">
                      <CheckCircle2 className="w-4 h-4 text-teal-600 shrink-0" />
                      {updateMessage}
                    </div>
                  )}

                  <form onSubmit={handleAdminUpdate} className="space-y-3.5">
                    <div>
                      <label className="block text-xs font-semibold text-slate-600 mb-1">
                        Status
                      </label>
                      <select
                        value={nextStatus}
                        onChange={(e) =>
                          setNextStatus(e.target.value as ComplaintStatus)
                        }
                        className="w-full px-3.5 py-2 rounded-xl border border-slate-300 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/30"
                      >
                        {COMPLAINT_STATUSES.map((s) => (
                          <option key={s} value={s}>
                            {s}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-slate-600 mb-1">
                        Administrative Remarks
                      </label>
                      <textarea
                        rows={3}
                        value={remarksInput}
                        onChange={(e) => setRemarksInput(e.target.value)}
                        placeholder="Add inspection notes, crew assignment, or resolution details..."
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/30"
                      />
                    </div>

                    <button
                      type="submit"
                      disabled={updating}
                      className="w-full py-2.5 px-4 rounded-xl text-sm font-semibold text-white bg-gradient-to-r from-blue-600 to-teal-600 hover:from-blue-700 hover:to-teal-700 disabled:opacity-60 transition-all"
                    >
                      {updating ? "Saving Update..." : "Save Update"}
                    </button>
                  </form>
                </div>
              )}

              {/* Status Update History Timeline */}
              <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6">
                <h3 className="text-base font-bold text-slate-900 mb-4">
                  Status Update History
                </h3>

                {!complaint.statusHistory ||
                complaint.statusHistory.length === 0 ? (
                  <p className="text-sm text-slate-500">
                    No status updates recorded yet.
                  </p>
                ) : (
                  <div className="relative pl-5 space-y-5 before:content-[''] before:absolute before:left-[7px] before:top-2 before:bottom-2 before:w-0.5 before:bg-slate-200">
                    {complaint.statusHistory.map((item) => {
                      const dotColor =
                        item.status === "Resolved"
                          ? "bg-teal-500 ring-teal-100"
                          : item.status === "In Progress"
                          ? "bg-blue-500 ring-blue-100"
                          : "bg-amber-500 ring-amber-100";

                      return (
                        <div key={item.id} className="relative">
                          <span
                            className={`absolute -left-5 top-1.5 w-3.5 h-3.5 rounded-full ring-4 ${dotColor}`}
                          />
                          <div className="space-y-1">
                            <div className="flex items-center justify-between gap-2">
                              <span className="text-xs font-bold text-slate-900">
                                {item.status}
                              </span>
                              <span className="text-[11px] text-slate-400">
                                {new Date(item.createdAt).toLocaleDateString()}
                              </span>
                            </div>
                            {item.remarks && (
                              <p className="text-xs text-slate-600 leading-relaxed">
                                {item.remarks}
                              </p>
                            )}
                            <p className="text-[11px] text-slate-400">
                              Updated by {item.updatedBy}
                            </p>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          </div>
        ) : null}
      </div>
    </AppShell>
  );
}
