"use client";

import { useEffect, useMemo, useState } from "react";
import {
  CheckCircle2,
  Database,
  Eye,
  Pencil,
  RotateCcw,
  Save,
  ShieldCheck,
} from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { usePlatform } from "@/components/providers/platform-provider";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { PageTransition } from "@/components/ui/motion";
import { cn } from "@/lib/utils";
import type { EmailTemplateConfig } from "@/types/domain";

interface HealthStatus {
  configured: boolean;
  restReachable: boolean;
  schemaReady: boolean;
  storageReady: boolean;
}

export default function MatchingSettingsPage() {
  const { rules, updateRules, clearLocalWorkspace } = usePlatform();
  const [draft, setDraft] = useState(rules);
  const [selectedTemplateId, setSelectedTemplateId] =
    useState<EmailTemplateConfig["id"]>("stage_1_intro");
  const [previewMode, setPreviewMode] = useState(false);
  const [savedNotice, setSavedNotice] = useState(false);
  const [health, setHealth] = useState<HealthStatus | null>(null);

  const hasUnsavedChanges = useMemo(
    () => JSON.stringify(draft) !== JSON.stringify(rules),
    [draft, rules],
  );

  const totalWeight =
    draft.weights.age +
    draft.weights.location +
    draft.weights.interests +
    draft.weights.values;

  useEffect(() => {
    let active = true;
    fetch("/api/health")
      .then((res) => res.json())
      .then((data: HealthStatus) => {
        if (active) setHealth(data);
      })
      .catch(() => {
        if (active) {
          setHealth({
            configured: false,
            restReachable: false,
            schemaReady: false,
            storageReady: false,
          });
        }
      });
    return () => {
      active = false;
    };
  }, []);

  const selectedTemplate =
    draft.emailTemplates.find((t) => t.id === selectedTemplateId) ??
    draft.emailTemplates[0];

  function handleSave() {
    updateRules(draft);
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 2500);
  }

  function updateTemplate(patch: Partial<EmailTemplateConfig>) {
    setDraft((prev) => ({
      ...prev,
      emailTemplates: prev.emailTemplates.map((tpl) =>
        tpl.id === selectedTemplateId ? { ...tpl, ...patch } : tpl,
      ),
    }));
  }

  return (
    <PageTransition className="space-y-6">
      <PageHeader
        eyebrow="Configuration"
        title="Matching Rules & Email Templates"
        description="Configure eligibility gates, preference weights, and introduction email templates."
        actions={
          <div className="flex items-center gap-2">
            {hasUnsavedChanges ? (
              <Badge tone="amber">Unsaved Draft Changes</Badge>
            ) : (
              <Badge tone="emerald">Live Configuration</Badge>
            )}
            {hasUnsavedChanges ? (
              <Button variant="outline" size="sm" onClick={() => setDraft(rules)}>
                <RotateCcw className="h-3.5 w-3.5" />
                Discard
              </Button>
            ) : null}
            <Button
              size="sm"
              onClick={handleSave}
              disabled={!hasUnsavedChanges && !savedNotice}
            >
              <Save className="h-3.5 w-3.5" />
              {savedNotice ? "Saved" : "Publish Rules"}
            </Button>
          </div>
        }
      />

      {/* Hard Filters vs Weighted Preferences */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <Card className="lg:col-span-5">
          <CardHeader>
            <div>
              <h2 className="text-sm font-semibold text-slate-900">
                Eligibility Gates
              </h2>
              <p className="text-xs text-slate-500">
                Core requirements candidates must satisfy
              </p>
            </div>
          </CardHeader>
          <CardContent className="space-y-3.5 text-sm">
            {(
              [
                [
                  "enforceGenderPreference",
                  "Enforce mutual gender preference alignment",
                ],
                ["enforceAgeRange", "Enforce preferred age range boundaries"],
                [
                  "enforceDealbreakers",
                  "Exclude smoking or family-plan dealbreakers",
                ],
              ] as const
            ).map(([key, label]) => (
              <label
                key={key}
                className="flex items-center gap-3 rounded-md border border-slate-200 px-3 py-2.5 cursor-pointer hover:bg-slate-50"
              >
                <input
                  type="checkbox"
                  checked={draft.hardFilters[key]}
                  onChange={(e) =>
                    setDraft({
                      ...draft,
                      hardFilters: {
                        ...draft.hardFilters,
                        [key]: e.target.checked,
                      },
                    })
                  }
                  className="h-4 w-4 accent-slate-900"
                />
                <span className="text-xs font-medium text-slate-700">
                  {label}
                </span>
              </label>
            ))}

            <div className="pt-2">
              <div className="flex justify-between text-xs font-medium text-slate-600 mb-1">
                <span>Minimum Score Threshold</span>
                <span className="tabular-nums">
                  {draft.minimumScoreThreshold}%
                </span>
              </div>
              <input
                type="range"
                min={30}
                max={90}
                value={draft.minimumScoreThreshold}
                onChange={(e) =>
                  setDraft({
                    ...draft,
                    minimumScoreThreshold: Number(e.target.value),
                  })
                }
                className="w-full accent-slate-900"
              />
            </div>
          </CardContent>
        </Card>

        <Card className="lg:col-span-7">
          <CardHeader>
            <div>
              <h2 className="text-sm font-semibold text-slate-900">
                Preference Weights
              </h2>
              <p className="text-xs text-slate-500">
                Relative importance of each factor in compatibility scoring
              </p>
            </div>
            <span className="font-mono text-xs text-slate-500">
              Total: {totalWeight} pts
            </span>
          </CardHeader>
          <CardContent className="space-y-4">
            {(
              [
                ["age", "Age Range Alignment"],
                ["location", "Geographic Proximity"],
                ["interests", "Shared Lifestyle Interests"],
                ["values", "Core Values Overlap"],
              ] as const
            ).map(([key, label]) => {
              const pct =
                totalWeight > 0
                  ? Math.round((draft.weights[key] / totalWeight) * 100)
                  : 0;
              return (
                <div key={key} className="space-y-1">
                  <div className="flex justify-between text-xs">
                    <span className="font-medium text-slate-700">{label}</span>
                    <span className="font-mono text-slate-500 tabular-nums">
                      {draft.weights[key]} pts ({pct}%)
                    </span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={40}
                    value={draft.weights[key]}
                    onChange={(e) =>
                      setDraft({
                        ...draft,
                        weights: {
                          ...draft.weights,
                          [key]: Number(e.target.value),
                        },
                      })
                    }
                    className="w-full accent-slate-900"
                  />
                </div>
              );
            })}
          </CardContent>
        </Card>
      </div>

      {/* Email Templates Editor */}
      <Card>
        <CardHeader>
          <div>
            <h2 className="text-sm font-semibold text-slate-900">
              Email Templates
            </h2>
            <p className="text-xs text-slate-500">
              Edit introduction, decline update, and mutual-acceptance templates
            </p>
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={() => setPreviewMode((prev) => !prev)}
          >
            {previewMode ? (
              <>
                <Pencil className="h-3.5 w-3.5" />
                Edit Mode
              </>
            ) : (
              <>
                <Eye className="h-3.5 w-3.5" />
                Preview Mode
              </>
            )}
          </Button>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex flex-wrap gap-1.5">
            {draft.emailTemplates.map((tpl) => (
              <button
                key={tpl.id}
                type="button"
                onClick={() => setSelectedTemplateId(tpl.id)}
                className={cn(
                  "rounded-md border px-3 py-1.5 text-xs font-medium cursor-pointer",
                  tpl.id === selectedTemplateId
                    ? "border-slate-900 bg-slate-900 text-white"
                    : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50",
                )}
              >
                {tpl.name}
              </button>
            ))}
          </div>

          {selectedTemplate ? (
            previewMode ? (
              <div className="rounded-lg border border-slate-200 bg-slate-50 p-5 space-y-3 text-sm">
                <p className="text-xs text-slate-500">
                  Subject:{" "}
                  <span className="font-medium text-slate-900">
                    {selectedTemplate.subject}
                  </span>
                </p>
                <div className="whitespace-pre-wrap rounded-md border border-slate-200 bg-white p-4 text-xs leading-relaxed text-slate-700">
                  {selectedTemplate.body}
                </div>
              </div>
            ) : (
              <div className="space-y-3">
                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1">
                    Email Subject
                  </label>
                  <input
                    value={selectedTemplate.subject}
                    onChange={(e) =>
                      updateTemplate({ subject: e.target.value })
                    }
                    className="w-full rounded-md border border-slate-200 bg-white px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1">
                    Email Body
                  </label>
                  <textarea
                    rows={6}
                    value={selectedTemplate.body}
                    onChange={(e) => updateTemplate({ body: e.target.value })}
                    className="w-full rounded-md border border-slate-200 bg-white px-3 py-2 text-xs font-mono leading-relaxed"
                  />
                </div>
                <div className="flex flex-wrap items-center gap-1.5 text-[11px] text-slate-500">
                  <span>Available tags:</span>
                  {[
                    "{{member_name}}",
                    "{{candidate_name}}",
                    "{{compatibility_summary}}",
                    "{{yes_link}}",
                    "{{no_link}}",
                    "{{reference_code}}",
                  ].map((tag) => (
                    <code
                      key={tag}
                      className="rounded border border-slate-200 bg-slate-50 px-1.5 py-0.5 font-mono text-slate-700"
                    >
                      {tag}
                    </code>
                  ))}
                </div>
              </div>
            )
          ) : null}
        </CardContent>
      </Card>

      {/* Supabase Infrastructure Health */}
      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <Database className="h-4 w-4 text-slate-600" />
            <h2 className="text-sm font-semibold text-slate-900">
              Connection Status
            </h2>
          </div>
          <div className="flex items-center gap-2">
            {health?.restReachable ? (
              <Badge tone="emerald">
                <CheckCircle2 className="h-3 w-3" />
                Connected
              </Badge>
            ) : (
              <Badge tone="amber">Checking</Badge>
            )}
            <Button variant="outline" size="sm" onClick={clearLocalWorkspace}>
              Clear Local Cache
            </Button>
          </div>
        </CardHeader>
        <CardContent className="grid grid-cols-1 gap-3 sm:grid-cols-3 text-xs">
          <div className="rounded-md border border-slate-200 bg-slate-50 p-3.5">
            <p className="text-slate-500">API Connection</p>
            <p className="mt-1 font-semibold text-slate-900">
              {health?.restReachable ? "Reachable" : "Pending"}
            </p>
          </div>
          <div className="rounded-md border border-slate-200 bg-slate-50 p-3.5">
            <p className="text-slate-500">Photo Storage</p>
            <p className="mt-1 font-semibold text-slate-900">
              {health?.storageReady ? "Ready" : "Not provisioned"}
            </p>
          </div>
          <div className="rounded-md border border-slate-200 bg-slate-50 p-3.5">
            <p className="text-slate-500">Database Schema</p>
            <p className="mt-1 font-semibold text-slate-900 flex items-center gap-1.5">
              {health?.schemaReady ? (
                <>
                  <ShieldCheck className="h-4 w-4 text-emerald-600" />
                  Ready
                </>
              ) : (
                "Pending migration"
              )}
            </p>
          </div>
        </CardContent>
      </Card>
    </PageTransition>
  );
}
