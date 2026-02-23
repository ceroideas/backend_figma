"use client";

import { trpc } from "@/lib/trpc-client";
import { Header } from "@/components/layout/header";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";

export default function AdminSimulationsPage() {
  const { data } = trpc.admin.listSimulations.useQuery();
  const utils = trpc.useUtils();
  const deleteSimulation = trpc.admin.deleteSimulation.useMutation({
    onSuccess: () => {
      utils.admin.listSimulations.invalidate();
      toast.success("Simulation deleted");
    },
  });

  return (
    <div>
      <Header title="Simulations (Admin)" />

      <div className="p-6">
        <div className="overflow-auto rounded-lg border">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-muted/50">
                <th className="text-left py-3 px-4">ID</th>
                <th className="text-left py-3 px-4">Name</th>
                <th className="text-left py-3 px-4">Project</th>
                <th className="text-center py-3 px-4">Steps</th>
                <th className="text-center py-3 px-4">Time</th>
                <th className="text-center py-3 px-4">Size (MB)</th>
                <th className="text-left py-3 px-4">Created</th>
                <th className="text-right py-3 px-4">Actions</th>
              </tr>
            </thead>
            <tbody>
              {data?.map((sim) => (
                <tr key={sim.id} className="border-t">
                  <td className="py-2 px-4">{sim.id}</td>
                  <td className="py-2 px-4 font-medium">{sim.name ?? "-"}</td>
                  <td className="py-2 px-4">{sim.project_name}</td>
                  <td className="py-2 px-4 text-center">{sim.steps ?? "-"}</td>
                  <td className="py-2 px-4 text-center tabular-nums">
                    {sim.execution_time}
                  </td>
                  <td className="py-2 px-4 text-center tabular-nums">
                    {sim.csvDataSize}
                  </td>
                  <td className="py-2 px-4">
                    {new Date(sim.created_at).toLocaleDateString()}
                  </td>
                  <td className="py-2 px-4 text-right">
                    <Button
                      variant="ghost"
                      size="sm"
                      className="text-destructive"
                      onClick={() => {
                        if (confirm("Delete this simulation?")) {
                          deleteSimulation.mutate({ id: sim.id });
                        }
                      }}
                    >
                      Delete
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {data && (
          <div className="mt-4">
            <p className="text-sm text-muted-foreground">{data.length} simulations total</p>
          </div>
        )}
      </div>
    </div>
  );
}
