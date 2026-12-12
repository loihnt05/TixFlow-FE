export interface Preview {
  eventId: string;
  eventName: string;
  eventSlug: string;
  sessionName: string;
  startsAtUtc: string;
  sessionId: string;
  ticketTypeId: string;
  ticketName: string;
  quantity: number;
  seatIds: string[];
  seats: string[];
  unitPrice: number;
  totalAmount: number;
  currency: string;
  holdDurationMinutes: number;
  confirmBeforeUtc: string;
}

export interface Proposal {
  confirmationToken: string;
  preview: Preview;
}

export interface Reply {
  message: string;
  conversationToken: string;
  fallback: boolean;
  proposals: Proposal[];
  toolsUsed?: string[];
}

export interface Turn {
  role: string;
  text: string;
  timestamp: string;
  isUser: boolean;
  isFallback?: boolean;
  toolsUsed?: string[];
}

export const SUGGESTED_PROMPTS = [
  {
    label: "Sự kiện âm nhạc TP.HCM",
    prompt: "Tìm các sự kiện âm nhạc và concert sắp diễn ra tại TP.HCM",
    category: "Music",
  },
  {
    label: "Hội nghị AI & Công nghệ",
    prompt: "Gợi ý các hội nghị về AI, dữ liệu và công nghệ sắp tới",
    category: "Tech",
  },
  {
    label: "Sự kiện tại Bangkok",
    prompt: "Tìm các sự kiện triển lãm và fanmeeting nổi bật tại Bangkok",
    category: "Featured",
  },
  {
    label: "Sự kiện miễn phí",
    prompt: "Có sự kiện hoặc meetup nào đăng ký miễn phí trong tháng này không?",
    category: "Free",
  },
  {
    label: "Kiểm tra vé & giá vé",
    prompt: "Kiểm tra các hạng vé và tình trạng chỗ trống của Vietnam Future Forum 2026",
    category: "Tickets",
  },
  {
    label: "Chuẩn bị giữ 2 vé",
    prompt: "Giúp mình chuẩn bị giữ 2 vé cho sự kiện Saigon Indie Music Weekend",
    category: "Booking",
  },
];

export const WORKFLOW_STEPS = [
  {
    step: "01",
    title: "Tra cứu & Gợi ý thông minh",
    description:
      "Hỏi bằng ngôn ngữ tự nhiên theo tên sự kiện, nghệ sĩ, thành phố, thể loại hoặc khung thời gian bạn rảnh.",
  },
  {
    step: "02",
    title: "Kiểm tra tồn vé thời gian thực",
    description:
      "Trợ lý truy vấn trực tiếp danh mục sự kiện, suất diễn, hạng vé và ghế trống hiện có trên hệ thống.",
  },
  {
    step: "03",
    title: "Xác nhận giữ vé minh bạch",
    description:
      "Xem trước bảng báo giá chi tiết và bấm xác nhận thủ công để khóa vé tạm thời trước khi sang trang thanh toán.",
  },
];

export const CATEGORY_SHORTCUTS = [
  { label: "Music & Concerts", href: "/events?category=music", icon: "♫" },
  { label: "IT & Tech", href: "/events?category=technology", icon: "⌘" },
  { label: "Art & Design", href: "/events?category=art", icon: "✿" },
  { label: "Business", href: "/events?category=business", icon: "▥" },
  { label: "Entertainment", href: "/events?category=entertainment", icon: "◎" },
  { label: "Food & Drink", href: "/events?category=food", icon: "◒" },
];

export function formatTimeRemaining(confirmBeforeUtc: string, nowMs: number): string {
  const diffSec = Math.max(0, Math.floor((Date.parse(confirmBeforeUtc) - nowMs) / 1000));
  const mins = Math.floor(diffSec / 60);
  const secs = diffSec % 60;
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}

export function formatAssistantMoney(value: number, currency: string): string {
  return new Intl.NumberFormat("vi-VN", { style: "currency", currency }).format(value);
}
