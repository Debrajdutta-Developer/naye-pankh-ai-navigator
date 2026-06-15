import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { listAnalyses, deleteAnalysis } from "@/lib/analyze.functions";
import { Button } from "@/components/ui/button";
import { Plus, Trash2, FileText } from "lucide-react";
import { toast } from "sonner";

export const Route = createFileRoute("/_authenticated/dashboard")({ component: Dashboard });

function Dashboard() {
  const list = useServerFn(listAnalyses);
  const del = useServerFn(deleteAnalysis);
  const navigate = useNavigate();
  const { data, isLoading, refetch } = useQuery({ queryKey: ["analyses"], queryFn: () => list() });
  const removeMut = useMutation({
    mutationFn: (id: string) => del({ data: { id } }),
    onSuccess: () => { toast.success("Deleted"); refetch(); },
    onError: (e) => toast.error(e instanceof Error ? e.message : "Failed"),
  });

  return (
    <div>
      <div className="mb-8 flex items-end justify-between">
        <div>
          <h1 className="text-3xl font-semibold">Your analyses</h1>
          <p className="mt-1 text-muted-foreground">Every report assembled by the coordinator agent.</p>
        </div>
        <Button onClick={() => navigate({ to: "/analyze" })} className="bg-[image:var(--gradient-primary)] text-primary-foreground hover:opacity-90 glow">
          <Plus className="mr-2 h-4 w-4" /> New analysis
        </Button>
      </div>

      {isLoading ? (
        <div className="glass rounded-2xl p-10 text-center text-muted-foreground">Loading…</div>
      ) : !data || data.length === 0 ? (
        <div className="glass rounded-2xl p-16 text-center">
          <FileText className="mx-auto h-10 w-10 text-muted-foreground" />
          <h3 className="mt-4 text-lg font-medium">No analyses yet</h3>
          <p className="mt-1 text-sm text-muted-foreground">Drop in your resume and let the agents go to work.</p>
          <Link to="/analyze"><Button className="mt-6 bg-[image:var(--gradient-primary)] text-primary-foreground hover:opacity-90">Run your first analysis</Button></Link>
        </div>
      ) : (
        <div className="grid gap-3 md:grid-cols-2">
          {data.map((a) => (
            <div key={a.id} className="glass group rounded-2xl p-5 transition-all hover:translate-y-[-2px] hover:glow">
              <div className="flex items-start justify-between gap-3">
                <Link to="/analysis/$id" params={{ id: a.id }} className="flex-1">
                  <h3 className="font-semibold">{a.title}</h3>
                  <p className="mt-1 text-xs text-muted-foreground">{new Date(a.created_at).toLocaleString()}</p>
                </Link>
                <Button size="icon" variant="ghost" onClick={() => removeMut.mutate(a.id)} disabled={removeMut.isPending}>
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}