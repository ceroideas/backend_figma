"use client";

import { useState, useRef, useEffect } from "react";
import { trpc } from "@/lib/trpc-client";
import { motion } from "framer-motion";
import { fadeUp, staggerContainer, staggerItem } from "@/lib/motion";
import {
  User,
  Lock,
  UserPlus,
  Check,
  Camera,
  X,
  Palette,
  Bell,
  AlertTriangle,
  Moon,
  Sun,
  Mail,
  MessageSquare,
  Activity,
} from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

/* ── Helpers ──────────────────────────────────────────────────────────── */

function getInitials(name: string) {
  return name
    .split(" ")
    .map((w) => w[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);
}

const CHART_THEMES = [
  { id: "corporate", label: "Corporate", colors: ["#2563eb", "#3b82f6", "#60a5fa"] },
  { id: "midnight", label: "Midnight", colors: ["#6366f1", "#818cf8", "#a5b4fc"] },
  { id: "ocean", label: "Ocean", colors: ["#0891b2", "#06b6d4", "#22d3ee"] },
  { id: "vibrant", label: "Vibrant", colors: ["#e11d48", "#f59e0b", "#10b981"] },
  { id: "pastel", label: "Pastel", colors: ["#f9a8d4", "#93c5fd", "#86efac"] },
  { id: "warm", label: "Warm", colors: ["#ea580c", "#d97706", "#ca8a04"] },
  { id: "monochrome", label: "Mono", colors: ["#404040", "#737373", "#a3a3a3"] },
] as const;

/* ── Shared Card wrapper ─────────────────────────────────────────────── */

function SettingsCard({
  icon: Icon,
  title,
  description,
  children,
  variant = "default",
}: {
  icon: React.ComponentType<{ className?: string }>;
  title: string;
  description?: string;
  children: React.ReactNode;
  variant?: "default" | "danger";
}) {
  return (
    <motion.div
      variants={staggerItem}
      className={cn(
        "rounded-2xl border shadow-sm overflow-hidden",
        variant === "danger"
          ? "border-red-200/60 bg-white"
          : "border-neutral-200/60 bg-white"
      )}
    >
      <div
        className={cn(
          "px-5 py-4 border-b flex items-center gap-2.5",
          variant === "danger"
            ? "border-red-100 bg-red-50/50"
            : "border-neutral-100"
        )}
      >
        <div
          className={cn(
            "h-7 w-7 rounded-lg flex items-center justify-center",
            variant === "danger"
              ? "bg-red-100 text-red-500"
              : "bg-neutral-100 text-neutral-500"
          )}
        >
          <Icon className="h-3.5 w-3.5" />
        </div>
        <div>
          <h3
            className={cn(
              "text-sm font-semibold",
              variant === "danger" ? "text-red-900" : "text-neutral-900"
            )}
          >
            {title}
          </h3>
          {description && (
            <p className="text-[11px] text-neutral-400 mt-0.5">{description}</p>
          )}
        </div>
      </div>
      <div className="p-5">{children}</div>
    </motion.div>
  );
}

/* ── Toggle switch ───────────────────────────────────────────────────── */

function Toggle({
  checked,
  onChange,
}: {
  checked: boolean;
  onChange: (v: boolean) => void;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={() => onChange(!checked)}
      className={cn(
        "relative inline-flex h-5 w-9 shrink-0 cursor-pointer rounded-full transition-colors duration-200",
        checked ? "bg-neutral-900" : "bg-neutral-200"
      )}
    >
      <span
        className={cn(
          "pointer-events-none inline-block h-4 w-4 transform rounded-full bg-white shadow-sm ring-0 transition-transform duration-200 mt-0.5",
          checked ? "translate-x-[18px]" : "translate-x-0.5"
        )}
      />
    </button>
  );
}

/* ── Main page ───────────────────────────────────────────────────────── */

export default function SettingsPage() {
  const { data: me, refetch } = trpc.auth.me.useQuery();

  // ── Profile state
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [avatarPreview, setAvatarPreview] = useState<string | null>(null);
  const [profileInit, setProfileInit] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  if (me && !profileInit) {
    setName(me.name);
    setPhone(me.phone ?? "");
    setAvatarPreview(me.avatar ?? null);
    setProfileInit(true);
  }

  const handleAvatarChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) {
      toast.error("Image must be under 2 MB");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      const result = reader.result as string;
      if (!result.startsWith("data:image/")) {
        toast.error("Invalid image file");
        return;
      }
      setAvatarPreview(result);
    };
    reader.readAsDataURL(file);
    e.target.value = "";
  };

  const updateProfile = trpc.auth.updateProfile.useMutation({
    onSuccess: () => {
      toast.success("Profile updated");
      refetch();
    },
    onError: (err) => toast.error(err.message),
  });

  // ── Password state
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const changePassword = trpc.auth.changePassword.useMutation({
    onSuccess: () => {
      toast.success("Password changed");
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
    },
    onError: (err) => toast.error(err.message),
  });

  const passwordMismatch =
    confirmPassword.length > 0 && newPassword !== confirmPassword;

  // ── Invite state
  const [inviteName, setInviteName] = useState("");
  const [inviteEmail, setInviteEmail] = useState("");

  const inviteUser = trpc.auth.inviteUser.useMutation({
    onSuccess: (data) => {
      toast.success(data.message);
      setInviteName("");
      setInviteEmail("");
    },
    onError: (err) => toast.error(err.message),
  });

  // ── Appearance state (localStorage)
  const [chartTheme, setChartTheme] = useState("corporate");

  useEffect(() => {
    const saved = localStorage.getItem("ztris-chart-theme");
    if (saved) setChartTheme(saved);
  }, []);

  const handleThemeChange = (themeId: string) => {
    setChartTheme(themeId);
    localStorage.setItem("ztris-chart-theme", themeId);
    toast.success("Chart theme updated");
  };

  // ── Notifications state (localStorage)
  const [notifSimComplete, setNotifSimComplete] = useState(true);
  const [notifTeamActivity, setNotifTeamActivity] = useState(true);
  const [notifProductUpdates, setNotifProductUpdates] = useState(false);

  useEffect(() => {
    const saved = localStorage.getItem("ztris-notifications");
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        setNotifSimComplete(parsed.simComplete ?? true);
        setNotifTeamActivity(parsed.teamActivity ?? true);
        setNotifProductUpdates(parsed.productUpdates ?? false);
      } catch { /* ignore */ }
    }
  }, []);

  const updateNotification = (
    key: "simComplete" | "teamActivity" | "productUpdates",
    value: boolean
  ) => {
    const state = {
      simComplete: notifSimComplete,
      teamActivity: notifTeamActivity,
      productUpdates: notifProductUpdates,
      [key]: value,
    };
    if (key === "simComplete") setNotifSimComplete(value);
    if (key === "teamActivity") setNotifTeamActivity(value);
    if (key === "productUpdates") setNotifProductUpdates(value);
    localStorage.setItem("ztris-notifications", JSON.stringify(state));
  };

  // ── Danger zone state
  const [deleteConfirm, setDeleteConfirm] = useState("");

  if (!me) {
    return (
      <div className="flex items-center justify-center h-96 text-neutral-400 text-sm">
        Loading...
      </div>
    );
  }

  const firstName = me.name.trim().split(/\s+/)[0];

  return (
    <div className="p-8 lg:p-10 xl:p-12">
      {/* ── Hero header ── */}
      <motion.div
        variants={fadeUp}
        initial="hidden"
        animate="visible"
        className="mb-10"
      >
        <h1 className="text-4xl font-bold tracking-tight text-neutral-900 lg:text-5xl">
          Settings
        </h1>
        <p className="mt-3 font-handwriting text-2xl text-neutral-400 lg:text-3xl">
          Your profile, security &amp; preferences
        </p>
      </motion.div>

      {/* ── Cards grid ── */}
      <motion.div
        className="grid gap-6 lg:grid-cols-2"
        variants={staggerContainer(0.06)}
        initial="hidden"
        animate="visible"
      >
        {/* ── Profile ── */}
        <SettingsCard icon={User} title="Profile" description="Your personal information">
          <div className="space-y-5">
            {/* Avatar */}
            <div className="flex items-center gap-4">
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={handleAvatarChange}
              />
              <div className="relative group shrink-0">
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="relative flex items-center justify-center w-14 h-14 rounded-2xl overflow-hidden bg-gradient-to-br from-neutral-700 to-neutral-900 text-white text-lg font-bold cursor-pointer"
                >
                  {avatarPreview ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={avatarPreview}
                      alt="Avatar"
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    getInitials(me.name)
                  )}
                  <div className="absolute inset-0 flex items-center justify-center bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity rounded-2xl">
                    <Camera className="h-4 w-4 text-white" />
                  </div>
                </button>
                {avatarPreview && (
                  <button
                    type="button"
                    onClick={() => setAvatarPreview(null)}
                    className="absolute -top-1 -right-1 flex items-center justify-center w-4.5 h-4.5 rounded-full bg-neutral-900 text-white opacity-0 group-hover:opacity-100 transition-opacity hover:bg-red-600"
                  >
                    <X className="h-2.5 w-2.5" />
                  </button>
                )}
              </div>
              <div>
                <div className="text-sm font-semibold text-neutral-900">
                  {me.name}
                </div>
                <div className="text-xs text-neutral-500">{me.email}</div>
                <div className="text-[11px] text-neutral-400 mt-0.5">
                  Member since{" "}
                  {new Date(me.createdAt).toLocaleDateString("en-US", {
                    year: "numeric",
                    month: "long",
                  })}
                </div>
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-neutral-500">
                  Name
                </label>
                <input
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full h-9 rounded-xl border border-neutral-200/60 bg-white px-3 text-sm text-neutral-700 outline-none focus:ring-2 focus:ring-neutral-200"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-neutral-500">
                  Phone
                </label>
                <input
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="Optional"
                  className="w-full h-9 rounded-xl border border-neutral-200/60 bg-white px-3 text-sm text-neutral-700 outline-none focus:ring-2 focus:ring-neutral-200 placeholder:text-neutral-400"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-medium text-neutral-500">
                Email
              </label>
              <input
                value={me.email}
                disabled
                className="w-full h-9 rounded-xl border border-neutral-200/60 bg-neutral-50 px-3 text-sm text-neutral-400 cursor-not-allowed"
              />
              <p className="text-[11px] text-neutral-400">
                Contact an admin to change your email
              </p>
            </div>

            <button
              onClick={() =>
                updateProfile.mutate({
                  name,
                  phone: phone || undefined,
                  avatar: avatarPreview,
                })
              }
              disabled={updateProfile.isPending || !name.trim()}
              className="h-9 px-4 rounded-xl bg-neutral-900 text-white text-sm font-medium hover:bg-neutral-800 transition-colors disabled:opacity-50 flex items-center gap-2"
            >
              {updateProfile.isPending ? (
                "Saving..."
              ) : (
                <>
                  <Check className="h-3.5 w-3.5" />
                  Save Profile
                </>
              )}
            </button>
          </div>
        </SettingsCard>

        {/* ── Security ── */}
        <SettingsCard
          icon={Lock}
          title="Security"
          description="Password and account protection"
        >
          <div className="space-y-4">
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-neutral-500">
                Current Password
              </label>
              <input
                type="password"
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                className="w-full h-9 rounded-xl border border-neutral-200/60 bg-white px-3 text-sm text-neutral-700 outline-none focus:ring-2 focus:ring-neutral-200"
              />
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-neutral-500">
                  New Password
                </label>
                <input
                  type="password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="Min 8 characters"
                  className="w-full h-9 rounded-xl border border-neutral-200/60 bg-white px-3 text-sm text-neutral-700 outline-none focus:ring-2 focus:ring-neutral-200 placeholder:text-neutral-400"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-neutral-500">
                  Confirm Password
                </label>
                <input
                  type="password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className={cn(
                    "w-full h-9 rounded-xl border bg-white px-3 text-sm text-neutral-700 outline-none focus:ring-2 focus:ring-neutral-200",
                    passwordMismatch
                      ? "border-red-300"
                      : "border-neutral-200/60"
                  )}
                />
                {passwordMismatch && (
                  <p className="text-[11px] text-red-500">
                    Passwords don&apos;t match
                  </p>
                )}
              </div>
            </div>
            <button
              onClick={() =>
                changePassword.mutate({ currentPassword, newPassword })
              }
              disabled={
                changePassword.isPending ||
                !currentPassword ||
                newPassword.length < 8 ||
                newPassword !== confirmPassword
              }
              className="h-9 px-4 rounded-xl bg-neutral-900 text-white text-sm font-medium hover:bg-neutral-800 transition-colors disabled:opacity-50"
            >
              {changePassword.isPending ? "Changing..." : "Change Password"}
            </button>
          </div>
        </SettingsCard>

        {/* ── Appearance ── */}
        <SettingsCard
          icon={Palette}
          title="Appearance"
          description="Customize chart themes and visuals"
        >
          <div className="space-y-4">
            <div className="space-y-2">
              <label className="text-xs font-medium text-neutral-500">
                Default Chart Theme
              </label>
              <div className="grid grid-cols-2 gap-2">
                {CHART_THEMES.map((theme) => (
                  <button
                    key={theme.id}
                    onClick={() => handleThemeChange(theme.id)}
                    className={cn(
                      "flex items-center gap-2.5 rounded-xl border px-3 py-2.5 text-sm transition-all",
                      chartTheme === theme.id
                        ? "border-neutral-900 bg-neutral-50 text-neutral-900 font-medium"
                        : "border-neutral-200/60 text-neutral-600 hover:border-neutral-300 hover:bg-neutral-50"
                    )}
                  >
                    <div className="flex gap-0.5">
                      {theme.colors.map((c, i) => (
                        <span
                          key={i}
                          className="w-2.5 h-2.5 rounded-full"
                          style={{ backgroundColor: c }}
                        />
                      ))}
                    </div>
                    <span className="truncate">{theme.label}</span>
                  </button>
                ))}
              </div>
            </div>

            <div className="flex items-center justify-between py-1">
              <div className="flex items-center gap-2.5">
                <Moon className="h-3.5 w-3.5 text-neutral-400" />
                <div>
                  <div className="text-sm text-neutral-700">Dark mode</div>
                  <div className="text-[11px] text-neutral-400">
                    Coming soon
                  </div>
                </div>
              </div>
              <div className="h-5 w-9 rounded-full bg-neutral-100 opacity-50 cursor-not-allowed" />
            </div>
          </div>
        </SettingsCard>

        {/* ── Notifications ── */}
        <SettingsCard
          icon={Bell}
          title="Notifications"
          description="Control what you get notified about"
        >
          <div className="space-y-1">
            {[
              {
                icon: Activity,
                label: "Simulation complete",
                desc: "Get notified when a Monte Carlo run finishes",
                checked: notifSimComplete,
                onChange: (v: boolean) =>
                  updateNotification("simComplete", v),
              },
              {
                icon: MessageSquare,
                label: "Team activity",
                desc: "Updates from project collaborators",
                checked: notifTeamActivity,
                onChange: (v: boolean) =>
                  updateNotification("teamActivity", v),
              },
              {
                icon: Mail,
                label: "Product updates",
                desc: "New features and announcements",
                checked: notifProductUpdates,
                onChange: (v: boolean) =>
                  updateNotification("productUpdates", v),
              },
            ].map((item) => (
              <div
                key={item.label}
                className="flex items-center justify-between py-3 border-b border-neutral-100 last:border-0"
              >
                <div className="flex items-center gap-2.5">
                  <item.icon className="h-3.5 w-3.5 text-neutral-400" />
                  <div>
                    <div className="text-sm text-neutral-700">{item.label}</div>
                    <div className="text-[11px] text-neutral-400">
                      {item.desc}
                    </div>
                  </div>
                </div>
                <Toggle checked={item.checked} onChange={item.onChange} />
              </div>
            ))}
          </div>
        </SettingsCard>

        {/* ── Team ── */}
        <SettingsCard
          icon={UserPlus}
          title="Invite a Colleague"
          description="Add team members to the platform"
        >
          <div className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-neutral-500">
                  Name
                </label>
                <input
                  value={inviteName}
                  onChange={(e) => setInviteName(e.target.value)}
                  placeholder="Full name"
                  className="w-full h-9 rounded-xl border border-neutral-200/60 bg-white px-3 text-sm text-neutral-700 outline-none focus:ring-2 focus:ring-neutral-200 placeholder:text-neutral-400"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-neutral-500">
                  Email
                </label>
                <input
                  value={inviteEmail}
                  onChange={(e) => setInviteEmail(e.target.value)}
                  placeholder="colleague@company.com"
                  type="email"
                  className="w-full h-9 rounded-xl border border-neutral-200/60 bg-white px-3 text-sm text-neutral-700 outline-none focus:ring-2 focus:ring-neutral-200 placeholder:text-neutral-400"
                />
              </div>
            </div>
            <button
              onClick={() =>
                inviteUser.mutate({ name: inviteName, email: inviteEmail })
              }
              disabled={
                inviteUser.isPending ||
                !inviteName.trim() ||
                !inviteEmail.trim()
              }
              className="h-9 px-4 rounded-xl bg-neutral-900 text-white text-sm font-medium hover:bg-neutral-800 transition-colors disabled:opacity-50 flex items-center gap-2"
            >
              {inviteUser.isPending ? (
                "Sending..."
              ) : (
                <>
                  <UserPlus className="h-3.5 w-3.5" />
                  Send Invitation
                </>
              )}
            </button>
          </div>
        </SettingsCard>

        {/* ── Danger Zone ── */}
        <SettingsCard
          icon={AlertTriangle}
          title="Danger Zone"
          description="Irreversible account actions"
          variant="danger"
        >
          <div className="space-y-4">
            <p className="text-sm text-neutral-600">
              Deleting your account will permanently remove all your projects,
              simulations, and data. This action cannot be undone.
            </p>
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-neutral-500">
                Type <span className="font-mono text-red-500">delete my account</span> to
                confirm
              </label>
              <input
                value={deleteConfirm}
                onChange={(e) => setDeleteConfirm(e.target.value)}
                placeholder="delete my account"
                className="w-full h-9 rounded-xl border border-red-200/60 bg-white px-3 text-sm text-neutral-700 outline-none focus:ring-2 focus:ring-red-200 placeholder:text-neutral-400"
              />
            </div>
            <button
              disabled={deleteConfirm !== "delete my account"}
              onClick={() => {
                toast.error(
                  "Please contact an administrator to delete your account"
                );
              }}
              className="h-9 px-4 rounded-xl bg-red-600 text-white text-sm font-medium hover:bg-red-700 transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
            >
              Delete Account
            </button>
          </div>
        </SettingsCard>
      </motion.div>
    </div>
  );
}
