"use client";

import { useMemo, useState } from "react";
import { CoordinateLabel, MissionBadge } from "@/components/mission-control";
import { DemoCard } from "./DemoCard";
import {
  orbitalTrajectoryFamily,
  vectorFieldFamily,
  gravityFieldFamily,
  topologicalSurfaceFamily,
  contourMapFamily,
  wavePropagationFamily,
  flowFieldFamily,
  parametricCurveFamily,
  constructionDiagramFamily,
  referenceGeometryFamily,
  type VectorFieldType,
  type SurfaceType,
} from "./families";

const sliderClass = "w-full accent-bronze";

function Slider({
  label,
  value,
  min,
  max,
  step,
  onChange,
  format,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  onChange: (v: number) => void;
  format?: (v: number) => string;
}) {
  return (
    <label className="flex flex-col gap-1">
      <CoordinateLabel label={label} value={format ? format(value) : value.toFixed(2)} />
      <input
        type="range"
        className={sliderClass}
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        aria-label={label}
      />
    </label>
  );
}

function ChoiceGroup<T extends string>({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: T;
  options: T[];
  onChange: (v: T) => void;
}) {
  return (
    <div className="flex flex-col gap-1">
      <CoordinateLabel label={label} />
      <div className="flex flex-wrap gap-1" role="radiogroup" aria-label={label}>
        {options.map((opt) => (
          <button
            key={opt}
            type="button"
            role="radio"
            aria-checked={value === opt}
            onClick={() => onChange(opt)}
            className={`mono-label border px-2 py-1 text-[0.625rem] transition-colors duration-150 ${
              value === opt
                ? "border-bronze-bright text-bronze-bright"
                : "border-border-strong text-text-muted hover:text-text"
            }`}
          >
            {opt}
          </button>
        ))}
      </div>
    </div>
  );
}

/**
 * Standalone prototype — deliberately NOT wired into the real site yet. See
 * src/experience/visualization/README.md: prototype independently, demonstrate every family in
 * isolation, present a design review before integrating them throughout the website. Built
 * entirely from the frozen Mission Control Language's existing primitives (`CornerFrame`,
 * `CoordinateLabel`, `MissionBadge`) — no new interface primitives introduced this phase, per
 * explicit instruction.
 */
export function VisualizationEnginePrototype() {
  const [orbitalParams, setOrbitalParams] = useState({ eccentricity: 0.55, semiMajorAxis: 3, playbackSpeed: 1 });
  const [vectorType, setVectorType] = useState<VectorFieldType>("source");
  const vectorParams = useMemo(() => ({ fieldType: vectorType }), [vectorType]);
  const [gravityParams, setGravityParams] = useState({ mass: 3 });
  const [surfaceType, setSurfaceType] = useState<SurfaceType>("saddle");
  const surfaceParams = useMemo(() => ({ surfaceType }), [surfaceType]);
  const [contourParams, setContourParams] = useState({ levels: 9 });
  const [waveParams, setWaveParams] = useState({ sourceSeparation: 2.4, wavelength: 0.9 });
  const [flowType, setFlowType] = useState<VectorFieldType>("rotation");
  const flowParams = useMemo(() => ({ fieldType: flowType }), [flowType]);
  const [curveParams, setCurveParams] = useState({ freqX: 3, freqY: 2, phase: Math.PI / 2 });
  const [constructionParams, setConstructionParams] = useState({ focalDistance: 1.4, stringLength: 5 });
  const [referenceParams, setReferenceParams] = useState({ eccentricity: 0.6 });

  const fieldTypes: VectorFieldType[] = ["rotation", "source", "dipole"];
  const surfaceTypes: SurfaceType[] = ["saddle", "gaussianBump", "monkeySaddle"];

  return (
    <div className="mx-auto max-w-[100rem] px-6 py-24">
      <div className="mb-12 flex flex-col gap-3">
        <CoordinateLabel label="Experience Layer" value="Phase 5" tone="accent" />
        <h1 className="font-display text-3xl font-semibold text-text">Scientific Visualization Engine</h1>
        <p className="max-w-2xl text-sm leading-relaxed text-text-muted">
          A reusable visualization system that expresses scientific ideas through computation, not
          a hand-authored illustration library. Every family below generates its geometry from
          real parameters — Keplerian mechanics, vector calculus, a gravitational potential,
          marching-squares contour extraction, wave interference, Runge-Kutta streamline
          integration, Lissajous and conic-section equations — through one shared rendering engine
          (<code className="font-mono text-xs">src/experience/visualization/core/</code>). Adjust
          the parameters below each diagram; every value shown is live, computed geometry, not a
          decorative default.
        </p>
        <MissionBadge>Prototype &middot; not integrated</MissionBadge>
      </div>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3">
        <DemoCard family={orbitalTrajectoryFamily} params={orbitalParams}>
          <Slider
            label="Eccentricity"
            value={orbitalParams.eccentricity}
            min={0}
            max={0.9}
            step={0.01}
            onChange={(v) => setOrbitalParams((p) => ({ ...p, eccentricity: v }))}
          />
          <Slider
            label="Playback speed"
            value={orbitalParams.playbackSpeed}
            min={0.2}
            max={3}
            step={0.1}
            format={(v) => `${v.toFixed(1)}×`}
            onChange={(v) => setOrbitalParams((p) => ({ ...p, playbackSpeed: v }))}
          />
        </DemoCard>

        <DemoCard family={vectorFieldFamily} params={vectorParams}>
          <ChoiceGroup label="Field type" value={vectorType} options={fieldTypes} onChange={setVectorType} />
        </DemoCard>

        <DemoCard family={gravityFieldFamily} params={gravityParams}>
          <Slider
            label="Mass"
            value={gravityParams.mass}
            min={0.5}
            max={6}
            step={0.1}
            onChange={(v) => setGravityParams({ mass: v })}
          />
        </DemoCard>

        <DemoCard family={topologicalSurfaceFamily} params={surfaceParams}>
          <ChoiceGroup label="Surface" value={surfaceType} options={surfaceTypes} onChange={setSurfaceType} />
        </DemoCard>

        <DemoCard family={contourMapFamily} params={contourParams}>
          <Slider
            label="Isoline levels"
            value={contourParams.levels}
            min={3}
            max={16}
            step={1}
            format={(v) => String(Math.round(v))}
            onChange={(v) => setContourParams({ levels: Math.round(v) })}
          />
        </DemoCard>

        <DemoCard family={wavePropagationFamily} params={waveParams}>
          <Slider
            label="Source separation"
            value={waveParams.sourceSeparation}
            min={0.5}
            max={4}
            step={0.1}
            onChange={(v) => setWaveParams((p) => ({ ...p, sourceSeparation: v }))}
          />
          <Slider
            label="Wavelength"
            value={waveParams.wavelength}
            min={0.3}
            max={2}
            step={0.05}
            onChange={(v) => setWaveParams((p) => ({ ...p, wavelength: v }))}
          />
        </DemoCard>

        <DemoCard family={flowFieldFamily} params={flowParams}>
          <ChoiceGroup label="Field type" value={flowType} options={fieldTypes} onChange={setFlowType} />
        </DemoCard>

        <DemoCard family={parametricCurveFamily} params={curveParams}>
          <Slider
            label="Frequency X"
            value={curveParams.freqX}
            min={1}
            max={7}
            step={1}
            format={(v) => String(Math.round(v))}
            onChange={(v) => setCurveParams((p) => ({ ...p, freqX: Math.round(v) }))}
          />
          <Slider
            label="Frequency Y"
            value={curveParams.freqY}
            min={1}
            max={7}
            step={1}
            format={(v) => String(Math.round(v))}
            onChange={(v) => setCurveParams((p) => ({ ...p, freqY: Math.round(v) }))}
          />
        </DemoCard>

        <DemoCard family={constructionDiagramFamily} params={constructionParams}>
          <Slider
            label="Focal distance"
            value={constructionParams.focalDistance}
            min={0.3}
            max={2.2}
            step={0.05}
            onChange={(v) => setConstructionParams((p) => ({ ...p, focalDistance: v }))}
          />
          <Slider
            label="String length"
            value={constructionParams.stringLength}
            min={2.5}
            max={7}
            step={0.1}
            onChange={(v) => setConstructionParams((p) => ({ ...p, stringLength: v }))}
          />
        </DemoCard>

        <DemoCard family={referenceGeometryFamily} params={referenceParams}>
          <Slider
            label="Eccentricity"
            value={referenceParams.eccentricity}
            min={0}
            max={1.8}
            step={0.02}
            onChange={(v) => setReferenceParams({ eccentricity: v })}
          />
        </DemoCard>
      </div>
    </div>
  );
}
