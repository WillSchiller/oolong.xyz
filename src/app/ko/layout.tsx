import type { Metadata } from "next";
import { LANGUAGES } from "@/lib/seo";

export const metadata: Metadata = {
  title: "OOLONG - 무료 STDF CSV 변환기",
  description: "반도체 테스트 데이터를 즉시 CSV로 변환하세요. 파일은 브라우저를 벗어나지 않습니다. 오픈 소스.",
  keywords: ["stdf 변환기", "stdf csv 변환", "stdf 파서", "stdf 뷰어", "stdf 엑셀", "반도체 테스트 데이터", "stdf v4"],
  alternates: {
    canonical: "https://oolong.xyz/ko",
    languages: LANGUAGES,
  },
};

export default function KoLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
