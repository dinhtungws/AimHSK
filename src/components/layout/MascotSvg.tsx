import { cn } from "@/lib/utils";

interface MascotSvgProps {
  className?: string;
  float?: boolean;
}

/** Linh vật Gấu Trúc "Aim" — đặc trưng thương hiệu học tiếng Trung AimHSK (băng đô đỏ huy hiệu vàng). */
export function MascotSvg({ className = "h-10 w-10", float = false }: MascotSvgProps) {
  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={cn(float && "motion-float", className)}
      aria-hidden="true"
    >
      {/* Tai gấu trúc đen */}
      <circle cx="15" cy="17" r="9" fill="#1C1E26" stroke="#18181B" strokeWidth="3" />
      <circle cx="49" cy="17" r="9" fill="#1C1E26" stroke="#18181B" strokeWidth="3" />
      <circle cx="15" cy="17" r="4" fill="#3F3F46" />
      <circle cx="49" cy="17" r="4" fill="#3F3F46" />

      {/* Khuôn mặt gấu trúc trắng kem */}
      <ellipse cx="32" cy="36" rx="22" ry="20" fill="#FFFDF9" stroke="#18181B" strokeWidth="3" />

      {/* Băng đô đỏ Trung Hoa + huy hiệu vàng */}
      <path d="M13 28C18 19 46 19 51 28" stroke="#DC2626" strokeWidth="5.5" strokeLinecap="round" />
      <circle cx="32" cy="21" r="4.5" fill="#F59E0B" stroke="#18181B" strokeWidth="2" />

      {/* Quầng mắt gấu trúc */}
      <ellipse cx="22.5" cy="37" rx="6" ry="7.2" transform="rotate(-14 22.5 37)" fill="#1C1E26" />
      <ellipse cx="41.5" cy="37" rx="6" ry="7.2" transform="rotate(14 41.5 37)" fill="#1C1E26" />

      {/* Đồng tử long lanh */}
      <circle cx="23.5" cy="35.5" r="2.2" fill="#FFFFFF" />
      <circle cx="40.5" cy="35.5" r="2.2" fill="#FFFFFF" />
      <circle cx="21.5" cy="38.5" r="1" fill="#FFFFFF" opacity="0.8" />
      <circle cx="42.5" cy="38.5" r="1" fill="#FFFFFF" opacity="0.8" />

      {/* Má hồng đáng yêu */}
      <ellipse cx="15.5" cy="43" rx="3.4" ry="2.2" fill="#FDA4AF" />
      <ellipse cx="48.5" cy="43" rx="3.4" ry="2.2" fill="#FDA4AF" />

      {/* Mũi & nụ cười */}
      <ellipse cx="32" cy="42.5" rx="4" ry="2.6" fill="#18181B" />
      <path d="M27.5 47.5C29.5 50 34.5 50 36.5 47.5" stroke="#18181B" strokeWidth="2.4" strokeLinecap="round" />
    </svg>
  );
}
