import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import { Sidebar } from "@/components/layout/sidebar";
import { ZtrisChatDrawer } from "@/components/chat/ZtrisChatDrawer";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await getSession();
  if (!user) {
    redirect("/login");
  }

  return (
    <div className="flex h-screen">
      <Sidebar isAdmin={user.isAdmin} />
      <main className="flex-1 overflow-auto">{children}</main>
      <ZtrisChatDrawer />
    </div>
  );
}
