import { cn } from "@/lib/utils";

export interface SectionIdentifierProps {
  index: number | string;
  label: string;
  active?: boolean;
  className?: string;
}

/**
 * "00 · IDENTITY" — the section/orbit identity tag used in the primary nav (`DesktopNav`) and at
 * the head of every experience HUD (Opening's "Orbit 00 · Identity", Atlas/Knowledge Graph's
 * top-left state label). A specialization of `CoordinateLabel`, not a parallel implementation:
 * the index is always zero-padded to two digits when numeric, matching the nav's existing
 * convention, so a section reads as a real coordinate in a numbered system rather than an
 * arbitrary ordinal. The non-active colors include `group-hover:` variants so this still
 * brightens correctly when a consumer (like `DesktopNav`'s `<Link>`) wraps it in a `group` — a
 * no-op everywhere else, since `group-hover:` only ever fires inside an actual hover group.
 */
export function SectionIdentifier({ index, label, active = false, className }: SectionIdentifierProps) {
  const paddedIndex = typeof index === "number" ? String(index).padStart(2, "0") : index;
  return (
    <span className={cn("inline-flex items-baseline gap-1.5", className)}>
      <span
        className={cn(
          "mono-label tabular-nums",
          active ? "text-bronze-bright" : "text-text-muted/70 group-hover:text-bronze",
        )}
      >
        {paddedIndex}
      </span>
      <span
        className={cn(
          "font-body text-sm",
          active ? "text-text" : "text-text-muted group-hover:text-text",
        )}
      >
        {label}
      </span>
    </span>
  );
}
