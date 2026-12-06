const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const { circuitBreaker } = require('../src/services/circuitBreaker');

describe('Zorvik-AI CircuitBreaker State Machine', () => {
    it('tracks all 11 AI engines and transitions CLOSED -> OPEN -> HALF-OPEN -> CLOSED', () => {
        const expectedProviders = [
            'gemini',
            'groq',
            'cerebras',
            'mistral',
            'openrouter',
            'kilo',
            'opencode',
            'cline',
            'github',
            'sambanova',
            'huggingface',
        ];

        for (const p of expectedProviders) {
            assert.ok(Object.prototype.hasOwnProperty.call(circuitBreaker.providers, p), `Missing provider ${p}`);
            circuitBreaker.recordSuccess(p);
            assert.equal(circuitBreaker.providers[p].status, 'CLOSED');
        }

        // Trip 'kilo' via 429
        circuitBreaker.recordFailure('kilo', 429);
        assert.equal(circuitBreaker.providers.kilo.status, 'OPEN');
        assert.equal(circuitBreaker.isAvailable('kilo'), false);

        // Simulate cooldown elapsed -> HALF-OPEN
        circuitBreaker.providers.kilo.lastFailure = Date.now() - 61000;
        assert.equal(circuitBreaker.isAvailable('kilo'), true);
        assert.equal(circuitBreaker.providers.kilo.status, 'HALF-OPEN');

        // Recovery -> CLOSED
        circuitBreaker.recordSuccess('kilo');
        assert.equal(circuitBreaker.providers.kilo.status, 'CLOSED');
        assert.equal(circuitBreaker.providers.kilo.failureCount, 0);
    });
});
