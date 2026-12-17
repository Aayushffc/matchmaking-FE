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
import { Button } from "@/components/ui/button";

const EASE = [0.22, 1, 0.36, 1] as const;

export default function MarketingPage() {
  return (
    <div className="min-h-screen bg-white text-slate-900">
      {/* Top Navigation */}
      <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/90 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
          <Link href="/" className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-md bg-slate-900 text-white text-sm font-semibold">
              C
            </div>
            <span className="text-base font-semibold tracking-tight text-slate-900">
              Concord
            </span>
          </Link>

          <nav className="hidden md:flex items-center gap-7 text-sm text-slate-600">
            <a href="#capabilities" className="hover:text-slate-900 transition-colors">
              Capabilities
            </a>
            <a href="#workflow" className="hover:text-slate-900 transition-colors">
              Workflow
            </a>
            <a href="#security" className="hover:text-slate-900 transition-colors">
              Architecture
            </a>
          </nav>

          <div className="flex items-center gap-2.5">
            <Link href="/login">
              <Button variant="ghost" size="sm">
                Staff Sign In
              </Button>
            </Link>
            <Link href="/dashboard">
              <Button size="sm">
                Open Workspace
                <ArrowRight className="h-3.5 w-3.5" />
              </Button>
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="border-b border-slate-200 bg-slate-50/70">
        <div className="mx-auto grid max-w-6xl grid-cols-1 gap-12 px-4 py-16 sm:px-6 lg:grid-cols-12 lg:items-center lg:py-24">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, ease: EASE }}
            className="space-y-6 lg:col-span-6"
          >
            <span className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-3 py-1 text-xs font-medium text-slate-600">
              Private Matchmaking Operations Platform
            </span>
            <h1 className="text-4xl font-semibold tracking-tight text-slate-900 sm:text-5xl leading-[1.12]">
              High-clarity workflows for modern matchmaking teams.
            </h1>
            <p className="text-base leading-relaxed text-slate-600 max-w-xl">
              Centralize member profiles, evaluate explainable compatibility
              criteria, protect private photography, and orchestrate two-stage
              email introductions from a single operational workspace.
            </p>
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Link href="/dashboard">
                <Button size="lg">
                  Enter Operations Desk
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
              <Link href="/members">
                <Button variant="outline" size="lg">
                  Inspect Member Directory
                </Button>
              </Link>
            </div>
            <div className="grid grid-cols-3 gap-4 pt-4 border-t border-slate-200/80 text-xs text-slate-600">
              <div>
                <p className="font-semibold text-slate-900">2-Stage Email</p>
                <p className="mt-0.5">Sequential Yes/No tokens</p>
              </div>
              <div>
                <p className="font-semibold text-slate-900">Explainable Rules</p>
                <p className="mt-0.5">Hard gates &amp; weights</p>
              </div>
              <div>
                <p className="font-semibold text-slate-900">Private Storage</p>
                <p className="mt-0.5">Signed-URL photography</p>
              </div>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.55, delay: 0.08, ease: EASE }}
            className="lg:col-span-6"
          >
            <div className="relative overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
              <Image
                src="/images/hero-matchmaking.jpg"
                alt="Two professionals connecting over coffee in a sunlit architectural cafe"
                width={1200}
                height={675}
                priority
                className="h-[340px] sm:h-[420px] w-full object-cover"
              />
              <div className="flex items-center justify-between border-t border-slate-200 bg-white px-4 py-3 text-xs">
                <div className="flex items-center gap-2">
                  <span className="h-2 w-2 rounded-full bg-emerald-500" />
                  <span className="font-medium text-slate-900">
                    Mutually Accepted Introduction
                  </span>
                </div>
                <span className="text-slate-500">
                  Sequential Stage 1 &rarr; Stage 2 Confirmed
                </span>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Core Capabilities */}
      <section id="capabilities" className="py-16 sm:py-20">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 space-y-10">
          <div className="max-w-2xl space-y-2">
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Operational Design
            </p>
            <h2 className="text-2xl sm:text-3xl font-semibold tracking-tight text-slate-900">
              Built for matchmakers scanning thousands of profiles daily.
            </h2>
            <p className="text-sm text-slate-600 leading-relaxed">
              High data density without visual noise. Inspect member
              preferences, review exclusions, and trigger introductions without
              losing context.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
            {[
              {
                icon: Users,
                title: "Master-Detail Member Roster",
                description:
                  "Filterable directory table paired with a tabbed slide-over drawer for personal details, private photos, match candidates, and internal notes.",
              },
              {
                icon: SlidersHorizontal,
                title: "Deterministic Scoring Engine",
                description:
                  "Separate hard pass/fail eligibility filters from weighted compatibility preferences, with plain-language match reasons and exclusion visibility.",
              },
              {
                icon: GitBranch,
                title: "State-Driven Introductions",
                description:
                  "Track every introduction across Awaiting 1st Response, Awaiting 2nd Response, Mutually Accepted, and Declined—with automatic pair exclusions.",
              },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="rounded-lg border border-slate-200 bg-white p-6 space-y-3"
                >
                  <div className="flex h-9 w-9 items-center justify-center rounded-md border border-slate-200 bg-slate-50 text-slate-700">
                    <Icon className="h-4.5 w-4.5" />
                  </div>
                  <h3 className="text-base font-semibold text-slate-900">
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

      {/* Two-Stage Workflow & Consultation Showcase */}
      <section
        id="workflow"
        className="border-y border-slate-200 bg-slate-50/70 py-16 sm:py-20"
      >
        <div className="mx-auto grid max-w-6xl grid-cols-1 gap-12 px-4 sm:px-6 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-6">
            <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
              <Image
                src="/images/lounge-consultation.jpg"
                alt="Sunlit minimalist architectural consultation room"
                width={1200}
                height={800}
                className="h-[340px] sm:h-[400px] w-full object-cover"
              />
            </div>
          </div>

          <div className="space-y-6 lg:col-span-6">
            <div className="space-y-2">
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                Two-Stage Email Workflow
              </p>
              <h2 className="text-2xl sm:text-3xl font-semibold tracking-tight text-slate-900">
                No member portal required. Frictionless email responses.
              </h2>
              <p className="text-sm leading-relaxed text-slate-600">
                Members interact strictly through secure, single-use Yes/No
                email links while matchmakers retain complete visibility and
                control.
              </p>
            </div>

            <div className="space-y-3">
              {[
                "Stage 1: First member receives curated candidate dossier via email.",
                "If declined: Pair is logged in exclusion history; matchmaker moves to next candidate.",
                "If accepted: Second member receives the first member's profile automatically.",
                "Mutual Yes: Matchmaker receives coordination alert; Stage 2 No notifies first member courteously.",
              ].map((step, index) => (
                <div
                  key={step}
                  className="flex items-start gap-3 rounded-lg border border-slate-200 bg-white px-4 py-3 text-sm"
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
      <section id="security" className="py-16 sm:py-20">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="rounded-xl border border-slate-200 bg-slate-900 px-6 py-10 text-white sm:px-10 sm:py-12">
            <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-center">
              <div className="space-y-3 lg:col-span-7">
                <div className="inline-flex items-center gap-2 rounded-full border border-slate-700 bg-slate-800 px-3 py-1 text-xs text-slate-300">
                  <ShieldCheck className="h-3.5 w-3.5 text-emerald-400" />
                  Internal Access Control &amp; Private Storage
                </div>
                <h2 className="text-2xl sm:text-3xl font-semibold tracking-tight">
                  Ready for live operational review.
                </h2>
                <p className="text-sm leading-relaxed text-slate-300 max-w-xl">
                  Backed by Supabase PostgreSQL with Row-Level Security, private
                  signed-URL photography buckets, and a complete audit log of
                  every introduction event.
                </p>
              </div>
              <div className="flex flex-col gap-3 sm:flex-row lg:col-span-5 lg:justify-end">
                <Link href="/dashboard">
                  <Button
                    size="lg"
                    className="bg-white text-slate-900 hover:bg-slate-100 w-full sm:w-auto"
                  >
                    Launch Dashboard
                    <ArrowRight className="h-4 w-4" />
                  </Button>
                </Link>
                <Link href="/settings/matching">
                  <Button
                    variant="outline"
                    size="lg"
                    className="border-slate-700 bg-slate-800 text-white hover:bg-slate-700 hover:text-white w-full sm:w-auto"
                  >
                    <Lock className="h-4 w-4" />
                    Rules &amp; Setup
                  </Button>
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
