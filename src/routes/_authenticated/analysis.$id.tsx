import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { getAnalysis } from "@/lib/analyze.functions";
import type { AnalysisResult } from "@/lib/analyze.functions";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Progress } from "@/components/ui/progress";
import { ArrowLeft, Briefcase, Brain, MessageSquare, Map, Target, User } from "lucide-react";

export const Route = createFileRoute("/_authenticated/analysis/$id")({ component: AnalysisView });

function AnalysisView() {
  const { id } = Route.useParams();
  const get = useServerFn(getAnalysis);
  const { data, isLoading, error } = useQuery({
    queryKey: ["analysis", id],
    queryFn: () => get({ data: { id } }),
  });

  if (isLoading) return <div className="glass rounded-2xl p-10 text-center">Loading…</div>;
  if (error || !data) return <div className="glass rounded-2xl p-10 text-center text-destructive">Couldn't load this analysis.</div>;

  const r = data.result as AnalysisResult;

  return (
    <div>
      <Link to="/dashboard"><Button variant="ghost" size="sm" className="mb-4"><ArrowLeft className="mr-2 h-4 w-4"/>Back</Button></Link>
      <div className="glass-strong rounded-3xl p-8 glow">
        <p className="text-xs uppercase tracking-widest text-[var(--electric-glow)]">{r.candidate_profile.experience_level} · ~{r.candidate_profile.years_estimate} yrs</p>
        <h1 className="mt-2 text-3xl font-semibold">{r.candidate_profile.name || data.title}</h1>
        <p className="mt-1 text-muted-foreground">{r.candidate_profile.headline}</p>
        <p className="mt-4 text-sm">{r.candidate_profile.summary}</p>
        <div className="mt-5 flex flex-wrap gap-1.5">
          {r.candidate_profile.skills.map((s) => <Badge key={s} variant="secondary">{s}</Badge>)}
        </div>
      </div>

      <Tabs defaultValue="matches" className="mt-8">
        <TabsList className="glass">
          <TabsTrigger value="matches"><Briefcase className="mr-2 h-4 w-4"/>Matches</TabsTrigger>
          <TabsTrigger value="skills"><Brain className="mr-2 h-4 w-4"/>Skill gaps</TabsTrigger>
          <TabsTrigger value="interview"><MessageSquare className="mr-2 h-4 w-4"/>Interview</TabsTrigger>
          <TabsTrigger value="roadmap"><Map className="mr-2 h-4 w-4"/>Roadmap</TabsTrigger>
          <TabsTrigger value="recruiter"><Target className="mr-2 h-4 w-4"/>Recruiter</TabsTrigger>
          <TabsTrigger value="projects"><User className="mr-2 h-4 w-4"/>Projects</TabsTrigger>
        </TabsList>

        <TabsContent value="matches" className="mt-6 grid gap-3 md:grid-cols-2">
          {r.internship_matches.map((m) => (
            <div key={m.role} className="glass rounded-2xl p-5">
              <div className="flex items-start justify-between gap-3">
                <h3 className="font-semibold">{m.role}</h3>
                <span className="text-sm font-bold text-[var(--electric-glow)]">{m.match_score}%</span>
              </div>
              <Progress value={m.match_score} className="mt-2 h-1.5" />
              <p className="mt-3 text-sm text-muted-foreground">{m.reason}</p>
              <div className="mt-3 flex flex-wrap gap-1.5">{m.required_skills.map((s) => <Badge key={s} variant="outline" className="text-xs">{s}</Badge>)}</div>
            </div>
          ))}
        </TabsContent>

        <TabsContent value="skills" className="mt-6 grid gap-4 md:grid-cols-3">
          <SkillCol title="Strong" items={r.skill_analysis.strong_skills} tone="accent" />
          <SkillCol title="Weak" items={r.skill_analysis.weak_skills} tone="muted" />
          <SkillCol title="Missing" items={r.skill_analysis.missing_skills} tone="destructive" />
          <div className="md:col-span-3 glass rounded-2xl p-5">
            <h3 className="mb-3 font-semibold">Learning priorities</h3>
            <div className="space-y-2">
              {r.skill_analysis.learning_priorities.map((p) => (
                <div key={p.skill} className="flex items-start gap-3 rounded-lg bg-muted/40 p-3 text-sm">
                  <Badge variant={p.priority === "High" ? "destructive" : "secondary"}>{p.priority}</Badge>
                  <div><div className="font-medium">{p.skill}</div><div className="text-muted-foreground">{p.reason}</div></div>
                </div>
              ))}
            </div>
          </div>
        </TabsContent>

        <TabsContent value="interview" className="mt-6 grid gap-4 md:grid-cols-2">
          <div className="glass rounded-2xl p-5">
            <h3 className="mb-3 font-semibold">Technical questions</h3>
            <ol className="space-y-3 text-sm">
              {r.interview_prep.technical_questions.map((q, i) => (
                <li key={i}><Badge variant="outline" className="mr-2 text-xs">{q.topic}</Badge>{q.question}</li>
              ))}
            </ol>
          </div>
          <div className="glass rounded-2xl p-5">
            <h3 className="mb-3 font-semibold">HR questions</h3>
            <ol className="list-decimal space-y-2 pl-5 text-sm">
              {r.interview_prep.hr_questions.map((q, i) => <li key={i}>{q}</li>)}
            </ol>
          </div>
          <div className="glass rounded-2xl p-5 md:col-span-2">
            <h3 className="mb-3 font-semibold">Improvement tips</h3>
            <ul className="list-disc space-y-1.5 pl-5 text-sm">
              {r.interview_prep.improvement_tips.map((t, i) => <li key={i}>{t}</li>)}
            </ul>
          </div>
        </TabsContent>

        <TabsContent value="roadmap" className="mt-6 space-y-4">
          <RoadmapPhase title="30 days · Foundations" items={r.roadmap.days_30} />
          <RoadmapPhase title="60 days · Depth" items={r.roadmap.days_60} />
          <RoadmapPhase title="90 days · Ship & apply" items={r.roadmap.days_90} />
        </TabsContent>

        <TabsContent value="recruiter" className="mt-6">
          <div className="glass-strong rounded-2xl p-6 glow">
            <div className="flex items-center justify-between">
              <h3 className="text-xl font-semibold">{r.recruiter_summary.headline}</h3>
              <Badge className="bg-[image:var(--gradient-primary)] text-primary-foreground">{r.recruiter_summary.hire_recommendation}</Badge>
            </div>
            <p className="mt-3 text-sm">{r.recruiter_summary.summary}</p>
            <div className="mt-5 grid gap-4 md:grid-cols-2">
              <div><h4 className="mb-2 text-sm font-semibold text-[var(--electric-glow)]">Strengths</h4><ul className="list-disc space-y-1 pl-5 text-sm">{r.recruiter_summary.strengths.map((s,i)=><li key={i}>{s}</li>)}</ul></div>
              <div><h4 className="mb-2 text-sm font-semibold text-destructive">Risks</h4><ul className="list-disc space-y-1 pl-5 text-sm">{r.recruiter_summary.risks.map((s,i)=><li key={i}>{s}</li>)}</ul></div>
            </div>
            <div className="mt-5"><h4 className="mb-2 text-sm font-semibold">Recommended roles</h4><div className="flex flex-wrap gap-1.5">{r.recruiter_summary.recommended_roles.map((s)=><Badge key={s} variant="secondary">{s}</Badge>)}</div></div>
          </div>
        </TabsContent>

        <TabsContent value="projects" className="mt-6 grid gap-3 md:grid-cols-2">
          {r.candidate_profile.projects.map((p, i) => (
            <div key={i} className="glass rounded-2xl p-5">
              <h3 className="font-semibold">{p.name}</h3>
              <p className="mt-1 text-sm text-muted-foreground">{p.description}</p>
              <div className="mt-3 flex flex-wrap gap-1.5">{p.tech.map((t) => <Badge key={t} variant="outline" className="text-xs">{t}</Badge>)}</div>
            </div>
          ))}
        </TabsContent>
      </Tabs>
    </div>
  );
}

function SkillCol({ title, items, tone }: { title: string; items: string[]; tone: "accent" | "muted" | "destructive" }) {
  return (
    <div className="glass rounded-2xl p-5">
      <h3 className="mb-3 font-semibold">{title}</h3>
      <div className="flex flex-wrap gap-1.5">
        {items.length === 0 ? <span className="text-xs text-muted-foreground">None</span> :
          items.map((s) => <Badge key={s} variant={tone === "destructive" ? "destructive" : "secondary"}>{s}</Badge>)}
      </div>
    </div>
  );
}

function RoadmapPhase({ title, items }: { title: string; items: { week: string; focus: string; tasks: string[] }[] }) {
  return (
    <div className="glass rounded-2xl p-5">
      <h3 className="mb-4 font-semibold">{title}</h3>
      <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-4">
        {items.map((w, i) => (
          <div key={i} className="rounded-xl bg-muted/40 p-3">
            <div className="text-xs font-semibold uppercase tracking-wider text-[var(--electric-glow)]">{w.week}</div>
            <div className="mt-1 text-sm font-medium">{w.focus}</div>
            <ul className="mt-2 list-disc space-y-1 pl-4 text-xs text-muted-foreground">{w.tasks.map((t, j) => <li key={j}>{t}</li>)}</ul>
          </div>
        ))}
      </div>
    </div>
  );
}