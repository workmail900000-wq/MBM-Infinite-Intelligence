// ═══════════════════════════════════════════════════════════════════════
// PHANTOM PIONEER - MAIN APPLICATION
// Real-time UI updates and system orchestration
// ═══════════════════════════════════════════════════════════════════════

class PhantomPioneerApp {
    constructor() {
        this.marketData = new MarketDataService();
        this.aiEngine = new AITradingEngine();
        this.chartRenderer = new ChartRenderer('priceChart');
        this.currentSignal = null;
        this.lastSignalTime = 0;
        this.updateCounter = 0;

        // Load Trade History
        this.tradeHistory = JSON.parse(localStorage.getItem('mbm_trade_history_v5') || '[]');

        this.init();
    }

    init() {
        console.log('🚀 Phantom Pioneer AI Observer Starting...');

        // Start market data feed
        this.marketData.start((data) => {
            this.updateCounter++;

            // Update AI analysis every second
            this.updateMarketAnalysis(data.history);

            // Update UI
            this.updateUI();

            // Generate signals periodically
            if (this.updateCounter % 5 === 0) {
                this.checkForSignals(data.history);
            }
        });

        // Initialize UI
        this.renderPatterns();
        this.renderTimeframes();
        this.updateSessions();
        this.renderHistory();

        // Clear History Handler
        const clearBtn = document.getElementById('clear-history');
        if (clearBtn) {
            clearBtn.addEventListener('click', () => {
                this.tradeHistory = [];
                localStorage.removeItem('mbm_trade_history_v5');
                this.renderHistory();
            });
        }

        // Update sessions every minute
        setInterval(() => this.updateSessions(), 60000);

        console.log('✅ System online - Observing markets');
    }

    // ═══ MARKET ANALYSIS ═══

    updateMarketAnalysis(priceData) {
        // Analyze market state
        const state = this.aiEngine.analyzeMarketState(priceData);

        // Detect patterns
        const patterns = this.aiEngine.detectPatterns(priceData);

        // Analyze multiple timeframes
        const timeframeData = this.marketData.getAllTimeframes();
        const multiTF = this.aiEngine.analyzeMultipleTimeframes(timeframeData);

        // Store for UI updates
        this.currentState = state;
        this.currentPatterns = patterns;
        this.currentTimeframes = multiTF;
    }

    checkForSignals(priceData) {
        // Retrieve external sentiment for Deep Thought agents
        const sentimentVal = document.getElementById('sentiment-value') ? document.getElementById('sentiment-value').textContent : 'NEUTRAL';

        // Check for volume spike (WhaleWatcher logic)
        const currentVol = priceData[priceData.length - 1].volume;
        // Simple average of last 20 bars
        const avgVol = priceData.slice(-20).reduce((sum, bar) => sum + bar.volume, 0) / 20;
        const volumeSpike = currentVol > avgVol * 2.5;

        // Pass deep thought data to engine
        const signals = this.aiEngine.generateSignals(priceData, sentimentVal, volumeSpike);

        if (signals.length > 0) {
            // Check if this is a NEW signal to avoid spamming
            const topSignal = signals[0];
            if (!this.currentSignal || this.currentSignal.type !== topSignal.type || (Date.now() - this.lastSignalTime > 300000)) { // 5 min cooldown
                this.currentSignal = topSignal;
                this.lastSignalTime = Date.now();

                this.updateSignalDisplay();

                // Calculate risk for this signal
                const risk = this.aiEngine.calculateRisk(this.currentSignal);
                this.updateRiskDisplay(risk);

                // 💾 SAVE TRADE
                this.saveTrade(topSignal, risk);

                // 🗣️ VOICE ALERT
                this.speak(`Alert. Council Consensus Reached. ${topSignal.type} Signal detected. Confidence ${topSignal.confidence} percent.`);
            }
        }
    }

    // ═══ VOICE INTERFACE ═══
    speak(message) {
        if ('speechSynthesis' in window) {
            // Cancel any current speech
            window.speechSynthesis.cancel();

            const utterance = new SpeechSynthesisUtterance(message);
            utterance.rate = 1.0;
            utterance.pitch = 1.0;

            // Try to find a good voice (Chrome usually has Google US English)
            const voices = window.speechSynthesis.getVoices();
            const preferredVoice = voices.find(v => v.name.includes('Google US English')) || voices[0];
            if (preferredVoice) utterance.voice = preferredVoice;

            window.speechSynthesis.speak(utterance);
        }
    }

    // ═══ UI UPDATES ═══

    updateUI() {
        if (!this.currentState) return;

        // Update market state
        this.updateElement('trend-value', this.currentState.trend, this.getTrendClass(this.currentState.trend));
        this.updateElement('momentum-value', this.currentState.momentum.toFixed(1));
        this.updateElement('volatility-value', this.currentState.volatility);
        this.updateElement('liquidity-value', this.currentState.liquidity);
        this.updateElement('confidence-value', Math.round(this.currentState.confidence) + '%');

        // Update patterns
        this.updatePatternDisplay();

        // Update agents
        this.updateAgentDisplay();

        // Update timeframes
        this.updateTimeframeDisplay();

        // Render Chart
        if (this.marketData.priceData.length > 0) {
            this.chartRenderer.render(this.marketData.priceData);
        }
    }

    updateAgentDisplay() {
        if (!this.currentState) return;

        // TrendHunter acts on Trend
        this.setAgentStatus('agent-trend', this.currentState.trend === 'RANGING' ? 0 : 1);

        // MomentumBot acts on Momentum
        const mom = this.currentState.momentum;
        this.setAgentStatus('agent-momentum', (mom > 40 && mom < 60) ? 0 : 1);

        // RiskGuardian acts on Volatility
        this.setAgentStatus('agent-risk', this.currentState.volatility === 'HIGH' ? -1 : 1); // Dislikes High Vol

        // VolumeViper acts on Liquidity
        this.setAgentStatus('agent-volume', this.currentState.liquidity === 'HIGH' ? 1 : 0);
    }

    setAgentStatus(id, status) {
        const el = document.getElementById(id);
        if (!el) return;

        el.className = 'agent-status';
        if (status === 1) {
            el.textContent = 'CONFIRMED';
            el.classList.add('approve');
        } else if (status === -1) {
            el.textContent = 'REJECTED';
            el.classList.add('reject');
        } else {
            el.textContent = 'WAITING';
            el.classList.add('neutral');
        }
    }

    updateElement(id, value, className = '') {
        const element = document.getElementById(id);
        if (element) {
            element.textContent = value;
            if (className) {
                element.className = 'state-value ' + className;
            }
        }
    }

    getTrendClass(trend) {
        if (trend === 'BULLISH') return 'bullish';
        if (trend === 'BEARISH') return 'bearish';
        return 'neutral';
    }

    // ═══ PATTERN DISPLAY ═══

    renderPatterns() {
        const patternList = document.getElementById('pattern-list');
        if (!patternList) return;

        const patternConfigs = [
            { key: 'breakout', name: 'Breakout', icon: '🚀' },
            { key: 'retracement', name: 'Retracement', icon: '📉' },
            { key: 'reversal', name: 'Reversal', icon: '🔄' },
            { key: 'consolidation', name: 'Consolidation', icon: '📊' },
            { key: 'liquidityGrab', name: 'Liquidity Grab', icon: '💧' },
            { key: 'trendContinuation', name: 'Trend Continuation', icon: '📈' }
        ];

        patternList.innerHTML = patternConfigs.map(p => `
      <div class="pattern-item" id="pattern-${p.key}">
        <div class="pattern-icon">${p.icon}</div>
        <div class="pattern-info">
          <div class="pattern-name">${p.name}</div>
          <div class="pattern-confidence" id="pattern-conf-${p.key}">Scanning...</div>
        </div>
      </div>
    `).join('');
    }

    updatePatternDisplay() {
        if (!this.currentPatterns) return;

        for (const [key, pattern] of Object.entries(this.currentPatterns)) {
            const element = document.getElementById(`pattern-${key}`);
            const confElement = document.getElementById(`pattern-conf-${key}`);

            if (element && confElement) {
                if (pattern.detected) {
                    element.classList.add('detected');
                    confElement.textContent = `Detected: ${Math.round(pattern.confidence)}%`;
                } else {
                    element.classList.remove('detected');
                    confElement.textContent = 'Not detected';
                }
            }
        }
    }

    // ═══ SIGNAL DISPLAY ═══

    updateSignalDisplay() {
        const display = document.getElementById('signal-display');
        if (!display || !this.currentSignal) return;

        const signal = this.currentSignal;
        const signalClass = signal.type === 'BUY' ? 'bullish' : 'bearish';

        display.innerHTML = `
      <div class="signal-box ${signalClass} active">
        <div class="signal-header">
          <span class="signal-type" style="color: var(--${signal.type === 'BUY' ? 'success' : 'danger'})">
            ${signal.type} SIGNAL
          </span>
          <span class="signal-confidence">
            <span>⚡</span>
            <span>${Math.round(signal.confidence)}% Confidence</span>
          </span>
        </div>
        
        <p style="color: var(--text-secondary); margin: 1rem 0;">
          <strong>Reason:</strong> ${this.formatReason(signal.reason)}
        </p>
        
        <div class="signal-details">
          <div class="signal-detail">
            <div class="signal-detail-label">Entry Price</div>
            <div class="signal-detail-value">${signal.entry.toFixed(5)}</div>
          </div>
          
          <div class="signal-detail">
            <div class="signal-detail-label">Timeframe</div>
            <div class="signal-detail-value">${signal.timeframe}</div>
          </div>
          
          <div class="signal-detail">
            <div class="signal-detail-label">Type</div>
            <div class="signal-detail-value">${signal.type}</div>
          </div>
        </div>
        
        <div style="margin-top: 1rem; padding: 1rem; background: var(--bg-secondary); border-radius: var(--radius-sm);">
          <p style="font-size: 0.875rem; color: var(--text-muted); margin: 0;">
            ⚠️ <strong>Educational Signal:</strong> This is a probabilistic analysis, not financial advice. 
            Always perform your own analysis and risk management.
          </p>
        </div>
      </div>
    `;
    }

    formatReason(reason) {
        const reasons = {
            'BREAKOUT': 'Price breaking key resistance/support with volume confirmation',
            'REVERSAL': 'RSI divergence indicating potential trend reversal',
            'TREND_CONTINUATION': 'Healthy pullback in established trend - continuation likely'
        };
        return reasons[reason] || reason;
    }

    // ═══ RISK DISPLAY ═══

    updateRiskDisplay(risk) {
        this.updateElement('position-size', risk.positionSize);
        this.updateElement('stop-loss', risk.stopLoss);
        this.updateElement('take-profit', risk.takeProfit);
        this.updateElement('risk-reward', risk.riskReward + ':1');
    }

    // ═══ SESSION TRACKING ═══

    updateSessions() {
        const sessions = this.aiEngine.updateSessions();

        this.updateSession('asia', sessions.asia.active);
        this.updateSession('london', sessions.london.active);
        this.updateSession('ny', sessions.newYork.active);
    }

    updateSession(name, active) {
        const element = document.getElementById(`session-${name}`);
        if (!element) return;

        const statusElement = element.querySelector('.session-status');

        if (active) {
            element.classList.add('active');
            statusElement.textContent = 'OPEN';
            statusElement.classList.add('open');
            statusElement.classList.remove('closed');
        } else {
            element.classList.remove('active');
            statusElement.textContent = 'CLOSED';
            statusElement.classList.remove('open');
            statusElement.classList.add('closed');
        }
    }

    // ═══ TIMEFRAME DISPLAY ═══

    renderTimeframes() {
        const grid = document.getElementById('timeframe-grid');
        if (!grid) return;

        const timeframes = ['1m', '5m', '15m', '1H', '4H', 'D'];

        grid.innerHTML = timeframes.map(tf => `
      <div class="timeframe-card" id="tf-${tf}">
        <div class="timeframe-label">${tf}</div>
        <div class="timeframe-trend" id="tf-trend-${tf}">⏳</div>
        <div class="timeframe-strength" id="tf-strength-${tf}">Analyzing...</div>
      </div>
    `).join('');
    }

    updateTimeframeDisplay() {
        if (!this.currentTimeframes) return;

        for (const [tf, data] of Object.entries(this.currentTimeframes)) {
            const card = document.getElementById(`tf-${tf}`);
            const trendElement = document.getElementById(`tf-trend-${tf}`);
            const strengthElement = document.getElementById(`tf-strength-${tf}`);

            if (card && trendElement && strengthElement) {
                // Remove existing classes
                card.classList.remove('bullish', 'bearish');

                // Update trend icon
                let icon = '➡️';
                if (data.trend === 'BULLISH') {
                    icon = '📈';
                    card.classList.add('bullish');
                } else if (data.trend === 'BEARISH') {
                    icon = '📉';
                    card.classList.add('bearish');
                }

                trendElement.textContent = icon;
                strengthElement.textContent = `${data.trend} (${data.strength}%)`;
            }
        }
    }
    updateSentimentUI(sentiment, newsItems) {
        // Update sentiment score
        const sentimentValue = document.getElementById('sentiment-value');
        if (sentimentValue) {
            sentimentValue.textContent = sentiment.toUpperCase();
            sentimentValue.className = 'sentiment-value ' + sentiment.toLowerCase();
        }

        // Update news list
        const newsContainer = document.getElementById('sentiment-news');
        if (newsContainer && newsItems && newsItems.length > 0) {
            newsContainer.innerHTML = newsItems.map(item => `
                <div class="news-item">
                    <div class="news-title">${item.title}</div>
                    <div class="news-source">Source: ${item.source} • ${item.time}</div>
                </div>
            `).join('');
        }
    }
    // ═══ TRADE HISTORY ═══

    saveTrade(signal, risk) {
        const trade = {
            id: Date.now(),
            time: new Date().toLocaleTimeString(),
            type: signal.type,
            entry: signal.entry,
            confidence: signal.confidence,
            stopLoss: risk.stopLoss,
            takeProfit: risk.takeProfit,
            result: 'OPEN' // Default
        };

        this.tradeHistory.unshift(trade); // Add to top
        if (this.tradeHistory.length > 50) this.tradeHistory.pop(); // Keep last 50

        localStorage.setItem('mbm_trade_history_v5', JSON.stringify(this.tradeHistory));
        this.renderHistory();
    }

    renderHistory() {
        const tbody = document.getElementById('trade-history-body');
        if (!tbody) return;

        tbody.innerHTML = this.tradeHistory.map(trade => `
            <tr>
                <td>${trade.time}</td>
                <td style="color: var(--${trade.type === 'BUY' ? 'success' : 'danger'})">
                    <strong>${trade.type}</strong>
                </td>
                <td>$${trade.entry.toFixed(2)}</td>
                <td>${Math.round(trade.confidence)}%</td>
                <td style="color: var(--warning)">${trade.result}</td>
            </tr>
        `).join('');
    }
}

// Global helper for Selenium/External scripts
window.updateRealSentiment = function (sentiment, newsJson) {
    if (window.phantomApp) {
        try {
            const newsItems = typeof newsJson === 'string' ? JSON.parse(newsJson) : newsJson;
            window.phantomApp.updateSentimentUI(sentiment, newsItems);
            return true;
        } catch (e) {
            console.error('Error updating sentiment:', e);
            return false;
        }
    }
    return false;
};

// ═══════════════════════════════════════════════════════════════════════
// APPLICATION INITIALIZATION
// ═══════════════════════════════════════════════════════════════════════

document.addEventListener('DOMContentLoaded', () => {
    // Add a slight delay for visual effect
    const app = new PhantomPioneerApp();

    // Make available globally for debugging
    window.phantomApp = app;

    // Add method to update title
    app.updateTitle = (price) => {
        document.title = `LIVE: $${price.toLocaleString()} | MBM AI`;
    };

    // AUTO-START WEB MODE
    // If no external data (Selenium) arrives within 3 seconds, assume we are on the web and start self-fetching.
    setTimeout(() => {
        if (app.marketData.priceData.length > 0 && Math.abs(app.marketData.currentPrice - 1.0850) < 0.1) {
            // Price is still close to default EURUSD, meaning no external BTC data was injected
            console.log("🚀 No external feed detected. Activating MayorFx Web Mode...");
            app.marketData.enableWebMode();
        }
    }, 3000);

    // Fun console message
    console.log(`
╔═══════════════════════════════════════════════════════════════╗
║                                                               ║
║   ██████╗ ██╗  ██╗ █████╗ ███╗   ██╗████████╗ ██████╗ ███╗   ███╗ ║
║   ██╔══██╗██║  ██║██╔══██╗████╗  ██║╚══██╔══╝██╔═══██╗████╗ ████║ ║
║   ██████╔╝███████║███████║██╔██╗ ██║   ██║   ██║   ██║██╔████╔██║ ║
║   ██╔═══╝ ██╔══██║██╔══██║██║╚██╗██║   ██║   ██║   ██║██║╚██╔╝██║ ║
║   ██║     ██║  ██║██║  ██║██║ ╚████║   ██║   ╚██████╔╝██║ ╚═╝ ██║ ║
║   ╚═╝     ╚═╝  ╚═╝╚═╝  ╚═╝╚═╝  ╚═══╝   ╚═╝    ╚═════╝ ╚═╝     ╚═╝ ║
║                                                               ║
║              PIONEER - AI Forex Observer v1.0                ║
║                    Professional Trading Analysis              ║
║                                                               ║
╚═══════════════════════════════════════════════════════════════╝

🎯 System Status: ONLINE
🔍 AI Engine: ACTIVE
📊 Market Feed: LIVE
⚡ Pattern Recognition: ENABLED
🛡️ Risk Management: ACTIVE

Type 'phantomApp' in console to access the application instance.
    `);
}, 100);
});

// ═══ UTILITY FUNCTIONS ═══

// Format number with commas
function formatNumber(num) {
    return num.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',');
}

// Format price
function formatPrice(price, decimals = 5) {
    return price.toFixed(decimals);
}

// Format percentage
function formatPercent(value) {
    return (value * 100).toFixed(2) + '%';
}

// Generate unique ID
function generateId() {
    return `id-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
}
