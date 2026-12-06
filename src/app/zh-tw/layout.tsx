import type { Metadata } from "next";
import { LANGUAGES } from "@/lib/seo";

export const metadata: Metadata = {
  title: "OOLONG - 免費 STDF 轉 CSV 轉換工具",
  description: "即時將半導體測試資料轉換為 CSV。檔案不會離開您的瀏覽器，隱私可驗證。開放原始碼。",
  keywords: ["stdf 轉換", "stdf 轉 csv", "stdf 解析", "stdf 檢視器", "stdf 轉 excel", "半導體測試資料", "stdf v4"],
  alternates: {
    canonical: "https://oolong.xyz/zh-tw",
    languages: LANGUAGES,
  },
};

export default function ZhTwLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
