"use client";

interface OrganizerSettingsSectionProps {
  profileName: string;
  onProfileNameChange: (value: string) => void;
  profileEmail: string;
  onProfileEmailChange: (value: string) => void;
  profileDescription: string;
  onProfileDescriptionChange: (value: string) => void;
  profileSavedMessage?: string;
  onSaveProfile: () => Promise<void>;
}

export function OrganizerSettingsSection({
  profileName,
  onProfileNameChange,
  profileEmail,
  onProfileEmailChange,
  profileDescription,
  onProfileDescriptionChange,
  profileSavedMessage,
  onSaveProfile,
}: OrganizerSettingsSectionProps) {
  return (
    <section className="rounded-2xl border border-slate-100 bg-white p-5">
      <h2 className="text-sm font-extrabold">Hồ sơ Nhà tổ chức (Organizer Profile)</h2>
      <p className="mt-1 text-xs text-slate-500">
        Thông tin này được hiển thị trên trang chi tiết sự kiện và danh sách đối tác.
      </p>
      {profileSavedMessage && (
        <p className="mt-4 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs font-semibold text-emerald-800">
          {profileSavedMessage}
        </p>
      )}
      <div className="mt-5 grid max-w-xl gap-4 sm:grid-cols-2">
        <label className="text-xs font-bold">
          Tên đơn vị tổ chức
          <input
            value={profileName}
            onChange={(event) => onProfileNameChange(event.target.value)}
            className="mt-2 h-11 w-full rounded-xl border border-slate-200 px-3 text-sm font-normal"
          />
        </label>
        <label className="text-xs font-bold">
          Email liên hệ
          <input
            type="email"
            value={profileEmail}
            onChange={(event) => onProfileEmailChange(event.target.value)}
            className="mt-2 h-11 w-full rounded-xl border border-slate-200 px-3 text-sm font-normal"
          />
        </label>
        <label className="text-xs font-bold sm:col-span-2">
          Giới thiệu
          <input
            value={profileDescription}
            onChange={(event) => onProfileDescriptionChange(event.target.value)}
            className="mt-2 h-11 w-full rounded-xl border border-slate-200 px-3 text-sm font-normal"
          />
        </label>
      </div>
      <button
        type="button"
        className="button-primary mt-5"
        onClick={() => void onSaveProfile()}
      >
        Lưu hồ sơ
      </button>
    </section>
  );
}
