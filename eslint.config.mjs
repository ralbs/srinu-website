import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
  ]),
  {
    // React Three Fiber's scene-graph is inherently imperative — useFrame mutates Three.js
    // objects directly every frame by design (that's the whole performance model; re-rendering
    // React 60x/sec for this would defeat the point), and shared animation state is deliberately
    // a plain mutable ref object read/written across component boundaries rather than React
    // state. The React Compiler safety rules assume neither pattern and flag both as unsafe —
    // this is a well-documented, accepted exception in the R3F ecosystem, not a real bug class
    // for code that never re-renders based on these mutations.
    files: ["src/components/three/**/*.{ts,tsx}"],
    rules: {
      "react-hooks/immutability": "off",
      "react-hooks/refs": "off",
    },
  },
]);

export default eslintConfig;
