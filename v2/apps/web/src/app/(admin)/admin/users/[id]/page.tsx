"use client";

import { use, useState } from "react";
import { trpc } from "@/lib/trpc-client";
import { Header } from "@/components/layout/header";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { toast } from "sonner";

export default function AdminUserDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const userId = parseInt(id);

  const { data: user } = trpc.admin.getUser.useQuery({ id: userId });
  const updateUser = trpc.admin.updateUser.useMutation({
    onSuccess: () => toast.success("User updated"),
  });

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [isAdmin, setIsAdmin] = useState(false);
  const [isEnabled, setIsEnabled] = useState(true);
  const [initialized, setInitialized] = useState(false);

  if (user && !initialized) {
    setName(user.name);
    setEmail(user.email);
    setIsAdmin(!!user.is_admin);
    setIsEnabled(!!user.is_enabled);
    setInitialized(true);
  }

  if (!user) {
    return <div className="flex items-center justify-center h-screen text-muted-foreground">Loading...</div>;
  }

  return (
    <div>
      <Header title={`User: ${user.name}`} showBack />

      <div className="p-6 max-w-2xl space-y-6">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Edit User</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label>Name</Label>
              <Input value={name} onChange={(e) => setName(e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label>Email</Label>
              <Input value={email} onChange={(e) => setEmail(e.target.value)} />
            </div>
            <div className="flex gap-4">
              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={isAdmin}
                  onChange={(e) => setIsAdmin(e.target.checked)}
                />
                Admin
              </label>
              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={isEnabled}
                  onChange={(e) => setIsEnabled(e.target.checked)}
                />
                Enabled
              </label>
            </div>
            <Button
              onClick={() =>
                updateUser.mutate({
                  id: userId,
                  name,
                  email,
                  isAdmin: isAdmin ? 1 : 0,
                  isEnabled: isEnabled ? 1 : 0,
                })
              }
              disabled={updateUser.isPending}
            >
              {updateUser.isPending ? "Saving..." : "Save Changes"}
            </Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Projects ({user.projects.length})</CardTitle>
          </CardHeader>
          <CardContent>
            {user.projects.length === 0 ? (
              <p className="text-sm text-muted-foreground">No projects</p>
            ) : (
              <div className="space-y-2">
                {user.projects.map((p) => (
                  <div key={p.id} className="flex items-center justify-between text-sm p-2 border rounded">
                    <span>{p.name}</span>
                    <span className="text-xs text-muted-foreground">
                      {new Date(p.updatedAt).toLocaleDateString()}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Recent Logins</CardTitle>
          </CardHeader>
          <CardContent>
            {user.logins.length === 0 ? (
              <p className="text-sm text-muted-foreground">No logins</p>
            ) : (
              <div className="space-y-1">
                {user.logins.map((login) => (
                  <div key={login.id} className="text-sm text-muted-foreground">
                    {new Date(login.loginTime).toLocaleString()}
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
