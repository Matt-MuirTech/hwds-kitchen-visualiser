// Mount entry — finds the host div and renders the app inside a Shadow root so
// the Shopify theme's CSS can't leak in and ours can't leak out. The SAME bundle
// works in an iframe page or inline in a Shopify section (docs/Tech-Setup.md).

import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.tsx';
import { readConfig } from './config.ts';
// ?inline gives us the built CSS as a string to inject into the Shadow root.
import css from './styles.css?inline';

const HOST_ID = 'hwds-kitchen-visualiser';

function mount() {
  const host = document.getElementById(HOST_ID);
  if (!host) {
    // Nothing to mount into — be quiet in production, helpful in dev.
    if (import.meta.env.DEV) {
      console.warn(`[hwds-kitchen-visualiser] no <div id="${HOST_ID}"> found to mount into.`);
    }
    return;
  }
  if (host.shadowRoot) return; // already mounted

  const config = readConfig(host);
  const shadow = host.attachShadow({ mode: 'open' });

  const style = document.createElement('style');
  style.textContent = css;
  shadow.appendChild(style);

  const mountPoint = document.createElement('div');
  shadow.appendChild(mountPoint);

  createRoot(mountPoint).render(
    <StrictMode>
      <App config={config} />
    </StrictMode>,
  );
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', mount);
} else {
  mount();
}
