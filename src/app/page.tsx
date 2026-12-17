"use client";

import Image from "next/image";
import Link from "next/link";
import { motion } from "motion/react";
import { ArrowRight } from "lucide-react";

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

        <div className="absolute inset-0 bg-gradient-to-b from-slate-950/50 via-transparent to-slate-950/80" />
        <div className="absolute inset-0 bg-gradient-to-tr from-slate-950/75 via-slate-950/20 to-transparent" />

        <div className="relative z-10 mx-auto flex h-full max-w-7xl flex-col justify-between px-6 sm:px-10">
          <header className="relative z-20 flex h-20 items-center justify-between">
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
                  href="#approach"
                  className="hover:text-white transition-colors"
                >
                  Approach
                </a>
                <a
                  href="#curation"
                  className="hover:text-white transition-colors"
                >
                  Curation
                </a>
                <a
                  href="#how-it-works"
                  className="hover:text-white transition-colors"
                >
                  How It Works
                </a>
                <a
                  href="#privacy"
                  className="hover:text-white transition-colors"
                >
                  Privacy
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

      {/* Borderless Editorial Pillars (no numbers) */}
      <section id="approach" className="py-24 sm:py-32">
        <div className="mx-auto max-w-6xl px-6 sm:px-10 space-y-16">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ duration: 0.55, ease: EASE }}
            className="max-w-2xl"
          >
            <p className="text-xs font-medium uppercase tracking-[0.18em] text-slate-400">
              Approach
            </p>
            <h2 className="mt-3 font-display text-3xl sm:text-5xl font-medium tracking-[-0.025em] text-slate-900 leading-[1.12]">
              Less noise. More meaningful introductions.
            </h2>
          </motion.div>

          <div className="grid grid-cols-1 gap-12 border-t border-slate-200 pt-12 md:grid-cols-3 md:gap-10">
            {[
              {
                title: "Member Profiles",
                line: "Stories, preferences, and private photos in one calm view.",
              },
              {
                title: "Clear Compatibility",
                line: "See why two people fit before you ever send an invite.",
              },
              {
                title: "Email Introductions",
                line: "Simple Yes or No responses straight from the inbox.",
              },
            ].map((item, idx) => (
              <motion.div
                key={item.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.25 }}
                transition={{
                  duration: 0.5,
                  delay: idx * 0.08,
                  ease: EASE,
                }}
                className="space-y-2.5"
              >
                <h3 className="font-display text-xl font-medium text-slate-900">
                  {item.title}
                </h3>
                <p className="text-sm leading-relaxed text-slate-500">
                  {item.line}
                </p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Clean Animated Workflow Sequence (No Faces, No Clutter) */}
      <section
        id="curation"
        className="bg-slate-50/70 py-24 sm:py-32 overflow-hidden"
      >
        <div className="mx-auto grid max-w-6xl grid-cols-1 gap-14 px-6 sm:px-10 lg:grid-cols-12 lg:items-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ duration: 0.55, ease: EASE }}
            className="space-y-4 lg:col-span-5"
          >
            <p className="text-xs font-medium uppercase tracking-[0.18em] text-slate-400">
              Curation
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-medium tracking-[-0.02em] text-slate-900 leading-[1.15]">
              Every introduction moves at the right pace.
            </h2>
            <p className="text-sm sm:text-base leading-relaxed text-slate-500">
              Profiles are shared one person at a time, giving both members
              space to respond privately before a meeting is arranged.
            </p>
          </motion.div>

          {/* Animated Minimal Flow Sequence */}
          <div className="lg:col-span-7">
            <div className="space-y-3 max-w-md lg:ml-auto">
              {[
                {
                  label: "Match Selected",
                  status: "Reviewed by matchmaker",
                  dot: "bg-slate-400",
                },
                {
                  label: "First Invitation Sent",
                  status: "Delivered privately by email",
                  dot: "bg-amber-500",
                },
                {
                  label: "First Response Accepted",
                  status: "Second member invited",
                  dot: "bg-blue-500",
                },
                {
                  label: "Mutual Acceptance",
                  status: "Ready to schedule meeting",
                  dot: "bg-emerald-500",
                },
              ].map((step, idx) => (
                <motion.div
                  key={step.label}
                  initial={{ opacity: 0, x: 24 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true, amount: 0.3 }}
                  transition={{
                    duration: 0.5,
                    delay: idx * 0.1,
                    ease: EASE,
                  }}
                  className="flex items-center justify-between gap-4 rounded-xl bg-white px-5 py-4 shadow-[0_1px_3px_rgba(15,23,42,0.04)]"
                >
                  <div className="flex items-center gap-3.5">
                    <span
                      className={`h-2.5 w-2.5 rounded-full shrink-0 ${step.dot}`}
                    />
                    <span className="font-display text-sm font-medium text-slate-900">
                      {step.label}
                    </span>
                  </div>
                  <span className="text-xs text-slate-400">{step.status}</span>
                </motion.div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Open Visual Split: How It Works */}
      <section id="how-it-works" className="py-24 sm:py-32">
        <div className="mx-auto grid max-w-6xl grid-cols-1 gap-12 px-6 sm:px-10 lg:grid-cols-12 lg:items-center lg:gap-16">
          <motion.div
            initial={{ opacity: 0, scale: 0.97 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.65, ease: EASE }}
            className="lg:col-span-6 overflow-hidden rounded-2xl bg-slate-100"
          >
            <Image
              src="/images/lounge-consultation.jpg"
              alt="Sunlit consultation lounge"
              width={1200}
              height={800}
              className="h-[380px] sm:h-[460px] w-full object-cover transition-transform duration-700 hover:scale-[1.03]"
            />
          </motion.div>

          <div className="space-y-10 lg:col-span-6">
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.3 }}
              transition={{ duration: 0.5, ease: EASE }}
            >
              <p className="text-xs font-medium uppercase tracking-[0.18em] text-slate-400">
                How It Works
              </p>
              <h2 className="mt-3 font-display text-3xl sm:text-4xl font-medium tracking-[-0.02em] text-slate-900 leading-[1.15]">
                From match to first meeting, in three quiet steps.
              </h2>
            </motion.div>

            <div className="space-y-7 border-l border-slate-200 pl-6">
              {[
                {
                  step: "Curate",
                  desc: "Pick the highest-compatibility match for your member.",
                },
                {
                  step: "Invite",
                  desc: "Send a private introduction email to the first member.",
                },
                {
                  step: "Connect",
                  desc: "When both say yes, your matchmaker sets up the meeting.",
                },
              ].map((item, idx) => (
                <motion.div
                  key={item.step}
                  initial={{ opacity: 0, x: -10 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true, amount: 0.3 }}
                  transition={{
                    duration: 0.45,
                    delay: idx * 0.1,
                    ease: EASE,
                  }}
                  className="relative"
                >
                  <span className="absolute -left-[29px] top-1.5 h-2 w-2 rounded-full bg-slate-900" />
                  <h3 className="font-display text-lg font-medium text-slate-900">
                    {item.step}
                  </h3>
                  <p className="mt-1 text-sm text-slate-500">{item.desc}</p>
                </motion.div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Clean Minimal Dark Closing Section */}
      <section id="privacy" className="bg-slate-950 text-white py-24 sm:py-28">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.55, ease: EASE }}
          className="mx-auto flex max-w-6xl flex-col gap-8 px-6 sm:px-10 lg:flex-row lg:items-end lg:justify-between"
        >
          <div className="max-w-xl space-y-3">
            <p className="text-xs font-medium uppercase tracking-[0.18em] text-slate-400">
              Privacy
            </p>
            <h2 className="font-display text-3xl sm:text-5xl font-medium tracking-[-0.025em] leading-[1.1]">
              Private by design.
            </h2>
            <p className="text-sm sm:text-base text-slate-400">
              Every profile and photograph is shared one introduction at a time.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <Link
              href="/dashboard"
              className="inline-flex h-11 items-center gap-2 rounded-md bg-white px-5 text-sm font-medium text-slate-950 transition-all hover:bg-slate-100"
            >
              Open Workspace
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="/login"
              className="inline-flex h-11 items-center rounded-md border border-white/20 px-5 text-sm font-medium text-white transition-colors hover:bg-white/10"
            >
              Staff Sign In
            </Link>
          </div>
        </motion.div>
      </section>

      {/* Clean Minimal Footer */}
      <footer className="bg-white py-10 border-t border-slate-200">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-6 text-sm text-slate-700 sm:flex-row sm:px-10">
          <span className="font-display font-semibold text-slate-900">
            Concord
          </span>
          <div className="flex flex-wrap items-center gap-6 font-medium text-slate-700">
            <a href="#approach" className="hover:text-slate-950 transition-colors">
              Approach
            </a>
            <a href="#curation" className="hover:text-slate-950 transition-colors">
              Curation
            </a>
            <a
              href="#how-it-works"
              className="hover:text-slate-950 transition-colors"
            >
              How It Works
            </a>
            <a href="#privacy" className="hover:text-slate-950 transition-colors">
              Privacy
            </a>
            <Link
              href="/dashboard"
              className="text-slate-900 underline underline-offset-4 hover:text-slate-700 transition-colors"
            >
              Workspace
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
