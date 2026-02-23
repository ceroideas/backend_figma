"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { toast } from "sonner";
import { trpc } from "@/lib/trpc-client";

type Step = "email" | "code" | "password";

export default function ResetPasswordPage() {
  const router = useRouter();
  const [step, setStep] = useState<Step>("email");
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [hashed, setHashed] = useState("");
  const [emailHashed, setEmailHashed] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  const sendCode = trpc.auth.sendResetCode.useMutation();
  const checkCode = trpc.auth.checkResetCode.useMutation();
  const resetPassword = trpc.auth.resetPassword.useMutation();

  const handleSendCode = async () => {
    setLoading(true);
    try {
      const result = await sendCode.mutateAsync({ email });
      setHashed(result.hashed);
      setEmailHashed(result.emailHashed);
      toast.success("Reset code sent to your email");
      setStep("code");
    } catch {
      toast.error("Failed to send reset code");
    } finally {
      setLoading(false);
    }
  };

  const handleCheckCode = async () => {
    setLoading(true);
    try {
      await checkCode.mutateAsync({ hashed, code });
      setStep("password");
    } catch {
      toast.error("Invalid code");
    } finally {
      setLoading(false);
    }
  };

  const handleResetPassword = async () => {
    if (password.length < 8) {
      toast.error("Password must be at least 8 characters");
      return;
    }
    if (!/\d/.test(password)) {
      toast.error("Password must contain at least 1 digit");
      return;
    }
    if (password !== confirmPassword) {
      toast.error("Passwords must match");
      return;
    }

    setLoading(true);
    try {
      await resetPassword.mutateAsync({ email, emailHashed, password });
      setSuccess(true);
      toast.success("Password reset successfully");
      setTimeout(() => router.push("/login"), 2000);
    } catch {
      toast.error("Failed to reset password");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card>
      <CardHeader className="text-center">
        <CardTitle className="text-2xl">Reset password</CardTitle>
        <CardDescription>
          {step === "email" && "Enter your email to receive a reset code"}
          {step === "code" && "Enter the code sent to your email"}
          {step === "password" && (success ? "Password changed!" : "Choose a new password")}
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {step === "email" && (
          <>
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
              />
            </div>
            <Button onClick={handleSendCode} className="w-full" disabled={loading || !email}>
              {loading ? "Sending..." : "Send reset code"}
            </Button>
          </>
        )}
        {step === "code" && (
          <>
            <div className="space-y-2">
              <Label htmlFor="code">Reset Code</Label>
              <Input
                id="code"
                value={code}
                onChange={(e) => setCode(e.target.value)}
                placeholder="Enter 6-digit code"
              />
            </div>
            <Button onClick={handleCheckCode} className="w-full" disabled={loading || !code}>
              {loading ? "Verifying..." : "Verify code"}
            </Button>
          </>
        )}
        {step === "password" && !success && (
          <>
            <div className="space-y-2">
              <Label htmlFor="password">New Password</Label>
              <Input
                id="password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Min 8 chars, 1 digit"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="confirmPassword">Confirm Password</Label>
              <Input
                id="confirmPassword"
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Repeat password"
              />
            </div>
            <Button
              onClick={handleResetPassword}
              className="w-full"
              disabled={loading || password.length < 8 || password !== confirmPassword}
            >
              {loading ? "Resetting..." : "Reset password"}
            </Button>
          </>
        )}
        {success && (
          <div className="text-center text-sm text-green-600">
            Redirecting to login...
          </div>
        )}
        <div className="text-center text-sm text-muted-foreground">
          <Link href="/login" className="hover:underline">
            Back to login
          </Link>
        </div>
      </CardContent>
    </Card>
  );
}
