import Link from "next/link";
import { dataMeta } from "@/data";
import { SITE_NAME, SITE_TAGLINE } from "@/lib/constants";

export function Footer() {
  return (
    <footer className="mt-12 border-t-2 border-ink bg-card pb-24 lg:mt-16 lg:pb-0">
      <div aria-hidden="true" className="imperial-stripe h-1 w-full" />
      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-10 md:grid-cols-3">
        <div>
          <p className="flex items-center gap-2 font-display text-lg font-bold">
            <span>{SITE_NAME}</span>
            <span className="seal-stamp h-6 w-6 text-xs" aria-hidden="true">汉</span>
          </p>
          <p className="mt-1 text-sm text-muted">{SITE_TAGLINE}</p>
          <p className="mt-3 text-xs text-muted">
            {dataMeta.lessons} bài từ vựng HSK · {dataMeta.grammarTopics} chuyên đề ngữ pháp · {dataMeta.sounds} mục
            Pinyin &amp; Thanh điệu · {dataMeta.dictionary.total.toLocaleString("vi-VN")} mục từ điển HSK 1–4.
          </p>
          <p className="mt-2 text-xs text-muted">
            Liên hệ:{" "}
            <a href="mailto:tuannhyc1@gmail.com" className="font-semibold text-ink underline decoration-dotted hover:text-brand">
              tuannhyc1@gmail.com
            </a>
          </p>
        </div>

        <div>
          <p className="font-display text-sm font-bold uppercase tracking-wide">Khám phá</p>
          <ul className="mt-2 space-y-1.5 text-sm">
            <li><Link href="/roadmap" className="hover:underline">Lộ trình HSK 1 → HSK 4</Link></li>
            <li><Link href="/pronunciation" className="hover:underline">Bảng Pinyin &amp; 4 Thanh điệu</Link></li>
            <li><Link href="/dictionary" className="hover:underline">Từ điển HSK Trung–Việt</Link></li>
            <li><Link href="/battle" className="hover:underline">Đấu trí chữ Hán 3D</Link></li>
            <li><Link href="/review" className="hover:underline">Ôn tập SRS ngắt quãng</Link></li>
            <li><Link href="/privacy" className="hover:underline">Chính sách bảo mật</Link></li>
          </ul>
        </div>

        <div>
          <p className="font-display text-sm font-bold uppercase tracking-wide">Nguồn học thuật mở</p>
          <ul className="mt-2 space-y-1.5 text-xs text-muted">
            {dataMeta.sources.map((src) => (
              <li key={src.name}>
                <a
                  href={src.url}
                  target="_blank"
                  rel="noreferrer"
                  className="font-semibold text-ink underline decoration-dotted hover:text-brand"
                >
                  {src.name}
                </a>{" "}
                — {src.owner}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </footer>
  );
}
