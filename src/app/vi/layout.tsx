import type { Metadata } from "next";
import { LANGUAGES } from "@/lib/seo";

export const metadata: Metadata = {
  title: "OOLONG - Chuyển đổi STDF sang CSV miễn phí",
  description: "Chuyển đổi dữ liệu test bán dẫn tức thì. Bảo mật tuyệt đối: file không bao giờ rời trình duyệt. Mã nguồn mở.",
  keywords: ["chuyển đổi stdf", "stdf sang csv", "trình phân tích stdf", "xem stdf", "stdf sang excel", "dữ liệu test bán dẫn", "stdf v4"],
  alternates: {
    canonical: "https://oolong.xyz/vi",
    languages: LANGUAGES,
  },
};

export default function ViLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
