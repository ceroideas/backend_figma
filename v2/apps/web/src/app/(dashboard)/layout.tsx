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
    <div className="flex h-screen bg-[#e4e5e9]">
      <Sidebar
        isAdmin={user.isAdmin}
        userName={user.name}
        userEmail={user.email}
        avatarUrl={user.avatar}
      />
      <main className="flex-1 overflow-auto p-3 md:pl-0">
        <div className="h-full rounded-3xl bg-white/70 backdrop-blur-sm shadow-sm overflow-auto">
          {children}
        </div>
      </main>
      <ZtrisChatDrawer />
    </div>
  );
}
