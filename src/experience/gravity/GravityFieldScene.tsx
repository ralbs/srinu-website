"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { gsap } from "@/lib/gsap";
import { duration, gsapEasing } from "@/lib/motion";
import { COLOR_TOKENS } from "@/experience/shared/colorTokens";

const VERTEX_SHADER = /* glsl */ `
  uniform float uAmplitude;
  uniform float uRadius;
  varying float vDist;

  void main() {
    vec3 pos = position;
    float dist = length(pos.xy);
    float falloff = clamp(1.0 - dist / uRadius, 0.0, 1.0);
    float disp = uAmplitude * falloff * falloff;
    pos.z -= disp;
    vDist = dist;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
  }
`;

const FRAGMENT_SHADER = /* glsl */ `
  uniform vec3 uColor;
  uniform float uRadius;
  uniform float uOpacity;
  varying float vDist;

  void main() {
    float edgeFade = 1.0 - smoothstep(uRadius * 0.35, uRadius, vDist);
    gl_FragColor = vec4(uColor, edgeFade * uOpacity);
  }
`;

export interface GravityFieldSceneProps {
  reduced: boolean;
}

/**
 * The mesh + singularity for GravityField. Plays once (settle-in, ~1.2s, back.out(1.4)) then
 * holds a near-static ±3% ambient drift on a ~6s cycle — see docs/MOTION.md. Under reduced
 * motion, renders the settled frame immediately with zero ongoing animation.
 */
export function GravityFieldScene({ reduced }: GravityFieldSceneProps) {
  const materialRef = useRef<THREE.ShaderMaterial>(null);
  const singularityRef = useRef<THREE.Mesh>(null);
  const ampState = useRef({ base: 0, current: 0 });
  const BASE_AMPLITUDE = 0.85;
  const RADIUS = 3.6;

  const uniforms = useMemo(
    () => ({
      uAmplitude: { value: 0 },
      uRadius: { value: RADIUS },
      uColor: { value: new THREE.Color(COLOR_TOKENS.silver) },
      uOpacity: { value: 0.42 },
    }),
    [],
  );

  useEffect(() => {
    if (reduced) {
      ampState.current.base = BASE_AMPLITUDE;
      ampState.current.current = BASE_AMPLITUDE;
      if (materialRef.current) {
        materialRef.current.uniforms.uAmplitude.value = BASE_AMPLITUDE;
      }
      return;
    }

    const tweenTarget = ampState.current;
    gsap.to(tweenTarget, {
      base: BASE_AMPLITUDE,
      duration: duration.transfer,
      ease: gsapEasing.settle,
      onUpdate: () => {
        tweenTarget.current = tweenTarget.base;
      },
    });
  }, [reduced]);

  useFrame((state) => {
    if (!materialRef.current) return;

    if (reduced) {
      materialRef.current.uniforms.uAmplitude.value = ampState.current.base;
      return;
    }

    const drift = 1 + 0.03 * Math.sin(state.clock.elapsedTime * (Math.PI * 2 / 6));
    materialRef.current.uniforms.uAmplitude.value = ampState.current.current * drift;

    if (singularityRef.current) {
      singularityRef.current.position.z = -ampState.current.current * drift - 0.02;
      const pulse = 1 + 0.08 * Math.sin(state.clock.elapsedTime * 1.4);
      singularityRef.current.scale.setScalar(pulse);
    }
  });

  return (
    <group rotation={[-Math.PI / 2.35, 0, 0]}>
      <mesh>
        <planeGeometry args={[RADIUS * 2.2, RADIUS * 2.2, 56, 56]} />
        <shaderMaterial
          ref={materialRef}
          uniforms={uniforms}
          vertexShader={VERTEX_SHADER}
          fragmentShader={FRAGMENT_SHADER}
          wireframe
          transparent
          depthWrite={false}
        />
      </mesh>
      <mesh ref={singularityRef} position={[0, 0, 0]}>
        <sphereGeometry args={[0.05, 20, 20]} />
        <meshBasicMaterial color={COLOR_TOKENS.bronzeBright} />
      </mesh>
      <mesh position={[0, 0, 0]}>
        <sphereGeometry args={[0.22, 20, 20]} />
        <meshBasicMaterial color={COLOR_TOKENS.bronze} transparent opacity={0.12} depthWrite={false} />
      </mesh>
    </group>
  );
}
