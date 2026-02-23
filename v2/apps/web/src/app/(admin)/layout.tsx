import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import { Sidebar } from "@/components/layout/sidebar";

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await getSession();
  if (!user) {
    redirect("/login");
  }
  if (!user.isAdmin) {
    redirect("/projects");
  }

  return (
    <div className="flex h-screen">
      <Sidebar isAdmin />
      <main className="flex-1 overflow-auto">{children}</main>
    </div>
  );
}
