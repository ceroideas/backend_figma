import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@ztris/db";
import { hash, compare } from "bcryptjs";
import { createToken, setSessionCookie, clearSessionCookie } from "@/lib/auth";
import { randomBytes } from "crypto";
import { createLogger, loginSchema, registerSchema } from "@ztris/shared";

const log = createLogger("api:auth");

// --- In-memory sliding-window rate limiter (mirrors tRPC pattern) ---
interface RateBucket {
  count: number;
  resetAt: number;
}

const rateLimitStore = new Map<string, RateBucket>();

setInterval(() => {
  const now = Date.now();
  for (const [key, bucket] of rateLimitStore) {
    if (bucket.resetAt < now) rateLimitStore.delete(key);
  }
}, 5 * 60 * 1000).unref();

function checkRateLimit(ip: string): NextResponse | null {
  const now = Date.now();
  const key = `rest-auth:${ip}`;
  const bucket = rateLimitStore.get(key);

  if (!bucket || bucket.resetAt < now) {
    rateLimitStore.set(key, { count: 1, resetAt: now + 60_000 });
    return null;
  }

  bucket.count++;
  if (bucket.count > 5) {
    return NextResponse.json(
      { error: "Rate limit exceeded. Please try again later." },
      { status: 429 }
    );
  }
  return null;
}

function getClientIp(req: NextRequest): string {
  return (
    req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    req.headers.get("x-real-ip") ||
    "unknown"
  );
}

async function handler(req: NextRequest) {
  const url = new URL(req.url);
  const segments = url.pathname.replace("/api/auth/", "").split("/");
  const action = segments[0];

  try {
    switch (action) {
      case "login":
        return handleLogin(req);
      case "register":
        return handleRegister(req);
      case "logout":
        return handleLogout();
      default:
        return NextResponse.json({ error: "Not found" }, { status: 404 });
    }
  } catch (error) {
    log.error("Auth error", error);
    return NextResponse.json({ error: "Internal error" }, { status: 500 });
  }
}

async function handleLogin(req: NextRequest) {
  // Rate limit
  const rateLimitResponse = checkRateLimit(getClientIp(req));
  if (rateLimitResponse) return rateLimitResponse;

  // Parse JSON safely
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  // Validate input
  const parsed = loginSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid input", details: parsed.error.flatten().fieldErrors },
      { status: 400 }
    );
  }

  const { email, password } = parsed.data;

  const user = await prisma.user.findUnique({ where: { email } });
  if (!user) {
    return NextResponse.json({ error: "Invalid credentials" }, { status: 401 });
  }

  if (!user.isEnabled) {
    return NextResponse.json({ error: "Account disabled" }, { status: 403 });
  }

  const valid = await compare(password, user.password);
  if (!valid) {
    return NextResponse.json({ error: "Invalid credentials" }, { status: 401 });
  }

  // Check email verification (parity with tRPC auth.login)
  if (!user.emailVerifiedAt) {
    return NextResponse.json(
      { error: "Your email is not verified. Please verify your email or request a new verification code." },
      { status: 403 }
    );
  }

  // Record login
  await prisma.userLogin.create({ data: { userId: user.id } });
  await prisma.user.update({
    where: { id: user.id },
    data: { lastLoginAt: new Date() },
  });

  const token = await createToken(user);
  await setSessionCookie(token);

  return NextResponse.json({
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      isAdmin: user.isAdmin,
    },
  });
}

async function handleRegister(req: NextRequest) {
  // Rate limit
  const rateLimitResponse = checkRateLimit(getClientIp(req));
  if (rateLimitResponse) return rateLimitResponse;

  // Parse JSON safely
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  // Validate input
  const parsed = registerSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid input", details: parsed.error.flatten().fieldErrors },
      { status: 400 }
    );
  }

  const { name, email, password, phone } = parsed.data;

  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) {
    return NextResponse.json({ error: "Email already registered" }, { status: 409 });
  }

  const hashedPassword = await hash(password, 12);
  const verificationCode = randomBytes(32).toString("hex");

  const user = await prisma.user.create({
    data: {
      name,
      email,
      password: hashedPassword,
      phone,
      emailVerificationCode: verificationCode,
      // Auto-verify in development
      ...(process.env.NODE_ENV === "development"
        ? { emailVerifiedAt: new Date() }
        : {}),
    },
  });

  const token = await createToken(user);
  await setSessionCookie(token);

  return NextResponse.json({
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      isAdmin: user.isAdmin,
    },
  });
}

async function handleLogout() {
  await clearSessionCookie();
  return NextResponse.json({ success: true });
}

export { handler as GET, handler as POST };
