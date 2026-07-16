"use client";

import { useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useGSAP } from "@gsap/react";
import { Canvas } from "@react-three/fiber";
import { gsap } from "@/lib/gsap";
import { usePrefersReducedMotion } from "@/hooks/usePrefersReducedMotion";
import { useHasWebGL } from "@/hooks/useHasWebGL";
import { useDeviceQualityTier, QUALITY_PRESETS } from "@/experience/shared/useDeviceQualityTier";
import { Container } from "@/components/ui";
import { SectionIdentifier } from "@/components/mission-control";
import { missionSectionFor } from "@/experience/shared/missionTaxonomy";
import { OpeningScene } from "./OpeningScene";
import { StaticFallback } from "./StaticFallback";
import { createOpeningState, applySettledState } from "./openingState";
import { buildOpeningTimeline } from "./openingTimeline";
import type { Author, HomeContent, KnowledgeNode, KnowledgeEdge } from "@/types/content";

export interface OpeningExperienceProps {
  author: Author;
  content: HomeContent;
  nodes: KnowledgeNode[];
  edges: KnowledgeEdge[];
}

/**
 * Orbit Zero's signature moment — see docs/MOTION.md's Signature Opening spec. An already-
 * existing orbital ecosystem the visitor gradually becomes aware of, not one built from nothing:
 * nine domains of thought on real Keplerian orbits, connecting into clusters, before the camera
 * settles back. Never blocks navigation or content: the skip control is always reachable, and
 * reduced-motion / no-WebGL visitors see the same information in its fully-assembled state
 * immediately.
 */
export function OpeningExperience({ author, content, nodes, edges }: OpeningExperienceProps) {
  const reduced = usePrefersReducedMotion();
  const hasWebGL = useHasWebGL();
  const qualityTier = useDeviceQualityTier();
  const quality = QUALITY_PRESETS[qualityTier];
  const titleGroupRef = useRef<HTMLDivElement>(null);
  const epigraphRef = useRef<HTMLDivElement>(null);
  const rolesRef = useRef<HTMLDivElement>(null);
  const [sequenceDone, setSequenceDone] = useState(false);

  const nodeIds = useMemo(() => new Set(nodes.map((n) => n._id)), [nodes]);
  const relevantEdges = useMemo(
    () => edges.filter((e) => nodeIds.has(e.source) && nodeIds.has(e.target)),
    [edges, nodeIds],
  );

  const stateRef = useRef(createOpeningState(nodes, relevantEdges));
  const timelineRef = useRef<gsap.core.Timeline | null>(null);
  const skipToEnd = reduced || !hasWebGL;

  useGSAP(
    () => {
      if (skipToEnd) {
        applySettledState(stateRef.current, relevantEdges);
        [titleGroupRef.current, epigraphRef.current, rolesRef.current].forEach((el) => {
          if (el) el.style.opacity = "1";
        });
        setSequenceDone(true);
        return;
      }

      timelineRef.current = buildOpeningTimeline({
        nameEl: titleGroupRef.current,
        epigraphEl: epigraphRef.current,
        rolesEl: rolesRef.current,
        state: stateRef.current,
        nodes,
        edges: relevantEdges,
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
            dpr={quality.dpr}
            gl={{ alpha: true, antialias: quality.antialias }}
          >
            <OpeningScene
              state={stateRef.current}
              nodes={nodes}
              edges={relevantEdges}
              quality={quality}
              reduced={reduced}
            />
          </Canvas>
        ) : (
          <StaticFallback nodes={nodes} edges={relevantEdges} />
        )}
      </div>

      <Container
        size="wide"
        className="pointer-events-none relative flex h-full items-center"
      >
        <div className="mx-auto flex max-w-2xl flex-col items-center text-center">
          <div ref={titleGroupRef} className="opacity-0">
            <SectionIdentifier
              index={0}
              code={missionSectionFor("identity")?.code}
              label="Identity"
              active
            />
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

      {/* Optional, not required to proceed: the Atlas is a richer alternate way to browse the six
       *  sections, alongside (not replacing) the header's lightweight text nav — see
       *  docs/BRAND.md's "if a visitor notices the nav before the content, it's overbuilt." Only
       *  appears once the orbital ecosystem has settled/revealed itself, matching the same
       *  earned-disclosure principle the labels themselves follow. */}
      {sequenceDone && (
        <Link
          href="/atlas"
          className="pointer-events-auto absolute bottom-6 right-6 mono-label text-text-muted transition-colors duration-150 hover:text-bronze-bright"
        >
          Explore the Atlas <span aria-hidden="true">&rarr;</span>
        </Link>
      )}
    </div>
  );
}
