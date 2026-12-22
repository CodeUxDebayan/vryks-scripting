import { renderToString } from 'react-dom/server';
import App from './App';

/** Build-time only: render a route to HTML. Browser APIs are stubbed by scripts/prerender.mjs. */
export function render() {
  return renderToString(<App />);
}
