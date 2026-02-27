import { TRPCError } from "@trpc/server";
import { z } from "zod";
import { router, publicProcedure, protectedProcedure } from "../trpc";
import {
  loginSchema,
  registerSchema,
  sendResetCodeSchema,
  checkResetCodeSchema,
  resetPasswordSchema,
  updateProfileSchema,
  changePasswordSchema,
  inviteUserSchema,
  createLogger,
} from "@ztris/shared";
import { hash, compare } from "bcryptjs";
import { randomBytes, createHash } from "crypto";
import { sendPasswordResetEmail, sendVerificationEmail } from "../email";

const log = createLogger("trpc:auth");

export const authRouter = router({
  /**
   * - Validates name, email (unique), password (min 8)
   * - Creates user with hashed password and verification code
   * - In development: auto-verifies email
   * - In production: sends verification email
   */
  register: publicProcedure
    .input(registerSchema)
    .mutation(async ({ ctx, input }) => {
      const existing = await ctx.prisma.user.findUnique({
        where: { email: input.email },
      });
      if (existing) {
        throw new TRPCError({
          code: "CONFLICT",
          message: "Email already registered",
        });
      }

      const hashedPassword = await hash(input.password, 12);
      const verificationCode = createHash("md5")
        .update(randomBytes(32).toString("hex"))
        .digest("hex");

      const isDev = process.env.NODE_ENV === "development";

      const user = await ctx.prisma.user.create({
        data: {
          name: input.name,
          email: input.email,
          password: hashedPassword,
          phone: input.phone,
          emailVerificationCode: isDev ? null : verificationCode,
          emailVerifiedAt: isDev ? new Date() : null,
        },
      });

      if (!isDev) {
        await sendVerificationEmail(user.email, verificationCode).catch((err) =>
          log.error("Failed to send verification email", err)
        );
      }

      return {
        status: "success",
        message:
          "User created." +
          (isDev ? "" : " Please check your email to verify your account."),
      };
    }),

  /**
   * - Validates email/password
   * - Checks email verification (returns 403 if not verified)
   * - Checks is_enabled (returns 403 if disabled)
   * - Records login in user_logins table
   * - Updates last_login_at
   * - Returns user data for JWT token creation
   */
  login: publicProcedure
    .input(loginSchema)
    .mutation(async ({ ctx, input }) => {
      const user = await ctx.prisma.user.findUnique({
        where: { email: input.email },
      });

      if (!user) {
        throw new TRPCError({
          code: "UNAUTHORIZED",
          message: "Incorrect email or password. Please try again.",
        });
      }

      const valid = await compare(input.password, user.password);
      if (!valid) {
        throw new TRPCError({
          code: "UNAUTHORIZED",
          message: "Incorrect email or password. Please try again.",
        });
      }

      if (!user.emailVerifiedAt) {
        throw new TRPCError({
          code: "FORBIDDEN",
          message:
            "Your email is not verified. Please verify your email or request a new verification code.",
        });
      }

      if (!user.isEnabled) {
        throw new TRPCError({
          code: "FORBIDDEN",
          message: "Disabled account. Contact support.",
        });
      }

      await ctx.prisma.user.update({
        where: { id: user.id },
        data: { lastLoginAt: new Date() },
      });

      await ctx.prisma.userLogin.create({
        data: { userId: user.id },
      });

      return {
        id: user.id,
        name: user.name,
        email: user.email,
        isAdmin: user.isAdmin,
        emailVerified: !!user.emailVerifiedAt,
      };
    }),

  /**
   */
  verifyEmail: publicProcedure
    .input(z.object({ code: z.string() }))
    .mutation(async ({ ctx, input }) => {
      const user = await ctx.prisma.user.findFirst({
        where: { emailVerificationCode: input.code },
      });

      if (!user) {
        throw new TRPCError({
          code: "NOT_FOUND",
          message: "Invalid verification code",
        });
      }

      await ctx.prisma.user.update({
        where: { id: user.id },
        data: {
          emailVerifiedAt: new Date(),
          emailVerificationCode: null,
        },
      });

      return { message: "Email verified successfully" };
    }),

  /**
   * - Generates new md5 verification code
   * - Sends verification email
   */
  resendVerification: publicProcedure
    .input(z.object({ email: z.string().email() }))
    .mutation(async ({ ctx, input }) => {
      const user = await ctx.prisma.user.findUnique({
        where: { email: input.email },
      });

      if (!user) {
        return { message: "User not found" };
      }

      if (user.emailVerifiedAt) {
        return { message: "Email already verified" };
      }

      const newCode = createHash("md5")
        .update(randomBytes(16).toString("hex"))
        .digest("hex");

      await ctx.prisma.user.update({
        where: { id: user.id },
        data: { emailVerificationCode: newCode },
      });

      await sendVerificationEmail(user.email, newCode).catch((err) =>
        log.error("Failed to send verification email", err)
      );

      return { message: "Verification email sent successfully" };
    }),

  /**
   * - Generates random 6-digit code
   * - Sends email with code
   * - Returns md5(code) and md5(email+userId) for client-side verification
   */
  sendResetCode: publicProcedure
    .input(sendResetCodeSchema)
    .mutation(async ({ ctx, input }) => {
      const user = await ctx.prisma.user.findUnique({
        where: { email: input.email },
      });

      if (!user) {
        // Return same shape as success to prevent email enumeration
        return {
          status: "success",
          hashed: createHash("md5").update(randomBytes(6).toString("hex")).digest("hex"),
          emailHashed: createHash("md5").update(randomBytes(8).toString("hex")).digest("hex"),
        };
      }

      const code = Math.floor(100000 + Math.random() * 900000).toString();
      const hashed = createHash("md5").update(code).digest("hex");
      const emailHashed = createHash("md5")
        .update(input.email + user.id)
        .digest("hex");

      // Store code in password_reset_tokens for server-side validation too
      const expiresAt = new Date(Date.now() + 60 * 60 * 1000); // 1 hour
      await ctx.prisma.passwordResetToken.upsert({
        where: { email: input.email },
        update: { token: code, createdAt: new Date(), expiresAt },
        create: { email: input.email, token: code, expiresAt },
      });

      await sendPasswordResetEmail(input.email, code).catch((err) =>
        log.error("Failed to send reset email", err)
      );

      return {
        status: "success",
        hashed,
        emailHashed,
      };
    }),

  /**
   */
  checkResetCode: publicProcedure
    .input(checkResetCodeSchema)
    .mutation(async ({ ctx, input }) => {
      const codeHash = createHash("md5").update(input.code).digest("hex");
      if (input.hashed !== codeHash) {
        throw new TRPCError({
          code: "UNPROCESSABLE_CONTENT",
          message: "Invalid code",
        });
      }

      // Server-side expiration check
      const resetToken = await ctx.prisma.passwordResetToken.findFirst({
        where: { token: input.code },
      });
      if (resetToken && resetToken.expiresAt < new Date()) {
        throw new TRPCError({
          code: "UNPROCESSABLE_CONTENT",
          message: "Code has expired. Please request a new one.",
        });
      }

      return { status: "success" };
    }),

  /**
   */
  resetPassword: publicProcedure
    .input(resetPasswordSchema)
    .mutation(async ({ ctx, input }) => {
      const user = await ctx.prisma.user.findUnique({
        where: { email: input.email },
      });

      if (!user) {
        throw new TRPCError({
          code: "UNPROCESSABLE_CONTENT",
          message: "Email error",
        });
      }

      const expectedHash = createHash("md5")
        .update(input.email + user.id)
        .digest("hex");

      if (input.emailHashed !== expectedHash) {
        throw new TRPCError({
          code: "UNPROCESSABLE_CONTENT",
          message: "Email error",
        });
      }

      // Check reset token expiration
      const resetToken = await ctx.prisma.passwordResetToken.findUnique({
        where: { email: input.email },
      });
      if (resetToken && resetToken.expiresAt < new Date()) {
        throw new TRPCError({
          code: "UNPROCESSABLE_CONTENT",
          message: "Reset code has expired. Please request a new one.",
        });
      }

      const hashedPassword = await hash(input.password, 12);
      await ctx.prisma.user.update({
        where: { email: input.email },
        data: { password: hashedPassword },
      });

      // Clean up reset token
      await ctx.prisma.passwordResetToken
        .delete({ where: { email: input.email } })
        .catch(() => {});

      return { status: "success" };
    }),

  me: protectedProcedure.query(async ({ ctx }) => {
    return {
      id: ctx.user.id,
      name: ctx.user.name,
      email: ctx.user.email,
      isAdmin: ctx.user.isAdmin,
      phone: ctx.user.phone,
      avatar: ctx.user.avatar,
      emailVerified: !!ctx.user.emailVerifiedAt,
      createdAt: ctx.user.createdAt,
    };
  }),

  updateProfile: protectedProcedure
    .input(updateProfileSchema)
    .mutation(async ({ ctx, input }) => {
      const data: { name: string; phone: string | null; avatar?: string | null } = {
        name: input.name,
        phone: input.phone ?? null,
      };
      if (input.avatar !== undefined) {
        data.avatar = input.avatar;
      }
      await ctx.prisma.user.update({
        where: { id: ctx.user.id },
        data,
      });
      return { status: "success" };
    }),

  changePassword: protectedProcedure
    .input(changePasswordSchema)
    .mutation(async ({ ctx, input }) => {
      const valid = await compare(input.currentPassword, ctx.user.password);
      if (!valid) {
        throw new TRPCError({
          code: "UNAUTHORIZED",
          message: "Current password is incorrect",
        });
      }
      const hashedPassword = await hash(input.newPassword, 12);
      await ctx.prisma.user.update({
        where: { id: ctx.user.id },
        data: { password: hashedPassword },
      });
      return { status: "success" };
    }),

  inviteUser: protectedProcedure
    .input(inviteUserSchema)
    .mutation(async ({ ctx, input }) => {
      const existing = await ctx.prisma.user.findUnique({
        where: { email: input.email },
      });
      if (existing) {
        throw new TRPCError({
          code: "CONFLICT",
          message: "A user with this email already exists",
        });
      }

      // Generate a random temporary password
      const tempPassword = randomBytes(12).toString("base64url");
      const hashedPassword = await hash(tempPassword, 12);

      const isDev = process.env.NODE_ENV === "development";

      await ctx.prisma.user.create({
        data: {
          name: input.name,
          email: input.email,
          password: hashedPassword,
          emailVerifiedAt: isDev ? new Date() : null,
        },
      });

      // In production, send a password reset email so the invitee can set their password
      if (!isDev) {
        const code = Math.floor(100000 + Math.random() * 900000).toString();
        const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000); // 7 days for invite
        await ctx.prisma.passwordResetToken.upsert({
          where: { email: input.email },
          update: { token: code, createdAt: new Date(), expiresAt },
          create: { email: input.email, token: code, expiresAt },
        });
        await sendPasswordResetEmail(input.email, code).catch((err) =>
          log.error("Failed to send invite email", err)
        );
      }

      return {
        status: "success",
        message: isDev
          ? `User created. Temporary password: ${tempPassword}`
          : "Invitation sent. The user will receive an email to set their password.",
      };
    }),
});
