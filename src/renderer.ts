export class WineGlassRenderer {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D | null;
  private baseImage: HTMLImageElement | null = null;
  
  // Configuration options that can be tweaked
  public config = {
    fontFamily: '"Anniejfont", "Brush Script MT", "Comic Sans MS", cursive',
    fontSize: 82,
    fontColor: '#000000',
    textAlign: 'center' as CanvasTextAlign,
    textX: 512, // Center X coordinate for text placement
    textY: 500, // Center Y coordinate for text placement
    baseImageUrl: '/blank-glass.png', // Background image of the glass
    glassRadius: 240, // Simulation of the 3D cylinder radius in pixels
    curveIntensity: 70, // How much the text dips to simulate the curve
  };

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d', { willReadFrequently: true });
    
    this.canvas.width = 800;
    this.canvas.height = 800;
  }

  public async initialize(): Promise<void> {
    try {
      this.baseImage = await this.loadImage(this.config.baseImageUrl);
      this.canvas.width = this.baseImage.width;
      this.canvas.height = this.baseImage.height;
    } catch (e) {
      console.warn("Base image not found, using a fallback background.");
      this.baseImage = null; 
    }
  }

  private loadImage(src: string): Promise<HTMLImageElement> {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.onload = () => resolve(img);
      img.onerror = reject;
      img.src = src;
    });
  }

  public render(text: string): void {
    if (!this.ctx) return;

    // 1. Draw Background
    this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
    if (this.baseImage) {
      this.ctx.drawImage(this.baseImage, 0, 0);
    } else {
      // Fallback background
      this.ctx.fillStyle = '#f9f9f9';
      this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
      
      // Draw a dummy glass outline
      this.ctx.strokeStyle = '#cccccc';
      this.ctx.lineWidth = 4;
      this.ctx.beginPath();
      // Left side
      this.ctx.moveTo(220, 200);
      this.ctx.lineTo(220, 500);
      this.ctx.quadraticCurveTo(220, 700, 400, 700); // Bottom curve
      // Right side
      this.ctx.quadraticCurveTo(580, 700, 580, 500);
      this.ctx.lineTo(580, 200);
      
      // Top ellipse
      this.ctx.moveTo(580, 200);
      this.ctx.bezierCurveTo(580, 230, 220, 230, 220, 200);
      this.ctx.bezierCurveTo(220, 170, 580, 170, 580, 200);
      this.ctx.stroke();
    }

    if (!text.trim()) return;

    const lines = text.split('\n');

    // 2. Offscreen Rendering (Flat Text)
    const offCanvas = document.createElement('canvas');
    const offCtx = offCanvas.getContext('2d', { willReadFrequently: true });
    if (!offCtx) return;

    // Set an initial font to measure
    offCtx.font = `${this.config.fontSize}px ${this.config.fontFamily}`;
    
    let maxTextWidth = 0;
    for (const line of lines) {
      const textMetrics = offCtx.measureText(line);
      maxTextWidth = Math.max(maxTextWidth, Math.ceil(textMetrics.width));
    }

    const lineHeight = this.config.fontSize * 1.2;
    const textHeight = (this.config.fontSize * 2.5) + (lineHeight * (lines.length - 1));

    offCanvas.width = maxTextWidth + 100; // padding
    offCanvas.height = textHeight;

    offCtx.font = `${this.config.fontSize}px ${this.config.fontFamily}`;
    offCtx.fillStyle = this.config.fontColor;
    offCtx.textAlign = this.config.textAlign;
    offCtx.textBaseline = 'middle';
    
    // Draw flat text in the center of offscreen canvas
    const totalTextHeight = lineHeight * (lines.length - 1);
    const startY = (offCanvas.height - totalTextHeight) / 2;

    let startX = offCanvas.width / 2;
    if (this.config.textAlign === 'left') {
      startX = 50;
    } else if (this.config.textAlign === 'right') {
      startX = offCanvas.width - 50;
    }

    lines.forEach((line, index) => {
      offCtx.fillText(line, startX, startY + (index * lineHeight));
    });

    // 3. Cylindrical Warp Projection onto Main Canvas
    const R = this.config.glassRadius;
    const curveIntensity = this.config.curveIntensity;

    // Iterate over horizontal pixels on the final destination around the center
    // We only process the visible part of the cylinder (-R to R)
    for (let dx = -R; dx <= R; dx++) {
      // The angle around the cylinder from the front center
      const theta = Math.asin(dx / R);
      
      // Calculate where this pixel comes from on the flat unrolled text
      const arcLength = R * theta;
      const srcX = Math.round(offCanvas.width / 2 + arcLength);

      // If source X is outside the text bounds, skip drawing
      if (srcX < 0 || srcX >= offCanvas.width) continue;

      // Calculate how much this slice should drop down due to perspective
      // (1 - cos(theta)) creates a parabolic-like dip that simulates the cylinder bottom curve
      const dy = curveIntensity * (1 - Math.cos(theta));

      // Draw this 1-pixel wide vertical slice
      this.ctx.drawImage(
        offCanvas,
        srcX, 0, 1, offCanvas.height, // Source: 1 pixel wide slice
        this.config.textX + dx,       // Dest X
        this.config.textY - (offCanvas.height / 2) + dy, // Dest Y (shifted down)
        1, offCanvas.height           // Dest Width/Height (no vertical scaling to avoid blur, just shift)
      );
    }
  }
}
