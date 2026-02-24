import './style.css';
import { WineGlassRenderer } from './renderer';

const app = document.querySelector<HTMLDivElement>('#app')!;
app.innerHTML = `
  <canvas id="preview-canvas"></canvas>
  <div id="test-ui" style="display: none;">
    <h3>Standalone Test UI</h3>
    <textarea id="test-input" placeholder="Enter custom text..." rows="3">Custom Text</textarea>
    
    <div class="control-group">
      <label for="test-align">Align:</label>
      <select id="test-align">
        <option value="left">Left</option>
        <option value="center" selected>Center</option>
        <option value="right">Right</option>
      </select>
    </div>

    <div class="control-group">
      <label for="test-size">Size:</label>
      <input type="range" id="test-size" min="20" max="150" value="82" />
      <span id="test-size-val">82</span>
    </div>

    <div class="control-group">
      <label for="test-curve">Curve:</label>
      <input type="range" id="test-curve" min="0" max="150" value="70" />
      <span id="test-curve-val">70</span>
    </div>

    <div class="control-group">
      <label for="test-color">Color:</label>
      <input type="color" id="test-color" value="#000000" />
    </div>
  </div>
`;

const canvas = document.querySelector<HTMLCanvasElement>('#preview-canvas')!;
const testUi = document.querySelector<HTMLDivElement>('#test-ui')!;
const testInput = document.querySelector<HTMLTextAreaElement>('#test-input')!;
const testAlign = document.querySelector<HTMLSelectElement>('#test-align')!;
const testSize = document.querySelector<HTMLInputElement>('#test-size')!;
const testSizeVal = document.querySelector<HTMLSpanElement>('#test-size-val')!;
const testCurve = document.querySelector<HTMLInputElement>('#test-curve')!;
const testCurveVal = document.querySelector<HTMLSpanElement>('#test-curve-val')!;
const testColor = document.querySelector<HTMLInputElement>('#test-color')!;

const renderer = new WineGlassRenderer(canvas);
let currentText = "Custom Text";

renderer.initialize().then(() => {
  // Force the browser to load the custom font before the initial render
  // Canvas doesn't automatically trigger font downloads if the font isn't used in the HTML DOM
  document.fonts.load('10px "Anniejfont"').then(() => {
    document.fonts.ready.then(() => {
      renderer.render(currentText);
    });
  });
});

// Show Test UI only if NOT embedded in an iframe
if (window === window.parent) {
  testUi.style.display = 'flex';
  
  testInput.addEventListener('input', (e) => {
    currentText = (e.target as HTMLTextAreaElement).value;
    renderer.render(currentText);
  });

  testAlign.addEventListener('change', (e) => {
    renderer.config.textAlign = (e.target as HTMLSelectElement).value as CanvasTextAlign;
    renderer.render(currentText);
  });

  testSize.addEventListener('input', (e) => {
    const val = parseInt((e.target as HTMLInputElement).value, 10);
    testSizeVal.textContent = val.toString();
    renderer.config.fontSize = val;
    renderer.render(currentText);
  });

  testCurve.addEventListener('input', (e) => {
    const val = parseInt((e.target as HTMLInputElement).value, 10);
    testCurveVal.textContent = val.toString();
    renderer.config.curveIntensity = val;
    renderer.render(currentText);
  });

  testColor.addEventListener('input', (e) => {
    renderer.config.fontColor = (e.target as HTMLInputElement).value;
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
