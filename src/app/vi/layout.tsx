import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "OOLONG - Chuyển đổi STDF sang CSV miễn phí",
  description: "Chuyển đổi dữ liệu test bán dẫn tức thì. Bảo mật tuyệt đối — dữ liệu không bao giờ rồi trình duyệt. Mã nguồn mở.",
  keywords: ["chuyển đổi stdf", "stdf sang csv", "trình phân tích stdf", "xem stdf", "stdf sang excel", "dữ liệu test bán dẫn", "stdf v4"],
  alternates: {
    canonical: "https://oolong.xyz/vi",
    languages: {
      "en-US": "https://oolong.xyz",
      "vi": "https://oolong.xyz/vi",
    },
  },
};

export default function ViLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
