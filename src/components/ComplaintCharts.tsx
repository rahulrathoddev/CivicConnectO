"use client";

import React from "react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  PieChart,
  Pie,
  Cell,
  Legend,
} from "recharts";
import { CATEGORY_DETAILS, STATUS_STYLES } from "@/lib/constants";
import type { ComplaintCategory } from "@/types";

interface CategoryStat {
  category: string;
  count: number;
}

interface ComplaintChartsProps {
  pending: number;
  inProgress: number;
  resolved: number;
  byCategory: CategoryStat[];
}

export function ComplaintCharts({
  pending,
  inProgress,
  resolved,
  byCategory,
}: ComplaintChartsProps) {
  const statusData = [
    {
      name: "Pending",
      value: pending,
      color: STATUS_STYLES.Pending.chartColor,
    },
    {
      name: "In Progress",
      value: inProgress,
      color: STATUS_STYLES["In Progress"].chartColor,
    },
    {
      name: "Resolved",
      value: resolved,
      color: STATUS_STYLES.Resolved.chartColor,
    },
  ].filter((d) => d.value > 0);

  const categoryData = byCategory.map((item) => {
    const info = CATEGORY_DETAILS[item.category as ComplaintCategory];
    return {
      name: info?.shortName || item.category,
      fullCategory: item.category,
      count: item.count,
      fill: info?.color || "#2563eb",
    };
  });

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      {/* Category Distribution Bar Chart */}
      <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
        <div className="mb-4">
          <h3 className="text-base font-bold text-slate-900">
            Complaints by Category
          </h3>
          <p className="text-xs text-slate-500">
            Volume breakdown across civic infrastructure categories
          </p>
        </div>
        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={categoryData}
              margin={{ top: 10, right: 12, left: -16, bottom: 16 }}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
              <XAxis
                dataKey="name"
                tick={{ fontSize: 11, fill: "#64748b" }}
                interval={0}
                angle={-15}
                textAnchor="end"
                height={48}
              />
              <YAxis
                allowDecimals={false}
                tick={{ fontSize: 11, fill: "#64748b" }}
              />
              <Tooltip
                contentStyle={{
                  borderRadius: "12px",
                  border: "1px solid #e2e8f0",
                  boxShadow: "0 4px 12px rgba(15, 23, 42, 0.08)",
                }}
              />
              <Bar dataKey="count" name="Complaints" radius={[6, 6, 0, 0]}>
                {categoryData.map((entry, idx) => (
                  <Cell key={`cell-${idx}`} fill={entry.fill} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Status Distribution Donut Chart */}
      <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
        <div className="mb-4">
          <h3 className="text-base font-bold text-slate-900">
            Resolution Status Breakdown
          </h3>
          <p className="text-xs text-slate-500">
            Current progress across Pending, In Progress, and Resolved
          </p>
        </div>
        <div className="h-64 w-full flex items-center justify-center">
          {statusData.length === 0 ? (
            <p className="text-sm text-slate-400">
              No complaint data available yet to chart.
            </p>
          ) : (
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={statusData}
                  cx="50%"
                  cy="45%"
                  innerRadius={52}
                  outerRadius={82}
                  paddingAngle={4}
                  dataKey="value"
                >
                  {statusData.map((entry, index) => (
                    <Cell key={`status-cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    borderRadius: "12px",
                    border: "1px solid #e2e8f0",
                    boxShadow: "0 4px 12px rgba(15, 23, 42, 0.08)",
                  }}
                />
                <Legend verticalAlign="bottom" height={32} />
              </PieChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>
    </div>
  );
}
