"use client";

import type { FormEvent } from "react";
import { Edit3, Plus, Trash2 } from "lucide-react";
import type { ManagedEvent, ManagedUserDto, OrganizerProfile } from "@/lib/catalog";

interface AdminOrganizersTabProps {
  organizers: OrganizerProfile[];
  events: ManagedEvent[];
  users: ManagedUserDto[];
  organizerUsersWithoutProfile: ManagedUserDto[];
  editingOrganizerId: string | null;
  orgOwnerUserId: string;
  onOrgOwnerUserIdChange: (value: string) => void;
  orgName: string;
  onOrgNameChange: (value: string) => void;
  orgSlug: string;
  onOrgSlugChange: (value: string) => void;
  orgEmail: string;
  onOrgEmailChange: (value: string) => void;
  orgDescription: string;
  onOrgDescriptionChange: (value: string) => void;
  savingOrganizer: boolean;
  onSaveOrganizer: (e: FormEvent) => Promise<void>;
  onEditOrganizer: (org: OrganizerProfile) => void;
  onCancelEdit: () => void;
  onDeleteOrganizer: (org: OrganizerProfile) => Promise<void>;
}

export function AdminOrganizersTab({
  organizers,
  events,
  users,
  organizerUsersWithoutProfile,
  editingOrganizerId,
  orgOwnerUserId,
  onOrgOwnerUserIdChange,
  orgName,
  onOrgNameChange,
  orgSlug,
  onOrgSlugChange,
  orgEmail,
  onOrgEmailChange,
  orgDescription,
  onOrgDescriptionChange,
  savingOrganizer,
  onSaveOrganizer,
  onEditOrganizer,
  onCancelEdit,
  onDeleteOrganizer,
}: AdminOrganizersTabProps) {
  return (
    <div className="space-y-5">
      <section className="rounded-2xl border border-slate-100 bg-white p-5">
        <h2 className="text-sm font-extrabold">
          {editingOrganizerId
            ? "Cập nhật hồ sơ Nhà tổ chức"
            : "Thêm hồ sơ Nhà tổ chức mới (Admin API)"}
        </h2>
        <p className="mt-1 text-xs text-slate-500">
          Gắn hồ sơ Nhà tổ chức với tài khoản người dùng có role{" "}
          <code className="rounded bg-slate-100 px-1">Organizer</code>.
        </p>
        <form
          onSubmit={(e) => void onSaveOrganizer(e)}
          className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3"
        >
          {!editingOrganizerId && (
            <label className="text-xs font-bold">
              Tài khoản chủ sở hữu (Organizer User)
              {organizerUsersWithoutProfile.length > 0 ? (
                <select
                  value={orgOwnerUserId}
                  onChange={(e) => {
                    onOrgOwnerUserIdChange(e.target.value);
                    const u = users.find((x) => x.id === e.target.value);
                    if (u && !orgEmail) onOrgEmailChange(u.email);
                    if (u && !orgName) onOrgNameChange(u.displayName);
                  }}
                  className="mt-1.5 h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-xs font-normal"
                >
                  <option value="">-- Chọn tài khoản Organizer --</option>
                  {organizerUsersWithoutProfile.map((u) => (
                    <option key={u.id} value={u.id}>
                      {u.displayName} ({u.email})
                    </option>
                  ))}
                </select>
              ) : (
                <input
                  value={orgOwnerUserId}
                  onChange={(e) => onOrgOwnerUserIdChange(e.target.value)}
                  placeholder="UUID của Organizer User"
                  className="mt-1.5 h-10 w-full rounded-xl border border-slate-200 px-3 font-mono text-xs font-normal"
                />
              )}
            </label>
          )}

          <label className="text-xs font-bold">
            Tên Nhà tổ chức
            <input
              required
              value={orgName}
              onChange={(e) => onOrgNameChange(e.target.value)}
              placeholder="VD: Saigon Live Production"
              className="mt-1.5 h-10 w-full rounded-xl border border-slate-200 px-3 text-xs font-normal"
            />
          </label>

          <label className="text-xs font-bold">
            Slug (tùy chọn)
            <input
              value={orgSlug}
              onChange={(e) => onOrgSlugChange(e.target.value)}
              placeholder="saigon-live-production"
              className="mt-1.5 h-10 w-full rounded-xl border border-slate-200 px-3 font-mono text-xs font-normal"
            />
          </label>

          <label className="text-xs font-bold">
            Email liên hệ
            <input
              required
              type="email"
              value={orgEmail}
              onChange={(e) => onOrgEmailChange(e.target.value)}
              placeholder="contact@organizer.vn"
              className="mt-1.5 h-10 w-full rounded-xl border border-slate-200 px-3 text-xs font-normal"
            />
          </label>

          <label className="text-xs font-bold sm:col-span-2">
            Mô tả giới thiệu
            <input
              value={orgDescription}
              onChange={(e) => onOrgDescriptionChange(e.target.value)}
              placeholder="Mô tả lĩnh vực hoạt động của nhà tổ chức..."
              className="mt-1.5 h-10 w-full rounded-xl border border-slate-200 px-3 text-xs font-normal"
            />
          </label>

          <div className="flex items-end gap-2 sm:col-span-2 lg:col-span-3">
            <button
              type="submit"
              disabled={savingOrganizer}
              className="button-primary !h-10 !px-5 !text-xs"
            >
              <Plus size={14} />
              {savingOrganizer
                ? "Đang lưu..."
                : editingOrganizerId
                  ? "Lưu cập nhật"
                  : "Tạo Nhà tổ chức"}
            </button>
            {editingOrganizerId && (
              <button
                type="button"
                onClick={onCancelEdit}
                className="button-outline !h-10 !px-4 !text-xs"
              >
                Hủy
              </button>
            )}
          </div>
        </form>
      </section>

      <section className="rounded-2xl border border-slate-100 bg-white p-5">
        <h2 className="mb-4 text-sm font-extrabold">
          Danh sách Nhà tổ chức ({organizers.length})
        </h2>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[740px] text-left text-xs">
            <thead className="text-[10px] uppercase tracking-wider text-slate-400">
              <tr>
                {[
                  "Tên đơn vị",
                  "Slug",
                  "Email liên hệ",
                  "Owner User ID",
                  "Số sự kiện",
                  "Thao tác",
                ].map((h) => (
                  <th key={h} className="pb-3 pr-3">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {organizers.map((org) => {
                const evCount = events.filter((e) => e.organizer.id === org.id).length;
                return (
                  <tr key={org.id} className="border-t border-slate-100">
                    <td className="py-3.5 pr-3">
                      <div className="font-bold text-slate-900">{org.name}</div>
                      <div className="line-clamp-1 max-w-xs text-[11px] text-slate-400">
                        {org.description}
                      </div>
                    </td>
                    <td className="py-3.5 pr-3 font-mono text-[11px] text-slate-600">
                      {org.slug}
                    </td>
                    <td className="py-3.5 pr-3 text-slate-600">{org.contactEmail}</td>
                    <td className="py-3.5 pr-3 font-mono text-[11px] text-slate-400">
                      {org.ownerUserId}
                    </td>
                    <td className="py-3.5 pr-3 font-bold text-slate-800">{evCount}</td>
                    <td className="py-3.5">
                      <div className="flex items-center gap-3">
                        <button
                          type="button"
                          onClick={() => onEditOrganizer(org)}
                          className="inline-flex items-center gap-1 font-semibold text-[#e7653c] hover:underline"
                        >
                          <Edit3 size={13} />
                          Sửa
                        </button>
                        <button
                          type="button"
                          onClick={() => void onDeleteOrganizer(org)}
                          className="inline-flex items-center gap-1 font-semibold text-rose-600 hover:underline"
                        >
                          <Trash2 size={13} />
                          Xóa
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
