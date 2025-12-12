class ChartRenderer {
    constructor(canvasId) {
        this.canvas = document.getElementById(canvasId);
        if (!this.canvas) return;

        this.ctx = this.canvas.getContext('2d');
        this.resize();

        // Handle window resize
        window.addEventListener('resize', () => this.resize());
    }

    resize() {
        // High DPI Scaling
        const dpr = window.devicePixelRatio || 1;
        const rect = this.canvas.getBoundingClientRect();

        // Set actual size in memory (scaled to account for extra pixel density)
        // Check if dimensions are valid before setting
        if (rect.width > 0 && rect.height > 0) {
            this.canvas.width = rect.width * dpr;
            this.canvas.height = rect.height * dpr;

            // Scale everything down to fit visible window
            this.ctx.scale(dpr, dpr);

            // Store CSS dimensions for calculations
            this.width = rect.width;
            this.height = rect.height;
        }
    }

    render(priceData) {
        if (!this.canvas || priceData.length < 2) return;

        const ctx = this.ctx;
        // Fallback to canvas client dimensions if resize didn't catch it yet
        const width = this.width || this.canvas.clientWidth;
        const height = this.height || this.canvas.clientHeight;
        const padding = { top: 30, bottom: 30, right: 80 };

        // Clear
        ctx.clearRect(0, 0, width, height);

        // Draw Background Grid
        this.drawGrid(ctx, width, height, padding);

        // Calculate Scale
        const prices = priceData.map(d => d.close);
        const minPrice = Math.min(...prices);
        const maxPrice = Math.max(...prices);
        const priceRange = maxPrice - minPrice || 1;

        const getY = (price) => height - padding.bottom - ((price - minPrice) / priceRange) * (height - padding.top - padding.bottom);
        const stepX = (width - padding.right) / (prices.length - 1);
        const getX = (index) => index * stepX;

        // 1. Draw Gradient Area
        const gradient = ctx.createLinearGradient(0, 0, 0, height);
        gradient.addColorStop(0, 'rgba(0, 243, 255, 0.2)'); // Cyan
        gradient.addColorStop(0.5, 'rgba(188, 19, 254, 0.1)'); // Violet
        gradient.addColorStop(1, 'rgba(0, 0, 0, 0)');

        ctx.beginPath();
        ctx.moveTo(0, height - padding.bottom);
        prices.forEach((price, i) => ctx.lineTo(getX(i), getY(price)));
        ctx.lineTo(getX(prices.length - 1), height - padding.bottom);
        ctx.closePath();
        ctx.fillStyle = gradient;
        ctx.fill();

        // 2. Draw Neon Line
        ctx.beginPath();
        prices.forEach((price, i) => {
            if (i === 0) ctx.moveTo(getX(i), getY(price));
            else ctx.lineTo(getX(i), getY(price));
        });

        ctx.strokeStyle = '#00f3ff';
        ctx.lineWidth = 2.5;
        ctx.lineJoin = 'round';
        ctx.shadowColor = '#00f3ff';
        ctx.shadowBlur = 15;
        ctx.stroke();

        // Reset Shadow for other elements
        ctx.shadowBlur = 0;

        // 3. Draw Current Price Dot & Label
        const lastPrice = prices[prices.length - 1];
        const lastX = getX(prices.length - 1);
        const lastY = getY(lastPrice);

        // Pulse
        ctx.beginPath();
        ctx.arc(lastX, lastY, 6, 0, Math.PI * 2);
        ctx.fillStyle = '#fff';
        ctx.shadowColor = '#fff';
        ctx.shadowBlur = 10;
        ctx.fill();
        ctx.shadowBlur = 0;

        // Price Tag Background
        const tagX = lastX + 15;
        const tagY = lastY - 12;
        ctx.fillStyle = 'rgba(0, 243, 255, 0.15)';
        ctx.beginPath();
        // Fallback for roundRect if not supported in older browsers
        if (ctx.roundRect) {
            ctx.roundRect(tagX, tagY, 70, 24, 4);
        } else {
            ctx.rect(tagX, tagY, 70, 24);
        }
        ctx.fill();
        ctx.strokeStyle = 'rgba(0, 243, 255, 0.3)';
        ctx.lineWidth = 1;
        ctx.stroke();

        // Price Text
        ctx.fillStyle = '#00f3ff';
        ctx.font = '700 12px "JetBrains Mono", monospace';
        ctx.textAlign = 'left';
        ctx.fillText('$' + lastPrice.toLocaleString(), tagX + 8, tagY + 16);
    }

    drawGrid(ctx, width, height, padding) {
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.03)';
        ctx.lineWidth = 1;
        ctx.beginPath();

        // Horizontal Lines
        for (let i = 1; i < 5; i++) {
            const y = height - (height / 5) * i;
            ctx.moveTo(0, y);
            ctx.lineTo(width, y);
        }
        ctx.stroke();
    }
}
