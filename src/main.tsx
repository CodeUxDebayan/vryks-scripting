import { createRoot, hydrateRoot } from 'react-dom/client';
import App from './App';
import './styles.css';

const root = document.getElementById('root')!;
// Non-home routes ship prerendered HTML (scripts/prerender.mjs); the home page keeps its static hero + loader.
if (document.body.hasAttribute('data-prerendered')) hydrateRoot(root, <App />);
else createRoot(root).render(<App />);

// Drop the static first-paint cover once React's loader is on screen.
requestAnimationFrame(() => requestAnimationFrame(() => document.getElementById('pre-cover')?.remove()));
