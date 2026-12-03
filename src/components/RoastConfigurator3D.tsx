import React, { Suspense, useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Environment, Lightformer, OrbitControls, useGLTF } from '@react-three/drei';
import * as THREE from 'three';
import { ROAST_LOTS, formatAOA, type RoastLotSpec, type RoastProfileId } from '../data/catalog';
import { FloatingCoffeeField } from './FloatingCoffeeField';

useGLTF.preload('/models/roaster-tin.glb');

function createTinLabelTexture(lot: RoastLotSpec): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');

  if (ctx) {
    ctx.fillStyle = lot.labelBgHex;
    ctx.fillRect(0, 0, 1024, 512);

    ctx.strokeStyle = lot.accentHex;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(0, 32);
    ctx.lineTo(1024, 32);
    ctx.moveTo(0, 480);
    ctx.lineTo(1024, 480);
    ctx.stroke();

    // Subtle Monte Hama mountain silhouette drawn on the tin label!
    ctx.strokeStyle = lot.accentHex;
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(430, 88);
    ctx.quadraticCurveTo(478, 82, 495, 66);
    ctx.quadraticCurveTo(508, 42, 518, 52);
    ctx.quadraticCurveTo(535, 76, 594, 89);
    ctx.stroke();

    ctx.textAlign = 'center';
    ctx.fillStyle = lot.accentHex;
    ctx.font = '600 17px "Sora", sans-serif';
    ctx.fillText('ALTO HAMA CAFÉ  •  OKULIA KONDJO', 512, 118);

    ctx.fillStyle = lot.labelInkHex;
    ctx.font = '500 15px "JetBrains Mono", monospace';
    ctx.fillText(lot.lotCode, 512, 152);

    ctx.font = '600 52px "Cormorant Garamond", Georgia, serif';
    ctx.fillText(lot.name, 512, 224);

    ctx.strokeStyle = lot.accentHex;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(392, 250);
    ctx.lineTo(632, 250);
    ctx.stroke();

    ctx.fillStyle = lot.accentHex;
    ctx.font = '500 20px "JetBrains Mono", monospace';
    ctx.fillText(`${lot.roastLevel.toUpperCase()}   ${lot.altitudeM} M   ${lot.cuppingScore} PTS`, 512, 294);

    ctx.fillStyle = lot.labelInkHex;
    ctx.font = '400 21px "Sora", sans-serif';
    ctx.fillText(lot.tastingNotes.join('  /  '), 512, 352);

    ctx.fillStyle =
      lot.labelInkHex === '#FAF5EC' ? 'rgba(250, 245, 236, 0.72)' : 'rgba(20, 26, 25, 0.72)';
    ctx.font = '500 15px "JetBrains Mono", monospace';
    ctx.fillText('MAIANGA · R. KWAME NKRUMAH · 250 G GRÃO', 512, 428);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.flipY = false;
  tex.anisotropy = 4;
  tex.needsUpdate = true;
  return tex;
}

const TinShadowQuad: React.FC = () => {
  const tex = useMemo(() => {
    const c = document.createElement('canvas');
    c.width = 128;
    c.height = 128;
    const ctx = c.getContext('2d');
    if (ctx) {
      const g = ctx.createRadialGradient(64, 64, 6, 64, 64, 60);
      g.addColorStop(0, 'rgba(14, 18, 17, 0.36)');
      g.addColorStop(1, 'rgba(14, 18, 17, 0)');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, 128, 128);
    }
    const t = new THREE.CanvasTexture(c);
    t.needsUpdate = true;
    return t;
  }, []);
  useEffect(() => () => tex.dispose(), [tex]);

  return (
    <mesh position={[0, -0.86, 0]} rotation={[-Math.PI / 2, 0, 0]}>
      <planeGeometry args={[2.3, 2.3]} />
      <meshBasicMaterial map={tex} transparent depthWrite={false} />
    </mesh>
  );
};

const RoasterTinModel: React.FC<{
  lot: RoastLotSpec;
  reducedMotion: boolean;
  touchDragRef: React.MutableRefObject<{ deltaYaw: number; velocityYaw: number; active: boolean }>;
}> = ({ lot, reducedMotion, touchDragRef }) => {
  const { scene } = useGLTF('/models/roaster-tin.glb');
  const cloned = useMemo(() => scene.clone(true), [scene]);
  const groupRef = useRef<THREE.Group>(null);
  const spinBoost = useRef(0);
  const labelTex = useMemo(() => createTinLabelTexture(lot), [lot]);

  const tinMats = useMemo(() => ({
    body: new THREE.MeshStandardMaterial({
      color: new THREE.Color(lot.tinBodyHex),
      metalness: 0.25,
      roughness: 0.4,
    }),
    lid: new THREE.MeshStandardMaterial({
      color: new THREE.Color('#E0A458'),
      metalness: 0.94,
      roughness: 0.19,
      envMapIntensity: 1.45,
    }),
    label: new THREE.MeshStandardMaterial({
      map: labelTex,
      roughness: 0.58,
      metalness: 0.04,
    }),
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }), []);

  useEffect(() => () => {
    tinMats.body.dispose();
    tinMats.lid.dispose();
    tinMats.label.dispose();
  }, [tinMats]);

  useEffect(() => () => labelTex.dispose(), [labelTex]);

  useEffect(() => {
    cloned.traverse((child) => {
      if (!(child as THREE.Mesh).isMesh) return;
      const mesh = child as THREE.Mesh;
      const name = mesh.name.toLowerCase();
      if (name.includes('body')) mesh.material = tinMats.body;
      else if (name.includes('lid') || name.includes('trim')) mesh.material = tinMats.lid;
      else if (name.includes('label')) mesh.material = tinMats.label;
    });
  }, [cloned, tinMats]);

  useEffect(() => {
    spinBoost.current = reducedMotion ? 0 : Math.PI * 2;
    tinMats.body.color.set(lot.tinBodyHex);
    tinMats.label.map = labelTex;
    tinMats.label.needsUpdate = true;
  }, [lot, labelTex, reducedMotion, tinMats]);

  useFrame((_, delta) => {
    if (!groupRef.current) return;
    const dt = Math.min(delta, 0.05);

    const touchDelta = touchDragRef.current.deltaYaw;
    touchDragRef.current.deltaYaw = 0;
    let inertiaStep = 0;
    if (!touchDragRef.current.active && Math.abs(touchDragRef.current.velocityYaw) > 0.002) {
      inertiaStep = touchDragRef.current.velocityYaw * dt;
      touchDragRef.current.velocityYaw *= Math.exp(-dt * 4.5);
    } else if (!touchDragRef.current.active) {
      touchDragRef.current.velocityYaw = 0;
    }

    if (touchDragRef.current.active || Math.abs(touchDelta) > 0 || Math.abs(inertiaStep) > 0) {
      groupRef.current.rotation.y = (groupRef.current.rotation.y + touchDelta + inertiaStep) % (Math.PI * 2);
      return;
    }

    if (reducedMotion) return;
    if (spinBoost.current > 0.02) {
      const step = spinBoost.current * Math.min(1, dt * 6.2);
      groupRef.current.rotation.y = (groupRef.current.rotation.y + step) % (Math.PI * 2);
      spinBoost.current -= step;
    } else {
      groupRef.current.rotation.y = (groupRef.current.rotation.y + dt * 0.24) % (Math.PI * 2);
    }
  });

  return (
    <group ref={groupRef} position={[0, -0.84, 0]}>
      <primitive object={cloned} />
    </group>
  );
};

interface RoastConfigurator3DProps {
  reducedMotion: boolean;
  onAddLotToTray: (lot: RoastLotSpec) => void;
}

const ROAST_INTENSITY: Record<RoastProfileId, number> = {
  hama: 1,
  kondjo: 2,
  kwame: 3,
};

function detectTouchDevice(): boolean {
  if (typeof window === 'undefined') return false;
  return (
    window.matchMedia?.('(pointer: coarse)').matches ||
    'ontouchstart' in window ||
    navigator.maxTouchPoints > 0
  );
}

export const RoastConfigurator3D: React.FC<RoastConfigurator3DProps> = ({
  reducedMotion,
  onAddLotToTray,
}) => {
  const [activeLotId, setActiveLotId] = useState<RoastProfileId>('kondjo');
  const [justAdded, setJustAdded] = useState(false);
  const [inView, setInView] = useState(false);
  const [isTouchDevice, setIsTouchDevice] = useState<boolean>(detectTouchDevice);
  const stageRef = useRef<HTMLDivElement>(null);
  const touchDragRef = useRef({ deltaYaw: 0, velocityYaw: 0, active: false });
  const touchTrackRef = useRef<{
    startX: number;
    startY: number;
    lastX: number;
    lastTime: number;
    axis: 'pending' | 'horizontal' | 'vertical';
  } | null>(null);

  useEffect(() => {
    const mq = window.matchMedia?.('(pointer: coarse)');
    if (!mq) return;
    const update = () => setIsTouchDevice(detectTouchDevice());
    mq.addEventListener?.('change', update);
    return () => mq.removeEventListener?.('change', update);
  }, []);

  useEffect(() => {
    const el = stageRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;
    const obs = new IntersectionObserver(
      ([entry]) => setInView(entry.isIntersecting),
      { threshold: 0.08 }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  const activeLot = useMemo(
    () => ROAST_LOTS.find((l) => l.id === activeLotId) ?? ROAST_LOTS[1],
    [activeLotId]
  );

  const intensity = ROAST_INTENSITY[activeLot.id];

  const handleAdd = () => {
    onAddLotToTray(activeLot);
    setJustAdded(true);
    window.setTimeout(() => setJustAdded(false), 1500);
  };

  const handleTouchStart = (e: React.TouchEvent) => {
    if (e.touches.length !== 1) return;
    const touch = e.touches[0];
    touchTrackRef.current = {
      startX: touch.clientX,
      startY: touch.clientY,
      lastX: touch.clientX,
      lastTime: performance.now(),
      axis: 'pending',
    };
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    const track = touchTrackRef.current;
    if (!track || e.touches.length !== 1) return;
    const touch = e.touches[0];

    if (track.axis === 'pending') {
      const dxTotal = touch.clientX - track.startX;
      const dyTotal = touch.clientY - track.startY;
      if (Math.hypot(dxTotal, dyTotal) < 7) return;
      if (Math.abs(dxTotal) > Math.abs(dyTotal) * 1.1) {
        track.axis = 'horizontal';
        touchDragRef.current.active = true;
        touchDragRef.current.velocityYaw = 0;
      } else {
        track.axis = 'vertical';
        return;
      }
    }

    if (track.axis !== 'horizontal') return;
    const now = performance.now();
    const dtSec = Math.max(0.008, (now - track.lastTime) / 1000);
    const dx = touch.clientX - track.lastX;
    const yawStep = dx * 0.012;
    touchDragRef.current.deltaYaw += yawStep;
    touchDragRef.current.velocityYaw = THREE.MathUtils.clamp(yawStep / dtSec, -10, 10);
    track.lastX = touch.clientX;
    track.lastTime = now;
  };

  const handleTouchEnd = () => {
    if (touchTrackRef.current?.axis === 'horizontal') {
      touchDragRef.current.active = false;
    }
    touchTrackRef.current = null;
  };

  return (
    <section id="torra" className="sa-band sa-band--paper sa-band--atmospheric">
      <FloatingCoffeeField variant="light" />

      <svg className="sa-roast-topo" viewBox="0 0 1440 420" fill="none" aria-hidden="true">
        <path
          d="M-40 340 C 260 310, 480 210, 650 88 C 725 35, 770 42, 835 155 C 930 285, 1140 245, 1480 315"
          stroke="currentColor"
          strokeOpacity="0.09"
          strokeWidth="1.4"
        />
        <path
          d="M-40 385 C 290 350, 510 250, 670 145 C 735 102, 785 112, 855 205 C 960 320, 1180 290, 1480 355"
          stroke="currentColor"
          strokeOpacity="0.06"
          strokeWidth="1.1"
        />
      </svg>

      <div className="sa-wrap sa-roast-center">
        <div className="sa-roast-head">
          <p className="sa-eyebrow">Torrefação de Especialidade / Huambo & Maianga</p>
          <h2 className="sa-h2 sa-h2--center">Três lotes em grão para levar o Alto Hama para casa</h2>

          <div className="sa-origin-pills" role="tablist" aria-label="Escolher lote de café">
            {ROAST_LOTS.map((lot) => {
              const selected = lot.id === activeLot.id;
              return (
                <button
                  key={lot.id}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  className={`sa-origin-pill ${selected ? 'is-active' : ''}`}
                  onClick={() => setActiveLotId(lot.id)}
                >
                  <span>{lot.name}</span>
                  <span className="sa-mono">{lot.roastLevel}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="sa-roast-showcase">
          <div ref={stageRef} className="sa-tin-open-stage">
            <div
              className="sa-tin-canvas sa-tin-canvas--open"
              role="img"
              aria-label={`Lata 3D de 250g do café ${activeLot.name}, ${activeLot.roastLevel}`}
              onTouchStart={handleTouchStart}
              onTouchMove={handleTouchMove}
              onTouchEnd={handleTouchEnd}
              onTouchCancel={handleTouchEnd}
            >
              <Canvas
                frameloop={inView ? 'always' : 'never'}
                dpr={[1, 1.25]}
                style={{ touchAction: 'pan-y' }}
                camera={{ position: [0, 0.42, 3.45], fov: 32, near: 0.1, far: 25 }}
                gl={{
                  antialias: true,
                  alpha: true,
                  powerPreference: 'high-performance',
                  toneMapping: THREE.ACESFilmicToneMapping,
                  preserveDrawingBuffer: false,
                }}
              >
                <Suspense fallback={null}>
                  <ambientLight intensity={0.65} color="#fff6ea" />
                  <directionalLight position={[4, 5, 4]} intensity={2.1} color="#fff0d8" />
                  <directionalLight position={[-4, 2, -3]} intensity={1.8} color="#e0a458" />
                  <Environment resolution={32} frames={1}>
                    <Lightformer form="rect" intensity={2.8} color="#fff2dc" position={[3, 4, 3]} scale={[5, 2.5, 1]} target={[0, 0, 0]} />
                    <Lightformer form="rect" intensity={1.9} color="#e0a458" position={[-4, 1.5, -2]} scale={[4, 3, 1]} target={[0, 0, 0]} />
                  </Environment>
                  <RoasterTinModel lot={activeLot} reducedMotion={reducedMotion} touchDragRef={touchDragRef} />
                  <TinShadowQuad />
                  {!isTouchDevice && (
                    <OrbitControls
                      enableZoom={false}
                      enablePan={false}
                      enableDamping
                      dampingFactor={0.07}
                      minPolarAngle={Math.PI / 3.4}
                      maxPolarAngle={Math.PI / 2.05}
                    />
                  )}
                </Suspense>
              </Canvas>
            </div>
          </div>

          <div key={activeLot.id} className="sa-origin-card">
            <div className="sa-origin-meta-row">
              <span className="sa-mono">{activeLot.region}</span>
              <span className="sa-mono">{activeLot.cuppingScore} pts SCA</span>
            </div>

            <h3 className="sa-origin-title">{activeLot.name}</h3>
            <p className="sa-origin-short">{activeLot.description}</p>

            <div className="sa-roast-meter">
              <span className="sa-mono sa-meter-label">Perfil: {activeLot.roastLevel}</span>
              <div className="sa-meter-dots" aria-hidden="true">
                {[1, 2, 3].map((lvl) => (
                  <span key={lvl} className={`sa-meter-dot ${lvl <= intensity ? 'is-on' : ''}`} />
                ))}
              </div>
            </div>

            <div className="sa-notes-row">
              {activeLot.tastingNotes.map((n) => (
                <span key={n} className="sa-note-chip">
                  {n}
                </span>
              ))}
            </div>

            <div className="sa-origin-cta">
              <strong className="sa-mono sa-origin-price">{formatAOA(activeLot.price250gAOA)}</strong>
              <button
                type="button"
                className="sa-btn sa-btn--paper-primary"
                onClick={handleAdd}
              >
                {justAdded ? 'Na sua comanda' : 'Levar Lata 250g'}
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
