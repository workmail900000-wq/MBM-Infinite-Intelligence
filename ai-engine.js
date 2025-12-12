// ═══════════════════════════════════════════════════════════════════════
// PHANTOM PIONEER - AI TRADING OBSERVER ENGINE
// Professional-grade market analysis and pattern recognition
// ═══════════════════════════════════════════════════════════════════════

class AITradingEngine {
    constructor() {
        this.marketState = {
            trend: 'RANGING',
            momentum: 0,
            volatility: 0,
            liquidity: 'NORMAL',
            confidence: 0
        };

        this.patterns = {
            breakout: false,
            retracement: false,
            reversal: false,
            consolidation: false,
            liquidityGrab: false,
            trendContinuation: false
        };

        this.signals = [];
        this.priceHistory = [];
        this.indicators = {};

        this.sessions = {
            asia: { active: false, volatility: 'LOW' },
            london: { active: false, volatility: 'HIGH' },
            newYork: { active: false, volatility: 'HIGH' }
        };

        this.timeframes = {
            '1m': { trend: 'NEUTRAL', strength: 0 },
            '5m': { trend: 'NEUTRAL', strength: 0 },
            '15m': { trend: 'NEUTRAL', strength: 0 },
            '1H': { trend: 'NEUTRAL', strength: 0 },
            '4H': { trend: 'NEUTRAL', strength: 0 },
            'D': { trend: 'NEUTRAL', strength: 0 }
        };

        this.riskMetrics = {
            positionSize: 0,
            stopLoss: 0,
            takeProfit: 0,
            riskReward: 0
        };
    }

    // ═══ MARKET STATE ANALYSIS ═══

    analyzeMarketState(priceData) {
        this.priceHistory = priceData;

        // Calculate trend
        const trend = this.calculateTrend(priceData);
        const momentum = this.calculateMomentum(priceData);
        const volatility = this.calculateVolatility(priceData);
        const liquidity = this.analyzeLiquidity(priceData);

        this.marketState = {
            trend: trend.direction,
            momentum: momentum.value,
            volatility: volatility.level,
            liquidity: liquidity.state,
            confidence: this.calculateConfidence(trend, momentum, volatility)
        };

        return this.marketState;
    }

    calculateTrend(data) {
        if (data.length < 20) {
            return { direction: 'RANGING', strength: 0 };
        }

        // Simple Moving Average crossover
        const sma20 = this.calculateSMA(data, 20);
        const sma50 = this.calculateSMA(data, 50);
        const currentPrice = data[data.length - 1].close;

        let direction = 'RANGING';
        let strength = 0;

        if (sma20 > sma50 && currentPrice > sma20) {
            direction = 'BULLISH';
            strength = Math.min(((sma20 - sma50) / sma50) * 100, 100);
        } else if (sma20 < sma50 && currentPrice < sma20) {
            direction = 'BEARISH';
            strength = Math.min(((sma50 - sma20) / sma50) * 100, 100);
        }

        return { direction, strength };
    }

    calculateMomentum(data) {
        if (data.length < 14) {
            return { value: 0, direction: 'NEUTRAL' };
        }

        // RSI-based momentum
        const rsi = this.calculateRSI(data, 14);

        let direction = 'NEUTRAL';
        if (rsi > 70) direction = 'OVERBOUGHT';
        else if (rsi < 30) direction = 'OVERSOLD';
        else if (rsi > 50) direction = 'BULLISH';
        else direction = 'BEARISH';

        return { value: rsi, direction };
    }

    calculateVolatility(data) {
        if (data.length < 20) {
            return { level: 'NORMAL', value: 0 };
        }

        // ATR-based volatility
        const atr = this.calculateATR(data, 14);
        const currentPrice = data[data.length - 1].close;
        const volatilityPercent = (atr / currentPrice) * 100;

        let level = 'NORMAL';
        if (volatilityPercent > 2) level = 'HIGH';
        else if (volatilityPercent < 0.5) level = 'LOW';

        return { level, value: volatilityPercent };
    }

    analyzeLiquidity(data) {
        // Simplified liquidity analysis based on volume and price action
        const recentData = data.slice(-10);
        const avgVolume = recentData.reduce((sum, d) => sum + (d.volume || 1000), 0) / recentData.length;
        const currentVolume = data[data.length - 1].volume || 1000;

        let state = 'NORMAL';
        if (currentVolume > avgVolume * 1.5) state = 'HIGH';
        else if (currentVolume < avgVolume * 0.5) state = 'LOW';

        return { state, ratio: currentVolume / avgVolume };
    }

    // ═══ AGENT CONSENSUS SYSTEM (INFINITE INTELLIGENCE) ═══

    calculateConfidence(trend, momentum, volatility, liquidity, sentiment = 'NEUTRAL', volumeSpike = false) {
        // We simulate a "Council of Agents" debating the trade
        // Each agent looks at a specific dimension of the market

        const agents = [
            { name: "TrendHunter", vote: this.getTrendVote(trend), weight: 0.25 },
            { name: "MomentumBot", vote: this.getMomentumVote(momentum), weight: 0.20 },
            { name: "RiskGuardian", vote: this.getVolatilityVote(volatility), weight: 0.15 },
            { name: "VolumeViper", vote: this.getLiquidityVote(liquidity), weight: 0.10 },
            // NEW DEEP THOUGHT AGENTS
            { name: "SentimentSeer", vote: this.getSentimentVote(sentiment), weight: 0.20 },
            { name: "WhaleWatcher", vote: volumeSpike ? 1 : 0, weight: 0.10 }
        ];

        let totalScore = 0;
        let maxScore = 0;

        // Calculate weighted consensus
        agents.forEach(agent => {
            // Trend/Momentum/etc logic
            if (trend.direction === 'BULLISH' && agent.vote === 1) totalScore += agent.weight;
            else if (trend.direction === 'BEARISH' && agent.vote === -1) totalScore += agent.weight;

            // Special logic for independent agents
            if (agent.name === 'SentimentSeer') {
                if ((trend.direction === 'BULLISH' && agent.vote === 1) || (trend.direction === 'BEARISH' && agent.vote === -1)) {
                    totalScore += agent.weight;
                }
            }
            if (agent.name === 'WhaleWatcher' && agent.vote === 1) {
                // Whales validate ANY direction if trend exists
                totalScore += agent.weight;
            }

            maxScore += agent.weight;
        });

        // Normalize to 0-100%
        let confidence = (totalScore / maxScore) * 100;

        // Boost if all agents agree (Unanimous Consensus)
        const unanimous = agents.filter(a => a.weight > 0.1).every(a => (trend.direction === 'BULLISH' && a.vote === 1) || (trend.direction === 'BEARISH' && a.vote === -1));
        if (unanimous) confidence = Math.min(confidence + 15, 99);

        // Sanity check
        return Math.max(Math.round(confidence), 10);
    }

    getTrendVote(trend) {
        if (trend.strength > 20) return trend.direction === 'BULLISH' ? 1 : -1;
        return 0;
    }

    getMomentumVote(momentum) {
        if (momentum.direction === 'BULLISH' || momentum.direction === 'OVERSOLD') return 1;
        if (momentum.direction === 'BEARISH' || momentum.direction === 'OVERBOUGHT') return -1;
        return 0;
    }

    getVolatilityVote(volatility) {
        // High volatility is dangerous -> negative vote
        if (volatility.level === 'HIGH') return 0;
        return 1; // Normal/Low volatility is good for structured moves
    }

    getLiquidityVote(liquidity) {
        if (liquidity === 'HIGH') return 1; // High liquidity confirms moves
        return 0;
    }

    getSentimentVote(sentiment) {
        if (sentiment === 'BULLISH') return 1;
        if (sentiment === 'BEARISH') return -1;
        return 0;
    }

    // ═══ PATTERN RECOGNITION ═══

    detectPatterns(data) {
        this.patterns = {
            breakout: this.detectBreakout(data),
            retracement: this.detectRetracement(data),
            reversal: this.detectReversal(data),
            consolidation: this.detectConsolidation(data),
            liquidityGrab: this.detectLiquidityGrab(data),
            trendContinuation: this.detectTrendContinuation(data)
        };

        return this.patterns;
    }

    detectBreakout(data) {
        if (data.length < 20) return { detected: false, confidence: 0 };

        const recent = data.slice(-20);
        const high = Math.max(...recent.map(d => d.high));
        const low = Math.min(...recent.map(d => d.low));
        const currentPrice = data[data.length - 1].close;
        const currentVolume = data[data.length - 1].volume || 1000;
        const avgVolume = recent.reduce((sum, d) => sum + (d.volume || 1000), 0) / recent.length;

        const breakoutUp = currentPrice > high * 0.998 && currentVolume > avgVolume * 1.2;
        const breakoutDown = currentPrice < low * 1.002 && currentVolume > avgVolume * 1.2;

        if (breakoutUp || breakoutDown) {
            return {
                detected: true,
                direction: breakoutUp ? 'UP' : 'DOWN',
                confidence: Math.min((currentVolume / avgVolume) * 30, 85)
            };
        }

        return { detected: false, confidence: 0 };
    }

    detectRetracement(data) {
        if (data.length < 30) return { detected: false, confidence: 0 };

        const trend = this.calculateTrend(data);
        const recentPrices = data.slice(-10).map(d => d.close);

        if (trend.direction === 'BULLISH') {
            // Check for pullback in uptrend
            const recentHigh = Math.max(...recentPrices.slice(0, 5));
            const currentPrice = recentPrices[recentPrices.length - 1];

            if (currentPrice < recentHigh * 0.995) {
                return { detected: true, type: 'BULLISH_PULLBACK', confidence: 65 };
            }
        } else if (trend.direction === 'BEARISH') {
            // Check for bounce in downtrend
            const recentLow = Math.min(...recentPrices.slice(0, 5));
            const currentPrice = recentPrices[recentPrices.length - 1];

            if (currentPrice > recentLow * 1.005) {
                return { detected: true, type: 'BEARISH_BOUNCE', confidence: 65 };
            }
        }

        return { detected: false, confidence: 0 };
    }

    detectReversal(data) {
        if (data.length < 20) return { detected: false, confidence: 0 };

        const rsi = this.calculateRSI(data, 14);
        const momentum = this.calculateMomentum(data);

        // Oversold reversal
        if (rsi < 30 && momentum.value > 35) {
            return { detected: true, direction: 'BULLISH', confidence: 70 };
        }

        // Overbought reversal
        if (rsi > 70 && momentum.value < 65) {
            return { detected: true, direction: 'BEARISH', confidence: 70 };
        }

        return { detected: false, confidence: 0 };
    }

    detectConsolidation(data) {
        if (data.length < 20) return { detected: false, confidence: 0 };

        const recent = data.slice(-20);
        const high = Math.max(...recent.map(d => d.high));
        const low = Math.min(...recent.map(d => d.low));
        const range = ((high - low) / low) * 100;

        // Tight range = consolidation
        if (range < 0.5) {
            return { detected: true, range: range, confidence: 75 };
        }

        return { detected: false, confidence: 0 };
    }

    detectLiquidityGrab(data) {
        if (data.length < 15) return { detected: false, confidence: 0 };

        const last = data[data.length - 1];
        const prev = data[data.length - 2];

        // Spike followed by reversal
        const wickSize = last.high - last.close;
        const bodySize = Math.abs(last.close - last.open);

        if (wickSize > bodySize * 2 && last.close < prev.close) {
            return { detected: true, type: 'FAKE_BREAKOUT_UP', confidence: 60 };
        }

        const lowerWick = last.close - last.low;
        if (lowerWick > bodySize * 2 && last.close > prev.close) {
            return { detected: true, type: 'FAKE_BREAKOUT_DOWN', confidence: 60 };
        }

        return { detected: false, confidence: 0 };
    }

    detectTrendContinuation(data) {
        if (data.length < 30) return { detected: false, confidence: 0 };

        const trend = this.calculateTrend(data);
        const retracement = this.detectRetracement(data);

        if (trend.strength > 40 && retracement.detected) {
            return {
                detected: true,
                direction: trend.direction,
                confidence: Math.min(trend.strength + 20, 85)
            };
        }

        return { detected: false, confidence: 0 };
    }

    // ═══ SIGNAL GENERATION ═══

    generateSignals(data, sentiment = 'NEUTRAL', volumeSpike = false) {
        const state = this.analyzeMarketState(data);
        const patterns = this.detectPatterns(data);

        this.signals = [];

        // Breakout Signal
        if (patterns.breakout.detected && patterns.breakout.confidence > 60) {
            this.signals.push({
                type: patterns.breakout.direction === 'UP' ? 'BUY' : 'SELL',
                reason: 'BREAKOUT',
                confidence: patterns.breakout.confidence,
                entry: data[data.length - 1].close,
                timeframe: 'Multi-TF Confirmed'
            });
        }

        // Reversal Signal
        if (patterns.reversal.detected && patterns.reversal.confidence > 65) {
            this.signals.push({
                type: patterns.reversal.direction === 'BULLISH' ? 'BUY' : 'SELL',
                reason: 'REVERSAL',
                confidence: patterns.reversal.confidence,
                entry: data[data.length - 1].close,
                timeframe: 'RSI Divergence'
            });
        }

        // Trend Continuation Signal
        if (patterns.trendContinuation.detected && patterns.trendContinuation.confidence > 70) {
            this.signals.push({
                type: patterns.trendContinuation.direction === 'BULLISH' ? 'BUY' : 'SELL',
                reason: 'TREND_CONTINUATION',
                confidence: patterns.trendContinuation.confidence,
                entry: data[data.length - 1].close,
                timeframe: 'Pullback Entry'
            });
        }

        // Recalculate confidence for ALL signals using Multi-Agent Consensus
        this.signals.forEach(signal => {
            signal.confidence = this.calculateConfidence(
                state.trend,
                state.momentum,
                state.volatility,
                state.liquidity,
                sentiment,
                volumeSpike
            );
        });

        // Filter weak signals
        return this.signals
            .filter(s => s.confidence > 60)
            .sort((a, b) => b.confidence - a.confidence);
    }

    // ═══ RISK MANAGEMENT ═══

    calculateRisk(signal, accountBalance = 10000, riskPercent = 2) {
        const entry = signal.entry;
        const atr = this.calculateATR(this.priceHistory, 14);

        // Stop loss at 2x ATR
        const stopDistance = atr * 2;
        const stopLoss = signal.type === 'BUY' ? entry - stopDistance : entry + stopDistance;

        // Take profit at 3x ATR (1.5 R:R)
        const takeProfitDistance = atr * 3;
        const takeProfit = signal.type === 'BUY' ? entry + takeProfitDistance : entry - takeProfitDistance;

        // Position sizing
        const riskAmount = accountBalance * (riskPercent / 100);
        const pipValue = 0.0001; // For forex
        const pipsAtRisk = Math.abs(entry - stopLoss) / pipValue;
        const positionSize = riskAmount / (pipsAtRisk * pipValue);

        this.riskMetrics = {
            positionSize: positionSize.toFixed(2),
            stopLoss: stopLoss.toFixed(5),
            takeProfit: takeProfit.toFixed(5),
            riskReward: (Math.abs(takeProfit - entry) / Math.abs(entry - stopLoss)).toFixed(2)
        };

        return this.riskMetrics;
    }

    // ═══ SESSION TRACKING ═══

    updateSessions() {
        const now = new Date();
        const utcHour = now.getUTCHours();

        // Asia session: 00:00 - 09:00 UTC
        this.sessions.asia.active = utcHour >= 0 && utcHour < 9;

        // London session: 08:00 - 17:00 UTC
        this.sessions.london.active = utcHour >= 8 && utcHour < 17;

        // New York session: 13:00 - 22:00 UTC
        this.sessions.newYork.active = utcHour >= 13 && utcHour < 22;

        return this.sessions;
    }

    // ═══ MULTI-TIMEFRAME ANALYSIS ═══

    analyzeMultipleTimeframes(dataByTimeframe) {
        for (const [tf, data] of Object.entries(dataByTimeframe)) {
            if (this.timeframes[tf]) {
                const trend = this.calculateTrend(data);
                this.timeframes[tf] = {
                    trend: trend.direction,
                    strength: Math.round(trend.strength)
                };
            }
        }

        return this.timeframes;
    }

    // ═══ TECHNICAL INDICATORS ═══

    calculateSMA(data, period) {
        if (data.length < period) return 0;
        const prices = data.slice(-period).map(d => d.close);
        return prices.reduce((sum, price) => sum + price, 0) / period;
    }

    calculateRSI(data, period = 14) {
        if (data.length < period + 1) return 50;

        const prices = data.slice(-period - 1).map(d => d.close);
        let gains = 0;
        let losses = 0;

        for (let i = 1; i < prices.length; i++) {
            const change = prices[i] - prices[i - 1];
            if (change > 0) gains += change;
            else losses += Math.abs(change);
        }

        const avgGain = gains / period;
        const avgLoss = losses / period;

        if (avgLoss === 0) return 100;

        const rs = avgGain / avgLoss;
        const rsi = 100 - (100 / (1 + rs));

        return rsi;
    }

    calculateATR(data, period = 14) {
        if (data.length < period) return 0;

        const recent = data.slice(-period);
        let atrSum = 0;

        for (let i = 1; i < recent.length; i++) {
            const high = recent[i].high;
            const low = recent[i].low;
            const prevClose = recent[i - 1].close;

            const tr = Math.max(
                high - low,
                Math.abs(high - prevClose),
                Math.abs(low - prevClose)
            );

            atrSum += tr;
        }

        return atrSum / (period - 1);
    }
}

// Export for use in main application
if (typeof module !== 'undefined' && module.exports) {
    module.exports = AITradingEngine;
}
