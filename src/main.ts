import './style.css';
import { WineGlassRenderer } from './renderer';

const app = document.querySelector<HTMLDivElement>('#app')!;
app.innerHTML = `
  <canvas id="preview-canvas"></canvas>
  <div id="test-ui" style="display: none;">
    <h3>Standalone Test UI</h3>
    <textarea id="test-input" placeholder="Enter custom text..." rows="3">Custom Text</textarea>
  </div>
`;

const canvas = document.querySelector<HTMLCanvasElement>('#preview-canvas')!;
const testUi = document.querySelector<HTMLDivElement>('#test-ui')!;
const testInput = document.querySelector<HTMLTextAreaElement>('#test-input')!;

const renderer = new WineGlassRenderer(canvas);
let currentText = "Custom Text";

renderer.initialize().then(() => {
  document.fonts.ready.then(() => {
    renderer.render(currentText);
  });
});

// Show Test UI only if NOT embedded in an iframe
if (window === window.parent) {
  testUi.style.display = 'flex';
  
  testInput.addEventListener('input', (e) => {
    currentText = (e.target as HTMLTextAreaElement).value;
    renderer.render(currentText);
  });
}

// Listen for messages from parent window (Shopify)
window.addEventListener('message', (event) => {
  // Optional: In production, you might want to check event.origin for security
  // if (event.origin !== 'https://your-shopify-store.com') return;

  // We expect a message like { type: 'UPDATE_TEXT', payload: 'New Text' }
  const data = event.data;
  if (data && data.type === 'UPDATE_TEXT' && typeof data.payload === 'string') {
    currentText = data.payload;
    renderer.render(currentText);
  }
});
