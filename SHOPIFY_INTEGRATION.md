# Shopify Integration Guide

This guide explains how to connect your Shopify store to the Wine Glass Text Previewer application.

## 1. Prerequisites

Before you embed the app in Shopify, make sure you have prepared the following assets and updated the `src/renderer.ts` file in this repository:

- **Base Image:** Place your blank glass image (e.g., `blank-glass.jpg`) in the `public/` folder. Update `config.baseImageUrl` in `src/renderer.ts` to point to it (e.g., `'/blank-glass.jpg'`).
- **Custom Font:** If you have a custom handwritten font, add it via standard CSS (`@font-face`) in `src/style.css` and update the `config.fontFamily` in `src/renderer.ts`.
- **Coordinates & Curve:** Adjust `config.textX`, `config.textY`, `config.glassRadius`, and `config.curveIntensity` in `src/renderer.ts` until the text fits your glass perfectly.
- **Hosting:** Host this Vite application on Vercel, Netlify, or GitHub pages. Let's assume your hosted URL is `https://my-glass-preview.vercel.app`.

## 2. Embedding the iframe in Shopify

In your Shopify Admin, go to **Online Store > Themes**, click **Actions > Edit code**.

Locate the `product-template.liquid` or `main-product.liquid` (depending on your theme). 

Add the following HTML snippet where you want the preview to appear (likely near the product images):

```html
<!-- Wine Glass Preview Container -->
<div class="wine-glass-preview-container" style="width: 100%; max-width: 500px; aspect-ratio: 1/1; margin: auto;">
  <iframe 
    id="wine-glass-preview-iframe"
    src="https://my-glass-preview.vercel.app" 
    width="100%" 
    height="100%" 
    style="border: none;"
    title="Wine Glass Text Preview">
  </iframe>
</div>
```

*(Note: Replace `https://my-glass-preview.vercel.app` with your actual deployment URL)*

## 3. Connecting the Custom Text Field

Locate the custom textarea field you use to collect the handwritten text from the customer. Often this is a textarea like:

```html
<textarea id="custom-engraving-text" name="properties[Engraving]" placeholder="Enter text here" rows="3"></textarea>
```

Add the following Javascript to your theme (e.g., at the bottom of your product template, or inside your theme's main JS file like `theme.js` or `global.js`). 

This script listens to typing on your input field and sends it to the iframe in real-time.

```javascript
document.addEventListener('DOMContentLoaded', function() {
  // 1. Target the iframe element
  var previewIframe = document.getElementById('wine-glass-preview-iframe');
  
  // 2. Target your specific custom textarea field
  // Replace 'custom-engraving-text' with the actual ID or class of your Shopify input
  var textInput = document.getElementById('custom-engraving-text');
  
  if (previewIframe && textInput) {
    // Listen to input events (typing)
    textInput.addEventListener('input', function(e) {
      var currentText = e.target.value;
      
      // Make sure the iframe is fully loaded before sending a message
      if (previewIframe.contentWindow) {
        // Send the new text to the iframe securely using postMessage
        // We use '*' here, but for security in production, replace '*' with the actual Vercel/Netlify domain of the iframe.
        previewIframe.contentWindow.postMessage({
          type: 'UPDATE_TEXT',
          payload: currentText
        }, '*'); 
      }
    });
  }
});
```

## Testing

Once the code is added:
1. Open your product page in Shopify.
2. Type into the custom text field.
3. You should see the text automatically rendered and warped on the glass image inside the iframe!
