"use client";

import { useState } from "react";
import { trpc } from "@/lib/trpc-client";
import { Header } from "@/components/layout/header";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";

export default function AdminProjectsPage() {
  const [search, setSearch] = useState("");

  const { data } = trpc.admin.listProjects.useQuery();
  const utils = trpc.useUtils();
  const deleteProject = trpc.admin.deleteProject.useMutation({
    onSuccess: () => {
      utils.admin.listProjects.invalidate();
      toast.success("Project deleted");
    },
  });

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const projects = data as any[] | undefined;
  const filtered = projects?.filter((p: { name: string; user_name: string }) =>
    search ? p.name.toLowerCase().includes(search.toLowerCase()) ||
             p.user_name.toLowerCase().includes(search.toLowerCase()) : true
  );

  return (
    <div>
      <Header title="Projects (Admin)">
        <Input
          placeholder="Search projects..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-64"
        />
      </Header>

      <div className="p-6">
        <div className="overflow-auto rounded-lg border">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-muted/50">
                <th className="text-left py-3 px-4">ID</th>
                <th className="text-left py-3 px-4">Name</th>
                <th className="text-left py-3 px-4">Owner</th>
                <th className="text-center py-3 px-4">Scenarios</th>
                <th className="text-left py-3 px-4">Updated</th>
                <th className="text-right py-3 px-4">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered?.map((project) => (
                <tr key={project.id} className="border-t">
                  <td className="py-2 px-4">{project.id}</td>
                  <td className="py-2 px-4 font-medium">{project.name}</td>
                  <td className="py-2 px-4">{project.user_name}</td>
                  <td className="py-2 px-4 text-center">{project.sceneries_count}</td>
                  <td className="py-2 px-4">
                    {new Date(project.updatedAt).toLocaleDateString()}
                  </td>
                  <td className="py-2 px-4 text-right">
                    <Button
                      variant="ghost"
                      size="sm"
                      className="text-destructive"
                      onClick={() => {
                        if (confirm(`Delete project ${project.name}?`)) {
                          deleteProject.mutate({ id: project.id });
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
            <p className="text-sm text-muted-foreground">{data.length} projects total</p>
          </div>
        )}
      </div>
    </div>
  );
}
