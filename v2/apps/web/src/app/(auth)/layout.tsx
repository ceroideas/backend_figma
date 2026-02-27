import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";

export default async function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await getSession();
  if (user) {
    redirect("/projects");
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#c8ccd0] p-4 lg:p-6">
      {children}
    </div>
  );
}
