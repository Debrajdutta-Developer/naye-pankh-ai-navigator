import { createFileRoute } from "@tanstack/react-router";
import { Link } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { Sparkles, Brain, Target, GraduationCap, Briefcase, MessageSquare, Map, ClipboardCheck } from "lucide-react";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "NayePankh — AI Talent Discovery & Internship Screening" },
      { name: "description", content: "An AI operating system for student careers. Analyze your resume with 7 specialist agents, find matching internships, fix skill gaps, and get a 30/60/90-day roadmap." },
      { property: "og:title", content: "NayePankh — AI Talent Discovery" },
      { property: "og:description", content: "Multi-agent AI for internship discovery, skill gap analysis, interview prep, and personalized learning roadmaps." },
    ],
  }),
  component: Index,
});

const AGENTS = [
  { icon: ClipboardCheck, name: "Resume Agent", desc: "Parses your resume, extracts skills, projects, and experience level." },
  { icon: Brain, name: "Skill Analysis Agent", desc: "Identifies your strengths, weaknesses, and the gaps holding you back." },
  { icon: Briefcase, name: "Internship Matching Agent", desc: "Matches you to 8 specialized internship tracks with reasons." },
  { icon: MessageSquare, name: "Interview Intelligence Agent", desc: "Generates technical + HR interview questions tailored to you." },
  { icon: Map, name: "Roadmap Agent", desc: "Builds a 30 / 60 / 90-day learning plan with weekly milestones." },
  { icon: Target, name: "Recruiter Summary Agent", desc: "Produces a recruiter-grade hiring summary with strengths & risks." },
  { icon: GraduationCap, name: "Coordinator Agent", desc: "Orchestrates every agent and assembles the final intelligence." },
];

function Index() {
  return (
    <div className="min-h-screen text-foreground">
      <nav className="mx-auto flex max-w-6xl items-center justify-between px-6 py-6">
        <Link to="/" className="flex items-center gap-2 text-lg font-semibold">
          <span className="grid h-8 w-8 place-items-center rounded-lg glass-strong glow">
            <Sparkles className="h-4 w-4 text-[var(--electric-glow)]" />
          </span>
          <span>NayePankh</span>
        </Link>
        <div className="flex items-center gap-3">
          <Link to="/auth"><Button variant="ghost">Sign in</Button></Link>
          <Link to="/auth"><Button className="bg-[image:var(--gradient-primary)] text-primary-foreground hover:opacity-90 glow">Get started</Button></Link>
        </div>
      </nav>

      <header className="mx-auto max-w-5xl px-6 pt-16 pb-24 text-center">
        <div className="mb-6 inline-flex items-center gap-2 rounded-full glass px-4 py-1.5 text-xs uppercase tracking-widest text-[var(--electric-glow)]">
          <Sparkles className="h-3.5 w-3.5" /> Multi-agent AI · Powered by Lovable AI
        </div>
        <h1 className="text-balance text-5xl font-bold leading-[1.05] tracking-tight md:text-7xl">
          The <span className="text-gradient">AI operating system</span><br/>for your career.
        </h1>
        <p className="mx-auto mt-6 max-w-2xl text-pretty text-lg text-muted-foreground">
          NayePankh runs seven specialist AI agents on your resume — discovering internships,
          surfacing skill gaps, drilling interview prep, and shipping you a 30/60/90-day roadmap.
        </p>
        <div className="mt-10 flex flex-wrap items-center justify-center gap-3">
          <Link to="/auth">
            <Button size="lg" className="h-12 px-7 bg-[image:var(--gradient-primary)] text-primary-foreground hover:opacity-90 glow">
              Analyze my resume
            </Button>
          </Link>
          <a href="#agents">
            <Button size="lg" variant="ghost" className="h-12 px-7">See the agents →</Button>
          </a>
        </div>
      </header>

      <section id="agents" className="mx-auto max-w-6xl px-6 pb-24">
        <div className="mb-10 flex items-end justify-between">
          <div>
            <h2 className="text-3xl font-semibold md:text-4xl">Seven agents. One mission.</h2>
            <p className="mt-2 max-w-xl text-muted-foreground">Each agent is purpose-built; the Coordinator runs the show and returns a single, structured intelligence report.</p>
          </div>
        </div>
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {AGENTS.map((a) => (
            <div key={a.name} className="glass group rounded-2xl p-6 transition-all hover:translate-y-[-2px] hover:glow">
              <div className="mb-4 inline-grid h-10 w-10 place-items-center rounded-xl bg-[image:var(--gradient-primary)] text-primary-foreground">
                <a.icon className="h-5 w-5" />
              </div>
              <h3 className="text-lg font-semibold">{a.name}</h3>
              <p className="mt-1.5 text-sm text-muted-foreground">{a.desc}</p>
            </div>
          ))}
        </div>
      </section>

      <footer className="border-t border-border/60 py-8 text-center text-xs text-muted-foreground">
        NayePankh · Built with Lovable AI · {new Date().getFullYear()}
      </footer>
    </div>
  );
}
