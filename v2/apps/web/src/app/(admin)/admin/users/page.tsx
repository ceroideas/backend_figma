"use client";

import { useState } from "react";
import Link from "next/link";
import { trpc } from "@/lib/trpc-client";
import { motion } from "framer-motion";
import { fadeUp, staggerContainer, tableRowStagger } from "@/lib/motion";
import { Search } from "lucide-react";
import { toast } from "sonner";

export default function AdminUsersPage() {
  const [search, setSearch] = useState("");

  const { data } = trpc.admin.listUsers.useQuery();
  const utils = trpc.useUtils();
  const deleteUser = trpc.admin.deleteUser.useMutation({
    onSuccess: () => {
      utils.admin.listUsers.invalidate();
      toast.success("User deleted");
    },
  });

  const filtered = data?.filter((u) =>
    search
      ? u.name.toLowerCase().includes(search.toLowerCase()) ||
        u.email.toLowerCase().includes(search.toLowerCase())
      : true
  );

  return (
    <div className="p-6 lg:p-8 space-y-6">
      {/* Heading + search */}
      <motion.div variants={fadeUp} initial="hidden" animate="visible" className="flex items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-neutral-900">Users</h1>
          {data && (
            <p className="text-sm text-neutral-500 mt-0.5">{data.length} users total</p>
          )}
        </div>
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-neutral-400" />
          <input
            placeholder="Search users..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="h-9 w-64 rounded-xl border border-neutral-200/60 bg-white pl-9 pr-3 text-sm text-neutral-700 outline-none focus:ring-2 focus:ring-neutral-200 placeholder:text-neutral-400"
          />
        </div>
      </motion.div>

      {/* Table */}
      <motion.div variants={fadeUp} initial="hidden" animate="visible" className="rounded-xl border border-neutral-200/60 bg-white shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-neutral-50">
                <th className="text-left py-3 px-4 text-xs font-semibold text-neutral-500 uppercase tracking-wider">ID</th>
                <th className="text-left py-3 px-4 text-xs font-semibold text-neutral-500 uppercase tracking-wider">Name</th>
                <th className="text-left py-3 px-4 text-xs font-semibold text-neutral-500 uppercase tracking-wider">Email</th>
                <th className="text-center py-3 px-4 text-xs font-semibold text-neutral-500 uppercase tracking-wider">Admin</th>
                <th className="text-center py-3 px-4 text-xs font-semibold text-neutral-500 uppercase tracking-wider">Enabled</th>
                <th className="text-left py-3 px-4 text-xs font-semibold text-neutral-500 uppercase tracking-wider">Last Login</th>
                <th className="text-right py-3 px-4 text-xs font-semibold text-neutral-500 uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <motion.tbody variants={staggerContainer(0.03)} initial="hidden" animate="visible">
              {filtered?.map((user) => (
                <motion.tr
                  key={user.id}
                  variants={tableRowStagger}
                  className="border-b border-neutral-100 hover:bg-neutral-50 transition-colors"
                >
                  <td className="py-2.5 px-4 text-neutral-500">{user.id}</td>
                  <td className="py-2.5 px-4 font-medium text-neutral-900">{user.name}</td>
                  <td className="py-2.5 px-4 text-neutral-600">{user.email}</td>
                  <td className="py-2.5 px-4 text-center text-neutral-600">{user.role}</td>
                  <td className="py-2.5 px-4 text-center text-neutral-600">{user.enabled}</td>
                  <td className="py-2.5 px-4 text-neutral-500">{user.last_login_at}</td>
                  <td className="py-2.5 px-4 text-right">
                    <Link
                      href={`/admin/users/${user.id}`}
                      className="inline-flex items-center px-2.5 py-1 text-xs font-medium text-neutral-600 hover:text-neutral-900 hover:bg-neutral-100 rounded-lg transition-colors"
                    >
                      Edit
                    </Link>
                    <button
                      className="inline-flex items-center px-2.5 py-1 text-xs font-medium text-red-600 hover:bg-red-50 rounded-lg transition-colors ml-1"
                      onClick={() => {
                        if (confirm(`Delete user ${user.name}?`)) {
                          deleteUser.mutate({ id: user.id });
                        }
                      }}
                    >
                      Delete
                    </button>
                  </td>
                </motion.tr>
              ))}
            </motion.tbody>
          </table>
        </div>
      </motion.div>
    </div>
  );
}
