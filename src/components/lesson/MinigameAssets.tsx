type PandaState = "idle" | "correct" | "wrong";

const LINE = "#5B4538";

/** Gấu Panda mũm mĩm phong cách game quán trà Trung Hoa (viền nâu mềm, bóng đổ nhẹ) */
export function PandaAsset({ state, className }: { state: PandaState; className?: string }) {
  return (
    <svg viewBox="0 0 120 112" className={className} aria-hidden="true">
      <defs>
        <radialGradient id="pdFur" cx="38%" cy="28%" r="75%">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="70%" stopColor="#FFF9F0" />
          <stop offset="100%" stopColor="#E9DDCB" />
        </radialGradient>
        <linearGradient id="pdScarf" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#EF5B4F" />
          <stop offset="100%" stopColor="#C8372D" />
        </linearGradient>
      </defs>
      <ellipse cx="60" cy="106" rx="34" ry="5" fill="#2F5A3A" opacity="0.2" />

      {/* Tai */}
      <circle cx="32" cy="26" r="12.5" fill="#3A2E2B" />
      <circle cx="88" cy="26" r="12.5" fill="#3A2E2B" />
      <circle cx="30" cy="23" r="4.5" fill="#6A5A54" />
      <circle cx="86" cy="23" r="4.5" fill="#6A5A54" />

      {/* Thân + bụng */}
      <ellipse cx="60" cy="84" rx="30" ry="21" fill="url(#pdFur)" stroke={LINE} strokeWidth="2" />
      <ellipse cx="60" cy="88" rx="16" ry="11" fill="#FFFFFF" opacity="0.65" />
      {/* Chân */}
      <ellipse cx="42" cy="102" rx="11" ry="7" fill="#3A2E2B" />
      <ellipse cx="78" cy="102" rx="11" ry="7" fill="#3A2E2B" />
      {/* Tay */}
      <ellipse cx="29" cy="80" rx="9.5" ry="14" transform="rotate(26 29 80)" fill="#3A2E2B" />
      <ellipse cx="91" cy="80" rx="9.5" ry="14" transform="rotate(-26 91 80)" fill="#3A2E2B" />

      {/* Khăn quàng đỏ */}
      <path d="M33 66 Q60 80 87 66 L82 76 Q60 88 38 76 Z" fill="url(#pdScarf)" stroke={LINE} strokeWidth="1.8" strokeLinejoin="round" />
      <path d="M78 74 L84 90 L76 86 Z" fill="#C8372D" stroke={LINE} strokeWidth="1.5" strokeLinejoin="round" />

      {/* Đầu */}
      <ellipse cx="60" cy="48" rx="34" ry="30" fill="url(#pdFur)" stroke={LINE} strokeWidth="2.2" />
      <ellipse cx="44" cy="32" rx="12" ry="6" fill="#FFFFFF" opacity="0.7" />

      {/* Quầng mắt */}
      <ellipse cx="44" cy="48" rx="9.5" ry="11.5" transform="rotate(-16 44 48)" fill="#3A2E2B" />
      <ellipse cx="76" cy="48" rx="9.5" ry="11.5" transform="rotate(16 76 48)" fill="#3A2E2B" />

      {state === "correct" ? (
        <>
          <path d="M39 48 Q44 41 49 48" fill="none" stroke="#FFFFFF" strokeWidth="3" strokeLinecap="round" />
          <path d="M71 48 Q76 41 81 48" fill="none" stroke="#FFFFFF" strokeWidth="3" strokeLinecap="round" />
        </>
      ) : (
        <>
          <circle cx="44.5" cy="47" r="5" fill="#FFFFFF" />
          <circle cx="45" cy="47.6" r="2.7" fill="#2B2220" />
          <circle cx="46.2" cy="45.6" r="1.5" fill="#FFFFFF" />
          <circle cx="75.5" cy="47" r="5" fill="#FFFFFF" />
          <circle cx="75" cy="47.6" r="2.7" fill="#2B2220" />
          <circle cx="76.4" cy="45.6" r="1.5" fill="#FFFFFF" />
        </>
      )}

      {/* Má hồng */}
      <ellipse cx="32" cy="58" rx="6.5" ry="4" fill="#FF8FA3" opacity={state === "correct" ? 0.85 : 0.5} />
      <ellipse cx="88" cy="58" rx="6.5" ry="4" fill="#FF8FA3" opacity={state === "correct" ? 0.85 : 0.5} />

      {/* Mũi + miệng */}
      <ellipse cx="60" cy="57" rx="5" ry="3.4" fill="#2B2220" />
      {state === "correct" ? (
        <path d="M51 63 Q60 76 69 63 Q60 67 51 63 Z" fill="#E94F63" stroke="#2B2220" strokeWidth="1.8" strokeLinejoin="round" />
      ) : state === "wrong" ? (
        <path d="M53 67 Q60 61 67 67" fill="none" stroke="#2B2220" strokeWidth="2.2" strokeLinecap="round" />
      ) : (
        <path d="M53 63 Q60 69 67 63" fill="none" stroke="#2B2220" strokeWidth="2.2" strokeLinecap="round" />
      )}

      {state === "wrong" ? <path d="M96 30 Q101 38 96 44 Q91 38 96 30 Z" fill="#7DD3FC" stroke="#3B82A8" strokeWidth="1.2" /> : null}
    </svg>
  );
}

/** Một chiếc bánh bao trắng mềm có nếp xoắn và chấm hồng */
export function BunAsset({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 48 40" className={className} aria-hidden="true">
      <defs>
        <radialGradient id="bnBun" cx="38%" cy="30%" r="75%">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="70%" stopColor="#FFF7EA" />
          <stop offset="100%" stopColor="#EBD9BE" />
        </radialGradient>
      </defs>
      <ellipse cx="24" cy="35" rx="15" ry="3.2" fill="#2F5A3A" opacity="0.18" />
      <path d="M5 26 Q5 8 24 7 Q43 8 43 26 Q43 34 24 34 Q5 34 5 26 Z" fill="url(#bnBun)" stroke={LINE} strokeWidth="1.8" strokeLinejoin="round" />
      <path d="M17 13 Q24 8 31 13 M14 19 Q24 12 34 19" fill="none" stroke="#D9BF9B" strokeWidth="1.5" strokeLinecap="round" />
      <circle cx="24" cy="16" r="2.4" fill="#F0626F" />
    </svg>
  );
}

/** Xửng hấp tre hai tầng, nắp đặt lệch, có bánh bao và hơi nước */
export function SteamerAsset({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 120 96" className={className} aria-hidden="true">
      <defs>
        <linearGradient id="stBamboo" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#F6D9A4" />
          <stop offset="100%" stopColor="#D2995A" />
        </linearGradient>
        <radialGradient id="stBun" cx="38%" cy="30%" r="75%">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="100%" stopColor="#EBD9BE" />
        </radialGradient>
      </defs>
      <ellipse cx="60" cy="90" rx="46" ry="5" fill="#2F5A3A" opacity="0.2" />

      {/* Tầng dưới */}
      <path d="M14 56 L14 76 Q14 86 60 86 Q106 86 106 76 L106 56 Z" fill="url(#stBamboo)" stroke={LINE} strokeWidth="2" strokeLinejoin="round" />
      {[28, 44, 60, 76, 92].map((x) => (
        <path key={x} d={`M${x} 60 L${x} 84`} stroke="#B67E42" strokeWidth="1.3" opacity="0.7" />
      ))}
      <rect x="11" y="52" width="98" height="8" rx="4" fill="#E9BB78" stroke={LINE} strokeWidth="2" />

      {/* Bánh bao trong xửng */}
      <ellipse cx="38" cy="46" rx="14" ry="10" fill="url(#stBun)" stroke={LINE} strokeWidth="1.8" />
      <circle cx="38" cy="41" r="2.2" fill="#F0626F" />
      <ellipse cx="62" cy="43" rx="14" ry="10.5" fill="url(#stBun)" stroke={LINE} strokeWidth="1.8" />
      <circle cx="62" cy="38" r="2.2" fill="#F0626F" />
      <ellipse cx="84" cy="47" rx="13" ry="9.5" fill="url(#stBun)" stroke={LINE} strokeWidth="1.8" />
      <circle cx="84" cy="42.5" r="2.2" fill="#F0626F" />

      {/* Hơi nước */}
      {[40, 62, 84].map((x, i) => (
        <circle key={x} cx={x} cy="26" r={5 + (i % 2)} fill="#FFFFFF" opacity="0.85" className="bb-steam" style={{ animationDelay: `${i * 0.6}s` }} />
      ))}
    </svg>
  );
}

/** Đèn lồng đỏ có gân dọc, nắp vàng và tua rua. lit=false → tối màu */
export function LanternAsset({ lit, className }: { lit: boolean; className?: string }) {
  const body = lit ? ["#FF7B6B", "#E03A2E", "#B3231B"] : ["#B7A9A0", "#8F8178", "#6F625A"];
  const cap = lit ? "#F7C948" : "#A89B7B";
  return (
    <svg viewBox="0 0 56 96" className={className} aria-hidden="true">
      <defs>
        <radialGradient id={`lnBody-${lit ? "on" : "off"}`} cx="38%" cy="32%" r="80%">
          <stop offset="0%" stopColor={body[0]} />
          <stop offset="60%" stopColor={body[1]} />
          <stop offset="100%" stopColor={body[2]} />
        </radialGradient>
      </defs>
      {lit ? <ellipse cx="28" cy="46" rx="26" ry="30" fill="#FFD36B" opacity="0.38" /> : null}
      {/* Dây treo */}
      <path d="M28 0 L28 14" stroke={LINE} strokeWidth="2" strokeLinecap="round" />
      {/* Nắp trên */}
      <rect x="17" y="12" width="22" height="8" rx="3" fill={cap} stroke={LINE} strokeWidth="1.6" />
      {/* Thân */}
      <ellipse cx="28" cy="46" rx="24" ry="27" fill={`url(#lnBody-${lit ? "on" : "off"})`} stroke={LINE} strokeWidth="2" />
      {/* Gân dọc */}
      <path d="M28 19 Q14 46 28 73 M28 19 Q42 46 28 73 M28 19 L28 73" fill="none" stroke={lit ? "#B3231B" : "#5E524B"} strokeWidth="1.4" opacity="0.55" />
      {/* Bóng sáng */}
      <ellipse cx="19" cy="36" rx="5" ry="9" fill="#FFFFFF" opacity={lit ? 0.4 : 0.2} />
      {/* Chữ Phúc */}
      <text x="28" y="53" textAnchor="middle" fontSize="17" fontWeight="700" fill={lit ? "#FFE9A6" : "#CFC3BA"} fontFamily="serif">
        福
      </text>
      {/* Nắp dưới + tua */}
      <rect x="18" y="71" width="20" height="7" rx="3" fill={cap} stroke={LINE} strokeWidth="1.6" />
      <path d="M28 78 L28 90 M23 78 L22 89 M33 78 L34 89" stroke={lit ? "#F0626F" : "#9A8A80"} strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

/** Đàn Cổ Tranh nằm ngang, 5 dây ngũ cung với cầu đàn tam giác */
export function GuzhengAsset({ vibrate, className }: { vibrate: boolean; className?: string }) {
  const strings = [
    { y: 26, c: "#F7C948", n: "宫" },
    { y: 34, c: "#F4A261", n: "商" },
    { y: 42, c: "#EF6F5E", n: "角" },
    { y: 50, c: "#8ECF7A", n: "徵" },
    { y: 58, c: "#6FB7E9", n: "羽" },
  ];
  return (
    <svg viewBox="0 0 260 96" className={className} aria-hidden="true">
      <defs>
        <linearGradient id="gzWood" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#E3A66B" />
          <stop offset="55%" stopColor="#C57E45" />
          <stop offset="100%" stopColor="#9C5E2E" />
        </linearGradient>
      </defs>
      <ellipse cx="130" cy="90" rx="112" ry="5" fill="#2F5A3A" opacity="0.2" />

      {/* Thân đàn */}
      <path d="M10 22 Q4 44 10 70 L240 76 Q256 46 240 18 Z" fill="url(#gzWood)" stroke={LINE} strokeWidth="2.2" strokeLinejoin="round" />
      <path d="M16 26 L236 22" stroke="#F3C99A" strokeWidth="2" opacity="0.7" strokeLinecap="round" />
      {/* Hoa văn cuộn mây ở đầu đàn */}
      <path d="M22 40 q6 -8 12 0 q6 8 12 0" fill="none" stroke="#7A4521" strokeWidth="2" strokeLinecap="round" opacity="0.7" />
      <path d="M22 54 q6 -8 12 0 q6 8 12 0" fill="none" stroke="#7A4521" strokeWidth="2" strokeLinecap="round" opacity="0.7" />

      {/* Dây đàn + cầu đàn tam giác */}
      {strings.map((s, i) => (
        <g key={s.n}>
          <g className={vibrate ? "bb-string" : undefined} style={{ animationDelay: `${i * 45}ms` }}>
            <line x1="56" y1={s.y} x2="236" y2={s.y + 0.5} stroke={s.c} strokeWidth="2.4" strokeLinecap="round" />
          </g>
          <path d={`M${96 + i * 20} ${s.y + 4} l-4 8 h8 z`} fill="#FFF4DD" stroke={LINE} strokeWidth="1.2" strokeLinejoin="round" />
          <text x="44" y={s.y + 4} textAnchor="middle" fontSize="10" fontWeight="700" fill="#FFF4DD" fontFamily="serif">
            {s.n}
          </text>
        </g>
      ))}
    </svg>
  );
}
