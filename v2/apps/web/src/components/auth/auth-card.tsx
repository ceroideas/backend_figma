"use client";

import React, { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { loginSchema, type LoginInput } from "@ztris/shared";
import { z } from "zod";
import { trpc } from "@/lib/trpc-client";
import { cn } from "@/lib/utils";
import { toast } from "sonner";

/* ═══════════════════════════════════════════════
   Types & constants
   ═══════════════════════════════════════════════ */

type AuthMode = "login" | "register";

const registerSchema = z
  .object({
    name: z.string().min(1, "Name is required"),
    email: z.string().email("Invalid email"),
    phone: z.string().optional(),
    password: z
      .string()
      .min(8, "Must be at least 8 characters")
      .regex(/\d/, "Must contain at least 1 digit"),
    confirmPassword: z.string(),
  })
  .refine((d) => d.password === d.confirmPassword, {
    message: "Passwords must match",
    path: ["confirmPassword"],
  });

type RegisterInput = z.infer<typeof registerSchema>;

const fieldCn = (err: boolean) =>
  cn(
    "h-11 w-full rounded-full border bg-white/60 px-5 text-sm text-neutral-900 outline-none backdrop-blur-sm transition-all",
    "placeholder:text-neutral-400",
    "focus:border-teal-400 focus:ring-2 focus:ring-teal-400/20",
    err ? "border-red-300" : "border-neutral-200"
  );

const btnCn = cn(
  "relative h-11 w-full rounded-full text-sm font-semibold transition-all",
  "bg-[#14b8a6] text-white shadow-md shadow-teal-500/20",
  "hover:bg-[#0d9488] hover:shadow-lg hover:shadow-teal-500/30",
  "active:scale-[0.98]",
  "disabled:opacity-60 disabled:cursor-not-allowed"
);

/* ═══════════════════════════════════════════════
   Image panel (teal gradient + floating cards)
   ═══════════════════════════════════════════════ */

function ImagePanel({ mode }: { mode: AuthMode }) {
  return (
    <div
      className="relative flex h-full flex-col overflow-hidden"
      style={{
        background:
          "linear-gradient(135deg, #0f766e 0%, #14b8a6 50%, #5eead4 100%)",
      }}
    >
      <div className="absolute -right-24 -top-24 h-96 w-96 rounded-full bg-white/[0.04]" />
      <div className="absolute -bottom-16 -left-16 h-72 w-72 rounded-full bg-white/[0.04]" />
      <div className="absolute right-12 top-1/4 h-48 w-48 rounded-full bg-white/[0.03]" />

      <div className="relative z-10 flex flex-1 flex-col items-center justify-center p-10">
        {/* Floating card */}
        <div className="mb-8 w-full max-w-[280px] rounded-2xl border border-white/20 bg-white/10 p-5 shadow-lg backdrop-blur-md">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-white/80">
              Portfolio Value
            </span>
            <span className="rounded-full bg-emerald-400/20 px-2.5 py-0.5 text-xs font-medium text-emerald-200">
              +12.4%
            </span>
          </div>
          <p className="mt-1.5 text-2xl font-bold text-white">€2,847,390</p>
          <svg className="mt-3 h-10 w-full" viewBox="0 0 200 40">
            <defs>
              <linearGradient id="sparkGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="rgba(255,255,255,0.3)" />
                <stop offset="100%" stopColor="rgba(255,255,255,0)" />
              </linearGradient>
            </defs>
            <path
              d="M0,32 Q25,28 40,30 T80,20 T120,22 T160,12 T200,16 V40 H0Z"
              fill="url(#sparkGrad)"
            />
            <polyline
              points="0,32 25,28 40,30 60,25 80,20 100,22 120,18 140,15 160,12 180,14 200,16"
              fill="none"
              stroke="rgba(255,255,255,0.7)"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </div>

        <h2 className="text-center text-3xl font-bold leading-tight text-white">
          {mode === "login" ? (
            <>
              Welcome back.
              <br />
              Let&apos;s keep building.
            </>
          ) : (
            <>
              Model uncertainty.
              <br />
              Make better decisions.
            </>
          )}
        </h2>
        <p className="mt-4 max-w-[280px] text-center text-sm leading-relaxed text-white/60">
          Build financial value trees, run Monte Carlo simulations, and analyze
          impact — all in one platform.
        </p>

        <div className="mt-8 flex gap-3">
          {[
            { label: "Iterations", value: "10,000+" },
            { label: "Distributions", value: "11 types" },
            { label: "Scenarios", value: "Unlimited" },
          ].map((s) => (
            <div
              key={s.label}
              className="rounded-xl border border-white/15 bg-white/10 px-4 py-2.5 backdrop-blur-md"
            >
              <p className="text-[10px] uppercase tracking-wider text-white/50">
                {s.label}
              </p>
              <p className="text-lg font-semibold text-white">{s.value}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

/* ═══════════════════════════════════════════════
   Form-side wrapper (warm gradient + brand + footer)
   ═══════════════════════════════════════════════ */

function FormSide({ children }: { children: React.ReactNode }) {
  return (
    <div
      className="relative flex h-full w-full flex-col overflow-hidden"
      style={{
        background:
          "linear-gradient(160deg, #ffffff 0%, #f5f0e8 40%, #eee8d5 100%)",
      }}
    >
      <div className="shrink-0 px-10 pt-6">
        <span className="inline-block rounded-full border border-neutral-200 bg-white/80 px-5 py-1.5 text-sm font-semibold tracking-wide text-neutral-800 backdrop-blur">
          Ztris
        </span>
      </div>
      <div className="flex flex-1 items-center justify-center overflow-y-auto px-10 py-4">
        <div className="w-full max-w-sm">{children}</div>
      </div>
      <div className="shrink-0 flex items-center justify-between px-10 pb-5 text-xs text-neutral-400">
        <span>&copy; {new Date().getFullYear()} Ztris</span>
        <span>Financial Modeling Platform</span>
      </div>
    </div>
  );
}

/* ═══════════════════════════════════════════════
   Login form
   ═══════════════════════════════════════════════ */

function LoginForm({ onToggle }: { onToggle: () => void }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [loading, setLoading] = useState(false);
  const [unverifiedEmail, setUnverifiedEmail] = useState<string | null>(null);

  const message = searchParams.get("message");
  const status = searchParams.get("status");

  const resendVerification = trpc.auth.resendVerification.useMutation({
    onSuccess: () => toast.success("Verification email sent"),
    onError: () => toast.error("Failed to send verification email"),
  });

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginInput>({ resolver: zodResolver(loginSchema) });

  const onSubmit = async (data: LoginInput) => {
    setLoading(true);
    setUnverifiedEmail(null);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (!res.ok) {
        const body = await res.json();
        const msg = body.error || "Login failed";
        if (msg.toLowerCase().includes("not verified"))
          setUnverifiedEmail(data.email);
        throw new Error(msg);
      }
      router.push("/projects");
      router.refresh();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Login failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <h1 className="text-2xl font-bold tracking-tight text-neutral-900">
        Welcome back
      </h1>
      <p className="mt-1.5 text-sm text-neutral-500">
        Sign in to continue to Ztris
      </p>

      {message && (
        <div
          className={cn(
            "mt-5 rounded-xl px-4 py-3 text-sm",
            status === "success"
              ? "bg-emerald-50 text-emerald-700"
              : "bg-red-50 text-red-700"
          )}
        >
          {message}
        </div>
      )}

      <form onSubmit={handleSubmit(onSubmit)} className="mt-7 space-y-5">
        <div className="space-y-1.5">
          <label className="block text-xs font-medium text-neutral-500">
            Email
          </label>
          <input
            type="email"
            placeholder="you@example.com"
            autoComplete="email"
            className={fieldCn(!!errors.email)}
            {...register("email")}
          />
          {errors.email && (
            <p className="pl-4 text-xs text-red-500">
              {errors.email.message}
            </p>
          )}
        </div>

        <div className="space-y-1.5">
          <label className="block text-xs font-medium text-neutral-500">
            Password
          </label>
          <input
            type="password"
            placeholder="Min 8 chars, 1 digit"
            autoComplete="current-password"
            className={fieldCn(!!errors.password)}
            {...register("password")}
          />
          {errors.password && (
            <p className="pl-4 text-xs text-red-500">
              {errors.password.message}
            </p>
          )}
        </div>

        {unverifiedEmail && (
          <div className="rounded-xl bg-amber-50 px-4 py-3 text-sm text-amber-800">
            Your email is not verified.{" "}
            <button
              type="button"
              className="font-medium underline"
              onClick={() =>
                resendVerification.mutate({ email: unverifiedEmail })
              }
              disabled={resendVerification.isPending}
            >
              {resendVerification.isPending
                ? "Sending..."
                : "Resend verification email"}
            </button>
          </div>
        )}

        <button type="submit" disabled={loading} className={btnCn}>
          {loading ? (
            <span className="inline-flex items-center gap-2">
              <svg
                className="h-4 w-4 animate-spin"
                viewBox="0 0 24 24"
                fill="none"
              >
                <circle
                  cx="12"
                  cy="12"
                  r="10"
                  stroke="currentColor"
                  strokeWidth="3"
                  className="opacity-25"
                />
                <path
                  d="M4 12a8 8 0 018-8"
                  stroke="currentColor"
                  strokeWidth="3"
                  strokeLinecap="round"
                  className="opacity-75"
                />
              </svg>
              Signing in...
            </span>
          ) : (
            "Sign in"
          )}
        </button>
      </form>

      <div className="mt-6 flex items-center justify-between text-xs text-neutral-400">
        <span>
          Don&apos;t have an account?{" "}
          <button
            type="button"
            onClick={onToggle}
            className="font-medium text-neutral-600 hover:text-teal-600 transition-colors"
          >
            Sign up
          </button>
        </span>
        <Link
          href="/reset-password"
          className="font-medium text-neutral-600 hover:text-teal-600 transition-colors"
        >
          Forgot password?
        </Link>
      </div>
    </>
  );
}

/* ═══════════════════════════════════════════════
   Register form
   ═══════════════════════════════════════════════ */

function RegisterForm({ onToggle }: { onToggle: () => void }) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  const {
    register: reg,
    handleSubmit,
    formState: { errors },
  } = useForm<RegisterInput>({ resolver: zodResolver(registerSchema) });

  const onSubmit = async (data: RegisterInput) => {
    setLoading(true);
    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: data.name,
          email: data.email,
          phone: data.phone,
          password: data.password,
        }),
      });
      if (!res.ok) {
        const body = await res.json();
        throw new Error(body.error || "Registration failed");
      }
      router.push("/projects");
      router.refresh();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Registration failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <h1 className="text-2xl font-bold tracking-tight text-neutral-900">
        Create an account
      </h1>
      <p className="mt-1 text-sm text-neutral-500">
        Sign up and get started with Ztris
      </p>

      <form onSubmit={handleSubmit(onSubmit)} className="mt-5 space-y-3">
        <div className="space-y-1">
          <label className="block text-xs font-medium text-neutral-500">
            Full name
          </label>
          <input
            placeholder="Your name"
            className={fieldCn(!!errors.name)}
            {...reg("name")}
          />
          {errors.name && (
            <p className="pl-4 text-xs text-red-500">
              {errors.name.message}
            </p>
          )}
        </div>

        <div className="space-y-1">
          <label className="block text-xs font-medium text-neutral-500">
            Email
          </label>
          <input
            type="email"
            placeholder="you@example.com"
            className={fieldCn(!!errors.email)}
            {...reg("email")}
          />
          {errors.email && (
            <p className="pl-4 text-xs text-red-500">
              {errors.email.message}
            </p>
          )}
        </div>

        <div className="space-y-1">
          <label className="block text-xs font-medium text-neutral-500">
            Phone (optional)
          </label>
          <input
            placeholder="+34 612 345 678"
            className={fieldCn(false)}
            {...reg("phone")}
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div className="space-y-1">
            <label className="block text-xs font-medium text-neutral-500">
              Password
            </label>
            <input
              type="password"
              placeholder="Min 8 chars"
              className={fieldCn(!!errors.password)}
              {...reg("password")}
            />
            {errors.password && (
              <p className="pl-4 text-xs text-red-500">
                {errors.password.message}
              </p>
            )}
          </div>
          <div className="space-y-1">
            <label className="block text-xs font-medium text-neutral-500">
              Confirm
            </label>
            <input
              type="password"
              placeholder="Repeat"
              className={fieldCn(!!errors.confirmPassword)}
              {...reg("confirmPassword")}
            />
            {errors.confirmPassword && (
              <p className="pl-4 text-xs text-red-500">
                {errors.confirmPassword.message}
              </p>
            )}
          </div>
        </div>

        <button type="submit" disabled={loading} className={btnCn}>
          {loading ? "Creating account..." : "Create account"}
        </button>
      </form>

      <div className="mt-5 flex items-center justify-between text-xs text-neutral-400">
        <span>
          Have an account?{" "}
          <button
            type="button"
            onClick={onToggle}
            className="font-medium text-neutral-600 hover:text-teal-600 transition-colors"
          >
            Sign in
          </button>
        </span>
        <span className="font-medium text-neutral-600">
          Terms &amp; Conditions
        </span>
      </div>
    </>
  );
}

/* ═══════════════════════════════════════════════
   Animated Auth Page
   ─ Image panel slides, forms cross-fade
   ═══════════════════════════════════════════════ */

export function AuthPage({
  initialMode = "login",
}: {
  initialMode?: AuthMode;
}) {
  const [mode, setMode] = useState<AuthMode>(initialMode);

  const toggle = (next: AuthMode) => {
    setMode(next);
    window.history.replaceState(
      null,
      "",
      next === "login" ? "/login" : "/register"
    );
  };

  return (
    <div
      className="relative w-full max-w-[1100px] overflow-hidden rounded-3xl shadow-2xl"
      style={{ height: "min(88vh, 740px)" }}
    >
      {/* ── Desktop: both forms always mounted, side-by-side ── */}
      <div className="absolute inset-0 hidden lg:flex">
        {/* Left half → Register form */}
        <div
          className={cn(
            "w-1/2 h-full transition-[opacity,transform]",
            mode === "register"
              ? "opacity-100 translate-x-0 duration-500 delay-300 pointer-events-auto"
              : "opacity-0 -translate-x-6 duration-200 delay-0 pointer-events-none"
          )}
        >
          <FormSide>
            <RegisterForm onToggle={() => toggle("login")} />
          </FormSide>
        </div>

        {/* Right half → Login form */}
        <div
          className={cn(
            "w-1/2 h-full transition-[opacity,transform]",
            mode === "login"
              ? "opacity-100 translate-x-0 duration-500 delay-300 pointer-events-auto"
              : "opacity-0 translate-x-6 duration-200 delay-0 pointer-events-none"
          )}
        >
          <FormSide>
            <LoginForm onToggle={() => toggle("register")} />
          </FormSide>
        </div>
      </div>

      {/* ── Mobile: only active form (cross-fade) ── */}
      <div className="absolute inset-0 lg:hidden overflow-auto">
        <div
          className={cn(
            "absolute inset-0 transition-[opacity,transform] duration-300",
            mode === "login"
              ? "opacity-100 translate-y-0 pointer-events-auto"
              : "opacity-0 translate-y-4 pointer-events-none"
          )}
        >
          <FormSide>
            <LoginForm onToggle={() => toggle("register")} />
          </FormSide>
        </div>
        <div
          className={cn(
            "absolute inset-0 transition-[opacity,transform] duration-300",
            mode === "register"
              ? "opacity-100 translate-y-0 pointer-events-auto"
              : "opacity-0 translate-y-4 pointer-events-none"
          )}
        >
          <FormSide>
            <RegisterForm onToggle={() => toggle("login")} />
          </FormSide>
        </div>
      </div>

      {/* ── Image panel overlay — slides between halves ── */}
      <div
        className={cn(
          "absolute inset-y-0 w-1/2 z-20 hidden lg:block",
          "transition-[left] duration-700 ease-[cubic-bezier(0.22,1,0.36,1)]"
        )}
        style={{ left: mode === "login" ? "0%" : "50%" }}
      >
        <ImagePanel mode={mode} />
      </div>
    </div>
  );
}

/* ═══════════════════════════════════════════════
   Standalone card (for reset-password)
   ═══════════════════════════════════════════════ */

export function AuthCard({
  children,
  formPosition = "left",
}: {
  children: React.ReactNode;
  formPosition?: "left" | "right";
}) {
  return (
    <div
      className="flex w-full max-w-[1100px] overflow-hidden rounded-3xl shadow-2xl"
      style={{ height: "min(88vh, 740px)" }}
    >
      {formPosition === "left" ? (
        <>
          <FormSide>{children}</FormSide>
          <div className="relative hidden lg:block lg:w-1/2 overflow-hidden">
            <ImagePanel mode="register" />
          </div>
        </>
      ) : (
        <>
          <div className="relative hidden lg:block lg:w-1/2 overflow-hidden">
            <ImagePanel mode="login" />
          </div>
          <FormSide>{children}</FormSide>
        </>
      )}
    </div>
  );
}
