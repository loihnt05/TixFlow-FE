"use client";

import { formatVietnamDateTime, type ManagedUserDto } from "@/lib/catalog";

interface AdminUsersTabProps {
  users: ManagedUserDto[];
}

export function AdminUsersTab({ users }: AdminUsersTabProps) {
  return (
    <section className="rounded-2xl border border-slate-100 bg-white p-5">
      <h2 className="mb-4 text-sm font-extrabold">
        Tài khoản người dùng trong DB ({users.length})
      </h2>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[720px] text-left text-xs">
          <thead className="text-[10px] uppercase tracking-wider text-slate-400">
            <tr>
              {[
                "Tên hiển thị",
                "Email",
                "Số điện thoại",
                "Vai trò (Role)",
                "Trạng thái",
                "Ngày tạo (GMT+7)",
                "User ID",
              ].map((h) => (
                <th key={h} className="pb-3 pr-3">
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {users.map((u) => (
              <tr key={u.id} className="border-t border-slate-100">
                <td className="py-3.5 pr-3 font-bold text-slate-900">{u.displayName}</td>
                <td className="py-3.5 pr-3 text-slate-600">{u.email}</td>
                <td className="py-3.5 pr-3 text-slate-500">{u.phoneNumber ?? "—"}</td>
                <td className="py-3.5 pr-3">
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                      u.role === "Admin"
                        ? "bg-purple-50 text-purple-700"
                        : u.role === "Organizer"
                          ? "bg-orange-50 text-[#e7653c]"
                          : "bg-slate-100 text-slate-700"
                    }`}
                  >
                    {u.role}
                  </span>
                </td>
                <td className="py-3.5 pr-3">
                  <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-[10px] font-bold text-emerald-700">
                    {u.status}
                  </span>
                </td>
                <td className="py-3.5 pr-3 text-slate-500">
                  {formatVietnamDateTime(u.createdAtUtc)}
                </td>
                <td className="py-3.5 font-mono text-[11px] text-slate-400">{u.id}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
