"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import {
  Sparkles,
  Upload,
  X,
  AlertCircle,
  CheckCircle2,
  Loader2,
  MapPin,
  Calendar,
  Send,
} from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { COMPLAINT_CATEGORIES, PRIORITY_LEVELS } from "@/lib/constants";
import type {
  AiImproveResponse,
  ComplaintCategory,
  ComplaintPriority,
} from "@/types";

export default function ReportIssuePage() {
  const router = useRouter();
  const todayStr = new Date().toISOString().split("T")[0];

  const [title, setTitle] = useState("");
  const [category, setCategory] = useState<ComplaintCategory>(
    COMPLAINT_CATEGORIES[0]
  );
  const [location, setLocation] = useState("");
  const [description, setDescription] = useState("");
  const [incidentDate, setIncidentDate] = useState(todayStr);
  const [priority, setPriority] = useState<ComplaintPriority>("Medium");
  const [imageUrl, setImageUrl] = useState<string>("");
  const [imageName, setImageName] = useState<string>("");
  const [aiAssisted, setAiAssisted] = useState(false);
  const [aiNote, setAiNote] = useState<string>("");

  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState("");
  const [aiError, setAiError] = useState("");
  const [aiLoading, setAiLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormError("");
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setFormError("Please upload a valid image file (PNG, JPG, WEBP).");
      return;
    }

    if (file.size > 2.5 * 1024 * 1024) {
      setFormError("Image size must be under 2.5 MB.");
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        setImageUrl(reader.result);
        setImageName(file.name);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleImproveWithAI = async () => {
    setAiError("");
    setAiNote("");

    if (description.trim().length < 10) {
      setAiError(
        "Please write at least 10 characters in the description first so the AI Complaint Assistant can understand the issue."
      );
      return;
    }

    setAiLoading(true);
    try {
      const res = await fetch("/api/ai/improve", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          description: description.trim(),
          location: location.trim(),
          title: title.trim(),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "AI Complaint Assistant failed.");
      }

      const aiResult = data as AiImproveResponse;
      setTitle(aiResult.title);
      setCategory(aiResult.category);
      setDescription(aiResult.description);
      setPriority(aiResult.priority);
      setAiAssisted(true);
      setAiNote(
        aiResult.summaryNote ||
          `AI categorized this under "${aiResult.category}" with ${aiResult.priority} priority.`
      );
      setFieldErrors({});
    } catch (err) {
      setAiError(
        err instanceof Error
          ? err.message
          : "Unable to connect to Gemini AI right now."
      );
    } finally {
      setAiLoading(false);
    }
  };

  const validateForm = (): boolean => {
    const errors: Record<string, string> = {};
    if (title.trim().length < 5) {
      errors.title = "Complaint title must be at least 5 characters.";
    }
    if (!location.trim() || location.trim().length < 3) {
      errors.location = "Please provide the street name, ward, or landmark.";
    }
    if (description.trim().length < 15) {
      errors.description =
        "Detailed description must be at least 15 characters.";
    }
    if (!incidentDate) {
      errors.incidentDate = "Please select a valid date.";
    }
    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError("");

    if (!validateForm()) {
      setFormError("Please fix the highlighted fields below before submitting.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/complaints", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: title.trim(),
          category,
          location: location.trim(),
          description: description.trim(),
          incidentDate,
          priority,
          imageUrl: imageUrl || null,
          aiAssisted,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to submit complaint.");
      }

      router.push(`/complaints/${data.complaint.id}`);
    } catch (err) {
      setFormError(
        err instanceof Error ? err.message : "Failed to submit complaint."
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AppShell
      requiredRole="CITIZEN"
      title="Report a Community Issue"
      subtitle="Submit a new civic complaint and let Google Gemini AI help structure it clearly"
    >
      <div className="max-w-3xl mx-auto">
        {/* AI Complaint Assistant Banner */}
        <div className="mb-6 rounded-2xl bg-gradient-to-r from-blue-50 via-sky-50 to-teal-50 border border-blue-200/80 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-blue-700">
              <Sparkles className="w-4 h-4 text-teal-600" />
              AI Complaint Assistant
            </div>
            <p className="text-sm text-slate-700">
              Type a brief description of the problem below, then click{" "}
              <span className="font-semibold text-slate-900">
                Improve with AI
              </span>{" "}
              to auto-detect the category, draft a clear title, refine the text, and suggest a priority level.
            </p>
          </div>
          <button
            type="button"
            onClick={handleImproveWithAI}
            disabled={aiLoading}
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold text-white bg-gradient-to-r from-blue-600 to-teal-600 hover:from-blue-700 hover:to-teal-700 shadow-sm disabled:opacity-60 transition-all shrink-0"
          >
            {aiLoading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                Analyzing...
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4" />
                Improve with AI
              </>
            )}
          </button>
        </div>

        {aiError && (
          <div className="mb-5 flex items-start gap-2.5 p-4 rounded-xl bg-amber-50 border border-amber-200 text-amber-800 text-sm">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-amber-600" />
            <span>{aiError}</span>
          </div>
        )}

        {aiNote && (
          <div className="mb-5 flex items-start gap-2.5 p-4 rounded-xl bg-teal-50 border border-teal-200 text-teal-800 text-sm">
            <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-teal-600" />
            <div>
              <p className="font-semibold">
                AI Complaint Assistant Applied!
              </p>
              <p className="text-xs text-teal-700 mt-0.5">{aiNote}</p>
            </div>
          </div>
        )}

        <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6 sm:p-8">
          {formError && (
            <div className="mb-6 flex items-start gap-2.5 p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-sm">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{formError}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Detailed Description */}
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label
                  htmlFor="description"
                  className="block text-sm font-semibold text-slate-700"
                >
                  Detailed Description <span className="text-rose-500">*</span>
                </label>
                <button
                  type="button"
                  onClick={handleImproveWithAI}
                  disabled={aiLoading}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-blue-600 hover:text-blue-700 disabled:opacity-50"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  {aiLoading ? "Improving..." : "Improve with AI"}
                </button>
              </div>
              <textarea
                id="description"
                rows={4}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Describe what happened, how long it has persisted, and any safety hazards (e.g., 'Large pothole near the central bus stop causing bikes to skid')..."
                className={`w-full px-4 py-3 rounded-xl border text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/30 transition-all ${
                  fieldErrors.description
                    ? "border-rose-400 focus:border-rose-500"
                    : "border-slate-300 focus:border-blue-600"
                }`}
              />
              {fieldErrors.description && (
                <p className="mt-1 text-xs text-rose-600">
                  {fieldErrors.description}
                </p>
              )}
            </div>

            {/* Title */}
            <div>
              <label
                htmlFor="title"
                className="block text-sm font-semibold text-slate-700 mb-1.5"
              >
                Complaint Title <span className="text-rose-500">*</span>
              </label>
              <input
                id="title"
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g., Deep Pothole Hazard Near Central Bus Stand"
                className={`w-full px-4 py-2.5 rounded-xl border text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/30 transition-all ${
                  fieldErrors.title
                    ? "border-rose-400 focus:border-rose-500"
                    : "border-slate-300 focus:border-blue-600"
                }`}
              />
              {fieldErrors.title && (
                <p className="mt-1 text-xs text-rose-600">
                  {fieldErrors.title}
                </p>
              )}
            </div>

            {/* Category & Date */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div>
                <label
                  htmlFor="category"
                  className="block text-sm font-semibold text-slate-700 mb-1.5"
                >
                  Category <span className="text-rose-500">*</span>
                </label>
                <select
                  id="category"
                  value={category}
                  onChange={(e) =>
                    setCategory(e.target.value as ComplaintCategory)
                  }
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-300 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-600 transition-all"
                >
                  {COMPLAINT_CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="incidentDate"
                  className="block text-sm font-semibold text-slate-700 mb-1.5"
                >
                  Date Observed <span className="text-rose-500">*</span>
                </label>
                <div className="relative">
                  <Calendar className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    id="incidentDate"
                    type="date"
                    value={incidentDate}
                    max={todayStr}
                    onChange={(e) => setIncidentDate(e.target.value)}
                    className={`w-full pl-10 pr-4 py-2.5 rounded-xl border text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/30 transition-all ${
                      fieldErrors.incidentDate
                        ? "border-rose-400"
                        : "border-slate-300 focus:border-blue-600"
                    }`}
                  />
                </div>
                {fieldErrors.incidentDate && (
                  <p className="mt-1 text-xs text-rose-600">
                    {fieldErrors.incidentDate}
                  </p>
                )}
              </div>
            </div>

            {/* Location */}
            <div>
              <label
                htmlFor="location"
                className="block text-sm font-semibold text-slate-700 mb-1.5"
              >
                Location / Landmark <span className="text-rose-500">*</span>
              </label>
              <div className="relative">
                <MapPin className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  id="location"
                  type="text"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  placeholder="Street name, ward number, or nearby landmark"
                  className={`w-full pl-10 pr-4 py-2.5 rounded-xl border text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/30 transition-all ${
                    fieldErrors.location
                      ? "border-rose-400 focus:border-rose-500"
                      : "border-slate-300 focus:border-blue-600"
                  }`}
                />
              </div>
              {fieldErrors.location && (
                <p className="mt-1 text-xs text-rose-600">
                  {fieldErrors.location}
                </p>
              )}
            </div>

            {/* Priority */}
            <div>
              <span className="block text-sm font-semibold text-slate-700 mb-2">
                Priority Level <span className="text-rose-500">*</span>
              </span>
              <div className="grid grid-cols-3 gap-3">
                {PRIORITY_LEVELS.map((level) => {
                  const selected = priority === level;
                  const activeStyle =
                    level === "High"
                      ? "border-rose-500 bg-rose-50 text-rose-700"
                      : level === "Medium"
                      ? "border-amber-500 bg-amber-50 text-amber-700"
                      : "border-blue-500 bg-blue-50 text-blue-700";

                  return (
                    <button
                      key={level}
                      type="button"
                      onClick={() => setPriority(level)}
                      className={`py-2.5 px-3 rounded-xl border text-sm font-semibold transition-all ${
                        selected
                          ? `${activeStyle} ring-2 ring-offset-1 ring-blue-500/20`
                          : "border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100"
                      }`}
                    >
                      {level}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Optional Image Upload */}
            <div>
              <span className="block text-sm font-semibold text-slate-700 mb-1.5">
                Photo Evidence{" "}
                <span className="text-xs font-normal text-slate-400">
                  (Optional, max 2.5 MB)
                </span>
              </span>

              {imageUrl ? (
                <div className="relative rounded-2xl border border-slate-200 overflow-hidden bg-slate-50 p-3 flex items-center gap-4">
                  <img
                    src={imageUrl}
                    alt="Uploaded complaint evidence"
                    className="w-24 h-24 object-cover rounded-xl border border-slate-200 shrink-0"
                  />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-slate-800 truncate">
                      {imageName || "Attached Image"}
                    </p>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Ready to attach to your report
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setImageUrl("");
                      setImageName("");
                    }}
                    className="p-2 rounded-lg text-slate-500 hover:text-rose-600 hover:bg-rose-50 transition-colors"
                    aria-label="Remove uploaded image"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              ) : (
                <label className="flex flex-col items-center justify-center border-2 border-dashed border-slate-300 rounded-2xl p-6 cursor-pointer hover:border-blue-400 hover:bg-blue-50/30 transition-all">
                  <Upload className="w-6 h-6 text-slate-400 mb-2" />
                  <span className="text-sm font-medium text-slate-700">
                    Click to upload a photo
                  </span>
                  <span className="text-xs text-slate-400 mt-0.5">
                    PNG, JPG, or WEBP up to 2.5 MB
                  </span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleImageChange}
                    className="hidden"
                  />
                </label>
              )}
            </div>

            {/* Submit Button */}
            <div className="pt-2 flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => router.back()}
                className="px-5 py-2.5 rounded-xl border border-slate-200 text-sm font-semibold text-slate-600 hover:bg-slate-50 transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl text-sm font-semibold text-white bg-gradient-to-r from-blue-600 to-teal-600 hover:from-blue-700 hover:to-teal-700 shadow-sm disabled:opacity-60 transition-all"
              >
                {submitting ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Submitting...
                  </>
                ) : (
                  <>
                    <Send className="w-4 h-4" />
                    Submit Complaint
                  </>
                )}
              </button>
            </div>
          </form>
        </div>
      </div>
    </AppShell>
  );
}
