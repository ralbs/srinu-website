"use client";

import { useRef, useState } from "react";
import { useGSAP } from "@gsap/react";
import { Canvas } from "@react-three/fiber";
import { gsap } from "@/lib/gsap";
import { usePrefersReducedMotion } from "@/hooks/usePrefersReducedMotion";
import { useHasWebGL } from "@/hooks/useHasWebGL";
import { Container } from "@/components/ui";
import { OrbitalGenesisScene } from "./OrbitalGenesisScene";
import { GenesisStaticFallback } from "./GenesisStaticFallback";
import { createGenesisState, applySettledState } from "./genesisState";
import { buildGenesisTimeline } from "./genesisTimeline";
import { genesisNodes, genesisConnections } from "./genesisData";
import type { Author, HomeContent } from "@/types/content";

export interface SignatureOpeningProps {
  author: Author;
  content: HomeContent;
}

/**
 * Orbit Zero's signature moment — see docs/MOTION.md's Signature Opening spec. An empty screen,
 * a name, then nine domains of thought arriving one by one on real Keplerian orbits, connecting
 * into clusters, before the camera settles back. Never blocks navigation or content: the skip
 * control is always reachable, and reduced-motion / no-WebGL visitors see the same information
 * in its fully-assembled state immediately.
 */
export function SignatureOpening({ author, content }: SignatureOpeningProps) {
  const reduced = usePrefersReducedMotion();
  const hasWebGL = useHasWebGL();
  const titleGroupRef = useRef<HTMLDivElement>(null);
  const epigraphRef = useRef<HTMLDivElement>(null);
  const rolesRef = useRef<HTMLDivElement>(null);
  const [sequenceDone, setSequenceDone] = useState(false);
  const stateRef = useRef(createGenesisState(genesisNodes, genesisConnections));
  const timelineRef = useRef<gsap.core.Timeline | null>(null);
  const skipToEnd = reduced || !hasWebGL;

  useGSAP(
    () => {
      if (skipToEnd) {
        applySettledState(stateRef.current, genesisConnections);
        [titleGroupRef.current, epigraphRef.current, rolesRef.current].forEach((el) => {
          if (el) el.style.opacity = "1";
        });
        setSequenceDone(true);
        return;
      }

      timelineRef.current = buildGenesisTimeline({
        nameEl: titleGroupRef.current,
        epigraphEl: epigraphRef.current,
        rolesEl: rolesRef.current,
        state: stateRef.current,
        onComplete: () => setSequenceDone(true),
      });
    },
    { dependencies: [skipToEnd] },
  );

  function handleSkip() {
    timelineRef.current?.progress(1);
  }

  return (
    <div className="relative h-full w-full">
      <div className="absolute inset-0" aria-hidden="true">
        {hasWebGL ? (
          <Canvas
            camera={{ position: [0, 0, 7.2], fov: 45 }}
            dpr={[1, 1.75]}
            gl={{ alpha: true, antialias: true }}
          >
            <OrbitalGenesisScene state={stateRef.current} reduced={reduced} />
          </Canvas>
        ) : (
          <GenesisStaticFallback />
        )}
      </div>

      <Container
        size="wide"
        className="pointer-events-none relative flex h-full items-center"
      >
        <div className="mx-auto flex max-w-2xl flex-col items-center text-center">
          <div ref={titleGroupRef} className="opacity-0">
            <p className="mono-label text-text-muted">Orbit 00 &middot; Identity</p>
            <h1 className="mt-5 font-display text-orbit-xl font-semibold text-text text-balance">
              {author.name}
            </h1>
          </div>

          <div ref={epigraphRef} className="mt-7 flex flex-col gap-1 opacity-0">
            {content.openingStatement.map((line) => (
              <p key={line} className="font-body text-base text-text-muted sm:text-lg">
                {line}
              </p>
            ))}
          </div>

          <div
            ref={rolesRef}
            className="mt-8 flex flex-wrap items-center justify-center gap-x-2 gap-y-2 font-body text-sm text-text-muted opacity-0"
          >
            {author.roles.map((role, index) => (
              <span key={`${role.title}-${role.org}`}>
                {role.title}, {role.org}
                {index < author.roles.length - 1 && (
                  <span className="mx-2 text-border-strong" aria-hidden="true">
                    &middot;
                  </span>
                )}
              </span>
            ))}
          </div>
        </div>
      </Container>

      {!sequenceDone && !skipToEnd && (
        <button
          type="button"
          onClick={handleSkip}
          className="pointer-events-auto absolute bottom-6 right-6 mono-label text-text-muted transition-colors duration-150 hover:text-text"
        >
          Skip animation
        </button>
      )}
    </div>
  );
}
