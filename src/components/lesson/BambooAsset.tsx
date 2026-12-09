interface BambooAssetProps {
  /** Chiều cao hiển thị (px) */
  height: number;
  /** Biến thể (0..2) để mỗi bụi trúc có dáng khác nhau */
  variant?: number;
}

/** Một lá trúc thon nhọn, rủ nhẹ (hướng sang phải, xoay bằng transform) */
function Leaf({ x, y, rot, scale = 1, tone = 0 }: { x: number; y: number; rot: number; scale?: number; tone?: number }) {
  const fill = tone === 0 ? "#5DB35A" : tone === 1 ? "#7ACB6A" : "#439C4E";
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${scale})`}>
      <path d="M0 0 Q9 -5.5 25 1.5 Q10 6.5 0 0 Z" fill={fill} />
      <path d="M1.5 0.4 Q12 -1.6 22 1.3" fill="none" stroke="#E5F7C9" strokeWidth="0.9" strokeLinecap="round" opacity="0.75" />
    </g>
  );
}

/**
 * Bụi trúc phong cách game "quán trà Trung Hoa" 2.5D:
 * thân thon có đốt, tô sáng bên trái, tán lá xòe nhiều lớp xanh nhạt/đậm.
 */
export function BambooAsset({ height, variant = 0 }: BambooAssetProps) {
  const lean = [0, -3, 3][variant % 3];
  const w = height * 0.62;

  return (
    <svg viewBox="0 0 86 140" width={w} height={height} className="overflow-visible" aria-hidden="true">
      <defs>
        <linearGradient id={`bbCulm${variant}`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#B9E39A" />
          <stop offset="45%" stopColor="#76C36A" />
          <stop offset="100%" stopColor="#3F9450" />
        </linearGradient>
      </defs>

      {/* Bóng đổ mặt đất */}
      <ellipse cx="43" cy="136" rx="24" ry="4.5" fill="#2F6B3C" opacity="0.22" />
      {/* Cỏ nhỏ dưới gốc */}
      <path d="M20 136 Q22 126 26 136 M60 136 Q64 127 67 136 M46 137 Q48 130 52 137" fill="none" stroke="#6CBF5F" strokeWidth="2" strokeLinecap="round" />

      {/* Thân trúc phụ (nhỏ, nghiêng nhẹ) */}
      <g transform={`rotate(${lean + 6} 62 136)`}>
        <rect x="58.5" y="42" width="6" height="94" rx="3" fill={`url(#bbCulm${variant})`} stroke="#2F7A44" strokeWidth="1.1" />
        {[58, 78, 98, 118].map((ny) => (
          <rect key={ny} x="57.6" y={ny} width="7.8" height="2.6" rx="1.3" fill="#2F7A44" />
        ))}
        <Leaf x={64} y={48} rot={-28} scale={0.9} tone={1} />
        <Leaf x={58} y={56} rot={-158} scale={0.85} tone={0} />
        <Leaf x={64} y={70} rot={14} scale={0.8} tone={2} />
      </g>

      {/* Thân trúc chính */}
      <g transform={`rotate(${lean} 36 136)`}>
        <rect x="31" y="14" width="8" height="122" rx="4" fill={`url(#bbCulm${variant})`} stroke="#2F7A44" strokeWidth="1.2" />
        {/* Vệt sáng bóng bên trái */}
        <rect x="32.6" y="16" width="1.8" height="118" rx="0.9" fill="#E6F8C9" opacity="0.8" />
        {/* Đốt trúc */}
        {[30, 52, 74, 96, 118].map((ny) => (
          <g key={ny}>
            <rect x="29.8" y={ny} width="10.4" height="3.2" rx="1.6" fill="#2F7A44" />
            <rect x="30.6" y={ny - 0.6} width="8.8" height="1.1" rx="0.55" fill="#9ED580" opacity="0.9" />
          </g>
        ))}

        {/* Tán lá xòe nhiều lớp (đỉnh) */}
        <Leaf x={35} y={16} rot={-72} scale={1.05} tone={1} />
        <Leaf x={35} y={16} rot={-108} scale={1.05} tone={0} />
        <Leaf x={35} y={16} rot={-30} scale={1} tone={0} />
        <Leaf x={35} y={16} rot={-150} scale={1} tone={2} />
        <Leaf x={35} y={16} rot={8} scale={0.9} tone={2} />
        <Leaf x={35} y={16} rot={172} scale={0.9} tone={1} />

        {/* Lá nhánh giữa thân */}
        <Leaf x={39} y={34} rot={-20} scale={0.95} tone={1} />
        <Leaf x={31} y={40} rot={-160} scale={1} tone={0} />
        <Leaf x={39} y={56} rot={18} scale={0.9} tone={2} />
        <Leaf x={31} y={64} rot={-172} scale={0.9} tone={1} />
        <Leaf x={39} y={82} rot={-6} scale={0.8} tone={0} />
        <Leaf x={31} y={90} rot={168} scale={0.8} tone={2} />
      </g>

      {/* Măng non ở gốc */}
      <path d="M12 136 Q14 118 17 136 Z" fill="#8ED06F" stroke="#2F7A44" strokeWidth="0.9" />
    </svg>
  );
}
