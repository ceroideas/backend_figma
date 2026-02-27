"use client";

import { use, useState } from "react";
import { trpc } from "@/lib/trpc-client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";
import { Shield, UserPlus, Trash2, ChevronLeft } from "lucide-react";
import Link from "next/link";

const ROLES = ["BUILDER", "VALIDATOR", "VIEWER"] as const;

const ROLE_LABELS: Record<string, { label: string; color: string }> = {
  OWNER: { label: "Owner", color: "bg-amber-100 text-amber-800" },
  BUILDER: { label: "Builder", color: "bg-emerald-100 text-emerald-800" },
  VALIDATOR: { label: "Validator", color: "bg-blue-100 text-blue-800" },
  VIEWER: { label: "Viewer", color: "bg-neutral-100 text-neutral-600" },
};

export default function MembersPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = use(params);
  const [email, setEmail] = useState("");
  const [role, setRole] = useState<(typeof ROLES)[number]>("VIEWER");

  const { data: project } = trpc.project.getBySlug.useQuery({ slug });
  const projectId = project?.id;

  const { data: membersData, refetch } = trpc.projectMembers.list.useQuery(
    { projectId: projectId! },
    { enabled: !!projectId }
  );

  const invite = trpc.projectMembers.invite.useMutation({
    onSuccess: () => {
      toast.success("Member invited");
      setEmail("");
      refetch();
    },
    onError: (err) => toast.error(err.message),
  });

  const updateRole = trpc.projectMembers.updateRole.useMutation({
    onSuccess: () => {
      toast.success("Role updated");
      refetch();
    },
    onError: (err) => toast.error(err.message),
  });

  const remove = trpc.projectMembers.remove.useMutation({
    onSuccess: () => {
      toast.success("Member removed");
      refetch();
    },
    onError: (err) => toast.error(err.message),
  });

  const handleInvite = () => {
    if (!email || !projectId) return;
    invite.mutate({ projectId, email, role });
  };

  return (
    <div className="max-w-2xl mx-auto p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center gap-3">
        <Link
          href={`/project/${slug}/build`}
          className="flex items-center justify-center w-9 h-9 rounded-xl bg-neutral-100 text-neutral-500 hover:bg-neutral-200 transition-colors"
        >
          <ChevronLeft className="h-5 w-5" />
        </Link>
        <div>
          <h1 className="text-xl font-bold text-neutral-900 flex items-center gap-2">
            <Shield className="h-5 w-5 text-neutral-400" />
            Team Members
          </h1>
          <p className="text-sm text-neutral-500 mt-0.5">
            Manage who can access and edit this project
          </p>
        </div>
      </div>

      {/* Invite form */}
      <div className="rounded-2xl border border-neutral-200/60 bg-white p-5 shadow-sm">
        <h2 className="text-sm font-semibold text-neutral-700 mb-3 flex items-center gap-2">
          <UserPlus className="h-4 w-4" />
          Invite Member
        </h2>
        <div className="flex gap-2">
          <Input
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="user@example.com"
            className="flex-1"
            onKeyDown={(e) => e.key === "Enter" && handleInvite()}
          />
          <select
            value={role}
            onChange={(e) => setRole(e.target.value as typeof role)}
            className="border border-border rounded-md px-3 py-2 text-sm bg-background"
          >
            {ROLES.map((r) => (
              <option key={r} value={r}>
                {ROLE_LABELS[r].label}
              </option>
            ))}
          </select>
          <Button onClick={handleInvite} disabled={!email || invite.isPending}>
            Invite
          </Button>
        </div>
      </div>

      {/* Members list */}
      <div className="rounded-2xl border border-neutral-200/60 bg-white p-5 shadow-sm">
        <h2 className="text-sm font-semibold text-neutral-700 mb-3">Current Members</h2>
        <div className="space-y-2">
          {/* Owner (read-only) */}
          {membersData && (
            <div className="flex items-center justify-between py-2.5 px-3 rounded-lg bg-neutral-50">
              <div>
                <span className="text-sm font-medium text-neutral-800">
                  Project Owner
                </span>
              </div>
              <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${ROLE_LABELS.OWNER.color}`}>
                {ROLE_LABELS.OWNER.label}
              </span>
            </div>
          )}

          {membersData?.members.map((member) => (
            <div
              key={member.id}
              className="flex items-center justify-between py-2.5 px-3 rounded-lg hover:bg-neutral-50 transition-colors"
            >
              <div className="flex-1 min-w-0">
                <div className="text-sm font-medium text-neutral-800 truncate">
                  {member.name ?? member.email}
                </div>
                {member.name && (
                  <div className="text-xs text-neutral-400">{member.email}</div>
                )}
              </div>
              <div className="flex items-center gap-2">
                <select
                  value={member.role}
                  onChange={(e) =>
                    updateRole.mutate({
                      memberId: member.id,
                      role: e.target.value as (typeof ROLES)[number],
                    })
                  }
                  className="border border-neutral-200 rounded-md px-2 py-1 text-xs bg-white"
                >
                  {ROLES.map((r) => (
                    <option key={r} value={r}>
                      {ROLE_LABELS[r].label}
                    </option>
                  ))}
                </select>
                <button
                  onClick={() => remove.mutate({ memberId: member.id })}
                  className="text-neutral-400 hover:text-red-500 transition-colors p-1"
                  title="Remove member"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          ))}

          {membersData?.members.length === 0 && (
            <p className="text-sm text-neutral-400 text-center py-4">
              No team members yet. Invite someone above.
            </p>
          )}
        </div>
      </div>

      {/* Role descriptions */}
      <div className="rounded-2xl border border-neutral-200/60 bg-white p-5 shadow-sm">
        <h2 className="text-sm font-semibold text-neutral-700 mb-3">Role Permissions</h2>
        <div className="space-y-2 text-xs text-neutral-500">
          <div className="flex gap-3">
            <span className={`shrink-0 px-2 py-0.5 rounded-full font-medium ${ROLE_LABELS.BUILDER.color}`}>
              Builder
            </span>
            <span>Full edit access to nodes, scenarios, and simulations</span>
          </div>
          <div className="flex gap-3">
            <span className={`shrink-0 px-2 py-0.5 rounded-full font-medium ${ROLE_LABELS.VALIDATOR.color}`}>
              Validator
            </span>
            <span>Can run simulations and add comments, but cannot edit the model</span>
          </div>
          <div className="flex gap-3">
            <span className={`shrink-0 px-2 py-0.5 rounded-full font-medium ${ROLE_LABELS.VIEWER.color}`}>
              Viewer
            </span>
            <span>Read-only access to all project data and results</span>
          </div>
        </div>
      </div>
    </div>
  );
}
