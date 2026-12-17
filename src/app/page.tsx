"use client";

import Image from "next/image";
import Link from "next/link";
import { motion } from "motion/react";
import {
  ArrowRight,
  CheckCircle2,
  GitBranch,
  Lock,
  ShieldCheck,
  SlidersHorizontal,
  Users,
} from "lucide-react";

const EASE = [0.22, 1, 0.36, 1] as const;

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-white text-slate-900">
      {/* Full-Screen Video Hero */}
      <section className="relative h-screen min-h-[640px] w-full overflow-hidden bg-slate-950 text-white">
        <video
          src="https://assets.mixkit.co/videos/51644/51644-720.mp4"
          poster="/images/hero-matchmaking.jpg"
          autoPlay
          muted
          loop
          playsInline
          preload="metadata"
          className="absolute inset-0 h-full w-full object-cover object-center"
        />

        {/* Directional Scrim for Crisp Left-Bottom Readability */}
        <div className="absolute inset-0 bg-gradient-to-b from-slate-950/50 via-transparent to-slate-950/80" />
        <div className="absolute inset-0 bg-gradient-to-tr from-slate-950/75 via-slate-950/20 to-transparent" />

        {/* Aligned Container for Header + Bottom-Left Hero Content */}
        <div className="relative z-10 mx-auto flex h-full max-w-7xl flex-col justify-between px-6 sm:px-10">
          {/* Top Navigation: Logo + Nav Links on Left */}
          <header className="flex h-20 items-center justify-between">
            <div className="flex items-center gap-10">
              <Link href="/" className="flex items-center gap-2.5">
                <div className="flex h-7 w-7 items-center justify-center rounded-md bg-white text-slate-950 text-xs font-semibold">
                  C
                </div>
                <span className="font-display text-base font-medium tracking-tight text-white">
                  Concord
                </span>
              </Link>

              <nav className="hidden md:flex items-center gap-7 text-sm text-white/80">
                <a
                  href="#capabilities"
                  className="hover:text-white transition-colors"
                >
                  Capabilities
                </a>
                <a
                  href="#workflow"
                  className="hover:text-white transition-colors"
                >
                  Workflow
                </a>
                <a
                  href="#security"
                  className="hover:text-white transition-colors"
                >
                  Architecture
                </a>
              </nav>
            </div>

            <Link
              href="/login"
              className="inline-flex h-9 items-center rounded-md border border-white/25 bg-white/10 px-4 text-xs font-medium text-white backdrop-blur-md transition-colors hover:bg-white/20"
            >
              Staff Sign In
            </Link>
          </header>

          {/* Bottom-Left Headline + Crisp CTAs */}
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: EASE }}
            className="max-w-2xl pb-12 sm:pb-16"
          >
            <h1 className="font-display text-3xl font-medium tracking-[-0.025em] text-white sm:text-5xl lg:text-[3.35rem] leading-[1.1]">
              Curated matchmaking,
              <br />
              built for clarity.
            </h1>

            <div className="mt-6 flex flex-wrap items-center gap-4">
              <Link
                href="/dashboard"
                className="inline-flex h-11 items-center gap-2 rounded-md bg-white px-5 text-sm font-medium text-slate-950 shadow-sm transition-all hover:bg-slate-100"
              >
                Open Workspace
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/members"
                className="inline-flex h-11 items-center gap-1.5 rounded-md border border-white/30 bg-slate-950/35 px-5 text-sm font-medium text-white backdrop-blur-md transition-colors hover:bg-white/15"
              >
                Browse Roster
              </Link>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Core Capabilities */}
      <section id="capabilities" className="py-20 sm:py-24">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 space-y-12">
          <div className="max-w-2xl space-y-3">
            <p className="text-xs font-semibold uppercase tracking-widest text-slate-500">
              Platform Architecture
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-medium tracking-tight text-slate-900">
              Designed for matchmakers managing private member rosters.
            </h2>
            <p className="text-base text-slate-600 leading-relaxed">
              Every profile, compatibility reason, and introduction state stays
              within one structured operational workspace.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
            {[
              {
                icon: Users,
                title: "Portrait-First Member Roster",
                description:
                  "Filterable directory paired with a tabbed slide-over drawer for personal preferences, private photography, candidate matches, and internal notes.",
              },
              {
                icon: SlidersHorizontal,
                title: "Explainable Scoring Engine",
                description:
                  "Separate hard pass/fail eligibility gates from weighted compatibility preferences, surfacing plain-language match rationale and exclusions.",
              },
              {
                icon: GitBranch,
                title: "Two-Stage Email State Machine",
                description:
                  "Track introductions across Awaiting 1st Response, Awaiting 2nd Response, Mutually Accepted, and Declined—with automatic pair exclusions.",
              },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="rounded-xl border border-slate-200 bg-white p-7 space-y-3.5"
                >
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg border border-slate-200 bg-slate-50 text-slate-800">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="font-display text-lg font-medium text-slate-900">
                    {item.title}
                  </h3>
                  <p className="text-sm leading-relaxed text-slate-600">
                    {item.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Two-Stage Workflow Showcase */}
      <section
        id="workflow"
        className="border-y border-slate-200 bg-slate-50/70 py-20 sm:py-24"
      >
        <div className="mx-auto grid max-w-6xl grid-cols-1 gap-12 px-4 sm:px-6 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-6">
            <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
              <Image
                src="/images/lounge-consultation.jpg"
                alt="Sunlit minimalist architectural consultation room"
                width={1200}
                height={800}
                className="h-[360px] sm:h-[420px] w-full object-cover"
              />
            </div>
          </div>

          <div className="space-y-6 lg:col-span-6">
            <div className="space-y-3">
              <p className="text-xs font-semibold uppercase tracking-widest text-slate-500">
                Sequential Introductions
              </p>
              <h2 className="font-display text-3xl sm:text-4xl font-medium tracking-tight text-slate-900">
                Zero portal friction. Members respond straight from email.
              </h2>
              <p className="text-base leading-relaxed text-slate-600">
                Members receive curated profile dossiers with secure Yes/No
                response links while matchmakers retain complete oversight.
              </p>
            </div>

            <div className="space-y-3">
              {[
                "Stage 1: First member receives the curated candidate dossier via email.",
                "If declined: Pair is excluded automatically so the matchmaker advances to the next candidate.",
                "If accepted: Second member receives the first member's profile dossier automatically.",
                "Mutual Yes: Matchmaker receives an immediate coordination alert; Stage 2 No notifies the first member courteously.",
              ].map((step, index) => (
                <div
                  key={step}
                  className="flex items-start gap-3 rounded-lg border border-slate-200 bg-white px-4 py-3.5 text-sm"
                >
                  <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-slate-900 text-[11px] font-medium text-white">
                    {index + 1}
                  </span>
                  <span className="text-slate-700">{step}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Security & Architecture */}
      <section id="security" className="py-20 sm:py-24">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="rounded-2xl border border-slate-200 bg-slate-950 px-6 py-12 text-white sm:px-12 sm:py-14">
            <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-center">
              <div className="space-y-3 lg:col-span-7">
                <div className="inline-flex items-center gap-2 rounded-full border border-slate-800 bg-slate-900 px-3 py-1 text-xs text-slate-300">
                  <ShieldCheck className="h-3.5 w-3.5 text-emerald-400" />
                  Internal Access Control &amp; Private Storage
                </div>
                <h2 className="font-display text-3xl sm:text-4xl font-medium tracking-tight">
                  Built for confidentiality and operational auditability.
                </h2>
                <p className="text-base leading-relaxed text-slate-300 max-w-xl">
                  Backed by Supabase PostgreSQL with Row-Level Security, private
                  signed-URL photography buckets, and full event-level audit
                  trails.
                </p>
              </div>
              <div className="flex flex-col gap-3 sm:flex-row lg:col-span-5 lg:justify-end">
                <Link
                  href="/dashboard"
                  className="inline-flex h-11 items-center justify-center gap-2 rounded-md bg-white px-5 text-sm font-medium text-slate-950 hover:bg-slate-100 transition-colors"
                >
                  Launch Dashboard
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  href="/settings/matching"
                  className="inline-flex h-11 items-center justify-center gap-2 rounded-md border border-slate-700 bg-slate-900 px-5 text-sm font-medium text-white hover:bg-slate-800 transition-colors"
                >
                  <Lock className="h-4 w-4" />
                  Rules &amp; Setup
                </Link>
              </div>
            </div>
            <div className="mt-8 grid grid-cols-1 gap-4 border-t border-slate-800 pt-6 text-xs text-slate-400 sm:grid-cols-3">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                Private member-photos storage bucket
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                Duplicate-prevention exclusion registry
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                Role-based staff authentication
              </div>
            </div>
          </div>
        </div>
      </section>

      <footer className="border-t border-slate-200 bg-white py-8">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-4 text-xs text-slate-500 sm:flex-row sm:px-6">
          <span className="font-medium text-slate-700">
            Concord Matchmaking Platform
          </span>
          <div className="flex items-center gap-5">
            <Link href="/dashboard" className="hover:text-slate-900">
              Dashboard
            </Link>
            <Link href="/members" className="hover:text-slate-900">
              Members
            </Link>
            <Link href="/introductions" className="hover:text-slate-900">
              Introductions
            </Link>
            <Link href="/settings/matching" className="hover:text-slate-900">
              Matching Rules
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
