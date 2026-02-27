"use client";

import { trpc } from "@/lib/trpc-client";

export type ProjectRole = "OWNER" | "BUILDER" | "VALIDATOR" | "VIEWER";

/**
 * Returns the current user's role in a project.
 *
 * - OWNER: full access (project creator)
 * - BUILDER: can edit nodes, sceneries, create simulations
 * - VALIDATOR: can create simulations, add comments, not edit model
 * - VIEWER: read-only
 */
export function useProjectRole(projectId: string | undefined) {
  const { data, isLoading } = trpc.projectMembers.myRole.useQuery(
    { projectId: projectId! },
    { enabled: !!projectId }
  );

  const role: ProjectRole = (data?.role as ProjectRole) ?? "VIEWER";

  return {
    role,
    isLoading,
    isOwner: role === "OWNER",
    canEdit: role === "OWNER" || role === "BUILDER",
    canSimulate: role === "OWNER" || role === "BUILDER" || role === "VALIDATOR",
    canView: true,
  };
}
