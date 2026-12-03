import React, { useId } from 'react';

interface FloatingCoffeeFieldProps {
  variant?: 'dark' | 'light';
}

interface BeanSpec {
  left: string;
  top: string;
  size: number;
  rot: number;
  opacity: number;
  blur: number;
  crisp: boolean;
}

/**
 * Multi-Plane Photographic Coffee Bean Field:
 * - Combines RAZOR-SHARP visible sculpted beans in varied sizes (26px to 60px)
 *   with subtle soft background depth-of-field beans so the canvas feels alive,
 *   tactile, and editorial (never all muddy/blurry!).
 * - Zero JS loops and zero infinite animations (scroll-driven via CSS view()).
 */
const BEANS: BeanSpec[] = [
  // Crisp sharp hero beans (blur: 0 — clearly visible sculpted detail in varied sizes!)
  { left: '4%', top: '12%', size: 54, rot: -26, opacity: 0.72, blur: 0, crisp: true },
  { left: '91%', top: '18%', size: 42, rot: 34, opacity: 0.68, blur: 0, crisp: true },
  { left: '8%', top: '54%', size: 30, rot: 48, opacity: 0.62, blur: 0, crisp: true },
  { left: '94%', top: '62%', size: 58, rot: -38, opacity: 0.74, blur: 0, crisp: true },
  { left: '14%', top: '86%', size: 36, rot: 16, opacity: 0.64, blur: 0, crisp: true },
  { left: '86%', top: '88%', size: 28, rot: -52, opacity: 0.58, blur: 0, crisp: true },
  // Subtle background bokeh depth beans (soft contrast plane behind the sharp beans)
  { left: '22%', top: '26%', size: 26, rot: -14, opacity: 0.34, blur: 2.2, crisp: false },
  { left: '78%', top: '34%', size: 66, rot: 22, opacity: 0.28, blur: 3.4, crisp: false },
  { left: '48%', top: '8%', size: 34, rot: 62, opacity: 0.26, blur: 2.8, crisp: false },
];

export const FloatingCoffeeField: React.FC<FloatingCoffeeFieldProps> = ({ variant = 'dark' }) => {
  const uid = useId().replace(/:/g, '');
  const gradId = `cmBeanGrad_${uid}`;
  const isLight = variant === 'light';

  const bodyLight = isLight ? '#7A4627' : '#8E532E';
  const bodyMid = isLight ? '#4A2613' : '#4C2612';
  const bodyDark = isLight ? '#241108' : '#1E0D06';
  const creaseColor = isLight ? '#180B05' : '#120703';
  const rimSpec = isLight ? 'rgba(255, 224, 184, 0.42)' : 'rgba(244, 178, 92, 0.38)';

  return (
    <div className="sa-bokeh-field" aria-hidden="true">
      <svg width="0" height="0" style={{ position: 'absolute' }}>
        <defs>
          <radialGradient id={gradId} cx="34%" cy="28%" r="72%">
            <stop offset="0%" stopColor={bodyLight} />
            <stop offset="56%" stopColor={bodyMid} />
            <stop offset="100%" stopColor={bodyDark} />
          </radialGradient>
        </defs>
      </svg>

      {BEANS.map((b, idx) => (
        <svg
          key={idx}
          className={`sa-bokeh-bean ${b.crisp ? 'cm-bean-crisp' : 'cm-bean-bokeh'}`}
          viewBox="0 0 64 88"
          fill="none"
          style={
            {
              left: b.left,
              top: b.top,
              width: `${b.size}px`,
              height: `${Math.round(b.size * 1.36)}px`,
              opacity: isLight ? b.opacity * 0.82 : b.opacity,
              filter: b.blur > 0 ? `blur(${b.blur}px)` : undefined,
              '--bean-rot': `${b.rot}deg`,
            } as React.CSSProperties
          }
        >
          {/* Sculpted 3D-shaded coffee bean oval */}
          <ellipse cx="32" cy="44" rx="25" ry="37" fill={`url(#${gradId})`} />
          {/* Rim specular arc for crisp realistic roast sheen */}
          <path
            d="M17 24 C21 14, 30 10, 38 12"
            stroke={rimSpec}
            strokeWidth="2.4"
            strokeLinecap="round"
          />
          {/* Authentic curved Arabica center crease */}
          <path
            d="M34 8 C23 26, 43 56, 30 80"
            stroke={creaseColor}
            strokeWidth="3.6"
            strokeLinecap="round"
          />
          <path
            d="M35.5 11 C26 27, 44.5 55, 32 77"
            stroke={rimSpec}
            strokeWidth="1.15"
            strokeLinecap="round"
            opacity="0.65"
          />
        </svg>
      ))}
    </div>
  );
};
