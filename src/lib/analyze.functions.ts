import { createServerFn } from "@tanstack/react-start";
import { generateObject } from "ai";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { createLovableAiGatewayProvider } from "./ai-gateway.server";

export const AnalysisSchema = z.object({
  candidate_profile: z.object({
    name: z.string().describe("Candidate full name, or 'Candidate' if unknown"),
    headline: z.string(),
    experience_level: z.string().describe("Beginner | Intermediate | Advanced"),
    years_estimate: z.number(),
    skills: z.array(z.string()),
    projects: z.array(z.object({
      name: z.string(),
      description: z.string(),
      tech: z.array(z.string()),
    })),
    summary: z.string(),
  }),
  skill_analysis: z.object({
    strong_skills: z.array(z.string()),
    weak_skills: z.array(z.string()),
    missing_skills: z.array(z.string()),
    learning_priorities: z.array(z.object({
      skill: z.string(),
      priority: z.string().describe("High | Medium | Low"),
      reason: z.string(),
    })),
  }),
  internship_matches: z.array(z.object({
    role: z.string(),
    match_score: z.number(),
    reason: z.string(),
    required_skills: z.array(z.string()),
  })),
  interview_prep: z.object({
    technical_questions: z.array(z.object({
      question: z.string(),
      topic: z.string(),
    })),
    hr_questions: z.array(z.string()),
    improvement_tips: z.array(z.string()),
  }),
  roadmap: z.object({
    days_30: z.array(z.object({ week: z.string(), focus: z.string(), tasks: z.array(z.string()) })),
    days_60: z.array(z.object({ week: z.string(), focus: z.string(), tasks: z.array(z.string()) })),
    days_90: z.array(z.object({ week: z.string(), focus: z.string(), tasks: z.array(z.string()) })),
  }),
  recruiter_summary: z.object({
    headline: z.string(),
    summary: z.string(),
    strengths: z.array(z.string()),
    risks: z.array(z.string()),
    recommended_roles: z.array(z.string()),
    hire_recommendation: z.string().describe("Strong Hire | Hire | Maybe | Not Yet"),
  }),
});

export type AnalysisResult = z.infer<typeof AnalysisSchema>;

const SYSTEM_PROMPT = `You are the Coordinator Agent of NayePankh — an AI Talent Discovery System orchestrating 7 specialist agents:

1. Resume Agent — extract candidate profile, skills, projects, experience level.
2. Skill Analysis Agent — identify strong/weak/missing skills and learning priorities for the modern tech industry (2026).
3. Internship Matching Agent — match the candidate to: AI Development, AI Agent Development, Python Development, Data Analytics, Frontend Development, Web Development, Backend Development, Full Stack Development. Return only the top 3-5 most relevant roles with a score 0-100 and concrete reasons.
4. Interview Intelligence Agent — generate 6 technical interview questions tailored to the candidate's strongest stack, 5 HR questions, and 3-5 improvement tips.
5. Roadmap Agent — build a phased 30/60/90-day learning roadmap. Each phase has weekly milestones (week label, focus, tasks).
6. Recruiter Summary Agent — produce a crisp hiring summary, strengths, risks, recommended roles, and an overall recommendation.

Rules:
- Be specific, factual, and grounded in what the candidate provided. Do not invent credentials.
- If the input is sparse, infer cautiously and lower experience_level accordingly.
- All output MUST conform exactly to the structured schema. Never include markdown in JSON fields.
- Use Indian student context where helpful (NayePankh is for Indian students), but stay globally relevant.
- Keep prose concise and actionable.`;

export const analyzeCandidate = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => z.object({
    resumeText: z.string().min(20).max(20000),
    manualSkills: z.string().max(2000).optional(),
    title: z.string().max(120).optional(),
  }).parse(input))
  .handler(async ({ data, context }) => {
    const key = process.env.LOVABLE_API_KEY;
    if (!key) throw new Error("AI is not configured. Missing LOVABLE_API_KEY.");

    const gateway = createLovableAiGatewayProvider(key);
    const model = gateway("google/gemini-2.5-flash");

    const userPrompt = `CANDIDATE INPUT (resume / background):\n"""\n${data.resumeText}\n"""\n\n${
      data.manualSkills ? `ADDITIONAL SELF-REPORTED SKILLS:\n${data.manualSkills}\n\n` : ""
    }Run all 7 agents in coordination and return the final unified structured analysis.`;

    let result;
    try {
      result = await generateObject({
        model,
        system: SYSTEM_PROMPT,
        prompt: userPrompt,
        schema: AnalysisSchema,
        mode: "json",
      });
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : String(err);
      if (msg.includes("429")) throw new Error("Rate limit reached. Please wait a moment and try again.");
      if (msg.includes("402")) throw new Error("AI credits exhausted. Please add credits in your workspace billing.");
      throw new Error(`Analysis failed: ${msg}`);
    }

    const analysis = result.object as AnalysisResult;

    const title =
      data.title?.trim() ||
      analysis.candidate_profile.name?.trim() ||
      "Analysis";

    const { data: row, error } = await context.supabase
      .from("analyses")
      .insert({
        user_id: context.userId,
        title,
        raw_input: data.resumeText,
        result: analysis,
      })
      .select("id")
      .single();

    if (error) throw new Error(`Could not save analysis: ${error.message}`);
    return { id: row.id, analysis };
  });

export const listAnalyses = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { data, error } = await context.supabase
      .from("analyses")
      .select("id, title, created_at")
      .order("created_at", { ascending: false })
      .limit(50);
    if (error) throw new Error(error.message);
    return data ?? [];
  });

export const getAnalysis = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => z.object({ id: z.string().uuid() }).parse(input))
  .handler(async ({ data, context }) => {
    const { data: row, error } = await context.supabase
      .from("analyses")
      .select("id, title, created_at, raw_input, result")
      .eq("id", data.id)
      .single();
    if (error) throw new Error(error.message);
    return row;
  });

export const deleteAnalysis = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => z.object({ id: z.string().uuid() }).parse(input))
  .handler(async ({ data, context }) => {
    const { error } = await context.supabase.from("analyses").delete().eq("id", data.id);
    if (error) throw new Error(error.message);
    return { ok: true };
  });