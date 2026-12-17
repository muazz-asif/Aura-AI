import { useState } from 'react';
import { GarmentSilhouette } from '../types/store';

interface ProductVisualProps {
  src?: string;
  alt: string;
  silhouette: GarmentSilhouette;
  colorHex: string;
  className?: string;
  useStudioIllustration?: boolean;
}

function GarmentVectorArtwork({
  silhouette,
  colorHex,
}: {
  silhouette: GarmentSilhouette;
  colorHex: string;
}) {
  const isLight =
    colorHex.toLowerCase() === '#eaecef' ||
    colorHex.toLowerCase() === '#f1f5f9' ||
    colorHex.toLowerCase() === '#e5e7eb';

  const strokeColor = isLight ? '#334155' : '#E2E8F0';
  const accentFill = isLight ? '#CBD5E1' : 'rgba(255,255,255,0.14)';

  return (
    <div
      className="w-full h-full flex items-center justify-center relative overflow-hidden"
      style={{
        background: `radial-gradient(circle at 50% 35%, #FFFFFF 0%, #EFF1FA 58%, #E4E6F4 100%)`,
      }}
    >
      {/* Subtle architectural floor shadow */}
      <div
        aria-hidden="true"
        className="absolute bottom-5 w-36 h-4 rounded-full bg-[#0B1226]/12 blur-md"
      />

      <svg
        viewBox="0 0 220 200"
        className="w-44 h-40 drop-shadow-[0_14px_18px_rgba(11,18,38,0.18)] transition-transform duration-300 group-hover:scale-[1.04]"
        fill="none"
      >
        {(silhouette === 'blazer' || silhouette === 'trench') && (
          <g>
            {/* Shoulders & Sleeves */}
            <path
              d="M62 34 L86 24 L134 24 L158 34 L184 96 L162 104 L148 58 L148 166 L72 166 L72 58 L58 104 L36 96 Z"
              fill={colorHex}
              stroke={strokeColor}
              strokeWidth="2"
              strokeLinejoin="round"
            />
            {/* Lapels */}
            <path
              d="M86 24 L110 82 L94 84 L82 44 Z"
              fill={accentFill}
              stroke={strokeColor}
              strokeWidth="1.5"
            />
            <path
              d="M134 24 L110 82 L126 84 L138 44 Z"
              fill={accentFill}
              stroke={strokeColor}
              strokeWidth="1.5"
            />
            {/* Center Seam & Buttons */}
            <line x1="110" y1="82" x2="110" y2="166" stroke={strokeColor} strokeWidth="1.5" />
            <circle cx="110" cy="102" r="3" fill={strokeColor} />
            <circle cx="110" cy="122" r="3" fill={strokeColor} />
          </g>
        )}

        {silhouette === 'hoodie' && (
          <g>
            {/* Hood */}
            <path
              d="M84 36 C84 16, 136 16, 136 36 Z"
              fill={colorHex}
              stroke={strokeColor}
              strokeWidth="2"
            />
            {/* Body & Drop Sleeves */}
            <path
              d="M64 38 L86 32 L134 32 L156 38 L186 104 L162 112 L148 68 L148 164 L72 164 L72 68 L58 112 L34 104 Z"
              fill={colorHex}
              stroke={strokeColor}
              strokeWidth="2"
              strokeLinejoin="round"
            />
            {/* Kangaroo Pocket */}
            <path
              d="M86 116 L134 116 L140 144 L80 144 Z"
              fill={accentFill}
              stroke={strokeColor}
              strokeWidth="1.5"
            />
            {/* Drawstrings */}
            <line x1="103" y1="40" x2="101" y2="76" stroke={strokeColor} strokeWidth="1.8" />
            <line x1="117" y1="40" x2="119" y2="76" stroke={strokeColor} strokeWidth="1.8" />
          </g>
        )}

        {(silhouette === 'kurta' || silhouette === 'overshirt' || silhouette === 'knit') && (
          <g>
            {/* Mandarin / Clean Collar */}
            <path
              d="M90 24 L130 24 L126 36 L94 36 Z"
              fill={accentFill}
              stroke={strokeColor}
              strokeWidth="1.8"
            />
            {/* Main Tunic / Shirt */}
            <path
              d="M64 38 L94 28 L126 28 L156 38 L182 102 L160 110 L146 64 L146 172 L74 172 L74 64 L60 110 L38 102 Z"
              fill={colorHex}
              stroke={strokeColor}
              strokeWidth="2"
              strokeLinejoin="round"
            />
            {/* Front Placket */}
            <rect
              x="105"
              y="36"
              width="10"
              height="56"
              rx="2"
              fill={accentFill}
              stroke={strokeColor}
              strokeWidth="1.4"
            />
            <circle cx="110" cy="48" r="2" fill={strokeColor} />
            <circle cx="110" cy="64" r="2" fill={strokeColor} />
            <circle cx="110" cy="80" r="2" fill={strokeColor} />
          </g>
        )}

        {silhouette === 'trousers' && (
          <g>
            {/* Waistband */}
            <rect
              x="72"
              y="26"
              width="76"
              height="16"
              rx="2"
              fill={colorHex}
              stroke={strokeColor}
              strokeWidth="2"
            />
            {/* Left & Right Legs */}
            <path
              d="M72 42 L148 42 L142 174 L116 174 L110 88 L104 174 L78 174 Z"
              fill={colorHex}
              stroke={strokeColor}
              strokeWidth="2"
              strokeLinejoin="round"
            />
            {/* Pleat Creases */}
            <line x1="91" y1="54" x2="91" y2="162" stroke={strokeColor} strokeWidth="1.3" strokeOpacity="0.6" />
            <line x1="129" y1="54" x2="129" y2="162" stroke={strokeColor} strokeWidth="1.3" strokeOpacity="0.6" />
          </g>
        )}

        {silhouette === 'bomber' && (
          <g>
            <path
              d="M62 36 L88 26 L132 26 L158 36 L184 98 L160 106 L146 62 L146 158 L74 158 L74 62 L60 106 L36 98 Z"
              fill={colorHex}
              stroke={strokeColor}
              strokeWidth="2"
              strokeLinejoin="round"
            />
            <line x1="110" y1="28" x2="110" y2="158" stroke={strokeColor} strokeWidth="2" />
            <rect x="74" y="148" width="72" height="10" fill={accentFill} stroke={strokeColor} strokeWidth="1.5" />
          </g>
        )}
      </svg>
    </div>
  );
}

export function ProductVisual({
  src,
  alt,
  silhouette,
  colorHex,
  className = '',
  useStudioIllustration = false,
}: ProductVisualProps) {
  const [imgError, setImgError] = useState(false);

  if (!src || imgError || useStudioIllustration) {
    return (
      <div className={`w-full h-full ${className}`}>
        <GarmentVectorArtwork silhouette={silhouette} colorHex={colorHex} />
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setImgError(true)}
      className={`w-full h-full object-cover object-top transition-transform duration-500 group-hover:scale-[1.03] ${className}`}
    />
  );
}
