/**
 * A fixed, narrow set of tags for the `as` prop on Container/Typography, instead of React's
 * `ElementType`. @react-three/fiber globally augments `JSX.IntrinsicElements` with hundreds of
 * Three.js tags (mesh, group, ...) via module augmentation on 'react' itself — once that's
 * anywhere in the project, `ElementType` balloons to include all of them, and TypeScript
 * collapses shared-prop access (like `className`) across that huge heterogeneous union to
 * `never`. None of our components need "any possible element," just these.
 */
export type PolymorphicTag =
  | "div"
  | "section"
  | "article"
  | "h1"
  | "h2"
  | "h3"
  | "p"
  | "span";
