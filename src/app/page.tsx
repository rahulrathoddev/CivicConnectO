"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Sparkles,
  CheckCircle2,
  Clock,
  ShieldCheck,
  Construction,
  Trash2,
  Droplets,
  Waves,
  Lightbulb,
  Building2,
  Menu,
  X,
  BarChart3,
  Zap,
  Eye,
  MapPin,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { CivicLogo } from "@/components/CivicLogo";
import { COMPLAINT_CATEGORIES, CATEGORY_DETAILS } from "@/lib/constants";
import type { ComplaintCategory } from "@/types";

const categoryIcons: Record<ComplaintCategory, React.ElementType> = {
  "Road and pothole problems": Construction,
  "Garbage management": Trash2,
  "Water supply issues": Droplets,
  "Drainage problems": Waves,
  "Streetlight problems": Lightbulb,
  "Other civic issues": Building2,
};

export default function LandingPage() {
  const { user } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const dashboardHref = user?.role === "ADMIN" ? "/admin" : "/dashboard";

  return (
    <div className="min-h-screen bg-white text-slate-900 flex flex-col">
      {/* Navbar */}
      <header className="sticky top-0 z-40 bg-white/90 backdrop-blur-md border-b border-slate-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <CivicLogo href="/" />

          <nav className="hidden md:flex items-center gap-8 text-sm font-medium text-slate-600">
            <a
              href="#how-it-works"
              className="hover:text-blue-600 transition-colors"
            >
              How It Works
            </a>
            <a
              href="#categories"
              className="hover:text-blue-600 transition-colors"
            >
              Categories
            </a>
            <a
              href="#benefits"
              className="hover:text-blue-600 transition-colors"
            >
              Benefits
            </a>
          </nav>

          <div className="hidden md:flex items-center gap-3">
            {user ? (
              <Link
                href={dashboardHref}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold text-white bg-gradient-to-r from-blue-600 to-teal-600 hover:from-blue-700 hover:to-teal-700 shadow-sm transition-all"
              >
                Go to Dashboard
                <ArrowRight className="w-4 h-4" />
              </Link>
            ) : (
              <>
                <Link
                  href="/login"
                  className="px-4 py-2 rounded-xl text-sm font-semibold text-slate-700 hover:bg-slate-100 transition-colors"
                >
                  Sign In
                </Link>
                <Link
                  href="/register"
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-semibold text-white bg-gradient-to-r from-blue-600 to-teal-600 hover:from-blue-700 hover:to-teal-700 shadow-sm transition-all"
                >
                  Get Started
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </>
            )}
          </div>

          <button
            type="button"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="md:hidden p-2 rounded-lg text-slate-600 hover:bg-slate-100"
            aria-label="Toggle Menu"
          >
            {mobileMenuOpen ? (
              <X className="w-5 h-5" />
            ) : (
              <Menu className="w-5 h-5" />
            )}
          </button>
        </div>

        {/* Mobile Nav */}
        {mobileMenuOpen && (
          <div className="md:hidden border-t border-slate-200 bg-white px-4 py-4 space-y-3">
            <a
              href="#how-it-works"
              onClick={() => setMobileMenuOpen(false)}
              className="block py-2 text-sm font-medium text-slate-700"
            >
              How It Works
            </a>
            <a
              href="#categories"
              onClick={() => setMobileMenuOpen(false)}
              className="block py-2 text-sm font-medium text-slate-700"
            >
              Categories
            </a>
            <a
              href="#benefits"
              onClick={() => setMobileMenuOpen(false)}
              className="block py-2 text-sm font-medium text-slate-700"
            >
              Benefits
            </a>
            <div className="pt-2 border-t border-slate-100 flex flex-col gap-2">
              {user ? (
                <Link
                  href={dashboardHref}
                  className="w-full text-center px-4 py-2.5 rounded-xl text-sm font-semibold text-white bg-blue-600"
                >
                  Go to Dashboard
                </Link>
              ) : (
                <>
                  <Link
                    href="/login"
                    className="w-full text-center px-4 py-2.5 rounded-xl text-sm font-semibold text-slate-700 border border-slate-200"
                  >
                    Sign In
                  </Link>
                  <Link
                    href="/register"
                    className="w-full text-center px-4 py-2.5 rounded-xl text-sm font-semibold text-white bg-gradient-to-r from-blue-600 to-teal-600"
                  >
                    Get Started
                  </Link>
                </>
              )}
            </div>
          </div>
        )}
      </header>

      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-b from-slate-50 via-blue-50/40 to-white pt-16 pb-20 lg:pt-24 lg:pb-28">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            <div className="lg:col-span-7 space-y-6">
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-blue-50 border border-blue-200 text-blue-700 text-xs sm:text-sm font-semibold">
                <Sparkles className="w-4 h-4 text-teal-600" />
                Powered by Google Gemini AI Complaint Assistant
              </div>

              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-slate-900 leading-[1.1]">
                Report. Track.{" "}
                <span className="bg-gradient-to-r from-blue-600 to-teal-500 bg-clip-text text-transparent">
                  Resolve.
                </span>
              </h1>

              <p className="text-base sm:text-lg text-slate-600 max-w-2xl leading-relaxed">
                Citizens often struggle with fragmented phone lines and unacknowledged paper forms when local roads, streetlights, water lines, or waste services break down.{" "}
                <span className="font-semibold text-slate-800">CivicConnect</span>{" "}
                bridges citizens and municipal teams with AI-assisted issue reporting, transparent status timelines, and real-time resolution tracking.
              </p>

              <div className="flex flex-wrap items-center gap-4 pt-2">
                <Link
                  href={user ? dashboardHref : "/register"}
                  className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl text-sm sm:text-base font-semibold text-white bg-gradient-to-r from-blue-600 to-teal-600 hover:from-blue-700 hover:to-teal-700 shadow-md hover:shadow-lg transition-all"
                >
                  {user ? "Open My Dashboard" : "Get Started"}
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <Link
                  href={user ? "/report" : "/login"}
                  className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl text-sm sm:text-base font-semibold text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 shadow-sm transition-all"
                >
                  {user ? "Report an Issue" : "Sign In to Portal"}
                </Link>
              </div>

              <div className="grid grid-cols-3 gap-4 pt-6 border-t border-slate-200/80 max-w-lg">
                <div>
                  <p className="text-2xl font-extrabold text-slate-900">6</p>
                  <p className="text-xs text-slate-500 font-medium">
                    Civic Categories
                  </p>
                </div>
                <div>
                  <p className="text-2xl font-extrabold text-blue-600">AI</p>
                  <p className="text-xs text-slate-500 font-medium">
                    Smart Triage & Rewrite
                  </p>
                </div>
                <div>
                  <p className="text-2xl font-extrabold text-teal-600">100%</p>
                  <p className="text-xs text-slate-500 font-medium">
                    Transparent Tracking
                  </p>
                </div>
              </div>
            </div>

            {/* Visual SaaS Mockup Card */}
            <div className="lg:col-span-5">
              <div className="bg-white rounded-3xl border border-slate-200 shadow-xl p-6 space-y-5 relative">
                <div className="flex items-center justify-between border-b border-slate-100 pb-4">
                  <div className="flex items-center gap-2.5">
                    <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-blue-600 to-teal-500 flex items-center justify-center text-white">
                      <Sparkles className="w-5 h-5" />
                    </div>
                    <div>
                      <p className="text-sm font-bold text-slate-900">
                        AI Complaint Assistant
                      </p>
                      <p className="text-xs text-slate-500">
                        Instant categorization & priority
                      </p>
                    </div>
                  </div>
                  <span className="px-2.5 py-1 rounded-full text-[11px] font-semibold bg-teal-50 text-teal-700 border border-teal-200">
                    Live Preview
                  </span>
                </div>

                <div className="space-y-3">
                  <div className="bg-slate-50 rounded-xl p-3.5 border border-slate-200/80">
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 mb-1">
                      Citizen Draft Input
                    </p>
                    <p className="text-xs text-slate-600 italic">
                      &ldquo;Big hole on the road near central bus stop, bikes are slipping in rain.&rdquo;
                    </p>
                  </div>

                  <div className="flex justify-center">
                    <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-600 text-white text-xs font-semibold shadow-sm">
                      <Sparkles className="w-3.5 h-3.5" />
                      Improved with Gemini AI
                    </div>
                  </div>

                  <div className="bg-gradient-to-br from-blue-50/70 to-teal-50/70 rounded-xl p-4 border border-blue-200/70 space-y-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-bold text-slate-900">
                        Deep Pothole Hazard Near Central Bus Stand
                      </span>
                      <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-rose-100 text-rose-700">
                        High Priority
                      </span>
                    </div>
                    <p className="text-xs text-slate-600 leading-relaxed">
                      A deep pothole has developed near the central bus stand, creating dangerous skidding hazards for two-wheelers during wet conditions.
                    </p>
                    <div className="flex items-center justify-between pt-1">
                      <span className="text-[11px] font-medium text-blue-700 bg-blue-100/80 px-2 py-0.5 rounded">
                        Road and pothole problems
                      </span>
                      <span className="inline-flex items-center gap-1 text-[11px] text-teal-700 font-semibold">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        Ready to Dispatch
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section id="how-it-works" className="py-20 bg-white border-t border-slate-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-14">
            <p className="text-xs font-bold uppercase tracking-widest text-teal-600 mb-2">
              Simple 3-Step Workflow
            </p>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900">
              How CivicConnect Works
            </h2>
            <p className="mt-3 text-slate-600">
              From spotting a neighborhood problem to verifying its final resolution—every step is streamlined and accountable.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              {
                step: "01",
                title: "Submit & Enhance with AI",
                desc: "Describe the issue in plain words, add location and an optional photo, and click 'Improve with AI' so Gemini formats the title, category, and priority.",
                icon: Sparkles,
                color: "from-blue-600 to-blue-500",
              },
              {
                step: "02",
                title: "Municipal Triage & Action",
                desc: "Administrators review incoming reports on a centralized dashboard, assign priority crews, and post official status updates and remarks.",
                icon: ShieldCheck,
                color: "from-teal-600 to-teal-500",
              },
              {
                step: "03",
                title: "Track Until Resolved",
                desc: "Follow your complaint from Pending to In Progress to Resolved with a timestamped audit trail and transparent admin remarks.",
                icon: CheckCircle2,
                color: "from-indigo-600 to-blue-600",
              },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.step}
                  className="bg-slate-50 rounded-2xl border border-slate-200/80 p-7 hover:bg-white hover:shadow-lg transition-all"
                >
                  <div className="flex items-center justify-between mb-5">
                    <div
                      className={`w-12 h-12 rounded-2xl bg-gradient-to-br ${item.color} flex items-center justify-center text-white shadow-sm`}
                    >
                      <Icon className="w-6 h-6" />
                    </div>
                    <span className="text-3xl font-extrabold text-slate-200">
                      {item.step}
                    </span>
                  </div>
                  <h3 className="text-lg font-bold text-slate-900 mb-2">
                    {item.title}
                  </h3>
                  <p className="text-sm text-slate-600 leading-relaxed">
                    {item.desc}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Complaint Categories */}
      <section
        id="categories"
        className="py-20 bg-slate-50 border-t border-slate-200/70"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-14">
            <p className="text-xs font-bold uppercase tracking-widest text-blue-600 mb-2">
              Supported Issue Types
            </p>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900">
              Six Dedicated Civic Categories
            </h2>
            <p className="mt-3 text-slate-600">
              Every report is accurately routed to the right municipal department for faster turnaround.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {COMPLAINT_CATEGORIES.map((category) => {
              const Icon = categoryIcons[category];
              const info = CATEGORY_DETAILS[category];
              return (
                <div
                  key={category}
                  className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm hover:shadow-md hover:border-blue-200 transition-all"
                >
                  <div className="w-11 h-11 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center mb-4">
                    <Icon className="w-5 h-5" />
                  </div>
                  <h3 className="text-base font-bold text-slate-900 mb-1.5">
                    {category}
                  </h3>
                  <p className="text-sm text-slate-600 leading-relaxed">
                    {info.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Benefits Section */}
      <section id="benefits" className="py-20 bg-white border-t border-slate-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-14">
            <p className="text-xs font-bold uppercase tracking-widest text-teal-600 mb-2">
              Why CivicConnect
            </p>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900">
              Built for Citizens & City Administrators
            </h2>
            <p className="mt-3 text-slate-600">
              Designed to eliminate guesswork, accelerate civic maintenance, and build public trust.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              {
                icon: Zap,
                title: "Faster Reporting",
                desc: "Gemini AI turns brief notes into structured, actionable civic complaints in seconds.",
              },
              {
                icon: Eye,
                title: "Full Transparency",
                desc: "Every status change and administrator remark is logged with timestamps.",
              },
              {
                icon: BarChart3,
                title: "Actionable Analytics",
                desc: "Interactive charts highlight high-volume categories and resolution bottlenecks.",
              },
              {
                icon: MapPin,
                title: "Location-Specific",
                desc: "Pinpoint street names, landmarks, and optional photo evidence for field crews.",
              },
            ].map((benefit) => {
              const Icon = benefit.icon;
              return (
                <div
                  key={benefit.title}
                  className="rounded-2xl border border-slate-200 p-6 bg-gradient-to-b from-white to-slate-50/70"
                >
                  <div className="w-10 h-10 rounded-xl bg-teal-50 text-teal-600 flex items-center justify-center mb-4">
                    <Icon className="w-5 h-5" />
                  </div>
                  <h3 className="text-base font-bold text-slate-900 mb-1.5">
                    {benefit.title}
                  </h3>
                  <p className="text-sm text-slate-600 leading-relaxed">
                    {benefit.desc}
                  </p>
                </div>
              );
            })}
          </div>

          {/* CTA Banner */}
          <div className="mt-16 rounded-3xl bg-gradient-to-r from-blue-600 to-teal-600 p-8 sm:p-12 text-white flex flex-col lg:flex-row items-center justify-between gap-6 shadow-lg">
            <div className="space-y-2 text-center lg:text-left">
              <h3 className="text-2xl sm:text-3xl font-extrabold">
                Ready to make your neighborhood safer and cleaner?
              </h3>
              <p className="text-blue-100 text-sm sm:text-base max-w-xl">
                Create your free citizen account in seconds and submit your first AI-assisted civic report today.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <Link
                href={user ? dashboardHref : "/register"}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-white text-blue-700 font-bold text-sm hover:bg-blue-50 transition-colors shadow-sm"
              >
                {user ? "Go to Dashboard" : "Get Started Now"}
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-slate-900 text-slate-300 py-12 mt-auto">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-8 pb-8 border-b border-slate-800">
            <div className="space-y-2">
              <CivicLogo href="/" light />
              <p className="text-sm text-slate-400 max-w-sm">
                AI-Powered Community Issue Reporting and Resolution Tracking System for modern municipalities.
              </p>
            </div>

            <div className="flex flex-wrap gap-6 text-sm">
              <a href="#how-it-works" className="hover:text-white transition-colors">
                How It Works
              </a>
              <a href="#categories" className="hover:text-white transition-colors">
                Categories
              </a>
              <Link href="/login" className="hover:text-white transition-colors">
                Login
              </Link>
              <Link href="/register" className="hover:text-white transition-colors">
                Register
              </Link>
            </div>
          </div>

          <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
            <p>© {new Date().getFullYear()} CivicConnect. All rights reserved.</p>
            <p className="inline-flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5 text-teal-400" />
              Built with Next.js, SQLite, Prisma & Google Gemini AI
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
