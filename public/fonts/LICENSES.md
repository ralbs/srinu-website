# Font Licenses

All typefaces self-hosted in this directory are open-license and free for commercial use.
None of them are served from Google's font infrastructure at runtime — files are downloaded
once and shipped from this repo via `next/font/local`.

## Fraunces — `fraunces/`
- Designer: Undercase Type / Google Fonts
- License: SIL Open Font License 1.1 (`fraunces/OFL.txt`)
- Source: https://github.com/google/fonts/tree/main/ofl/fraunces
- Role: display serif (editorial headlines). Fallback for Canela / PP Editorial New.

## IBM Plex Mono — `ibm-plex-mono/`
- Designer: IBM / Bold Monday
- License: SIL Open Font License 1.1 (`ibm-plex-mono/OFL.txt`)
- Source: https://github.com/google/fonts/tree/main/ofl/ibmplexmono
- Role: monospace (technical labels, dates, meta). As directly requested in the brief.

## General Sans — `general-sans/`
- Designer: Indian Type Foundry, distributed by Fontshare
- License: Fontshare Free License — free for personal and commercial use, no attribution
  required. See https://www.fontshare.com/licenses/general-sans for current terms.
- Source: https://api.fontshare.com/v2/css?f[]=general-sans
- Role: interface grotesk (body/UI). Fallback for Neue Haas Grotesk.

## Swapping in the licensed typefaces later

If Canela / PP Editorial New / Neue Haas Grotesk licenses are acquired, replace the relevant
files in this directory and update the `src` paths in `src/styles/fonts.css` and the
`next/font/local` declarations in `src/lib/fonts.ts`. No component code references font files
directly — everything consumes the `--font-display`, `--font-body`, and `--font-mono` CSS
variables, so the swap is contained to those two files.
