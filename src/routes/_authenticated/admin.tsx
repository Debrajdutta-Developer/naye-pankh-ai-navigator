import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { listAllAnalyses, getMyRoles, grantAdminToSelf } from "@/lib/admin.functions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useState } from "react";
import { toast } from "sonner";
import { ShieldCheck } from "lucide-react";

export const Route = createFileRoute("/_authenticated/admin")({ component: AdminPage });

function AdminPage() {
  const rolesFn = useServerFn(getMyRoles);
  const listFn = useServerFn(listAllAnalyses);
  const grantFn = useServerFn(grantAdminToSelf);
  const [code, setCode] = useState("");

  const rolesQ = useQuery({ queryKey: ["my-roles"], queryFn: () => rolesFn() });
  const isAdmin = (rolesQ.data ?? []).some((r) => r === "admin" || r === "recruiter");

  const listQ = useQuery({
    queryKey: ["admin-analyses"],
    queryFn: () => listFn(),
    enabled: isAdmin,
  });

  const grantMut = useMutation({
    mutationFn: (c: string) => grantFn({ data: { code: c } }),
    onSuccess: () => { toast.success("Admin granted"); rolesQ.refetch(); },
    onError: (e) => toast.error(e instanceof Error ? e.message : "Failed"),
  });

  if (rolesQ.isLoading) return <p className="text-muted-foreground">Loading…</p>;

  if (!isAdmin) {
    return (
      <div className="mx-auto max-w-md">
        <div className="glass rounded-2xl p-8">
          <ShieldCheck className="mb-3 h-8 w-8 text-[var(--electric-glow)]" />
          <h1 className="text-2xl font-semibold">Admin access</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            Enter the bootstrap code to grant yourself admin/recruiter access.
          </p>
          <form
            onSubmit={(e) => { e.preventDefault(); if (code) grantMut.mutate(code); }}
            className="mt-5 space-y-3"
          >
            <Input placeholder="Bootstrap code" value={code} onChange={(e) => setCode(e.target.value)} />
            <Button type="submit" disabled={grantMut.isPending} className="w-full bg-[image:var(--gradient-primary)] text-primary-foreground">
              Unlock admin
            </Button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-semibold">Recruiter dashboard</h1>
          <p className="text-muted-foreground">All candidate analyses across the platform.</p>
        </div>
      </div>

      {listQ.isLoading ? (
        <p className="text-muted-foreground">Loading analyses…</p>
      ) : !listQ.data?.length ? (
        <div className="glass rounded-2xl p-8 text-center text-muted-foreground">No analyses yet.</div>
      ) : (
        <div className="overflow-hidden rounded-2xl glass">
          <table className="w-full text-sm">
            <thead className="text-left text-xs uppercase text-muted-foreground">
              <tr><th className="p-4">Candidate</th><th className="p-4">Top role</th><th className="p-4">Match</th><th className="p-4">Verdict</th><th className="p-4">Date</th><th></th></tr>
            </thead>
            <tbody>
              {listQ.data.map((a) => (
                <tr key={a.id} className="border-t border-border/40 hover:bg-white/5">
                  <td className="p-4">
                    <div className="font-medium">{a.candidate_name}</div>
                    <div className="text-xs text-muted-foreground">{a.headline}</div>
                  </td>
                  <td className="p-4">{a.top_role || "—"}</td>
                  <td className="p-4">{a.match_score != null ? `${a.match_score}%` : "—"}</td>
                  <td className="p-4">{a.hire_recommendation || "—"}</td>
                  <td className="p-4 text-muted-foreground">{new Date(a.created_at).toLocaleDateString()}</td>
                  <td className="p-4">
                    <Link to="/analysis/$id" params={{ id: a.id }}>
                      <Button size="sm" variant="ghost">View</Button>
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}