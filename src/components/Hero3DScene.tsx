import React, { Suspense, useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Environment, Lightformer, OrbitControls, useGLTF, useTexture } from '@react-three/drei';
import * as THREE from 'three';
import type { FlavorExperienceSpec, FlavorId, VesselModelType } from '../data/catalog';

// Preload all lightweight Blender 5.3 PBR assets for Alto Hama Café
useGLTF.preload('/models/can-cup-altohama.glb');
useGLTF.preload('/models/cappuccino-brulle.glb');
useGLTF.preload('/models/goblet-ruby.glb');
useGLTF.preload('/models/pineapple-glass.glb');
useGLTF.preload('/models/caramel-shard.glb');
useGLTF.preload('/models/avocado-slice.glb');
useGLTF.preload('/models/coffee-bean.glb');
useGLTF.preload('/models/cocoa-piece.glb');
useGLTF.preload('/models/cinnamon-stick.glb');
useGLTF.preload('/models/star-anise.glb');
useGLTF.preload('/models/ice-cube.glb');
useGLTF.preload('/models/botanical-leaf.glb');
useGLTF.preload('/models/lime-slice.glb');
useGLTF.preload('/models/pineapple-wedge.glb');
useGLTF.preload('/models/berry-cluster.glb');

/* --------------------------------------------------------------------------
   Custom GLSL Cascading Sweet-Cream & Mocha-Caramel Can-Cup Marble Shader
   -------------------------------------------------------------------------- */
const CAN_SWIRL_VERT = /* glsl */ `
  varying vec2 vUv;
  varying vec3 vNormalView;
  void main() {
    vUv = uv;
    vNormalView = normalize(normalMatrix * normal);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const CAN_SWIRL_FRAG = /* glsl */ `
  uniform float uTime;
  uniform vec3 uBaseDark;
  uniform vec3 uMidRibbon;
  uniform vec3 uTopCream;
  varying vec2 vUv;
  varying vec3 vNormalView;

  void main() {
    float h = clamp(vUv.y, 0.0, 1.0);
    float ang = vUv.x * 6.2831853;

    // Cascading cold-foam / caramel ribbons drifting gently inside the can
    float wave1 = sin(ang * 3.0 + h * 5.5 - uTime * 0.45) * 0.5 + 0.5;
    float wave2 = cos(ang * 5.0 - h * 7.0 + uTime * 0.32) * 0.5 + 0.5;
    float marble = mix(wave1, wave2, 0.45);

    vec3 col = mix(uBaseDark, uMidRibbon, smoothstep(0.18, 0.72, h + marble * 0.24 - 0.12));
    float creamMask = smoothstep(0.56, 0.92, h + (marble - 0.5) * 0.28);
    col = mix(col, uTopCream, creamMask);

    // Subtle chilled glass fresnel sheen
    float fres = pow(1.0 - abs(vNormalView.z), 2.3);
    col += uTopCream * fres * 0.16;

    gl_FragColor = vec4(col, 0.97);
  }
`;

function easeOutCubic(x: number): number {
  return 1 - Math.pow(1 - x, 3);
}

function easeInOutCubic(x: number): number {
  return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
}

const SPIN_PEAK_P = 0.34;
const SPIN_PEAK_RAD_S = 19.5;

function triumphalSpinSpeed(p: number): number {
  if (p <= 0 || p >= 1) return 0;
  if (p <= SPIN_PEAK_P) {
    const u = p / SPIN_PEAK_P;
    const s = Math.sin(u * Math.PI * 0.5);
    return SPIN_PEAK_RAD_S * s * s;
  }
  const v = (p - SPIN_PEAK_P) / (1 - SPIN_PEAK_P);
  const c = Math.cos(v * Math.PI * 0.5);
  return SPIN_PEAK_RAD_S * Math.pow(c, 3.0);
}

type IngredientFinish = 'juicy' | 'roast' | 'cocoa' | 'spice' | 'leaf' | 'caramel' | 'avocado';

function enhanceIngredientClone(src: THREE.Object3D, finish: IngredientFinish): THREE.Object3D {
  const clone = src.clone(true);
  clone.traverse((child) => {
    if (!(child as THREE.Mesh).isMesh) return;
    const mesh = child as THREE.Mesh;
    const oldMat = mesh.material as THREE.MeshStandardMaterial | undefined;
    const baseColor = oldMat?.color ? oldMat.color.clone() : new THREE.Color('#ffffff');

    if (finish === 'caramel') {
      mesh.material = new THREE.MeshStandardMaterial({
        color: new THREE.Color('#E38B29'),
        emissive: new THREE.Color('#7A3804'),
        emissiveIntensity: 0.22,
        roughness: 0.14,
        metalness: 0.12,
        envMapIntensity: 1.85,
      });
    } else if (finish === 'avocado') {
      mesh.material = new THREE.MeshStandardMaterial({
        color: baseColor,
        roughness: 0.32,
        metalness: 0.02,
        envMapIntensity: 1.25,
      });
    } else if (finish === 'juicy') {
      const hsl = { h: 0, s: 0, l: 0 };
      baseColor.getHSL(hsl);
      baseColor.setHSL(hsl.h, Math.min(1, hsl.s * 1.14), Math.min(0.88, hsl.l * 1.04));
      mesh.material = new THREE.MeshStandardMaterial({
        color: baseColor,
        map: oldMat?.map ?? null,
        roughness: 0.16,
        metalness: 0.08,
        envMapIntensity: 1.65,
      });
    } else if (finish === 'leaf') {
      mesh.material = new THREE.MeshStandardMaterial({
        color: baseColor,
        roughness: 0.28,
        metalness: 0.04,
        envMapIntensity: 1.35,
      });
    } else if (finish === 'roast' || finish === 'cocoa') {
      mesh.material = new THREE.MeshStandardMaterial({
        color: baseColor,
        roughness: finish === 'roast' ? 0.28 : 0.34,
        metalness: 0.06,
        envMapIntensity: 1.4,
      });
    } else {
      mesh.material = new THREE.MeshStandardMaterial({
        color: baseColor,
        roughness: 0.46,
        metalness: 0.03,
        envMapIntensity: 1.1,
      });
    }
  });
  return clone;
}

const SHADOW_Y_BY_MODEL: Record<VesselModelType, number> = {
  'can-sweet': -0.76,
  'can-mocha': -0.76,
  'can-avocado': -0.76,
  'cappuccino-brulle': -0.48,
  'goblet-ruby': -0.86,
  pineapple: -0.80,
};

const SoftGroundShadow: React.FC<{ isLightBg?: boolean; modelType: VesselModelType }> = ({
  isLightBg,
  modelType,
}) => {
  const meshRef = useRef<THREE.Mesh>(null);
  const shadowTex = useMemo(() => {
    const c = document.createElement('canvas');
    c.width = 256;
    c.height = 256;
    const ctx = c.getContext('2d');
    if (ctx) {
      const grad = ctx.createRadialGradient(128, 128, 12, 128, 128, 124);
      grad.addColorStop(0, 'rgba(8, 10, 9, 0.54)');
      grad.addColorStop(0.45, 'rgba(8, 10, 9, 0.24)');
      grad.addColorStop(1, 'rgba(8, 10, 9, 0)');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, 256, 256);
    }
    const t = new THREE.CanvasTexture(c);
    t.needsUpdate = true;
    return t;
  }, []);

  useEffect(() => () => shadowTex.dispose(), [shadowTex]);

  useFrame((_, delta) => {
    if (meshRef.current) {
      meshRef.current.position.y = THREE.MathUtils.lerp(
        meshRef.current.position.y,
        SHADOW_Y_BY_MODEL[modelType],
        Math.min(1, delta * 9)
      );
    }
  });

  return (
    <mesh ref={meshRef} position={[0, SHADOW_Y_BY_MODEL[modelType], 0]} rotation={[-Math.PI / 2, 0, 0]}>
      <planeGeometry args={[3.4, 3.4]} />
      <meshBasicMaterial
        map={shadowTex}
        transparent
        opacity={isLightBg ? 0.48 : 0.85}
        depthWrite={false}
      />
    </mesh>
  );
};

function useScrollRef() {
  const ref = useRef({ progress: 0 });
  useEffect(() => {
    const onScroll = () => {
      ref.current.progress = Math.min(1.5, window.scrollY / Math.max(window.innerHeight, 1));
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);
  return ref;
}

interface OrbitSpec {
  pos: [number, number, number];
  rot: [number, number, number];
  scale: number;
  phase: number;
  obj: THREE.Object3D;
}

const SynergisticFlavorOrbits: React.FC<{
  flavorId: FlavorId;
  direction: 1 | -1;
  reducedMotion: boolean;
  scrollRef: React.MutableRefObject<{ progress: number }>;
}> = ({ flavorId, direction, reducedMotion, scrollRef }) => {
  const bean = useGLTF('/models/coffee-bean.glb');
  const cocoa = useGLTF('/models/cocoa-piece.glb');
  const cinnamon = useGLTF('/models/cinnamon-stick.glb');
  const anise = useGLTF('/models/star-anise.glb');
  const caramelShard = useGLTF('/models/caramel-shard.glb');
  const avocadoSlice = useGLTF('/models/avocado-slice.glb');
  const ice = useGLTF('/models/ice-cube.glb');
  const leaf = useGLTF('/models/botanical-leaf.glb');
  const lime = useGLTF('/models/lime-slice.glb');
  const pineWedge = useGLTF('/models/pineapple-wedge.glb');
  const berry = useGLTF('/models/berry-cluster.glb');

  const switchStartRef = useRef<number>(0);
  useEffect(() => {
    switchStartRef.current = reducedMotion ? performance.now() - 4000 : performance.now();
  }, [flavorId, reducedMotion]);

  const makeCrystalIce = (tintHex: string) => {
    const clone = ice.scene.clone(true);
    const mat = new THREE.MeshStandardMaterial({
      color: tintHex,
      emissive: tintHex,
      emissiveIntensity: 0.14,
      roughness: 0.06,
      metalness: 0.14,
      envMapIntensity: 2.0,
      transparent: true,
      opacity: 0.42,
      depthWrite: false,
    });
    clone.traverse((ch) => {
      if ((ch as THREE.Mesh).isMesh) (ch as THREE.Mesh).material = mat;
    });
    return clone;
  };

  const orbitsByFlavor = useMemo<Record<FlavorId, OrbitSpec[]>>(() => {
    const pack = (
      specs: Array<{ pos: [number, number, number]; rot: [number, number, number]; scale: number; obj: THREE.Object3D }>
    ): OrbitSpec[] => specs.map((s, idx) => ({ ...s, phase: idx * 1.13 }));

    return {
      'sweet-cream': pack([
        { pos: [-1.82, 0.88, 0.12], rot: [0.6, 0.4, 0.2], scale: 0.22, obj: enhanceIngredientClone(bean.scene, 'roast') },
        { pos: [1.84, 0.90, -0.12], rot: [1.1, 0.8, 0.4], scale: 0.21, obj: enhanceIngredientClone(bean.scene, 'roast') },
        { pos: [-1.72, 0.34, 0.16], rot: [0.5, 0.7, 0.3], scale: 0.34, obj: makeCrystalIce('#F0FAFF') },
        { pos: [1.76, 0.38, 0.12], rot: [0.3, 0.9, 0.5], scale: 0.32, obj: makeCrystalIce('#F0FAFF') },
        { pos: [-1.36, 1.24, -0.18], rot: [0.4, -0.5, 0.6], scale: 0.46, obj: enhanceIngredientClone(caramelShard.scene, 'caramel') },
        { pos: [1.38, 1.22, -0.20], rot: [-0.4, 0.6, -0.5], scale: 0.44, obj: enhanceIngredientClone(caramelShard.scene, 'caramel') },
        { pos: [-1.50, 0.04, 0.24], rot: [0.3, 1.5, 0.8], scale: 0.19, obj: enhanceIngredientClone(bean.scene, 'roast') },
      ]),
      brulle: pack([
        { pos: [-1.84, 0.80, 0.10], rot: [0.4, 0.5, 0.35], scale: 0.58, obj: enhanceIngredientClone(caramelShard.scene, 'caramel') },
        { pos: [1.86, 0.78, -0.08], rot: [-0.35, 0.7, -0.45], scale: 0.56, obj: enhanceIngredientClone(caramelShard.scene, 'caramel') },
        { pos: [-1.76, 0.26, 0.18], rot: [0.35, 0.4, 0.65], scale: 0.44, obj: enhanceIngredientClone(cinnamon.scene, 'spice') },
        { pos: [1.78, 0.28, -0.10], rot: [0.8, -0.35, 0.6], scale: 0.42, obj: enhanceIngredientClone(anise.scene, 'spice') },
        { pos: [-1.24, 1.26, -0.22], rot: [0.6, 0.4, 0.2], scale: 0.21, obj: enhanceIngredientClone(bean.scene, 'roast') },
        { pos: [1.28, 1.24, -0.22], rot: [-0.4, 1.1, 0.45], scale: 0.36, obj: enhanceIngredientClone(cinnamon.scene, 'spice') },
        { pos: [1.46, 0.02, 0.22], rot: [0.5, 0.3, 0.7], scale: 0.44, obj: enhanceIngredientClone(caramelShard.scene, 'caramel') },
      ]),
      'mocha-lata': pack([
        { pos: [-1.82, 0.86, 0.12], rot: [0.45, 0.6, 0.3], scale: 0.44, obj: enhanceIngredientClone(cocoa.scene, 'cocoa') },
        { pos: [1.84, 0.88, 0.08], rot: [-0.4, 0.9, -0.35], scale: 0.46, obj: enhanceIngredientClone(cocoa.scene, 'cocoa') },
        { pos: [-1.68, 0.26, 0.20], rot: [0.4, 0.5, 0.4], scale: 0.50, obj: enhanceIngredientClone(caramelShard.scene, 'caramel') },
        { pos: [1.70, 0.28, 0.16], rot: [0.6, 0.7, 0.3], scale: 0.33, obj: makeCrystalIce('#E8FAFF') },
        { pos: [-1.22, 1.26, -0.18], rot: [0.6, 0.4, 0.2], scale: 0.21, obj: enhanceIngredientClone(bean.scene, 'roast') },
        { pos: [1.24, 1.26, -0.22], rot: [1.2, 0.7, 0.5], scale: 0.20, obj: enhanceIngredientClone(bean.scene, 'roast') },
        { pos: [-1.46, 0.02, -0.14], rot: [-0.35, 1.2, 0.25], scale: 0.35, obj: enhanceIngredientClone(cocoa.scene, 'cocoa') },
      ]),
      'abacate-lata': pack([
        { pos: [-1.80, 0.82, 0.12], rot: [0.35, 0.4, 0.25], scale: 0.72, obj: enhanceIngredientClone(avocadoSlice.scene, 'avocado') },
        { pos: [1.82, 0.84, 0.08], rot: [-0.3, -0.5, -0.3], scale: 0.68, obj: enhanceIngredientClone(avocadoSlice.scene, 'avocado') },
        { pos: [-1.86, 0.24, -0.12], rot: [0.4, 0.6, 0.4], scale: 0.48, obj: enhanceIngredientClone(leaf.scene, 'leaf') },
        { pos: [1.86, 0.28, -0.14], rot: [-0.35, -0.5, -0.4], scale: 0.46, obj: enhanceIngredientClone(leaf.scene, 'leaf') },
        { pos: [-1.24, 1.26, -0.18], rot: [0.6, 0.4, 0.2], scale: 0.32, obj: makeCrystalIce('#F4FFF8') },
        { pos: [1.24, 1.26, -0.22], rot: [0.3, 0.7, 0.4], scale: 0.30, obj: makeCrystalIce('#F4FFF8') },
        { pos: [1.44, 0.08, 0.22], rot: [0.45, -0.3, 0.5], scale: 0.58, obj: enhanceIngredientClone(avocadoSlice.scene, 'avocado') },
      ]),
      'frutos-vermelhos': pack([
        { pos: [-1.82, 0.80, 0.10], rot: [0.45, 0.4, -0.2], scale: 0.56, obj: enhanceIngredientClone(lime.scene, 'juicy') },
        { pos: [1.80, 0.84, 0.08], rot: [0.5, -0.5, 0.25], scale: 0.84, obj: enhanceIngredientClone(berry.scene, 'juicy') },
        { pos: [-1.58, 0.18, 0.24], rot: [0.3, 0.8, -0.4], scale: 0.78, obj: enhanceIngredientClone(berry.scene, 'juicy') },
        { pos: [1.68, 0.24, 0.18], rot: [0.42, -0.35, 0.2], scale: 0.48, obj: enhanceIngredientClone(lime.scene, 'juicy') },
        { pos: [-1.20, 1.26, -0.18], rot: [0.6, 0.3, 0.5], scale: 0.32, obj: makeCrystalIce('#FFEBF2') },
        { pos: [1.20, 1.28, -0.22], rot: [0.2, 0.8, 0.4], scale: 0.74, obj: enhanceIngredientClone(berry.scene, 'juicy') },
        { pos: [1.92, 0.54, -0.22], rot: [-0.3, -0.6, -0.3], scale: 0.46, obj: enhanceIngredientClone(leaf.scene, 'leaf') },
      ]),
      'tropical-kwame': pack([
        { pos: [-1.82, 0.80, 0.12], rot: [0.35, 0.5, 0.25], scale: 0.56, obj: enhanceIngredientClone(pineWedge.scene, 'juicy') },
        { pos: [1.80, 0.84, 0.08], rot: [-0.3, -0.5, -0.35], scale: 0.52, obj: enhanceIngredientClone(pineWedge.scene, 'juicy') },
        { pos: [-1.88, 0.22, -0.12], rot: [0.4, 0.6, 0.4], scale: 0.48, obj: enhanceIngredientClone(leaf.scene, 'leaf') },
        { pos: [1.88, 0.26, -0.14], rot: [-0.35, -0.5, -0.4], scale: 0.46, obj: enhanceIngredientClone(leaf.scene, 'leaf') },
        { pos: [1.44, 0.18, 0.24], rot: [0.5, -0.4, 0.6], scale: 0.46, obj: enhanceIngredientClone(pineWedge.scene, 'juicy') },
        { pos: [-1.22, 1.26, -0.18], rot: [0.6, 0.4, 0.2], scale: 0.32, obj: makeCrystalIce('#FFF9E6') },
        { pos: [1.20, 1.26, -0.22], rot: [0.3, 0.7, 0.4], scale: 0.30, obj: makeCrystalIce('#FFF9E6') },
      ]),
    };
  }, [
    bean.scene, cocoa.scene, cinnamon.scene, anise.scene,
    caramelShard.scene, avocadoSlice.scene, ice.scene,
    leaf.scene, lime.scene, pineWedge.scene, berry.scene,
  ]);

  const groupRefs = useRef<Record<FlavorId, THREE.Group | null>>({
    'sweet-cream': null,
    brulle: null,
    'mocha-lata': null,
    'abacate-lata': null,
    'frutos-vermelhos': null,
    'tropical-kwame': null,
  });

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = reducedMotion ? 0.5 : state.clock.elapsedTime % 600;
    const sp = reducedMotion ? 0 : scrollRef.current.progress;
    const aspect = state.size.width / Math.max(state.size.height, 1);
    const isPortrait = aspect < 0.85;
    const xSpread = isPortrait ? 0.64 : 1;
    const yBoost = isPortrait ? 0.04 : -0.34;
    const px = reducedMotion ? 0 : state.pointer.x * 0.18;
    const py = reducedMotion ? 0 : state.pointer.y * 0.12;

    const elapsedSinceSwitch = reducedMotion
      ? 4.0
      : Math.max(0, (performance.now() - switchStartRef.current) / 1000);

    (Object.keys(orbitsByFlavor) as FlavorId[]).forEach((fid) => {
      const grp = groupRefs.current[fid];
      if (!grp) return;
      const isActive = fid === flavorId;
      const specs = orbitsByFlavor[fid];

      if (isActive) {
        grp.visible = true;
        grp.position.x = THREE.MathUtils.lerp(grp.position.x, px, Math.min(1, dt * 4.5));
        grp.position.y = THREE.MathUtils.lerp(grp.position.y, py - sp * 0.5, Math.min(1, dt * 4.5));
        grp.rotation.y = (reducedMotion ? 0 : Math.sin(t * 0.42) * 0.2) + sp * 1.0;

        grp.children.forEach((child, idx) => {
          const spec = specs[idx];
          if (!spec) return;
          const localElapsed = Math.max(0, elapsedSinceSwitch - 0.48 - idx * 0.045);
          const p = reducedMotion ? 1 : Math.min(1, localElapsed / 0.96);
          const e = p >= 1 ? 1 : easeOutCubic(p);
          const swirlAngle = (1 - e) * direction * 1.45;

          const cosA = Math.cos(swirlAngle);
          const sinA = Math.sin(swirlAngle);
          const tx = spec.pos[0] * cosA - spec.pos[2] * sinA;
          const tz = spec.pos[0] * sinA + spec.pos[2] * cosA;
          const floatY = reducedMotion ? 0 : Math.sin(t * 1.15 + spec.phase) * 0.05;

          child.position.set(
            tx * xSpread * THREE.MathUtils.lerp(0.22, 1, e),
            THREE.MathUtils.lerp(0.06, spec.pos[1] + yBoost + floatY, e),
            tz * THREE.MathUtils.lerp(0.22, 1, e)
          );
          child.scale.setScalar(Math.max(0.001, spec.scale * e));
          child.rotation.set(
            spec.rot[0] + (reducedMotion ? 0 : t * (0.22 + (idx % 3) * 0.07)),
            spec.rot[1] + swirlAngle * 1.25,
            spec.rot[2] + (reducedMotion ? 0 : t * (0.16 + (idx % 2) * 0.08))
          );
        });
      } else {
        if (elapsedSinceSwitch > 0.48) {
          grp.visible = false;
        } else {
          const outP = easeInOutCubic(Math.min(1, elapsedSinceSwitch / 0.48));
          const shrink = Math.max(0.001, 1 - outP);
          const exitSwirl = direction * outP * 1.35;
          const cosA = Math.cos(exitSwirl);
          const sinA = Math.sin(exitSwirl);
          grp.children.forEach((child, idx) => {
            const spec = specs[idx];
            if (!spec) return;
            const tx = spec.pos[0] * cosA - spec.pos[2] * sinA;
            const tz = spec.pos[0] * sinA + spec.pos[2] * cosA;
            child.scale.setScalar(Math.max(0.001, spec.scale * shrink));
            child.position.set(
              tx * xSpread * THREE.MathUtils.lerp(1, 0.25, outP),
              THREE.MathUtils.lerp(spec.pos[1] + yBoost, 0.08, outP),
              tz * THREE.MathUtils.lerp(1, 0.25, outP)
            );
          });
        }
      }
    });
  });

  return (
    <>
      {(Object.keys(orbitsByFlavor) as FlavorId[]).map((fid) => (
        <group
          key={fid}
          ref={(el) => { groupRefs.current[fid] = el; }}
          visible={fid === flavorId}
        >
          {orbitsByFlavor[fid].map((item, i) => (
            <primitive key={`${fid}-${i}`} object={item.obj} scale={0.001} />
          ))}
        </group>
      ))}
    </>
  );
};

/* --------------------------------------------------------------------------
   DEAD-CENTERED 6-VESSEL RIG (ICONIC ALTO HAMA CAN-CUP + BRÛLÉE CAPPUCCINO)
   -------------------------------------------------------------------------- */
const FULL_TURN_RAD = Math.PI * 2;
const SLOW_TURN_SPEED = 0.34;
const MORPH_DUR_MS = 1550;

const VESSEL_BASE_SCALE: Record<VesselModelType, number> = {
  'can-sweet': 0.88,
  'can-mocha': 0.88,
  'can-avocado': 0.88,
  'cappuccino-brulle': 0.96,
  'goblet-ruby': 0.80,
  pineapple: 0.82,
};

const VESSEL_BASE_Y: Record<VesselModelType, number> = {
  'can-sweet': -0.74,
  'can-mocha': -0.74,
  'can-avocado': -0.74,
  'cappuccino-brulle': -0.46,
  'goblet-ruby': -0.84,
  pineapple: -0.78,
};

const CenteredVesselRig: React.FC<{
  flavor: FlavorExperienceSpec;
  displayFlavor: FlavorExperienceSpec;
  direction: 1 | -1;
  canAutoTurn: boolean;
  turnResetEpoch: number;
  reducedMotion: boolean;
  scrollRef: React.MutableRefObject<{ progress: number }>;
  touchDragRef: React.MutableRefObject<{ deltaYaw: number; velocityYaw: number; tilt: number; active: boolean }>;
  onReady?: () => void;
  onCompleteTurn?: () => void;
  onTransformPeak?: (flavorId: FlavorId) => void;
}> = ({
  flavor,
  displayFlavor,
  direction,
  canAutoTurn,
  turnResetEpoch,
  reducedMotion,
  scrollRef,
  touchDragRef,
  onReady,
  onCompleteTurn,
  onTransformPeak,
}) => {
  const { scene: canScene } = useGLTF('/models/can-cup-altohama.glb');
  const { scene: brulleScene } = useGLTF('/models/cappuccino-brulle.glb');
  const { scene: rubyScene } = useGLTF('/models/goblet-ruby.glb');
  const { scene: pineScene } = useGLTF('/models/pineapple-glass.glb');

  const canCrestTex = useTexture('/textures/altohama-can-crest.png');
  const brulleTex = useTexture('/textures/brulle-crust.png');

  // 3 distinct instances of the signature Reusable Can-Cup? Even smarter: ONE single shared `canClone`
  // whose liquid shader / material switches cleanly at peak spin! Zero duplicate geometry!
  // Let's keep 3 lightweight clones so each has its pre-bound material ready at 0ms with zero runtime traverse!
  const canSweetClone = useMemo(() => canScene.clone(true), [canScene]);
  const canMochaClone = useMemo(() => canScene.clone(true), [canScene]);
  const canAvocadoClone = useMemo(() => canScene.clone(true), [canScene]);
  const brulleClone = useMemo(() => brulleScene.clone(true), [brulleScene]);
  const rubyClone = useMemo(() => rubyScene.clone(true), [rubyScene]);
  const pineClone = useMemo(() => pineScene.clone(true), [pineScene]);

  const rigRef = useRef<THREE.Group>(null);
  const vesselRefs = useRef<Record<string, THREE.Group | null>>({});
  const veilGroupRef = useRef<THREE.Group>(null);
  const veilMatRef = useRef<THREE.MeshBasicMaterial>(null);

  const veilTex = useMemo(() => {
    const c = document.createElement('canvas');
    c.width = 256;
    c.height = 128;
    const ctx = c.getContext('2d');
    if (ctx) {
      const vGrad = ctx.createLinearGradient(0, 0, 0, 128);
      vGrad.addColorStop(0, 'rgba(255,255,255,0)');
      vGrad.addColorStop(0.28, 'rgba(255,255,255,0.55)');
      vGrad.addColorStop(0.5, 'rgba(255,255,255,0.95)');
      vGrad.addColorStop(0.72, 'rgba(255,255,255,0.55)');
      vGrad.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = vGrad;
      ctx.fillRect(0, 0, 256, 128);

      ctx.globalCompositeOperation = 'destination-in';
      const hGrad = ctx.createLinearGradient(0, 0, 256, 0);
      hGrad.addColorStop(0, 'rgba(255,255,255,0.12)');
      hGrad.addColorStop(0.22, 'rgba(255,255,255,0.95)');
      hGrad.addColorStop(0.45, 'rgba(255,255,255,0.18)');
      hGrad.addColorStop(0.72, 'rgba(255,255,255,0.88)');
      hGrad.addColorStop(1, 'rgba(255,255,255,0.12)');
      ctx.fillStyle = hGrad;
      ctx.fillRect(0, 0, 256, 128);
    }
    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = THREE.RepeatWrapping;
    tex.needsUpdate = true;
    return tex;
  }, []);

  useEffect(() => () => veilTex.dispose(), [veilTex]);

  const mountedRef = useRef(false);
  const prevModelRef = useRef<VesselModelType>(flavor.modelType);
  const activeModelRef = useRef<VesselModelType>(flavor.modelType);
  const targetFlavorIdRef = useRef<FlavorId>(flavor.id);
  const morphStartMsRef = useRef(0);
  const morphDirRef = useRef<1 | -1>(1);
  const peakFiredRef = useRef(true);
  const turnAccum = useRef(0);
  const turnFired = useRef(false);
  const readyFired = useRef(false);
  const onCompleteTurnRef = useRef(onCompleteTurn);
  onCompleteTurnRef.current = onCompleteTurn;
  const onTransformPeakRef = useRef(onTransformPeak);
  onTransformPeakRef.current = onTransformPeak;

  useEffect(() => {
    canCrestTex.colorSpace = THREE.SRGBColorSpace;
    canCrestTex.flipY = false;
    canCrestTex.anisotropy = 4;
    brulleTex.colorSpace = THREE.SRGBColorSpace;
    brulleTex.flipY = false;
  }, [canCrestTex, brulleTex]);

  // Pre-allocate ALL materials & GLSL shaders ONCE (zero GPU leaks over hours!)
  const sharedMats = useMemo(() => {
    const sweetSwirlShader = new THREE.ShaderMaterial({
      vertexShader: CAN_SWIRL_VERT,
      fragmentShader: CAN_SWIRL_FRAG,
      uniforms: {
        uTime: { value: 0 },
        uBaseDark: { value: new THREE.Color('#4B2812') },
        uMidRibbon: { value: new THREE.Color('#B5814E') },
        uTopCream: { value: new THREE.Color('#F5EBDD') },
      },
      transparent: false,
    });

    const mochaSwirlShader = new THREE.ShaderMaterial({
      vertexShader: CAN_SWIRL_VERT,
      fragmentShader: CAN_SWIRL_FRAG,
      uniforms: {
        uTime: { value: 0 },
        uBaseDark: { value: new THREE.Color('#220E07') },
        uMidRibbon: { value: new THREE.Color('#8A4816') },
        uTopCream: { value: new THREE.Color('#DFB07A') },
      },
      transparent: false,
    });

    const avocadoSmoothie = new THREE.MeshStandardMaterial({
      color: new THREE.Color('#9CC464'),
      emissive: new THREE.Color('#3F621A'),
      emissiveIntensity: 0.18,
      roughness: 0.24,
      metalness: 0.02,
      envMapIntensity: 1.25,
    });

    const clearGlass = new THREE.MeshStandardMaterial({
      color: new THREE.Color('#FFFDF9'),
      transparent: true,
      opacity: 0.22,
      roughness: 0.04,
      metalness: 0.16,
      envMapIntensity: 2.0,
      depthWrite: false,
    });

    const aluminumLid = new THREE.MeshStandardMaterial({
      color: new THREE.Color('#E3E8EC'),
      metalness: 0.95,
      roughness: 0.18,
      envMapIntensity: 1.85,
    });

    const glassStraw = new THREE.MeshStandardMaterial({
      color: new THREE.Color('#F4FAFF'),
      transparent: true,
      opacity: 0.52,
      roughness: 0.05,
      metalness: 0.12,
      envMapIntensity: 1.8,
      depthWrite: false,
    });

    const crystalIce = new THREE.MeshStandardMaterial({
      color: new THREE.Color('#F0FAFF'),
      transparent: true,
      opacity: 0.38,
      roughness: 0.06,
      metalness: 0.14,
      envMapIntensity: 1.9,
      depthWrite: false,
    });

    const crestDecalLight = new THREE.MeshStandardMaterial({
      map: canCrestTex,
      transparent: true,
      alphaTest: 0.04,
      roughness: 0.28,
      metalness: 0.05,
      depthWrite: false,
    });

    const sweetFoam = new THREE.MeshStandardMaterial({
      color: new THREE.Color('#FAF3E6'),
      roughness: 0.45,
      metalness: 0.0,
      envMapIntensity: 0.65,
    });

    const avocadoFoam = new THREE.MeshStandardMaterial({
      color: new THREE.Color('#DCEBBE'),
      roughness: 0.42,
      metalness: 0.0,
      envMapIntensity: 0.65,
    });

    // Cappuccino Brûlée materials
    const tealSaucer = new THREE.MeshStandardMaterial({
      color: new THREE.Color('#0E7C79'),
      roughness: 0.16,
      metalness: 0.06,
      envMapIntensity: 1.45,
    });

    const stonewareCup = new THREE.MeshStandardMaterial({
      color: new THREE.Color('#191B1A'),
      roughness: 0.38,
      metalness: 0.04,
      envMapIntensity: 0.78,
    });

    const brass = new THREE.MeshStandardMaterial({
      color: new THREE.Color('#E5AE5C'),
      metalness: 0.94,
      roughness: 0.19,
      envMapIntensity: 1.5,
    });

    const brulleCrust = new THREE.MeshStandardMaterial({
      map: brulleTex,
      roughness: 0.28,
      metalness: 0.04,
      envMapIntensity: 0.95,
    });

    const caramelShardMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color('#E58A22'),
      emissive: new THREE.Color('#7C3904'),
      emissiveIntensity: 0.28,
      roughness: 0.12,
      metalness: 0.1,
      envMapIntensity: 1.9,
    });

    const rubyLiquid = new THREE.MeshStandardMaterial({
      color: new THREE.Color('#D60F3E'),
      emissive: new THREE.Color('#9C062A'),
      emissiveIntensity: 0.44,
      roughness: 0.1,
      metalness: 0.05,
      envMapIntensity: 1.35,
    });

    const pineLiquid = new THREE.MeshStandardMaterial({
      color: new THREE.Color('#F7B500'),
      emissive: new THREE.Color('#B87800'),
      emissiveIntensity: 0.44,
      roughness: 0.1,
      metalness: 0.05,
      envMapIntensity: 1.35,
    });

    return {
      sweetSwirlShader,
      mochaSwirlShader,
      avocadoSmoothie,
      clearGlass,
      aluminumLid,
      glassStraw,
      crystalIce,
      crestDecalLight,
      sweetFoam,
      avocadoFoam,
      tealSaucer,
      stonewareCup,
      brass,
      brulleCrust,
      caramelShardMat,
      rubyLiquid,
      pineLiquid,
    };
  }, [canCrestTex, brulleTex]);

  useEffect(() => {
    return () => {
      Object.values(sharedMats).forEach((m) => m.dispose());
    };
  }, [sharedMats]);

  // Bind materials once to each static vessel clone
  useEffect(() => {
    const bindCan = (root: THREE.Object3D, liquidMat: THREE.Material, foamMat: THREE.Material) => {
      root.traverse((child) => {
        if (!(child as THREE.Mesh).isMesh) return;
        const mesh = child as THREE.Mesh;
        const n = mesh.name.toLowerCase();
        if (n.includes('glass_can')) {
          mesh.material = sharedMats.clearGlass;
          mesh.renderOrder = 3;
        } else if (n.includes('liquid_can')) {
          mesh.material = liquidMat;
          mesh.renderOrder = 1;
        } else if (n.includes('foam_can')) {
          mesh.material = foamMat;
          mesh.renderOrder = 1;
        } else if (n.includes('aluminum')) {
          mesh.material = sharedMats.aluminumLid;
          mesh.renderOrder = 4;
        } else if (n.includes('straw')) {
          mesh.material = sharedMats.glassStraw;
          mesh.renderOrder = 4;
        } else if (n.includes('ice')) {
          mesh.material = sharedMats.crystalIce;
          mesh.renderOrder = 2;
        } else if (n.includes('label_crest')) {
          mesh.material = sharedMats.crestDecalLight;
          mesh.renderOrder = 5;
        }
      });
    };

    bindCan(canSweetClone, sharedMats.sweetSwirlShader, sharedMats.sweetFoam);
    bindCan(canMochaClone, sharedMats.mochaSwirlShader, sharedMats.sweetFoam);
    bindCan(canAvocadoClone, sharedMats.avocadoSmoothie, sharedMats.avocadoFoam);

    brulleClone.traverse((child) => {
      if (!(child as THREE.Mesh).isMesh) return;
      const mesh = child as THREE.Mesh;
      const n = mesh.name.toLowerCase();
      if (n.includes('saucer')) mesh.material = sharedMats.tealSaucer;
      else if (n.includes('cup') || n.includes('handle')) mesh.material = sharedMats.stonewareCup;
      else if (n.includes('brass') || n.includes('spoon')) mesh.material = sharedMats.brass;
      else if (n.includes('crema_brulle')) mesh.material = sharedMats.brulleCrust;
      else if (n.includes('caramel')) mesh.material = sharedMats.caramelShardMat;
    });

    const bindGlass = (root: THREE.Object3D, liquidMat: THREE.Material) => {
      root.traverse((child) => {
        if (!(child as THREE.Mesh).isMesh) return;
        const mesh = child as THREE.Mesh;
        const n = mesh.name.toLowerCase();
        if (n.includes('glass') || n.includes('goblet')) {
          mesh.material = sharedMats.clearGlass;
          mesh.renderOrder = 3;
        } else if (n.includes('liquid')) {
          mesh.material = liquidMat;
          mesh.renderOrder = 1;
        } else if (n.includes('ice')) {
          mesh.material = sharedMats.crystalIce;
          mesh.renderOrder = 2;
        } else if (n.includes('brass')) {
          mesh.material = sharedMats.brass;
        }
      });
    };

    bindGlass(rubyClone, sharedMats.rubyLiquid);
    bindGlass(pineClone, sharedMats.pineLiquid);
  }, [canSweetClone, canMochaClone, canAvocadoClone, brulleClone, rubyClone, pineClone, sharedMats]);

  useEffect(() => {
    turnAccum.current = 0;
    turnFired.current = false;
  }, [turnResetEpoch]);

  useEffect(() => {
    turnAccum.current = 0;
    turnFired.current = false;
    targetFlavorIdRef.current = flavor.id;
    if (!mountedRef.current) {
      mountedRef.current = true;
      prevModelRef.current = flavor.modelType;
      activeModelRef.current = flavor.modelType;
      morphStartMsRef.current = performance.now() - MORPH_DUR_MS - 100;
      peakFiredRef.current = true;
      return;
    }
    prevModelRef.current = activeModelRef.current;
    activeModelRef.current = flavor.modelType;
    morphDirRef.current = direction;
    if (reducedMotion) {
      morphStartMsRef.current = performance.now() - MORPH_DUR_MS - 100;
      peakFiredRef.current = true;
      onTransformPeakRef.current?.(flavor.id);
    } else {
      morphStartMsRef.current = performance.now();
      peakFiredRef.current = false;
    }
  }, [flavor.id, flavor.modelType, direction, reducedMotion]);

  useFrame((state, delta) => {
    if (!readyFired.current && onReady) {
      readyFired.current = true;
      onReady();
    }

    const dt = Math.min(delta, 0.05);
    const t = state.clock.elapsedTime % 120;
    const sp = reducedMotion ? 0 : scrollRef.current.progress;
    sharedMats.sweetSwirlShader.uniforms.uTime.value = reducedMotion ? 1.0 : t;
    sharedMats.mochaSwirlShader.uniforms.uTime.value = reducedMotion ? 1.0 : t;

    const morphP = reducedMotion
      ? 1
      : Math.min(1, Math.max(0, (performance.now() - morphStartMsRef.current) / MORPH_DUR_MS));

    if (!peakFiredRef.current && morphP >= SPIN_PEAK_P) {
      peakFiredRef.current = true;
      const nextId = targetFlavorIdRef.current;
      queueMicrotask(() => onTransformPeakRef.current?.(nextId));
    }

    const boostSpeed = triumphalSpinSpeed(morphP);
    const speedRatio = boostSpeed / SPIN_PEAK_RAD_S;

    if (rigRef.current) {
      const baseStep = reducedMotion || touchDragRef.current.active ? 0 : dt * SLOW_TURN_SPEED;
      const spinStep = reducedMotion ? 0 : dt * boostSpeed * morphDirRef.current;

      const touchDelta = touchDragRef.current.deltaYaw;
      touchDragRef.current.deltaYaw = 0;
      let inertiaStep = 0;
      if (!touchDragRef.current.active && Math.abs(touchDragRef.current.velocityYaw) > 0.002) {
        inertiaStep = touchDragRef.current.velocityYaw * dt;
        touchDragRef.current.velocityYaw *= Math.exp(-dt * 4.2);
      } else if (!touchDragRef.current.active) {
        touchDragRef.current.velocityYaw = 0;
      }

      rigRef.current.rotation.y =
        (rigRef.current.rotation.y + baseStep + spinStep + touchDelta + inertiaStep) % (Math.PI * 2);

      if (canAutoTurn && !reducedMotion && morphP >= 1 && !turnFired.current) {
        turnAccum.current += baseStep;
        if (turnAccum.current >= FULL_TURN_RAD) {
          turnFired.current = true;
          onCompleteTurnRef.current?.();
        }
      }

      const bob = reducedMotion ? 0 : Math.sin(t * 1.25) * 0.026;
      const lift = speedRatio * 0.11;
      rigRef.current.position.x = 0;
      rigRef.current.position.y = bob + lift - sp * 0.16;
      const touchTiltTarget = touchDragRef.current.active ? touchDragRef.current.tilt : 0;
      rigRef.current.rotation.x = THREE.MathUtils.lerp(
        rigRef.current.rotation.x,
        reducedMotion ? 0 : state.pointer.y * -0.05 + sp * 0.16 + touchTiltTarget,
        Math.min(1, dt * 4.5)
      );
    }

    const activeKey = activeModelRef.current;
    const prevKey = prevModelRef.current;
    const sameVesselMorph = activeKey === prevKey;

    const spinEnergy = speedRatio * speedRatio;
    const energyXZ = 1 + spinEnergy * 0.075;
    const energyY = 1 - spinEnergy * 0.065;

    if (veilGroupRef.current && veilMatRef.current) {
      const veilWindow =
        !reducedMotion && !sameVesselMorph && morphP > 0.16 && morphP < 0.58
          ? Math.sin(((morphP - 0.16) / 0.42) * Math.PI)
          : 0;
      const veilOpacity = veilWindow * veilWindow * 0.30;
      veilGroupRef.current.visible = veilOpacity > 0.008;
      if (veilGroupRef.current.visible) {
        veilMatRef.current.opacity = veilOpacity;
        veilMatRef.current.color.set(displayFlavor.rimLightHex);
        veilGroupRef.current.rotation.y =
          (veilGroupRef.current.rotation.y + dt * 16.5 * morphDirRef.current) % (Math.PI * 2);
        const vScale = THREE.MathUtils.lerp(0.86, 1.12, veilWindow);
        veilGroupRef.current.scale.set(vScale, 1 + veilWindow * 0.14, vScale);
      }
    }

    (Object.keys(VESSEL_BASE_SCALE) as VesselModelType[]).forEach((key) => {
      const g = vesselRefs.current[key];
      if (!g) return;
      const baseS = VESSEL_BASE_SCALE[key];
      const baseY = VESSEL_BASE_Y[key];

      if (sameVesselMorph || morphP >= 1) {
        if (key === activeKey) {
          g.scale.set(baseS * energyXZ, baseS * energyY, baseS * energyXZ);
          g.position.y = baseY;
          g.visible = true;
        } else {
          g.scale.setScalar(0.001);
          g.position.y = baseY;
          g.visible = false;
        }
      } else if (morphP < SPIN_PEAK_P) {
        if (key === prevKey) {
          g.scale.set(baseS * energyXZ, baseS * energyY, baseS * energyXZ);
          g.position.y = baseY;
          g.visible = true;
        } else {
          g.scale.setScalar(0.001);
          g.position.y = baseY;
          g.visible = false;
        }
      } else {
        if (key === activeKey) {
          g.scale.set(baseS * energyXZ, baseS * energyY, baseS * energyXZ);
          g.position.y = baseY;
          g.visible = true;
        } else {
          g.scale.setScalar(0.001);
          g.position.y = baseY;
          g.visible = false;
        }
      }
    });
  });

  return (
    <group ref={rigRef}>
      <group ref={(el) => { vesselRefs.current['can-sweet'] = el; }} position={[0, -0.74, 0]} rotation={[0, -0.18, 0]}>
        <primitive object={canSweetClone} />
      </group>
      <group ref={(el) => { vesselRefs.current['cappuccino-brulle'] = el; }} position={[0, -0.46, 0]} rotation={[0, -0.35, 0]} scale={0.001} visible={false}>
        <primitive object={brulleClone} />
      </group>
      <group ref={(el) => { vesselRefs.current['can-mocha'] = el; }} position={[0, -0.74, 0]} rotation={[0, -0.15, 0]} scale={0.001} visible={false}>
        <primitive object={canMochaClone} />
      </group>
      <group ref={(el) => { vesselRefs.current['can-avocado'] = el; }} position={[0, -0.74, 0]} rotation={[0, -0.15, 0]} scale={0.001} visible={false}>
        <primitive object={canAvocadoClone} />
      </group>
      <group ref={(el) => { vesselRefs.current['goblet-ruby'] = el; }} position={[0, -0.84, 0]} rotation={[0, 0.15, 0]} scale={0.001} visible={false}>
        <primitive object={rubyClone} />
      </group>
      <group ref={(el) => { vesselRefs.current.pineapple = el; }} position={[0, -0.78, 0]} rotation={[0, 0.2, 0]} scale={0.001} visible={false}>
        <primitive object={pineClone} />
      </group>

      <group ref={veilGroupRef} visible={false} position={[0, -0.04, 0]}>
        <mesh rotation={[0, 0, 0.14]} renderOrder={4}>
          <cylinderGeometry args={[0.92, 0.78, 1.38, 28, 1, true]} />
          <meshBasicMaterial
            ref={veilMatRef}
            map={veilTex}
            color="#e0a458"
            transparent
            opacity={0}
            blending={THREE.AdditiveBlending}
            side={THREE.DoubleSide}
            depthWrite={false}
          />
        </mesh>
      </group>
    </group>
  );
};

const ResponsiveCameraRig: React.FC<{ flavorId: FlavorId; reducedMotion: boolean }> = ({
  flavorId,
  reducedMotion,
}) => {
  const { camera, size } = useThree();
  const baseZRef = useRef(5.75);
  const mountedRef = useRef(false);
  const breathStartRef = useRef(0);

  useEffect(() => {
    const aspect = size.width / Math.max(size.height, 1);
    if (aspect < 0.85) {
      baseZRef.current = 8.65;
      camera.position.set(0, 1.95, 8.65);
    } else if (aspect < 1.25) {
      baseZRef.current = 6.2;
      camera.position.set(0, 1.75, 6.2);
    } else if (aspect > 1.75) {
      baseZRef.current = 6.15;
      camera.position.set(0, 1.72, 6.15);
    } else {
      baseZRef.current = 5.75;
      camera.position.set(0, 1.72, 5.75);
    }
    camera.lookAt(0, 0, 0);
    camera.updateProjectionMatrix();
  }, [camera, size.width, size.height]);

  useEffect(() => {
    if (!mountedRef.current) {
      mountedRef.current = true;
      breathStartRef.current = performance.now() - MORPH_DUR_MS - 100;
      return;
    }
    breathStartRef.current = reducedMotion
      ? performance.now() - MORPH_DUR_MS - 100
      : performance.now();
  }, [flavorId, reducedMotion]);

  useFrame((_, delta) => {
    if (reducedMotion) return;
    const p = Math.min(1, Math.max(0, (performance.now() - breathStartRef.current) / MORPH_DUR_MS));
    if (p >= 1) return;
    const speedRatio = triumphalSpinSpeed(p) / SPIN_PEAK_RAD_S;
    const targetZ = baseZRef.current + speedRatio * 0.24;
    camera.position.z = THREE.MathUtils.lerp(camera.position.z, targetZ, Math.min(1, delta * 9));
  });

  return null;
};

const ShaderPrewarmer: React.FC = () => {
  const { gl, scene, camera } = useThree();
  const warmedRef = useRef(false);
  useEffect(() => {
    if (warmedRef.current) return;
    warmedRef.current = true;
    const id = window.requestAnimationFrame(() => {
      try {
        gl.compile(scene, camera);
      } catch {
        // Ignore if context is lost
      }
    });
    return () => window.cancelAnimationFrame(id);
  }, [gl, scene, camera]);
  return null;
};

const StudioStage: React.FC<{
  flavor: FlavorExperienceSpec;
  displayFlavor: FlavorExperienceSpec;
  direction: 1 | -1;
  canAutoTurn: boolean;
  turnResetEpoch: number;
  reducedMotion: boolean;
  isTouchDevice: boolean;
  touchDragRef: React.MutableRefObject<{ deltaYaw: number; velocityYaw: number; tilt: number; active: boolean }>;
  onReady?: () => void;
  onCompleteTurn?: () => void;
  onTransformPeak?: (flavorId: FlavorId) => void;
}> = ({
  flavor,
  displayFlavor,
  direction,
  canAutoTurn,
  turnResetEpoch,
  reducedMotion,
  isTouchDevice,
  touchDragRef,
  onReady,
  onCompleteTurn,
  onTransformPeak,
}) => {
  const scrollRef = useScrollRef();
  const rimRef = useRef<THREE.DirectionalLight>(null);
  const keyRef = useRef<THREE.DirectionalLight>(null);

  const rimTarget = useMemo(() => new THREE.Color(displayFlavor.rimLightHex), [displayFlavor.rimLightHex]);
  const keyTarget = useMemo(() => new THREE.Color(displayFlavor.keyLightHex), [displayFlavor.keyLightHex]);
  const lightMountedRef = useRef(false);
  const glintStartRef = useRef(0);

  useEffect(() => {
    if (!lightMountedRef.current) {
      lightMountedRef.current = true;
      glintStartRef.current = performance.now() - MORPH_DUR_MS - 100;
      return;
    }
    glintStartRef.current = reducedMotion
      ? performance.now() - MORPH_DUR_MS - 100
      : performance.now();
  }, [flavor.id, reducedMotion]);

  useFrame((_, delta) => {
    const k = Math.min(1, delta * 4.5);
    const p = reducedMotion
      ? 1
      : Math.min(1, Math.max(0, (performance.now() - glintStartRef.current) / MORPH_DUR_MS));
    const speedRatio = triumphalSpinSpeed(p) / SPIN_PEAK_RAD_S;
    const sheenPulse = speedRatio * speedRatio;
    if (rimRef.current) {
      rimRef.current.color.lerp(rimTarget, k);
      rimRef.current.intensity = 2.2 + sheenPulse * 1.35;
    }
    if (keyRef.current) {
      keyRef.current.color.lerp(keyTarget, k);
      keyRef.current.intensity = 1.9 + sheenPulse * 0.75;
    }
  });

  return (
    <>
      <ResponsiveCameraRig flavorId={flavor.id} reducedMotion={reducedMotion} />
      <ShaderPrewarmer />
      <ambientLight intensity={displayFlavor.ambientIntensity} color="#fff6ea" />
      <directionalLight ref={keyRef} position={[4.5, 6.2, 4.8]} intensity={1.9} color="#ffe8cc" />
      <directionalLight ref={rimRef} position={[-5.0, 3.4, -3.5]} intensity={2.2} color="#e0a458" />
      <directionalLight position={[0, 2.0, -4.0]} intensity={1.0} color="#ffd8a8" />

      <Environment resolution={32} frames={1}>
        <group rotation={[-Math.PI / 3, 0, 0]}>
          <Lightformer form="rect" intensity={2.5} color="#fff6e8" position={[3, 4, 2]} scale={[5, 2.2, 1]} target={[0, 0, 0]} />
          <Lightformer form="rect" intensity={2.0} color="#e0a458" position={[-4, 2, -3]} scale={[4, 3.5, 1]} target={[0, 0, 0]} />
        </group>
      </Environment>

      <CenteredVesselRig
        flavor={flavor}
        displayFlavor={displayFlavor}
        direction={direction}
        canAutoTurn={canAutoTurn}
        turnResetEpoch={turnResetEpoch}
        reducedMotion={reducedMotion}
        scrollRef={scrollRef}
        touchDragRef={touchDragRef}
        onReady={onReady}
        onCompleteTurn={onCompleteTurn}
        onTransformPeak={onTransformPeak}
      />

      <SynergisticFlavorOrbits
        flavorId={flavor.id}
        direction={direction}
        reducedMotion={reducedMotion}
        scrollRef={scrollRef}
      />

      <SoftGroundShadow isLightBg={displayFlavor.isLightBg} modelType={displayFlavor.modelType} />

      {!isTouchDevice && (
        <OrbitControls
          target={[0, 0, 0]}
          enableZoom={false}
          enablePan={false}
          enableDamping
          dampingFactor={0.07}
          minPolarAngle={Math.PI / 4.2}
          maxPolarAngle={Math.PI / 2.08}
        />
      )}
    </>
  );
};

interface Hero3DSceneProps {
  flavor: FlavorExperienceSpec;
  displayFlavor: FlavorExperienceSpec;
  direction: 1 | -1;
  heroInView: boolean;
  canAutoTurn: boolean;
  turnResetEpoch: number;
  reducedMotion: boolean;
  onSceneReady?: () => void;
  onCompleteTurn?: () => void;
  onTransformPeak?: (flavorId: FlavorId) => void;
  onTouchDragChange?: (dragging: boolean) => void;
}

function detectTouchDevice(): boolean {
  if (typeof window === 'undefined') return false;
  return (
    window.matchMedia?.('(pointer: coarse)').matches ||
    'ontouchstart' in window ||
    navigator.maxTouchPoints > 0
  );
}

export const Hero3DScene: React.FC<Hero3DSceneProps> = ({
  flavor,
  displayFlavor,
  direction,
  heroInView,
  canAutoTurn,
  turnResetEpoch,
  reducedMotion,
  onSceneReady,
  onCompleteTurn,
  onTransformPeak,
  onTouchDragChange,
}) => {
  const [isTouchDevice, setIsTouchDevice] = useState<boolean>(detectTouchDevice);
  const touchDragRef = useRef({ deltaYaw: 0, velocityYaw: 0, tilt: 0, active: false });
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
        onTouchDragChange?.(true);
      } else {
        track.axis = 'vertical';
        return;
      }
    }

    if (track.axis !== 'horizontal') return;
    const now = performance.now();
    const dtSec = Math.max(0.008, (now - track.lastTime) / 1000);
    const dx = touch.clientX - track.lastX;
    const yawStep = dx * 0.0115;
    touchDragRef.current.deltaYaw += yawStep;
    touchDragRef.current.velocityYaw = THREE.MathUtils.clamp(yawStep / dtSec, -10, 10);
    touchDragRef.current.tilt = THREE.MathUtils.clamp((touch.clientX - track.startX) * 0.0005, -0.09, 0.09);
    track.lastX = touch.clientX;
    track.lastTime = now;
  };

  const handleTouchEnd = () => {
    const wasHorizontal = touchTrackRef.current?.axis === 'horizontal';
    touchTrackRef.current = null;
    if (wasHorizontal) {
      touchDragRef.current.active = false;
      touchDragRef.current.tilt = 0;
      onTouchDragChange?.(false);
    }
  };

  return (
    <div
      className="sa-hero-canvas-full"
      role="img"
      aria-label={`Peça 3D central de ${displayFlavor.name} rodeada pelos seus ingredientes. Arraste na horizontal para rodar ou na vertical para percorrer a página.`}
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleTouchEnd}
      onTouchCancel={handleTouchEnd}
    >
      <Canvas
        frameloop={heroInView ? 'always' : 'never'}
        dpr={[1, 1.15]}
        style={{ touchAction: 'pan-y' }}
        camera={{ position: [0, 1.92, 5.45], fov: 30, near: 0.1, far: 30 }}
        gl={{
          antialias: true,
          alpha: true,
          powerPreference: 'high-performance',
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 1.03,
          preserveDrawingBuffer: false,
        }}
      >
        <Suspense fallback={null}>
          <StudioStage
            flavor={flavor}
            displayFlavor={displayFlavor}
            direction={direction}
            canAutoTurn={canAutoTurn}
            turnResetEpoch={turnResetEpoch}
            reducedMotion={reducedMotion}
            isTouchDevice={isTouchDevice}
            touchDragRef={touchDragRef}
            onReady={onSceneReady}
            onCompleteTurn={onCompleteTurn}
            onTransformPeak={onTransformPeak}
          />
        </Suspense>
      </Canvas>
    </div>
  );
};
