import type { Metadata } from "next";
import { IpaBoard } from "@/components/pronunciation/IpaBoard";
import { sounds } from "@/data";

export const metadata: Metadata = {
  title: "Bảng Pinyin & 4 Thanh điệu tiếng Trung",
};

export default function PronunciationPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold sm:text-4xl">
          <span className="highlight-pill">Bảng Pinyin &amp; 4 Thanh điệu</span> chuẩn Phổ Thông
        </h1>
        <p className="mt-2 text-sm text-muted">
          Nhấn vào từng thanh điệu, thanh mẫu (23) hoặc vận mẫu (24) để xem hướng dẫn phát âm tiếng Việt và nghe giọng
          đọc chuẩn Phổ Thông (zh-CN).
        </p>
      </div>
      <IpaBoard sounds={sounds} />
    </div>
  );
}
