/// <reference types="vite/client" />

// CSS imported with ?inline resolves to the stylesheet text — injected into the
// Shadow root rather than added as a global <link> (docs/Tech-Setup.md §2).
declare module '*.css?inline' {
  const css: string;
  export default css;
}

// PNG imported with ?inline resolves to a base64 data URI — inlined into the JS
// so the single-file embed (and Shadow DOM) needs no external asset request.
declare module '*.png?inline' {
  const dataUri: string;
  export default dataUri;
}
