import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { analyzeCandidate } from "@/lib/analyze.functions";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { Sparkles, Upload } from "lucide-react";

export const Route = createFileRoute("/_authenticated/analyze")({ component: AnalyzePage });

const AGENT_STEPS = [
  "Resume Agent parsing your background…",
  "Skill Analysis Agent mapping gaps…",
  "Internship Matching Agent ranking roles…",
  "Interview Intelligence Agent drafting questions…",
  "Roadmap Agent building your 90-day plan…",
  "Recruiter Summary Agent finalizing…",
];

function AnalyzePage() {
  const navigate = useNavigate();
  const analyze = useServerFn(analyzeCandidate);
  const [title, setTitle] = useState("");
  const [resumeText, setResumeText] = useState("");
  const [manualSkills, setManualSkills] = useState("");
  const [step, setStep] = useState(0);

  const mut = useMutation({
    mutationFn: async () => {
      // simulate progress while AI runs
      const interval = setInterval(() => setStep((s) => Math.min(s + 1, AGENT_STEPS.length - 1)), 1800);
      try {
        return await analyze({ data: { resumeText, manualSkills: manualSkills || undefined, title: title || undefined } });
      } finally { clearInterval(interval); }
    },
    onSuccess: (res) => { toast.success("Analysis complete"); navigate({ to: "/analysis/$id", params: { id: res.id } }); },
    onError: (e) => { setStep(0); toast.error(e instanceof Error ? e.message : "Analysis failed"); },
  });

  async function onPdf(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]; if (!file) return;
    if (file.type !== "application/pdf") { toast.error("Please upload a PDF"); return; }
    try {
      const pdfjs: any = await import("pdfjs-dist" as string);
      // @ts-ignore
      const workerUrl = (await import("pdfjs-dist/build/pdf.worker.mjs?url" as string)).default;
      pdfjs.GlobalWorkerOptions.workerSrc = workerUrl;
      const buf = await file.arrayBuffer();
      const doc = await pdfjs.getDocument({ data: buf }).promise;
      let text = "";
      for (let i = 1; i <= doc.numPages; i++) {
        const p = await doc.getPage(i);
        const c = await p.getTextContent();
        text += c.items.map((it: any) => it.str).join(" ") + "\n";
      }
      setResumeText(text.trim());
      toast.success(`Extracted ${doc.numPages} page(s)`);
    } catch (err) {
      console.error(err);
      toast.error("Could not read PDF. Paste the text instead.");
    }
  }

  if (mut.isPending) {
    return (
      <div className="grid min-h-[60vh] place-items-center">
        <div className="glass-strong w-full max-w-lg rounded-3xl p-10 text-center glow">
          <div className="mx-auto mb-6 grid h-14 w-14 animate-pulse place-items-center rounded-2xl bg-[image:var(--gradient-primary)] text-primary-foreground">
            <Sparkles className="h-6 w-6" />
          </div>
          <h2 className="text-xl font-semibold">Coordinator is orchestrating…</h2>
          <p className="mt-3 text-sm text-[var(--electric-glow)]">{AGENT_STEPS[step]}</p>
          <div className="mt-6 h-1.5 overflow-hidden rounded-full bg-muted">
            <div className="h-full bg-[image:var(--gradient-primary)] transition-all" style={{ width: `${((step + 1) / AGENT_STEPS.length) * 100}%` }} />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl">
      <h1 className="text-3xl font-semibold">New analysis</h1>
      <p className="mt-1 text-muted-foreground">Paste your resume text, upload a PDF, or list your skills manually.</p>

      <form onSubmit={(e) => { e.preventDefault(); if (resumeText.trim().length < 20) { toast.error("Please add more detail (min 20 chars)"); return; } mut.mutate(); }} className="mt-8 space-y-5">
        <div>
          <Label htmlFor="title">Title (optional)</Label>
          <Input id="title" placeholder="e.g. Summer 2026 internship search" value={title} onChange={(e) => setTitle(e.target.value)} />
        </div>

        <div>
          <div className="mb-2 flex items-center justify-between">
            <Label htmlFor="resume">Resume text</Label>
            <label className="inline-flex cursor-pointer items-center gap-1.5 text-xs text-[var(--electric-glow)] hover:underline">
              <Upload className="h-3.5 w-3.5" /> Upload PDF
              <input type="file" accept="application/pdf" className="hidden" onChange={onPdf} />
            </label>
          </div>
          <Textarea id="resume" rows={12} placeholder="Paste your resume here… include education, projects, skills, and any experience." value={resumeText} onChange={(e) => setResumeText(e.target.value)} />
        </div>

        <div>
          <Label htmlFor="skills">Additional skills (optional)</Label>
          <Textarea id="skills" rows={3} placeholder="e.g. React, Python, SQL, problem solving, public speaking" value={manualSkills} onChange={(e) => setManualSkills(e.target.value)} />
        </div>

        <Button type="submit" size="lg" className="w-full bg-[image:var(--gradient-primary)] text-primary-foreground hover:opacity-90 glow">
          <Sparkles className="mr-2 h-4 w-4" /> Run multi-agent analysis
        </Button>
      </form>
    </div>
  );
}