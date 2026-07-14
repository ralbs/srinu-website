# Font Licenses

All typefaces self-hosted in this directory are open-license and free for commercial use.
None of them are served from Google's or Vercel's font infrastructure at runtime — files are
downloaded once and shipped from this repo via `next/font/local`.

## Geist — `geist/`
- Designer: Vercel, in collaboration with basement.studio
- License: SIL Open Font License 1.1 (`geist/OFL.txt`)
- Source: https://github.com/vercel/geist-font
- Role: **Project ORBIT's display/structure typeface** — orbit titles, the Identity name, key
  numerals. See `docs/DESIGN_SYSTEM.md`.

## General Sans — `general-sans/`
- Designer: Indian Type Foundry, distributed by Fontshare
- License: Fontshare Free License — free for personal and commercial use, no attribution
  required. See https://www.fontshare.com/licenses/general-sans for current terms.
- Source: https://api.fontshare.com/v2/css?f[]=general-sans
- Role: body copy, unchanged by the Project ORBIT pivot.

## IBM Plex Mono — `ibm-plex-mono/`
- Designer: IBM / Bold Monday
- License: SIL Open Font License 1.1 (`ibm-plex-mono/OFL.txt`)
- Source: https://github.com/google/fonts/tree/main/ofl/ibmplexmono
- Role: technical labels, coordinates, telemetry — more central to Project ORBIT's voice than it
  was in the original system.

## Fraunces — `fraunces/` (legacy — editorial system only)
- Designer: Undercase Type / Google Fonts
- License: SIL Open Font License 1.1 (`fraunces/OFL.txt`)
- Source: https://github.com/google/fonts/tree/main/ofl/fraunces
- **Superseded by Geist for Project ORBIT** (no serif in the new type system — see
  `docs/DESIGN_SYSTEM.md`). Still referenced by pages not yet rebuilt for the pivot (Thinking,
  Vision, Works, Journal, Collaborate — see `ROADMAP.md`). Remove once every page has migrated.

## Swapping in a licensed display face later

If a commercial alternative to Geist is licensed, replace the file in `geist/` and update the
`next/font/local` declaration in `src/lib/fonts.ts`. No component code references font files
directly — everything consumes the `--font-display`, `--font-body`, and `--font-mono` CSS
variables, so the swap is contained to that one file plus `src/app/globals.css`.
