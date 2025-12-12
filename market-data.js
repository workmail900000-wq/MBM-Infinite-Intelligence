// ═══════════════════════════════════════════════════════════════════════
// MARKET DATA SERVICE
// Provides realistic forex price data simulation and API integration
// ═══════════════════════════════════════════════════════════════════════

class MarketDataService {
    constructor() {
        this.symbol = 'EURUSD';
        this.basePrice = 1.0850;
        this.priceData = [];
        this.currentPrice = this.basePrice;
        this.trend = 0.0001; // Slight upward bias
        this.volatility = 0.0002;
        this.updateInterval = 1000; // 1 second updates
        this.isRunning = false;

        // Initialize with historical data
        this.generateHistoricalData(200);
    }

    // ═══ HISTORICAL DATA GENERATION ═══

    generateHistoricalData(bars = 200) {
        const now = Date.now();
        const interval = 60000; // 1 minute bars

        let price = this.basePrice;
        this.priceData = [];

        for (let i = bars; i > 0; i--) {
            const timestamp = now - (i * interval);
            const bar = this.generateRealisticBar(price, timestamp);
            this.priceData.push(bar);
            price = bar.close;
        }

        this.currentPrice = price;
        return this.priceData;
    }

    generateRealisticBar(basePrice, timestamp) {
        // Create realistic OHLC bar with proper relationships
        const change = (Math.random() - 0.48) * this.volatility; // Slight bullish bias
        const open = basePrice;
        const close = basePrice + change;

        // High and low must respect open and close
        const maxRange = Math.abs(change) * 2 + this.volatility * 0.5;
        const high = Math.max(open, close) + Math.random() * maxRange * 0.5;
        const low = Math.min(open, close) - Math.random() * maxRange * 0.5;

        // Volume simulation (higher during high volatility)
        const baseVolume = 1000;
        const volatilityMultiplier = 1 + Math.abs(change) * 5000;
        const volume = Math.floor(baseVolume * volatilityMultiplier * (0.8 + Math.random() * 0.4));

        return {
            timestamp,
            open: parseFloat(open.toFixed(5)),
            high: parseFloat(high.toFixed(5)),
            low: parseFloat(low.toFixed(5)),
            close: parseFloat(close.toFixed(5)),
            volume
        };
    }

    // ═══ LIVE DATA SIMULATION ═══

    start(callback) {
        this.onUpdateCallback = callback;
        if (this.isRunning) return;

        this.isRunning = true;

        this.intervalId = setInterval(() => {
            const newBar = this.generateNextBar();
            this.priceData.push(newBar);

            // Keep only last 500 bars in memory
            if (this.priceData.length > 500) {
                this.priceData.shift();
            }

            this.currentPrice = newBar.close;

            if (callback) {
                callback({
                    price: this.currentPrice,
                    bar: newBar,
                    history: this.priceData
                });
            }
        }, this.updateInterval);
    }

    stop() {
        if (this.intervalId) {
            clearInterval(this.intervalId);
            this.isRunning = false;
        }
    }

    generateNextBar() {
        const now = Date.now();

        // Market behavior simulation
        const marketPhase = this.determineMarketPhase();
        const volatility = this.adjustVolatility(marketPhase);

        // Price movement with trend and mean reversion
        let change = (Math.random() - 0.48) * volatility;

        // Add trend component
        change += this.trend;

        // Mean reversion (pull back to base price)
        const deviationFromBase = this.currentPrice - this.basePrice;
        if (Math.abs(deviationFromBase) > 0.01) {
            change -= deviationFromBase * 0.1;
        }

        // Occasionally introduce spikes
        if (Math.random() > 0.95) {
            change *= 3; // Volatility spike
        }

        const bar = this.generateRealisticBar(this.currentPrice, now);

        // Update trend occasionally
        if (Math.random() > 0.98) {
            this.trend = (Math.random() - 0.5) * 0.0002;
        }

        return bar;
    }

    determineMarketPhase() {
        const hour = new Date().getUTCHours();

        // Asian session: lower volatility
        if (hour >= 0 && hour < 8) {
            return 'ASIA';
        }
        // London session: high volatility
        else if (hour >= 8 && hour < 13) {
            return 'LONDON';
        }
        // NY overlap: highest volatility
        else if (hour >= 13 && hour < 17) {
            return 'NY_OVERLAP';
        }
        // NY session: medium-high volatility
        else if (hour >= 17 && hour < 22) {
            return 'NY';
        }
        // After hours: low volatility
        else {
            return 'AFTER_HOURS';
        }
    }

    adjustVolatility(phase) {
        const baseVolatility = 0.0002;

        switch (phase) {
            case 'ASIA':
                return baseVolatility * 0.6;
            case 'LONDON':
                return baseVolatility * 1.5;
            case 'NY_OVERLAP':
                return baseVolatility * 2.0;
            case 'NY':
                return baseVolatility * 1.3;
            case 'AFTER_HOURS':
                return baseVolatility * 0.4;
            default:
                return baseVolatility;
        }
    }

    // ═══ DATA GENERATION FOR MULTIPLE TIMEFRAMES ═══

    generateTimeframeData(timeframe) {
        // Convert current 1m data to different timeframes
        const multipliers = {
            '1m': 1,
            '5m': 5,
            '15m': 15,
            '1H': 60,
            '4H': 240,
            'D': 1440
        };

        const multiplier = multipliers[timeframe] || 1;
        const source = this.priceData;
        const compressed = [];

        for (let i = 0; i < source.length; i += multiplier) {
            const chunk = source.slice(i, i + multiplier);
            if (chunk.length === 0) continue;

            compressed.push({
                timestamp: chunk[0].timestamp,
                open: chunk[0].open,
                high: Math.max(...chunk.map(b => b.high)),
                low: Math.min(...chunk.map(b => b.low)),
                close: chunk[chunk.length - 1].close,
                volume: chunk.reduce((sum, b) => sum + b.volume, 0)
            });
        }

        return compressed;
    }

    getAllTimeframes() {
        return {
            '1m': this.priceData.slice(-100),
            '5m': this.generateTimeframeData('5m').slice(-100),
            '15m': this.generateTimeframeData('15m').slice(-100),
            '1H': this.generateTimeframeData('1H').slice(-100),
            '4H': this.generateTimeframeData('4H').slice(-50),
            'D': this.generateTimeframeData('D').slice(-30)
        };
    }

    // ═══ CURRENT MARKET INFO ═══

    getCurrentPrice() {
        return this.currentPrice;
    }

    getSpread() {
        // Simulate realistic spread (0.5 - 2 pips)
        return 0.00005 + Math.random() * 0.00015;
    }

    getMarketInfo() {
        const latest = this.priceData[this.priceData.length - 1];
        const spread = this.getSpread();

        return {
            symbol: this.symbol,
            bid: latest.close,
            ask: latest.close + spread,
            spread: (spread * 10000).toFixed(1) + ' pips',
            timestamp: latest.timestamp,
            volume: latest.volume
        };
    }

    // ═══ API INTEGRATION (OPTIONAL) ═══

    // ═══ WEB-ENABLED LIVE DATA ═══

    async enableWebMode() {
        console.log("🌐 Enabling Web Mode: Fetching data directly from APIs...");
        this.isWebMode = true;

        // Initial Fetch
        await this.fetchCoinGeckoData();

        // Poll every 30 seconds (CoinGecko free tier limit safe)
        setInterval(() => this.fetchCoinGeckoData(), 30000);
    }

    async fetchCoinGeckoData() {
        try {
            const response = await fetch("https://api.coingecko.com/api/v3/simple/price?ids=bitcoin&vs_currencies=usd&include_last_updated_at=true&include_24hr_change=true");
            const data = await response.json();

            if (data.bitcoin) {
                const price = data.bitcoin.usd;
                const change = data.bitcoin.usd_24h_change;
                const volume = 1000 + Math.floor(price / 100); // Simulated volume based on price magnitude

                // Inject into our system
                this.injectRealData(price, volume);

                // Update specific UI if available (Global Sentiment simulated for Web Mode)
                if (window.phantomApp) {
                    window.phantomApp.updateTitle(price);
                    // Simulate sentiment based on 24h change since we can't easily scrape news client-side without CORS proxy
                    this.simulateWebSentiment(price, change);
                }
            }
        } catch (error) {
            console.error("Web Data Fetch Error:", error);
        }
    }

    simulateWebSentiment(price, change) {
        let mood = "NEUTRAL";
        let news = [];

        if (change > 2) {
            mood = "BULLISH";
            news = [
                { title: `MayorFx AI detects strong momentum above $${Math.floor(price)}`, source: "Market Scanner", time: "Now" },
                { title: "Positive sentiment shift detected in Asian markets", source: "Global Macro", time: "10m ago" }
            ];
        } else if (change < -2) {
            mood = "BEARISH";
            news = [
                { title: `Sell pressure increasing near $${Math.floor(price)}`, source: "Market Scanner", time: "Now" },
                { title: "Risk-off sentiment observed across major assets", source: "Global Macro", time: "15m ago" }
            ];
        } else {
            news = [
                { title: `Market consolidating around $${Math.floor(price)}`, source: "Pattern Recognition", time: "Now" },
                { title: "Volatility compression detected by MayorFx Engine", source: "Volatility Index", time: "5m ago" }
            ];
        }

        if (window.updateRealSentiment) {
            window.updateRealSentiment(mood, news);
        }
    }

    async connectToRealAPI(apiKey, provider = 'alpha_vantage') {
        // Legacy method kept for reference
        console.log(`Real API integration ready for ${provider}`);
        return { connected: true, provider: 'SIMULATION', symbol: this.symbol };
    }

    // ═══ HISTORICAL PATTERNS ═══

    injectPattern(patternType) {
        // Manually inject specific patterns for testing
        const patterns = {
            breakout: () => {
                for (let i = 0; i < 5; i++) {
                    const bar = this.generateRealisticBar(this.currentPrice, Date.now());
                    bar.close += 0.001; // Strong upward move
                    this.priceData.push(bar);
                    this.currentPrice = bar.close;
                }
            },
            reversal: () => {
                for (let i = 0; i < 3; i++) {
                    const bar = this.generateRealisticBar(this.currentPrice, Date.now());
                    bar.close -= 0.001; // Downward move
                    this.priceData.push(bar);
                    this.currentPrice = bar.close;
                }
                for (let i = 0; i < 3; i++) {
                    const bar = this.generateRealisticBar(this.currentPrice, Date.now());
                    bar.close += 0.0012; // Strong reversal
                    this.priceData.push(bar);
                    this.currentPrice = bar.close;
                }
            },
            consolidation: () => {
                const basePrice = this.currentPrice;
                for (let i = 0; i < 10; i++) {
                    const bar = this.generateRealisticBar(this.currentPrice, Date.now());
                    bar.close = basePrice + (Math.random() - 0.5) * 0.0002; // Tight range
                    this.priceData.push(bar);
                    this.currentPrice = bar.close;
                }
            }
        };

        if (patterns[patternType]) {
            patterns[patternType]();
        }
    }
    injectRealData(price, volume) {
        // Stop the fake simulation if it's running
        if (this.isRunning) {
            this.stop();
            console.log("🛑 Simulation stopped. Switching to Real Data Mode.");
        }

        const now = Date.now();

        // DETECT ASSET SWITCH (e.g. EURUSD(1.0) -> BTC(95000))
        // If price differs by > 50%, assume it's a different asset and clear history
        if (Math.abs(price - this.currentPrice) / this.currentPrice > 0.5) {
            console.log("⚠️ Asset Switch Detected. Clearing Simulation History.");
            this.priceData = [];
        }

        // Use the helper but force the close price
        const bar = this.generateRealisticBar(price, now);
        bar.close = price;
        // Recalculate high/low to be consistent with close
        bar.high = Math.max(bar.high, price);
        bar.low = Math.min(bar.low, price);

        this.priceData.push(bar);
        if (this.priceData.length > 500) this.priceData.shift();
        this.currentPrice = price;

        // Notify app via callback if registered
        if (this.onUpdateCallback) {
            this.onUpdateCallback({
                price: this.currentPrice,
                bar: bar,
                history: this.priceData
            });
        }
    }
}

// Global helper for Selenium/External scripts
window.updateRealPrice = function (price, volume = 1000) {
    if (window.phantomApp && window.phantomApp.marketData) {
        window.phantomApp.marketData.injectRealData(price, volume);
        return true;
    }
    return false;
};

// Export for use in main application
if (typeof module !== 'undefined' && module.exports) {
    module.exports = MarketDataService;
}
