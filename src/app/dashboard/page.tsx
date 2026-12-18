"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import {
  FileText,
  Clock,
  Wrench,
  CheckCircle2,
  PlusCircle,
  ArrowRight,
  Loader2,
  Sparkles,
} from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { ComplaintCharts } from "@/components/ComplaintCharts";
import { ComplaintCard } from "@/components/ComplaintCard";
import { useAuth } from "@/context/AuthContext";
import type { ComplaintItem } from "@/types";

interface DashboardStats {
  total: number;
  pending: number;
  inProgress: number;
  resolved: number;
  byCategory: { category: string; count: number }[];
}

export default function CitizenDashboardPage() {
  const { user } = useAuth();
  const [complaints, setComplaints] = useState<ComplaintItem[]>([]);
  const [stats, setStats] = useState<DashboardStats>({
    total: 0,
    pending: 0,
    inProgress: 0,
    resolved: 0,
    byCategory: [],
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    async function loadDashboard() {
      try {
        const res = await fetch("/api/complaints?scope=mine", {
          cache: "no-store",
        });
        const data = await res.json();
        if (!res.ok) {
          throw new Error(data.error || "Failed to load dashboard.");
        }
        if (active) {
          setComplaints(data.complaints || []);
          setStats(
            data.stats || {
              total: 0,
              pending: 0,
              inProgress: 0,
              resolved: 0,
              byCategory: [],
            }
          );
        }
      } catch (err) {
        if (active) {
          setError(
            err instanceof Error ? err.message : "Failed to load dashboard."
          );
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }
    loadDashboard();
    return () => {
      active = false;
    };
  }, []);

  const statCards = [
    {
      label: "Total Complaints",
      value: stats.total,
      icon: FileText,
      iconBg: "bg-blue-50 text-blue-600",
      border: "border-slate-200",
    },
    {
      label: "Pending Review",
      value: stats.pending,
      icon: Clock,
      iconBg: "bg-amber-50 text-amber-600",
      border: "border-amber-200/70",
    },
    {
      label: "In Progress",
      value: stats.inProgress,
      icon: Wrench,
      iconBg: "bg-indigo-50 text-indigo-600",
      border: "border-blue-200/70",
    },
    {
      label: "Resolved Issues",
      value: stats.resolved,
      icon: CheckCircle2,
      iconBg: "bg-teal-50 text-teal-600",
      border: "border-teal-200/70",
    },
  ];

  const recentComplaints = complaints.slice(0, 4);

  return (
    <AppShell
      requiredRole="CITIZEN"
      title={`Welcome, ${user?.name || "Citizen"}`}
      subtitle="Monitor your submitted neighborhood reports and resolution progress"
    >
      {loading ? (
        <div className="flex items-center justify-center py-20 gap-3 text-slate-500">
          <Loader2 className="w-6 h-6 animate-spin text-blue-600" />
          <span className="text-sm font-medium">
            Loading your dashboard analytics...
          </span>
        </div>
      ) : error ? (
        <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-700 text-sm">
          {error}
        </div>
      ) : (
        <div className="space-y-8">
          {/* Quick Action Banner */}
          <div className="rounded-2xl bg-gradient-to-r from-blue-600 to-teal-600 p-6 sm:p-7 text-white shadow-md flex flex-col sm:flex-row sm:items-center justify-between gap-5">
            <div className="space-y-1.5">
              <div className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-teal-100">
                <Sparkles className="w-3.5 h-3.5" />
                AI-Assisted Reporting
              </div>
              <h2 className="text-xl sm:text-2xl font-bold">
                Spotted an issue in your community?
              </h2>
              <p className="text-sm text-blue-100 max-w-xl">
                Submit a report in seconds and use our Gemini AI Complaint Assistant to categorize and structure it clearly.
              </p>
            </div>
            <Link
              href="/report"
              className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-white text-blue-700 font-bold text-sm hover:bg-blue-50 transition-colors shadow-sm shrink-0"
            >
              <PlusCircle className="w-4 h-4" />
              Report New Issue
            </Link>
          </div>

          {/* Stat Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
            {statCards.map((card) => {
              const Icon = card.icon;
              return (
                <div
                  key={card.label}
                  className={`bg-white rounded-2xl border ${card.border} p-5 shadow-sm flex items-center justify-between`}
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

          {/* Charts */}
          <ComplaintCharts
            pending={stats.pending}
            inProgress={stats.inProgress}
            resolved={stats.resolved}
            byCategory={stats.byCategory}
          />

          {/* Recent Complaints */}
          <section className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-lg font-bold text-slate-900">
                  Recent Complaints
                </h2>
                <p className="text-xs text-slate-500">
                  Your latest civic issue submissions and updates
                </p>
              </div>
              <Link
                href="/complaints"
                className="inline-flex items-center gap-1 text-sm font-semibold text-blue-600 hover:text-blue-700"
              >
                View All
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>

            {recentComplaints.length === 0 ? (
              <div className="bg-white rounded-2xl border border-dashed border-slate-300 p-10 text-center space-y-3">
                <p className="text-base font-semibold text-slate-700">
                  You haven&apos;t submitted any complaints yet.
                </p>
                <p className="text-sm text-slate-500 max-w-md mx-auto">
                  Start by reporting a road, garbage, water, drainage, or streetlight issue in your area.
                </p>
                <Link
                  href="/report"
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-blue-600 text-white text-sm font-semibold hover:bg-blue-700 transition-colors"
                >
                  <PlusCircle className="w-4 h-4" />
                  Report Your First Issue
                </Link>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                {recentComplaints.map((complaint) => (
                  <ComplaintCard key={complaint.id} complaint={complaint} />
                ))}
              </div>
            )}
          </section>
        </div>
      )}
    </AppShell>
  );
}
