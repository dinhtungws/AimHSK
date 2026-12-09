"use client";

import type { HeroId } from "../types";

const INK = "#231F20";

/**
 * 4 Anh hùng Võ Hiệp Trung Hoa phong cách Chibi 2D/3D (dùng cho Sảnh chọn tướng, Trang chủ & fallback):
 * - knight (Kiếm Khách Võ Đang): Hán phục trắng viền ngọc bích, búi tóc trâm ngọc, Thái Cực Kiếm.
 * - axe (Chiến Tướng Quan Vũ): Giáp lục bảo, áo choàng đỏ chu sa, mũ Quan Vũ, râu dài, Thanh Long Yển Nguyệt Đao.
 * - assassin (Hiệp Nữ Trường An): Hán phục hồng đào Đại Đường, tóc song kế cài trâm hoa, Quạt Hoa Đào.
 * - mage (Học Sĩ Thái Cực): Áo bào Trạng Nguyên xanh thanh hoa viền vàng, mũ Ô Sa có cánh, Bút Lông Thái Cực.
 */
export function FighterDefs({ uid }: { uid: string }) {
  return (
    <defs>
      <linearGradient id={`${uid}-skin`} x1="0.15" y1="0.1" x2="0.85" y2="0.95">
        <stop offset="0%" stopColor="#FFE8CE" />
        <stop offset="65%" stopColor="#F5C79F" />
        <stop offset="100%" stopColor="#D89E74" />
      </linearGradient>
      <linearGradient id={`${uid}-white`} x1="0.1" y1="0" x2="0.9" y2="1">
        <stop offset="0%" stopColor="#FFFFFF" />
        <stop offset="60%" stopColor="#EEF5F3" />
        <stop offset="100%" stopColor="#CBDCE0" />
      </linearGradient>
      <linearGradient id={`${uid}-jade`} x1="0.1" y1="0" x2="0.9" y2="1">
        <stop offset="0%" stopColor="#2DD4BF" />
        <stop offset="55%" stopColor="#0F766E" />
        <stop offset="100%" stopColor="#115E59" />
      </linearGradient>
      <linearGradient id={`${uid}-red`} x1="0.1" y1="0" x2="0.9" y2="1">
        <stop offset="0%" stopColor="#EF4444" />
        <stop offset="58%" stopColor="#C4241E" />
        <stop offset="100%" stopColor="#7F1D1D" />
      </linearGradient>
      <linearGradient id={`${uid}-emerald`} x1="0.15" y1="0" x2="0.85" y2="1">
        <stop offset="0%" stopColor="#22C55E" />
        <stop offset="55%" stopColor="#15803D" />
        <stop offset="100%" stopColor="#14532D" />
      </linearGradient>
      <linearGradient id={`${uid}-blossom`} x1="0.1" y1="0" x2="0.9" y2="1">
        <stop offset="0%" stopColor="#F472B6" />
        <stop offset="55%" stopColor="#E11D48" />
        <stop offset="100%" stopColor="#9F1239" />
      </linearGradient>
      <linearGradient id={`${uid}-scholar`} x1="0.1" y1="0" x2="0.9" y2="1">
        <stop offset="0%" stopColor="#3B82F6" />
        <stop offset="55%" stopColor="#1E3A8A" />
        <stop offset="100%" stopColor="#172554" />
      </linearGradient>
      <linearGradient id={`${uid}-blade`} x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stopColor="#F8FAFC" />
        <stop offset="52%" stopColor="#CBD5E1" />
        <stop offset="100%" stopColor="#64748B" />
      </linearGradient>
      <radialGradient id={`${uid}-taiji`} cx="35%" cy="32%" r="68%">
        <stop offset="0%" stopColor="#FEF9C3" />
        <stop offset="45%" stopColor="#5EEAD4" />
        <stop offset="100%" stopColor="#0F766E" />
      </radialGradient>
    </defs>
  );
}

/** Áo choàng / dải lụa bay phía sau */
export function HeroCape({ heroId, uid }: { heroId: HeroId; uid: string }) {
  if (heroId === "knight") {
    return (
      <path
        d="M46 58 C34 67 27 80 25 92 C33 95 42 93 48 88 L55 60 Z"
        fill={`url(#${uid}-jade)`}
        stroke={INK}
        strokeWidth="2"
        strokeLinejoin="round"
      />
    );
  }
  if (heroId === "axe") {
    return (
      <path
        d="M46 57 C33 67 25 81 24 94 C33 97 44 94 50 88 L56 60 Z"
        fill={`url(#${uid}-red)`}
        stroke={INK}
        strokeWidth="2"
        strokeLinejoin="round"
      />
    );
  }
  if (heroId === "assassin") {
    return (
      <path
        d="M47 59 C36 65 26 76 22 88 C30 90 38 86 45 81 L54 61 Z"
        fill="#FBCFE8"
        stroke={INK}
        strokeWidth="2"
        strokeLinejoin="round"
      />
    );
  }
  return (
    <path
      d="M46 58 C35 68 29 81 28 93 C36 95 45 92 50 87 L56 60 Z"
      fill={`url(#${uid}-scholar)`}
      stroke={INK}
      strokeWidth="2"
      strokeLinejoin="round"
    />
  );
}

export function HeroLeg({ heroId, x, dark }: { heroId: HeroId; x: number; dark?: boolean }) {
  const fill =
    heroId === "knight"
      ? dark ? "#115E59" : "#1E293B"
      : heroId === "axe"
        ? dark ? "#14532D" : "#1F2937"
        : heroId === "assassin"
          ? dark ? "#881337" : "#4C0519"
          : dark ? "#172554" : "#1E293B";
  return (
    <g>
      <rect x={x - 5} y={84} width={10} height={14} rx={4} fill={fill} stroke={INK} strokeWidth="2" />
      <rect x={x - 6} y={93} width={13} height={6} rx={3} fill="#231F20" stroke={INK} strokeWidth="1.6" />
    </g>
  );
}

/** Thân áo Hán phục / Giáp tướng Trung Hoa */
export function HeroTorso({ heroId, uid }: { heroId: HeroId; uid: string }) {
  if (heroId === "knight") {
    return (
      <g>
        <path d="M46 57 L74 57 L79 86 L41 86 Z" fill={`url(#${uid}-white)`} stroke={INK} strokeWidth="2.2" strokeLinejoin="round" />
        {/* Cổ áo chéo Hán phục */}
        <path d="M51 57 L66 72 M69 57 L59 67" stroke="#0F766E" strokeWidth="3" strokeLinecap="round" />
        {/* Đai lưng ngọc bích + khóa vàng */}
        <rect x="44" y="71" width="32" height="6" rx="2" fill={`url(#${uid}-jade)`} stroke={INK} strokeWidth="1.8" />
        <rect x="57" y="70" width="6" height="8" rx="1.5" fill="#FBBF24" stroke={INK} strokeWidth="1.4" />
      </g>
    );
  }
  if (heroId === "axe") {
    return (
      <g>
        <path d="M44 56 L76 56 L80 87 L40 87 Z" fill={`url(#${uid}-emerald)`} stroke={INK} strokeWidth="2.2" strokeLinejoin="round" />
        {/* Giáp ngực vàng + đai đỏ */}
        <path d="M49 60 L71 60 L68 72 L52 72 Z" fill="#EAB308" stroke={INK} strokeWidth="1.8" strokeLinejoin="round" />
        <rect x="43" y="72" width="34" height="6" rx="2" fill="#C4241E" stroke={INK} strokeWidth="1.8" />
      </g>
    );
  }
  if (heroId === "assassin") {
    return (
      <g>
        <path d="M47 58 L73 58 L78 86 L42 86 Z" fill={`url(#${uid}-blossom)`} stroke={INK} strokeWidth="2.2" strokeLinejoin="round" />
        <path d="M51 58 L65 71" stroke="#FDE68A" strokeWidth="2.6" strokeLinecap="round" />
        <rect x="45" y="70" width="30" height="6" rx="2" fill="#FBBF24" stroke={INK} strokeWidth="1.8" />
      </g>
    );
  }
  return (
    <g>
      <path d="M46 57 L74 57 L79 87 L41 87 Z" fill={`url(#${uid}-scholar)`} stroke={INK} strokeWidth="2.2" strokeLinejoin="round" />
      {/* Bổ tử vàng trước ngực quan Trạng Nguyên */}
      <rect x="53" y="61" width="14" height="10" rx="2" fill="#F59E0B" stroke={INK} strokeWidth="1.6" />
      <rect x="44" y="73" width="32" height="5.5" rx="2" fill="#FBBF24" stroke={INK} strokeWidth="1.8" />
    </g>
  );
}

function Eyes({ isKo }: { isKo: boolean }) {
  if (isKo) {
    return (
      <g stroke={INK} strokeWidth="2.2" strokeLinecap="round">
        <path d="M53 41 L58 46 M58 41 L53 46" />
        <path d="M67 41 L72 46 M72 41 L67 46" />
      </g>
    );
  }
  return (
    <g>
      <ellipse cx="56" cy="43" rx="2.6" ry="3.4" fill={INK} />
      <circle cx="57" cy="41.8" r="1.1" fill="#FFFFFF" />
      <ellipse cx="69" cy="43" rx="2.6" ry="3.4" fill={INK} />
      <circle cx="70" cy="41.8" r="1.1" fill="#FFFFFF" />
      <ellipse cx="51" cy="47.5" rx="3.2" ry="1.8" fill="#FB7185" opacity="0.55" />
      <ellipse cx="74" cy="47.5" rx="3.2" ry="1.8" fill="#FB7185" opacity="0.55" />
    </g>
  );
}

/** Đầu & mũ/tóc đặc trưng Trung Hoa cho 4 anh hùng */
export function HeroHead({ heroId, isKo, uid }: { heroId: HeroId; isKo: boolean; uid: string }) {
  return (
    <g>
      {/* Khuôn mặt chibi tròn */}
      <circle cx="60" cy="42" r="17" fill={`url(#${uid}-skin)`} stroke={INK} strokeWidth="2.2" />
      {/* Tóc mái đen */}
      <path d="M43 39 C44 25 76 25 77 39 C71 33 50 33 43 39 Z" fill="#1F1A1D" stroke={INK} strokeWidth="2" />

      {heroId === "knight" ? (
        /* Búi tóc Võ Đang + Trâm ngọc bích */
        <g>
          <circle cx="60" cy="21" r="7" fill="#1F1A1D" stroke={INK} strokeWidth="2" />
          <line x1="48" y1="21" x2="72" y2="21" stroke="#2DD4BF" strokeWidth="2.6" strokeLinecap="round" />
          <circle cx="73" cy="21" r="2.6" fill="#2DD4BF" stroke={INK} strokeWidth="1.4" />
        </g>
      ) : null}

      {heroId === "axe" ? (
        /* Mũ Chiến Tướng Quan Vũ xanh lục + viền vàng + râu đen dài */
        <g>
          <path d="M42 35 C42 20 78 20 78 35 Z" fill={`url(#${uid}-emerald)`} stroke={INK} strokeWidth="2.2" />
          <rect x="42" y="31" width="36" height="4.5" rx="2" fill="#FBBF24" stroke={INK} strokeWidth="1.6" />
          <circle cx="60" cy="25" r="3" fill="#EF4444" stroke={INK} strokeWidth="1.4" />
          {/* Râu dài đặc trưng Quan Vũ */}
          <path d="M51 52 Q60 72 69 52 Q60 57 51 52 Z" fill="#1F1A1D" stroke={INK} strokeWidth="1.8" strokeLinejoin="round" />
        </g>
      ) : null}

      {heroId === "assassin" ? (
        /* Tóc song kế (2 búi) + trâm hoa đào */
        <g>
          <circle cx="44" cy="26" r="7" fill="#1F1A1D" stroke={INK} strokeWidth="2" />
          <circle cx="76" cy="26" r="7" fill="#1F1A1D" stroke={INK} strokeWidth="2" />
          <circle cx="44" cy="24" r="3.2" fill="#F472B6" stroke={INK} strokeWidth="1.4" />
          <circle cx="76" cy="24" r="3.2" fill="#F472B6" stroke={INK} strokeWidth="1.4" />
        </g>
      ) : null}

      {heroId === "mage" ? (
        /* Mũ Ô Sa Trạng Nguyên có 2 cánh đặc trưng */
        <g>
          <rect x="45" y="18" width="30" height="15" rx="4" fill="#1F1A1D" stroke={INK} strokeWidth="2" />
          <rect x="30" y="25" width="16" height="4.5" rx="2" fill="#1F1A1D" stroke={INK} strokeWidth="1.8" />
          <rect x="74" y="25" width="16" height="4.5" rx="2" fill="#1F1A1D" stroke={INK} strokeWidth="1.8" />
          <circle cx="60" cy="27" r="3" fill="#FBBF24" stroke={INK} strokeWidth="1.4" />
        </g>
      ) : null}

      <Eyes isKo={isKo} />
    </g>
  );
}

/** Cánh tay & vũ khí đặc trưng Trung Hoa */
export function HeroWeaponArm({ heroId, uid }: { heroId: HeroId; uid: string }) {
  if (heroId === "knight") {
    /* Thái Cực Kiếm ánh ngọc */
    return (
      <g>
        <circle cx="76" cy="68" r="5" fill={`url(#${uid}-skin)`} stroke={INK} strokeWidth="2" />
        <rect x="76" y="65" width="8" height="6" rx="1.5" fill="#FBBF24" stroke={INK} strokeWidth="1.6" />
        <path d="M84 65 L112 67.5 L84 71 Z" fill={`url(#${uid}-blade)`} stroke={INK} strokeWidth="1.8" strokeLinejoin="round" />
        <line x1="85" y1="68" x2="106" y2="68" stroke="#2DD4BF" strokeWidth="1.6" />
      </g>
    );
  }
  if (heroId === "axe") {
    /* Thanh Long Yển Nguyệt Đao */
    return (
      <g>
        <circle cx="76" cy="68" r="5" fill={`url(#${uid}-skin)`} stroke={INK} strokeWidth="2" />
        <line x1="66" y1="86" x2="98" y2="44" stroke="#7C2D12" strokeWidth="4" strokeLinecap="round" />
        <path d="M93 48 C105 36 114 48 106 60 C102 55 98 52 93 48 Z" fill={`url(#${uid}-blade)`} stroke={INK} strokeWidth="2" strokeLinejoin="round" />
      </g>
    );
  }
  if (heroId === "assassin") {
    /* Quạt Hoa Đào Đại Đường */
    return (
      <g>
        <circle cx="76" cy="68" r="5" fill={`url(#${uid}-skin)`} stroke={INK} strokeWidth="2" />
        <path d="M77 68 L104 54 A24 24 0 0 1 104 82 Z" fill={`url(#${uid}-blossom)`} stroke={INK} strokeWidth="2" strokeLinejoin="round" />
        <path d="M77 68 L102 62 M77 68 L104 68 M77 68 L102 74" stroke="#FDE68A" strokeWidth="1.3" />
      </g>
    );
  }
  /* Bút Lông Thái Cực + Ấn hào quang */
  return (
    <g>
      <circle cx="76" cy="68" r="5" fill={`url(#${uid}-skin)`} stroke={INK} strokeWidth="2" />
      <line x1="72" y1="74" x2="98" y2="54" stroke="#78350F" strokeWidth="3.8" strokeLinecap="round" />
      <circle cx="102" cy="51" r="7" fill={`url(#${uid}-taiji)`} stroke={INK} strokeWidth="1.8" />
    </g>
  );
}
