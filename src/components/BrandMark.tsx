import React, { useEffect, useRef, useState } from 'react';
import { useProgress } from '@react-three/drei';
import { MONTE_HAMA_PEAK_PATH, MONTE_HAMA_VIEWBOX } from '../data/altoHamaLogoPaths';

export type BrandMarkVariant = 'original' | 'gold' | 'mono';

interface BrandMarkProps {
  size?: number;
  variant?: BrandMarkVariant;
  className?: string;
}

const VARIANT_SRC: Record<BrandMarkVariant, string> = {
  original: '/logos/logo-original.svg',
  gold: '/logos/logo-gold-couture.svg',
  mono: '/logos/logo-monochrome-ink.svg',
};

/**
 * Official Vectorized Alto Hama ("Okulia Kondjo") Medallion Emblem
 */
export const BrandMark: React.FC<BrandMarkProps> = ({
  size = 40,
  variant = 'original',
  className,
}) => (
  <img
    src={VARIANT_SRC[variant]}
    alt=""
    width={size}
    height={size}
    className={className}
    loading="eager"
    decoding="sync"
    style={{ width: size, height: size, display: 'block', flexShrink: 0 }}
    aria-hidden="true"
  />
);

interface AltoHamaWordmarkProps {
  height?: number;
  color?: string;
  showPeak?: boolean;
  className?: string;
}

/**
 * Crisp engraved serif wordmark + optional Monte Hama ridge silhouette
 */
export const AltoHamaWordmark: React.FC<AltoHamaWordmarkProps> = React.memo(({
  height = 24,
  color = 'currentColor',
  showPeak = false,
  className,
}) => (
  <span
    className={className}
    style={{
      display: 'inline-flex',
      flexDirection: 'column',
      alignItems: showPeak ? 'center' : 'flex-start',
      lineHeight: 1,
      color,
    }}
  >
    {showPeak && (
      <svg
        height={Math.round(height * 0.95)}
        viewBox={MONTE_HAMA_VIEWBOX}
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        style={{ width: 'auto', display: 'block', marginBottom: 4 }}
        aria-hidden="true"
      >
        <path fill="currentColor" d={MONTE_HAMA_PEAK_PATH} />
      </svg>
    )}
    <span
      style={{
        fontFamily: "var(--font-display)",
        fontSize: height,
        fontWeight: 600,
        letterSpacing: '0.16em',
        textTransform: 'uppercase',
        whiteSpace: 'nowrap',
      }}
    >
      ALTO HAMA
    </span>
  </span>
));

interface CalligraphicPreloaderProps {
  visible: boolean;
  sceneReady: boolean;
  reducedMotion: boolean;
  onComplete: () => void;
}

/**
 * Haute-Couture Architectural Curtain Preloader for Alto Hama Café ("Okulia Kondjo")
 * Features instant 0ms Monte Hama mountain ridge emblem + real-time 3D WebGL progress arc.
 */
export const CalligraphicPreloader: React.FC<CalligraphicPreloaderProps> = ({
  visible,
  sceneReady,
  reducedMotion,
  onComplete,
}) => {
  const onCompleteRef = useRef(onComplete);
  onCompleteRef.current = onComplete;

  const { active, progress } = useProgress();
  const [drawDone, setDrawDone] = useState(false);
  const [forceReady, setForceReady] = useState(false);
  const [isExiting, setIsExiting] = useState(false);
  const exitStarted = useRef(false);
  const doneTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (doneTimerRef.current !== null) window.clearTimeout(doneTimerRef.current);
    };
  }, []);

  useEffect(() => {
    if (!visible) return;
    exitStarted.current = false;
    setIsExiting(false);
    setDrawDone(false);
    setForceReady(false);

    const safety = window.setTimeout(() => setForceReady(true), 3400);
    const minTimer = window.setTimeout(() => setDrawDone(true), reducedMotion ? 220 : 880);

    return () => {
      window.clearTimeout(safety);
      window.clearTimeout(minTimer);
    };
  }, [visible, reducedMotion]);

  useEffect(() => {
    if (!visible || exitStarted.current) return;
    const assetsReady = (sceneReady && !active) || forceReady;
    if (!drawDone || !assetsReady) return;

    exitStarted.current = true;
    if (reducedMotion) {
      onCompleteRef.current();
      return;
    }

    setIsExiting(true);
    doneTimerRef.current = window.setTimeout(() => {
      doneTimerRef.current = null;
      onCompleteRef.current();
    }, 660);
  }, [visible, drawDone, sceneReady, active, forceReady, reducedMotion]);

  if (!visible) return null;

  const pct = Math.min(100, Math.round(sceneReady && !active ? 100 : Math.max(progress, 16)));
  const outerR = 76;
  const outerCirc = 2 * Math.PI * outerR;
  const progressOffset = outerCirc * (1 - pct / 100);

  return (
    <div
      className={`cm-preloader ${isExiting ? 'is-exiting' : ''}`}
      role="status"
      aria-label="A preparar experiência Alto Hama Café"
    >
      <div className="cm-preloader-frame" aria-hidden="true">
        <span className="cm-preloader-corner cm-preloader-corner--tl" />
        <span className="cm-preloader-corner cm-preloader-corner--tr" />
        <span className="cm-preloader-corner cm-preloader-corner--bl" />
        <span className="cm-preloader-corner cm-preloader-corner--br" />
      </div>

      <div className="cm-preloader-core">
        <div className="cm-preloader-medallion">
          <div className="cm-preloader-aura" aria-hidden="true" />

          <svg
            width="164"
            height="164"
            viewBox="0 0 164 164"
            fill="none"
            className="cm-preloader-orbit-svg"
            aria-hidden="true"
          >
            <circle cx="82" cy="82" r={outerR} stroke="rgba(224,164,88,0.16)" strokeWidth="1" />
            <circle
              cx="82"
              cy="82"
              r={outerR}
              stroke="#E0A458"
              strokeWidth="1.9"
              strokeLinecap="round"
              strokeDasharray={outerCirc}
              strokeDashoffset={progressOffset}
              className="cm-preloader-progress-ring"
            />
            <circle
              cx="82"
              cy="82"
              r="67"
              stroke="rgba(15,122,120,0.48)"
              strokeWidth="1.1"
              strokeDasharray="2 7"
              className="cm-preloader-celestial"
            />
          </svg>

          {/* Instant 0ms inline Monte Hama Gold Couture Medallion */}
          <svg
            width="118"
            height="118"
            viewBox="0 0 200 200"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            className="cm-preloader-emblem"
            aria-hidden="true"
          >
            <circle cx="100" cy="100" r="95" fill="#0E1312" stroke="#E0A458" strokeWidth="3.2" />
            <circle cx="100" cy="100" r="87.5" stroke="#0F7A78" strokeOpacity="0.45" strokeWidth="1.2" />
            <g transform="translate(16, 48) scale(0.525)">
              <path fill="#FAF5EC" d={MONTE_HAMA_PEAK_PATH} />
            </g>
            <text
              x="100"
              y="134"
              textAnchor="middle"
              fill="#E0A458"
              fontFamily="Georgia, serif"
              fontSize="13.5"
              fontStyle="italic"
              letterSpacing="1.4"
            >
              • Okulia Kondjo •
            </text>
          </svg>
        </div>

        <div className="cm-preloader-brand">
          <AltoHamaWordmark height={30} color="#FAF5EC" />
          <div className="cm-preloader-tagline">
            <span className="cm-preloader-rule" aria-hidden="true" />
            <span className="sa-mono cm-preloader-sub">Okulia Kondjo</span>
            <span className="cm-preloader-rule" aria-hidden="true" />
          </div>
          <div className="sa-mono cm-preloader-addr">Maianga · R. Kwame Nkrumah · Luanda</div>
        </div>

        <div className="cm-preloader-meter">
          <div className="cm-preloader-track">
            <div className="cm-preloader-fill" style={{ width: `${pct}%` }} />
          </div>
          <span className="sa-mono cm-preloader-pct">{pct}%</span>
        </div>
      </div>
    </div>
  );
};
