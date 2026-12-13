const assert = require('node:assert/strict');
const { describe, it, beforeEach } = require('node:test');

// Lightweight globals for browser scripts running under Node
global.window = global;
global.localStorage = {
    store: new Map(),
    getItem(k) { return this.store.has(k) ? this.store.get(k) : null; },
    setItem(k, v) { this.store.set(k, String(v)); }
};

require('../snake.js');
require('../ai.js');

const scheme = { primary: '#00f0ff', secondary: '#0066aa', glow: '#00f0ff' };

describe('CyberSnake entity mechanics', () => {
    let snake;

    beforeEach(() => {
        snake = new global.CyberSnake('p1', 'TESTER', scheme, 18, 18, { x: 1, y: 0 });
    });

    it('prevents 180-degree instant reversal in direction queue', () => {
        snake.setDirection(-1, 0);
        assert.equal(snake.dirQueue.length, 0);

        snake.setDirection(0, -1);
        snake.setDirection(0, 1); // Opposite of queued UP
        assert.equal(snake.dirQueue.length, 1);
        assert.deepEqual(snake.dirQueue[0], { x: 0, y: -1 });
    });

    it('wraps Aegis Barricade nodes strictly within 36x36 bounds', () => {
        const edgeSnake = new global.CyberSnake('p1', 'EDGE', scheme, 35, 0, { x: 1, y: 0 });
        const nodes = edgeSnake.triggerAegisBarricade({ gridWidth: 36, gridHeight: 36 });
        assert.equal(nodes.length, 3);
        for (const n of nodes) {
            assert.ok(n.x >= 0 && n.x < 36, `x out of bounds: ${n.x}`);
            assert.ok(n.y >= 0 && n.y < 36, `y out of bounds: ${n.y}`);
        }
    });

    it('displaces laterally within 36x36 and syncs gridX/gridY on Glitch Shield trigger', () => {
        snake.spawnShieldTimer = 0;
        const triggered = snake.triggerPhaseMirage();
        assert.equal(triggered, true);
        assert.ok(snake.glitchShieldTimer > 0);

        const dmgResult = snake.takeDamage(30);
        assert.equal(dmgResult, false);
        assert.equal(snake.glitchShieldTimer, 0);
        assert.equal(snake.gridX, snake.body[0].x);
        assert.equal(snake.gridY, snake.body[0].y);
        for (const seg of snake.body) {
            assert.ok(seg.x >= 0 && seg.x < 36);
            assert.ok(seg.y >= 0 && seg.y < 36);
        }
    });

    it('executes two-phase Chrono Anchor drop and rewind recall', () => {
        snake.boostEnergy = 20;
        const drop = snake.triggerChronoAnchor();
        assert.equal(drop.action, 'drop');
        assert.equal(snake.chronoAnchor.x, 18);

        snake.gridX = 5;
        snake.gridY = 5;
        snake.body[0].x = 5;
        snake.body[0].y = 5;

        const recall = snake.triggerChronoAnchor();
        assert.equal(recall.action, 'recall');
        assert.equal(snake.gridX, 18);
        assert.equal(snake.gridY, 18);
        assert.equal(snake.boostEnergy, 55);
    });
});

describe('Cyber bot tactical targeting & flood-fill', () => {
    it('ignores cloaked snakes and targets holographic decoys ahead', () => {
        const bot = new global.CyberSnake('bot1', 'VIPER', scheme, 10, 10, { x: 1, y: 0 }, true);
        const cloakedPlayer = new global.CyberSnake('p1', 'GHOST', scheme, 15, 10, { x: 1, y: 0 });
        cloakedPlayer.cloakTimer = 4.0;

        const shots = [];
        global.window.game = { projectiles: shots };

        // Run multiple evaluations: cloaked snake must never draw plasma fire
        for (let i = 0; i < 40; i++) {
            bot.ammo = 5;
            bot.ammoCooldown = 0;
            global.cyberAi.think(bot, [bot, cloakedPlayer], [{ x: 20, y: 10, type: 'normal' }], [], 36, 36, {
                mines: [],
                barricades: [],
                decoys: []
            });
        }
        assert.equal(shots.length, 0);
        assert.equal(global.cyberAi.isTargetAhead(bot, 10, 10, 15, 10), true);
        assert.equal(global.cyberAi.isTargetAhead(bot, 10, 10, 10, 15), false);
    });

    it('respects obstacle barriers in floodFillCount', () => {
        const blocked = new Set(['1,0', '0,1']);
        const open = global.cyberAi.floodFillCount(0, 0, blocked, 10, 10, 20);
        assert.equal(open, 1);
    });
});
