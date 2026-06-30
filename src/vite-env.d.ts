/// <reference types="vite/client" />

// CSS imported with ?inline resolves to the stylesheet text — injected into the
// Shadow root rather than added as a global <link> (docs/Tech-Setup.md §2).
declare module '*.css?inline' {
  const css: string;
  export default css;
}
