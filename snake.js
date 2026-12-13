// Cyber Snake Entity with Smooth Rendering, Turbo Boost, & Powerup States

class CyberSnake {
    constructor(id, name, colorScheme, startX, startY, startDir, isAi = false) {
        this.id = id;
        this.name = name;
        this.colorScheme = colorScheme; // { primary: '#00f0ff', secondary: '#0088cc', glow: '#00f0ff' }
        this.isAi = isAi;
        this.isAlive = true;

        this.gridX = startX;
        this.gridY = startY;
        this.dir = { ...startDir };
        this.nextDir = { ...startDir };
        this.dirQueue = [];

        // Body segments: array of { x, y, pixelX, pixelY }
        this.body = [];
        this.initialLength = 4;
        for (let i = 0; i < this.initialLength; i++) {
            this.body.push({
                x: startX - startDir.x * i,
                y: startY - startDir.y * i,
                pixelX: (startX - startDir.x * i) * 20 + 10,
                pixelY: (startY - startDir.y * i) * 20 + 10
            });
        }

        // Stats & Mechanics
        this.score = 0;
        this.kills = 0;
        this.boostEnergy = 100; // 0 - 100%
        this.isBoosting = false;
        this.phaseShiftTimer = 0; // seconds
        this.empShieldTimer = 0;
        this.multiplierTimer = 0;
        this.spawnShieldTimer = 2.5; // brief invulnerability at start

        // Combat & Weaponry
        this.ammo = 5;
        this.maxAmmo = 5;
        this.ammoCooldown = 0;
        this.isBoss = false;
        this.bossHealth = 100;
        this.maxBossHealth = 100;

        // Tactical Secondary: Deployable Proximity Cyber Mines & Wormholes
        this.mines = 3;
        this.maxMines = 3;
        this.mineCooldown = 0;
        this.portalCooldown = 0;

        // Cyber Forge Cosmetics & Tactical Mechanics
        this.headModel = 'apex'; // 'apex', 'mecha', 'skull', 'lightcycle'
        this.trailStyle = 'ribbon'; // 'ribbon', 'matrix', 'plasma', 'hyperwave'
        this.isDrifting = false;

        // Tactical Kinetic Parry & Temporal Matrix Overclock
        this.parryTimer = 0;        // active parry defense window (0.55s)
        this.parryCooldown = 0;     // cooldown timer between parries
        this.parrySuccessCount = 0;
        this.mineChainCount = 0;
        this.warpOverdriveTimer = 0;
        this.warpOverdriveCount = 0;
        this.railgunShotCount = 0;
        this.naniteTimer = 0;
        this.nanitePulseTimer = 0;
        this.naniteCooldown = 0;
        this.naniteRepairCount = 0;
        this.overshield = false;
        this.pulseNovaCooldown = 0;
        this.pulseNovaCount = 0;
        this.vortexTimer = 0;
        this.vortexCooldown = 0;
        this.vortexSiphonCount = 0;
        this.cloakTimer = 0;
        this.cloakCooldown = 0;
        this.cloakCount = 0;
        this.chronoDashCooldown = 0;
        this.chronoDashCount = 0;
        this.teslaChainCooldown = 0;
        this.teslaChainCount = 0;
        this.cryoFieldTimer = 0;
        this.cryoFieldCooldown = 0;
        this.cryoFieldCount = 0;
        this.photonBarrageCooldown = 0;
        this.photonBarrageCount = 0;
        this.orbitalSatellitesActive = false;
        this.orbitalSatellitesTimer = 0;
        this.orbitalSatellitesCooldown = 0;
        this.orbitalSatellitesCount = 0;
        this.holoDecoyCooldown = 0;
        this.holoDecoyCount = 0;
        this.orbitalStrikeCooldown = 0;
        this.orbitalStrikeCount = 0;
        this.chronoAnchor = null;
        this.chronoAnchorCooldown = 0;
        this.chronoAnchorCount = 0;
        this.mineClusterCooldown = 0;
        this.mineClusterCount = 0;
        this.sonicWaveCooldown = 0;
        this.sonicWaveCount = 0;
        this.tachyonAfterburnerTimer = 0;
        this.tachyonAfterburnerCooldown = 0;
        this.tachyonAfterburnerCount = 0;
        this.barricadeCooldown = 0;
        this.barricadeCount = 0;
        this.magnetTimer = 0;
        this.magnetCooldown = 0;
        this.magnetCount = 0;
        this.glitchShieldTimer = 0;
        this.glitchShieldCooldown = 0;
        this.glitchCount = 0;
        this.solarCleanserCooldown = 0;
        this.solarCleanserCount = 0;
        this.overclockEnergy = 100; // 0 - 100%
        this.isOverclocked = false;
        this.sssAura = false;

        // Movement Timing
        this.baseMoveInterval = 0.11; // base seconds per grid step
        this.moveTimer = 0;
    }

    triggerParry() {
        if (this.parryCooldown > 0 || !this.isAlive || this.body.length === 0) return false;
        this.parryTimer = 0.55;
        this.parryCooldown = 2.2;
        if (window.cyberAudio) window.cyberAudio.playParry();
        if (window.particleEngine) {
            window.particleEngine.addText('PARRY READY', this.body[0].pixelX, this.body[0].pixelY - 22, '#00f0ff', 13);
        }
        return true;
    }

    triggerNanites() {
        if (this.naniteCooldown > 0 || !this.isAlive || this.body.length === 0) return false;
        this.naniteTimer = 8.0;
        this.naniteCooldown = 14.0;
        this.overshield = true;
        if (window.cyberAudio) {
            window.cyberAudio.playNaniteRepair();
            if (this.id === 'player1') window.cyberAudio.announce('Nanite repair drone swarm deployed', true);
        }
        if (window.particleEngine) {
            window.particleEngine.spawnNaniteWeld(this.body[0].pixelX, this.body[0].pixelY);
            window.particleEngine.addText('⚡ NANITE DRONES ONLINE!', this.body[0].pixelX, this.body[0].pixelY - 24, '#39ff14', 16);
        }
        return true;
    }

    triggerPulseNova() {
        if (this.pulseNovaCooldown > 0 || !this.isAlive || this.body.length === 0) return false;
        this.pulseNovaCooldown = 6.0;
        this.pulseNovaCount = (this.pulseNovaCount || 0) + 1;
        this.score += 150;

        if (window.cyberAudio) {
            window.cyberAudio.playPulseNova();
            if (this.id === 'player1') window.cyberAudio.announce('Kinetic pulse nova discharged', true);
        }
        if (window.particleEngine) {
            window.particleEngine.spawnPulseNova(this.body[0].pixelX, this.body[0].pixelY);
        }
        return true;
    }

    triggerVortexSiphon() {
        if (this.vortexCooldown > 0 || !this.isAlive || this.body.length === 0) return false;
        this.vortexTimer = 5.0;
        this.vortexCooldown = 11.0;
        this.vortexSiphonCount = (this.vortexSiphonCount || 0) + 1;
        this.score += 200;

        if (window.cyberAudio) {
            window.cyberAudio.playVortexSiphon();
            if (this.id === 'player1') window.cyberAudio.announce('Quantum vortex gravitational siphon active', true);
        }
        if (window.particleEngine) {
            window.particleEngine.spawnVortexSiphonActivation(this.body[0].pixelX, this.body[0].pixelY);
            window.particleEngine.addText('🌀 VORTEX SIPHON ENGAGED!', this.body[0].pixelX, this.body[0].pixelY - 24, '#00f0ff', 18);
        }
        return true;
    }

    triggerThermalCloak() {
        if (this.cloakCooldown > 0 || !this.isAlive || this.body.length === 0) return false;
        this.cloakTimer = 4.5;
        this.cloakCooldown = 10.0;
        this.cloakCount = (this.cloakCount || 0) + 1;
        this.score += 150;

        if (window.cyberAudio) {
            window.cyberAudio.playThermalCloak();
            if (this.id === 'player1') window.cyberAudio.announce('Optical thermal stealth cloak activated', true);
        }
        if (window.particleEngine) {
            window.particleEngine.spawnCloakDistortion(this.body[0].pixelX, this.body[0].pixelY);
            window.particleEngine.addText('👤 THERMAL CLOAK ACTIVE!', this.body[0].pixelX, this.body[0].pixelY - 24, '#a855f7', 18);
        }
        return true;
    }

    triggerChronoDash() {
        if (this.chronoDashCooldown > 0 || !this.isAlive || this.body.length === 0) return false;
        this.chronoDashCooldown = 5.0;
        this.chronoDashCount = (this.chronoDashCount || 0) + 1;
        this.score += 120;

        if (window.cyberAudio) {
            window.cyberAudio.playChronoDash();
            if (this.id === 'player1') window.cyberAudio.announce('Chrono phase dash executed', true);
        }
        if (window.particleEngine) {
            window.particleEngine.spawnChronoDashAfterimage(this.body, this.colorScheme.glow);
            window.particleEngine.addText('⚡ CHRONO DASH!', this.body[0].pixelX, this.body[0].pixelY - 24, '#ffe600', 18);
        }
        return true;
    }

    triggerTeslaChain() {
        if (this.teslaChainCooldown > 0 || !this.isAlive || this.body.length === 0) return false;
        this.teslaChainCooldown = 6.5;
        this.teslaChainCount = (this.teslaChainCount || 0) + 1;
        this.score += 180;

        if (window.cyberAudio) {
            window.cyberAudio.playTeslaDischarge();
            if (this.id === 'player1') window.cyberAudio.announce('Tesla arc lightning chain discharged', true);
        }
        if (window.particleEngine) {
            window.particleEngine.spawnTeslaNova(this.body[0].pixelX, this.body[0].pixelY);
            window.particleEngine.addText('⚡ TESLA ARC CHAIN! +180', this.body[0].pixelX, this.body[0].pixelY - 24, '#00f0ff', 18);
        }
        return true;
    }

    triggerCryoField() {
        if (this.cryoFieldCooldown > 0 || !this.isAlive || this.body.length === 0) return false;
        this.cryoFieldTimer = 4.0;
        this.cryoFieldCooldown = 8.5;
        this.cryoFieldCount = (this.cryoFieldCount || 0) + 1;
        this.score += 160;

        if (window.cyberAudio) {
            window.cyberAudio.playCryoFreeze();
            if (this.id === 'player1') window.cyberAudio.announce('Cryogenic sub-zero freeze field engaged', true);
        }
        if (window.particleEngine) {
            window.particleEngine.spawnCryoFrostBurst(this.body[0].pixelX, this.body[0].pixelY);
            window.particleEngine.addText('❄️ CRYO FREEZE! +160', this.body[0].pixelX, this.body[0].pixelY - 24, '#7dd3fc', 18);
        }
        return true;
    }

    shootPhotonBarrage() {
        if (this.ammo < 3 || this.photonBarrageCooldown > 0 || !this.isAlive || this.body.length === 0) return null;
        this.ammo -= 3;
        this.photonBarrageCooldown = 4.5;
        this.photonBarrageCount = (this.photonBarrageCount || 0) + 1;
        this.score += 150;

        if (window.cyberAudio) {
            window.cyberAudio.playPhotonBarrage();
            if (this.id === 'player1') window.cyberAudio.announce('Tri-directional photon barrage discharged', true);
        }
        if (window.particleEngine) {
            window.particleEngine.spawnPhotonBarrageMuzzle(this.body[0].pixelX, this.body[0].pixelY);
            window.particleEngine.addText('💥 PHOTON BARRAGE!', this.body[0].pixelX, this.body[0].pixelY - 24, '#f43f5e', 18);
        }

        const hx = this.body[0].pixelX;
        const hy = this.body[0].pixelY;
        const baseAngle = Math.atan2(this.dir.y, this.dir.x);
        const spreadAngles = [-0.32, 0, 0.32]; // 3-way fan spread
        const speed = 16;

        return spreadAngles.map(offset => {
            const angle = baseAngle + offset;
            return {
                x: hx,
                y: hy,
                vx: Math.cos(angle) * speed,
                vy: Math.sin(angle) * speed,
                color: '#f43f5e',
                owner: this,
                isPhoton: true,
                life: 1.3
            };
        });
    }

    triggerOrbitalSatellites() {
        if (this.orbitalSatellitesCooldown > 0 || !this.isAlive || this.body.length === 0) return false;
        this.orbitalSatellitesTimer = 5.0;
        this.orbitalSatellitesCooldown = 10.0;
        this.orbitalSatellitesActive = true;
        this.orbitalSatellitesCount = (this.orbitalSatellitesCount || 0) + 1;
        this.score += 175;

        if (window.cyberAudio) {
            window.cyberAudio.playOrbitalSatellites();
            if (this.id === 'player1') window.cyberAudio.announce('Plasma orbital defense satellites deployed', true);
        }
        if (window.particleEngine) {
            window.particleEngine.spawnOrbitalSatellitesActivation(this.body[0].pixelX, this.body[0].pixelY);
            window.particleEngine.addText('🛰️ SATELLITE INTERCEPT GRID! +175', this.body[0].pixelX, this.body[0].pixelY - 24, '#38bdf8', 18);
        }
        return true;
    }

    deployHoloDecoy() {
        if (this.holoDecoyCooldown > 0 || !this.isAlive || this.body.length === 0) return null;
        this.holoDecoyCooldown = 9.0;
        this.holoDecoyCount = (this.holoDecoyCount || 0) + 1;
        this.score += 120;

        if (window.cyberAudio) {
            window.cyberAudio.playHoloDecoy();
            if (this.id === 'player1') window.cyberAudio.announce('Holographic decoy deployed', true);
        }
        if (window.particleEngine) {
            window.particleEngine.spawnHoloGlitch(this.body[0].pixelX, this.body[0].pixelY);
            window.particleEngine.addText('👥 MIRAGE DECOY! +120', this.body[0].pixelX, this.body[0].pixelY - 24, '#00f0ff', 18);
        }

        const head = this.body[0];
        const decoySegments = [];
        for (let i = 0; i < Math.min(this.body.length, 5); i++) {
            decoySegments.push({
                x: this.body[i].x,
                y: this.body[i].y,
                pixelX: this.body[i].pixelX,
                pixelY: this.body[i].pixelY
            });
        }

        return {
            x: head.x,
            y: head.y,
            pixelX: head.pixelX,
            pixelY: head.pixelY,
            dir: { ...this.dir },
            owner: this,
            body: decoySegments,
            life: 5.5,
            maxLife: 5.5,
            moveTimer: 0,
            color: '#00f0ff'
        };
    }

    triggerOrbitalStrike(cellSize = 20, gridWidth = 36, gridHeight = 36) {
        if (this.orbitalStrikeCooldown > 0 || !this.isAlive || this.body.length === 0) return null;
        this.orbitalStrikeCooldown = 11.0;
        this.orbitalStrikeCount = (this.orbitalStrikeCount || 0) + 1;
        this.score += 150;

        const head = this.body[0];
        const targetGridX = (head.x + this.dir.x * 6 + gridWidth * 10) % gridWidth;
        const targetGridY = (head.y + this.dir.y * 6 + gridHeight * 10) % gridHeight;
        const pixelX = targetGridX * cellSize + cellSize / 2;
        const pixelY = targetGridY * cellSize + cellSize / 2;

        if (window.cyberAudio) {
            window.cyberAudio.playOrbitalStrikeTarget();
            if (this.id === 'player1') window.cyberAudio.announce('Orbital laser bombardment locked', true);
        }

        return {
            targetX: targetGridX,
            targetY: targetGridY,
            pixelX: pixelX,
            pixelY: pixelY,
            lockTimer: 0.85,
            hasFired: false,
            beamLife: 0.45,
            maxBeamLife: 0.45,
            owner: this,
            radius: cellSize * 2.8,
            color: '#ffe600'
        };
    }

    triggerChronoAnchor() {
        if (!this.isAlive || this.body.length === 0) return null;

        if (this.chronoAnchor) {
            const anchor = this.chronoAnchor;
            const startX = this.body[0].pixelX;
            const startY = this.body[0].pixelY;

            const headX = anchor.x;
            const headY = anchor.y;
            this.gridX = headX;
            this.gridY = headY;
            this.dir = { ...anchor.dir };
            this.dirQueue = [];

            for (let i = 0; i < this.body.length; i++) {
                const segX = (headX - this.dir.x * i + 3600) % 36;
                const segY = (headY - this.dir.y * i + 3600) % 36;
                this.body[i] = {
                    x: segX,
                    y: segY,
                    pixelX: segX * 20 + 10,
                    pixelY: segY * 20 + 10
                };
            }

            this.boostEnergy = Math.min(100, this.boostEnergy + 35);
            this.phaseShiftTimer = Math.max(this.phaseShiftTimer, 1.8);
            this.chronoAnchor = null;
            this.chronoAnchorCooldown = 12.0;
            this.chronoAnchorCount = (this.chronoAnchorCount || 0) + 1;
            this.score += 180;

            if (window.cyberAudio) {
                window.cyberAudio.playChronoAnchorRecall();
                if (this.id === 'player1') window.cyberAudio.announce('Chrono rewind executed', true);
            }

            return {
                action: 'recall',
                startX: startX,
                startY: startY,
                endX: anchor.pixelX,
                endY: anchor.pixelY,
                anchor: anchor
            };
        }

        if (this.chronoAnchorCooldown > 0) return null;

        const head = this.body[0];
        this.chronoAnchor = {
            x: head.x,
            y: head.y,
            pixelX: head.pixelX,
            pixelY: head.pixelY,
            dir: { ...this.dir },
            life: 8.0,
            maxLife: 8.0,
            pulse: 0
        };

        if (window.cyberAudio) {
            window.cyberAudio.playChronoAnchorDrop();
            if (this.id === 'player1') window.cyberAudio.announce('Chrono anchor planted', true);
        }

        return {
            action: 'drop',
            anchor: this.chronoAnchor
        };
    }

    setOverclock(active) {
        if (active && this.overclockEnergy > 10 && this.isAlive) {
            if (!this.isOverclocked && window.cyberAudio) {
                window.cyberAudio.playSlowMo();
                window.cyberAudio.announce('Temporal overclock engaged', true);
            }
            this.isOverclocked = true;
        } else {
            this.isOverclocked = false;
        }
    }

    setDrifting(drifting) {
        this.isDrifting = drifting;
    }

    deployMine() {
        if (this.mines <= 0 || this.mineCooldown > 0 || !this.isAlive || this.body.length === 0) return null;
        this.mines--;
        this.mineCooldown = 0.8;
        if (window.cyberAudio) window.cyberAudio.playMineArm();

        const tail = this.body[this.body.length - 1];
        return {
            gridX: tail.x,
            gridY: tail.y,
            pixelX: tail.pixelX,
            pixelY: tail.pixelY,
            owner: this,
            armTimer: 0.6,
            isArmed: false,
            life: 25,
            radius: 14
        };
    }

    deployMineCluster() {
        if (this.mineClusterCooldown > 0 || !this.isAlive || this.body.length === 0) return null;
        this.mineClusterCooldown = 10.0;
        this.mineClusterCount = (this.mineClusterCount || 0) + 1;
        this.score += 160;

        if (window.cyberAudio) {
            window.cyberAudio.playClusterMineDrop();
            if (this.id === 'player1') window.cyberAudio.announce('Pulse cluster deployed', true);
        }

        const tail = this.body[this.body.length - 1];
        const perpX = -this.dir.y;
        const perpY = this.dir.x;

        const cluster = [
            {
                gridX: tail.x,
                gridY: tail.y,
                pixelX: tail.pixelX,
                pixelY: tail.pixelY,
                owner: this,
                armTimer: 0.45,
                isArmed: false,
                isCluster: true,
                clusterColor: '#c084fc',
                life: 22,
                radius: 16
            },
            {
                gridX: (tail.x + perpX + 36) % 36,
                gridY: (tail.y + perpY + 36) % 36,
                pixelX: tail.pixelX + perpX * 18,
                pixelY: tail.pixelY + perpY * 18,
                owner: this,
                armTimer: 0.55,
                isArmed: false,
                isCluster: true,
                clusterColor: '#c084fc',
                life: 22,
                radius: 16
            },
            {
                gridX: (tail.x - perpX + 36) % 36,
                gridY: (tail.y - perpY + 36) % 36,
                pixelX: tail.pixelX - perpX * 18,
                pixelY: tail.pixelY - perpY * 18,
                owner: this,
                armTimer: 0.65,
                isArmed: false,
                isCluster: true,
                clusterColor: '#c084fc',
                life: 22,
                radius: 16
            }
        ];

        if (window.particleEngine) {
            window.particleEngine.addText('💣 EMP CLUSTER! +160', tail.pixelX, tail.pixelY - 20, '#c084fc', 18);
        }

        return cluster;
    }

    triggerSonicWave() {
        if (this.sonicWaveCooldown > 0 || !this.isAlive || this.body.length === 0) return null;
        this.sonicWaveCooldown = 9.0;
        this.sonicWaveCount = (this.sonicWaveCount || 0) + 1;
        this.score += 175;

        const head = this.body[0];
        if (window.cyberAudio) {
            window.cyberAudio.playSonicConcussion();
            if (this.id === 'player1') window.cyberAudio.announce('Sonic concussion wave emitted', true);
        }

        if (window.particleEngine) {
            window.particleEngine.spawnSonicCone(head.pixelX, head.pixelY, this.dir);
            window.particleEngine.addText('🔊 SONIC BLAST! +175', head.pixelX, head.pixelY - 24, '#f97316', 18);
        }

        return {
            x: head.pixelX,
            y: head.pixelY,
            dir: { ...this.dir },
            owner: this,
            range: 120,
            coneAngle: Math.PI * 0.45
        };
    }

    triggerTachyonAfterburner() {
        if (this.tachyonAfterburnerCooldown > 0 || !this.isAlive || this.body.length === 0) return false;
        this.tachyonAfterburnerTimer = 3.5;
        this.tachyonAfterburnerCooldown = 11.0;
        this.tachyonAfterburnerCount = (this.tachyonAfterburnerCount || 0) + 1;
        this.score += 180;
        this.boostEnergy = Math.min(100, this.boostEnergy + 50);

        const head = this.body[0];
        if (window.cyberAudio) {
            window.cyberAudio.playTachyonAfterburner();
            if (this.id === 'player1') window.cyberAudio.announce('Tachyon afterburner ignited', true);
        }

        if (window.particleEngine) {
            window.particleEngine.spawnTachyonIgnition(head.pixelX, head.pixelY);
            window.particleEngine.addText('🔥 TACHYON IGNITION! +180', head.pixelX, head.pixelY - 24, '#ef4444', 18);
        }

        return true;
    }

    triggerSolarCleanser() {
        if (this.solarCleanserCooldown > 0 || !this.isAlive || this.body.length === 0) return false;
        this.solarCleanserCooldown = 16.0;
        this.solarCleanserCount = (this.solarCleanserCount || 0) + 1;
        this.score += 250;

        const head = this.body[0];
        if (window.cyberAudio) {
            window.cyberAudio.playSolarFlareCleanser();
            if (this.id === 'player1') window.cyberAudio.announce('Solar radiation sweep unleashed', true);
        }

        if (window.particleEngine) {
            window.particleEngine.spawnSolarCorona(head.pixelX, head.pixelY);
            window.particleEngine.addText('☀️ ORBITAL SOLAR FLARE! +250', head.pixelX, head.pixelY - 24, '#f59e0b', 18);
        }

        return true;
    }

    triggerPhaseMirage() {
        if (this.glitchShieldCooldown > 0 || !this.isAlive || this.body.length === 0) return false;
        this.glitchShieldTimer = 4.5;
        this.glitchShieldCooldown = 14.0;
        this.glitchCount = (this.glitchCount || 0) + 1;
        this.score += 210;

        const head = this.body[0];
        if (window.cyberAudio) {
            window.cyberAudio.playGlitchShield();
            if (this.id === 'player1') window.cyberAudio.announce('Phase mirage matrix armed', true);
        }

        if (window.particleEngine) {
            window.particleEngine.spawnGlitchMatrix(head.pixelX, head.pixelY);
            window.particleEngine.addText('⚡ PHASE MIRAGE ARMED! +210', head.pixelX, head.pixelY - 24, '#ec4899', 18);
        }

        return true;
    }

    triggerMagnetoCollector() {
        if (this.magnetCooldown > 0 || !this.isAlive || this.body.length === 0) return false;
        this.magnetTimer = 6.0;
        this.magnetCooldown = 13.0;
        this.magnetCount = (this.magnetCount || 0) + 1;
        this.score += 200;

        const head = this.body[0];
        if (window.cyberAudio) {
            window.cyberAudio.playMagnetoPulse();
            if (this.id === 'player1') window.cyberAudio.announce('Graviton vacuum engaged', true);
        }

        if (window.particleEngine) {
            window.particleEngine.spawnMagnetoFlux(head.pixelX, head.pixelY);
            window.particleEngine.addText('🧲 GRAVITON SINGULARITY! +200', head.pixelX, head.pixelY - 24, '#a855f7', 18);
        }

        return true;
    }

    triggerAegisBarricade(game) {
        if (this.barricadeCooldown > 0 || !this.isAlive || this.body.length === 0) return null;
        this.barricadeCooldown = 12.0;
        this.barricadeCount = (this.barricadeCount || 0) + 1;
        this.score += 190;

        const tail = this.body[this.body.length - 1];
        const prev = this.body.length > 1 ? this.body[this.body.length - 2] : null;
        let dx = prev ? tail.x - prev.x : -this.dir.x;
        let dy = prev ? tail.y - prev.y : -this.dir.y;
        if (dx === 0 && dy === 0) { dx = -this.dir.x; dy = -this.dir.y; }

        const perpX = -dy;
        const perpY = dx;
        const cols = game && game.gridWidth ? game.gridWidth : 36;
        const rows = game && game.gridHeight ? game.gridHeight : 36;
        const wrap = (val, max) => ((val % max) + max) % max;

        const nodes = [
            { x: wrap(tail.x + dx, cols), y: wrap(tail.y + dy, rows) },
            { x: wrap(tail.x + dx + perpX, cols), y: wrap(tail.y + dy + perpY, rows) },
            { x: wrap(tail.x + dx - perpX, cols), y: wrap(tail.y + dy - perpY, rows) }
        ];

        if (window.cyberAudio) {
            window.cyberAudio.playAegisBarricade();
            if (this.id === 'player1') window.cyberAudio.announce('Aegis barricade deployed', true);
        }

        if (window.particleEngine) {
            for (const n of nodes) {
                window.particleEngine.spawnAegisDeploy(n.x * 20 + 10, n.y * 20 + 10);
            }
            window.particleEngine.addText('🛡️ AEGIS FORCEFIELD! +190', tail.pixelX, tail.pixelY - 24, '#06b6d4', 18);
        }

        return nodes;
    }

    shootPlasma() {
        if (this.ammo <= 0 || this.ammoCooldown > 0 || !this.isAlive) return null;
        this.ammo--;
        this.ammoCooldown = 0.22;
        if (window.cyberAudio) window.cyberAudio.playLaser();
        
        return {
            x: this.body[0].pixelX,
            y: this.body[0].pixelY,
            vx: this.dir.x * 12,
            vy: this.dir.y * 12,
            color: this.colorScheme.glow,
            owner: this,
            life: 1.2
        };
    }

    shootRailgun() {
        if (this.ammo < 2 || this.ammoCooldown > 0 || !this.isAlive || this.body.length === 0) return null;
        this.ammo -= 2;
        this.ammoCooldown = 0.55;
        this.railgunShotCount = (this.railgunShotCount || 0) + 1;
        if (window.cyberAudio) {
            window.cyberAudio.playRailgunFire();
            if (this.id === 'player1') window.cyberAudio.announce('Railgun discharged', true);
        }

        return {
            x: this.body[0].pixelX,
            y: this.body[0].pixelY,
            vx: this.dir.x * 22,
            vy: this.dir.y * 22,
            color: '#ffe600',
            owner: this,
            isRailgun: true,
            pierceLimit: 5,
            pierceCount: 0,
            hitSnakes: new Set(),
            life: 1.6
        };
    }

    takeDamage(amount = 25) {
        if (this.glitchShieldTimer > 0 && this.body.length > 0) {
            this.glitchShieldTimer = 0;
            this.spawnShieldTimer = 1.2;
            const perpX = -this.dir.y * 2;
            const perpY = this.dir.x * 2;
            for (const seg of this.body) {
                seg.x = ((seg.x + perpX) % 36 + 36) % 36;
                seg.y = ((seg.y + perpY) % 36 + 36) % 36;
                seg.pixelX = seg.x * 20 + 10;
                seg.pixelY = seg.y * 20 + 10;
            }
            this.gridX = this.body[0].x;
            this.gridY = this.body[0].y;
            if (window.cyberAudio) window.cyberAudio.playGlitchDisplacement();
            if (window.particleEngine) {
                window.particleEngine.spawnGlitchDisplacement(this.body[0].pixelX, this.body[0].pixelY);
                window.particleEngine.addText('⚡ QUANTUM DISPLACEMENT!', this.body[0].pixelX, this.body[0].pixelY - 28, '#ec4899', 18);
            }
            return false;
        }
        if (this.spawnShieldTimer > 0 || this.empShieldTimer > 0) return false;
        if (window.cyberAudio) window.cyberAudio.playPlasmaHit();

        if (this.isBoss) {
            this.bossHealth -= amount;
            if (this.bossHealth <= 0) {
                this.kill();
                return 'destroyed';
            }
            return 'damaged';
        } else {
            // Shear 2 tail segments off
            if (this.body.length > 3) {
                const sheared = this.body.splice(this.body.length - 2, 2);
                return sheared;
            } else {
                this.kill();
                return 'destroyed';
            }
        }
    }

    setDirection(dx, dy) {
        // Prevent 180-degree instant reversal into own neck
        const lastDir = this.dirQueue.length > 0 ? this.dirQueue[this.dirQueue.length - 1] : this.dir;
        if (dx === -lastDir.x && dy === -lastDir.y) return;
        if (dx === lastDir.x && dy === lastDir.y) return;

        if (this.dirQueue.length < 2) {
            this.dirQueue.push({ x: dx, y: dy });
        }
    }

    setBoosting(boosting) {
        if (boosting && this.boostEnergy > 10) {
            this.isBoosting = true;
        } else {
            this.isBoosting = false;
        }
    }

    update(dt, gridWidth, gridHeight, onMoveStep) {
        if (!this.isAlive) return;

        // Timers
        if (this.phaseShiftTimer > 0) this.phaseShiftTimer -= dt;
        if (this.empShieldTimer > 0) this.empShieldTimer -= dt;
        if (this.multiplierTimer > 0) this.multiplierTimer -= dt;
        if (this.spawnShieldTimer > 0) this.spawnShieldTimer -= dt;
        if (this.warpOverdriveTimer > 0) {
            this.warpOverdriveTimer -= dt;
            if (window.particleEngine && Math.random() < 0.35 && this.body.length > 0) {
                window.particleEngine.spawnTemporalDistortion(this.body[0].pixelX, this.body[0].pixelY);
            }
        }

        // Nanite Repair Drone Swarm
        if (this.naniteTimer > 0) {
            this.naniteTimer -= dt;
            this.nanitePulseTimer = (this.nanitePulseTimer || 0) + dt;
            if (this.nanitePulseTimer >= 1.6) {
                this.nanitePulseTimer = 0;
                this.grow(1);
                this.overshield = true;
                this.naniteRepairCount = (this.naniteRepairCount || 0) + 1;
                this.score += 50;
                if (window.particleEngine && this.body.length > 0) {
                    window.particleEngine.spawnNaniteWeld(this.body[0].pixelX, this.body[0].pixelY);
                    window.particleEngine.addText('⚡ REPAIRED +1', this.body[0].pixelX, this.body[0].pixelY - 22, '#39ff14', 14);
                }
                if (window.cyberAudio) window.cyberAudio.playNaniteRepair();
            }
        }
        if (this.naniteCooldown > 0) this.naniteCooldown -= dt;
        if (this.pulseNovaCooldown > 0) this.pulseNovaCooldown -= dt;
        if (this.vortexTimer > 0) this.vortexTimer -= dt;
        if (this.vortexCooldown > 0) this.vortexCooldown -= dt;
        if (this.cloakTimer > 0) this.cloakTimer -= dt;
        if (this.cloakCooldown > 0) this.cloakCooldown -= dt;
        if (this.chronoDashCooldown > 0) this.chronoDashCooldown -= dt;
        if (this.teslaChainCooldown > 0) this.teslaChainCooldown -= dt;
        if (this.cryoFieldTimer > 0) this.cryoFieldTimer -= dt;
        if (this.cryoFieldCooldown > 0) this.cryoFieldCooldown -= dt;
        if (this.photonBarrageCooldown > 0) this.photonBarrageCooldown -= dt;
        if (this.orbitalSatellitesTimer > 0) {
            this.orbitalSatellitesTimer -= dt;
            if (this.orbitalSatellitesTimer <= 0) {
                this.orbitalSatellitesActive = false;
            }
        }
        if (this.orbitalSatellitesCooldown > 0) this.orbitalSatellitesCooldown -= dt;
        if (this.holoDecoyCooldown > 0) this.holoDecoyCooldown -= dt;
        if (this.orbitalStrikeCooldown > 0) this.orbitalStrikeCooldown -= dt;
        if (this.chronoAnchorCooldown > 0) this.chronoAnchorCooldown -= dt;
        if (this.mineClusterCooldown > 0) this.mineClusterCooldown -= dt;
        if (this.sonicWaveCooldown > 0) this.sonicWaveCooldown -= dt;
        if (this.tachyonAfterburnerTimer > 0) this.tachyonAfterburnerTimer -= dt;
        if (this.tachyonAfterburnerCooldown > 0) this.tachyonAfterburnerCooldown -= dt;
        if (this.barricadeCooldown > 0) this.barricadeCooldown -= dt;
        if (this.magnetTimer > 0) this.magnetTimer -= dt;
        if (this.magnetCooldown > 0) this.magnetCooldown -= dt;
        if (this.glitchShieldTimer > 0) this.glitchShieldTimer -= dt;
        if (this.glitchShieldCooldown > 0) this.glitchShieldCooldown -= dt;
        if (this.solarCleanserCooldown > 0) this.solarCleanserCooldown -= dt;
        if (this.chronoAnchor) {
            this.chronoAnchor.life -= dt;
            this.chronoAnchor.pulse = (this.chronoAnchor.pulse + dt * 5) % (Math.PI * 2);
            if (this.chronoAnchor.life <= 0) {
                this.chronoAnchor = null;
                this.chronoAnchorCooldown = 8.0;
            }
        }

        // Weapon & Ammo Cooldown
        if (this.ammoCooldown > 0) this.ammoCooldown -= dt;
        if (this.mineCooldown > 0) this.mineCooldown -= dt;
        if (this.portalCooldown > 0) this.portalCooldown -= dt;

        // Tactical Parry & Temporal Overclock Timers
        if (this.parryTimer > 0) this.parryTimer -= dt;
        if (this.parryCooldown > 0) this.parryCooldown -= dt;

        if (this.isOverclocked) {
            this.overclockEnergy = Math.max(0, this.overclockEnergy - dt * 26);
            if (this.overclockEnergy <= 0) {
                this.isOverclocked = false;
            }
            if (window.particleEngine && Math.random() < 0.4 && this.body.length > 0) {
                window.particleEngine.spawnTemporalDistortion(this.body[0].pixelX, this.body[0].pixelY);
            }
        } else {
            this.overclockEnergy = Math.min(100, this.overclockEnergy + dt * 14);
        }

        if (this.ammo < this.maxAmmo) {
            this.ammoRechargeTimer = (this.ammoRechargeTimer || 0) + dt;
            if (this.ammoRechargeTimer >= 2.2) {
                this.ammoRechargeTimer = 0;
                this.ammo = Math.min(this.maxAmmo, this.ammo + 1);
            }
        }

        if (this.mines < this.maxMines) {
            this.mineRechargeTimer = (this.mineRechargeTimer || 0) + dt;
            if (this.mineRechargeTimer >= 5.0) {
                this.mineRechargeTimer = 0;
                this.mines = Math.min(this.maxMines, this.mines + 1);
            }
        }

        // Boost Energy Management
        if (this.isBoosting) {
            this.boostEnergy -= dt * 45;
            if (this.boostEnergy <= 0) {
                this.boostEnergy = 0;
                this.isBoosting = false;
            }
        } else {
            this.boostEnergy = Math.min(100, this.boostEnergy + dt * 20);
        }

        // Speed calculation
        let speedMultiplier = 1.0;
        if (this.isBoosting) speedMultiplier = 2.1;
        if (this.isDrifting) speedMultiplier = 0.45; // Tactical Cyber Brake / Drift
        if (this.tachyonAfterburnerTimer > 0) speedMultiplier = 2.6;
        const currentInterval = this.baseMoveInterval / speedMultiplier;

        this.moveTimer += dt;

        // Execute grid movement step when timer accumulates
        while (this.moveTimer >= currentInterval) {
            this.moveTimer -= currentInterval;

            // Shift next queued direction
            if (this.dirQueue.length > 0) {
                this.dir = this.dirQueue.shift();
            }

            // Calculate next grid head position
            const newHeadX = this.gridX + this.dir.x;
            const newHeadY = this.gridY + this.dir.y;

            // Trigger grid movement step callback (collision checking, food eating)
            const canProceed = onMoveStep(this, newHeadX, newHeadY, gridWidth, gridHeight);
            if (!canProceed || !this.isAlive) break;

            this.gridX = newHeadX;
            this.gridY = newHeadY;

            // Add new head position to body
            this.body.unshift({
                x: this.gridX,
                y: this.gridY,
                pixelX: this.gridX * 20 + 10,
                pixelY: this.gridY * 20 + 10
            });

            // If not growing, pop the tail
            if (!this.growPending) {
                this.body.pop();
            } else {
                this.growPending = false;
            }

            // Particle Trail Emissions
            if (window.particleEngine) {
                if (this.isBoosting) {
                    window.particleEngine.spawnTrailSparks(
                        this.gridX * 20 + 10,
                        this.gridY * 20 + 10,
                        this.colorScheme.glow,
                        3
                    );
                }
                if (this.isDrifting) {
                    window.particleEngine.spawnDriftSparks(
                        this.gridX * 20 + 10,
                        this.gridY * 20 + 10,
                        this.dir,
                        4
                    );
                }
                if (this.trailStyle === 'matrix' && Math.random() < 0.5) {
                    window.particleEngine.spawnBinaryMatrixTrail(
                        this.gridX * 20 + 10,
                        this.gridY * 20 + 10,
                        this.colorScheme.primary
                    );
                }
            }
        }

        // Smooth pixel interpolation for segments
        const cellSize = 20;
        for (let i = 0; i < this.body.length; i++) {
            const seg = this.body[i];
            const targetX = seg.x * cellSize + cellSize / 2;
            const targetY = seg.y * cellSize + cellSize / 2;
            seg.pixelX += (targetX - seg.pixelX) * 0.45;
            seg.pixelY += (targetY - seg.pixelY) * 0.45;
        }
    }

    grow(amount = 1) {
        this.growPending = true;
        this.boostEnergy = Math.min(100, this.boostEnergy + 15);
    }

    kill() {
        if (!this.isAlive) return;
        this.isAlive = false;
        if (window.particleEngine) {
            window.particleEngine.spawnDeathExplosion(this.body, this.colorScheme.glow);
        }
        if (window.cyberAudio) {
            window.cyberAudio.playCrash();
        }
    }

    draw(ctx, cellSize = 20) {
        if (this.body.length === 0) return;

        ctx.save();

        const isPhasing = this.phaseShiftTimer > 0 || this.warpOverdriveTimer > 0;
        const isShielded = this.spawnShieldTimer > 0 || this.empShieldTimer > 0;
        const isCloaked = this.cloakTimer > 0;

        if (isCloaked) {
            ctx.globalAlpha = 0.22 + Math.sin(Date.now() * 0.02) * 0.1;
        } else if (isPhasing) {
            ctx.globalAlpha = 0.5 + Math.sin(Date.now() * 0.015) * 0.25;
        }

        // Draw light-ribbon / thermal trail connection along body
        if (this.body.length > 1) {
            ctx.beginPath();
            ctx.moveTo(this.body[0].pixelX, this.body[0].pixelY);
            for (let i = 1; i < this.body.length; i++) {
                ctx.lineTo(this.body[i].pixelX, this.body[i].pixelY);
            }
            
            const trail = this.trailStyle || 'ribbon';
            if (trail === 'matrix') {
                ctx.lineWidth = this.isBoosting ? cellSize * 0.75 : cellSize * 0.5;
                ctx.strokeStyle = '#39ff14';
                ctx.shadowBlur = 16;
                ctx.shadowColor = '#39ff14';
                ctx.setLineDash([8, 4]);
                ctx.stroke();
                ctx.setLineDash([]);
            } else if (trail === 'plasma') {
                ctx.lineWidth = this.isBoosting ? cellSize * 0.9 : cellSize * 0.65;
                const hue = (Date.now() * 0.1) % 360;
                ctx.strokeStyle = `hsl(${hue}, 100%, 65%)`;
                ctx.shadowBlur = 22;
                ctx.shadowColor = `hsl(${hue}, 100%, 50%)`;
                ctx.stroke();
            } else if (trail === 'hyperwave') {
                ctx.lineWidth = this.isBoosting ? cellSize * 0.85 : cellSize * 0.6;
                ctx.strokeStyle = '#ff00aa';
                ctx.shadowBlur = 18;
                ctx.shadowColor = '#00f0ff';
                ctx.stroke();
            } else {
                // Classic Cyber Ribbon
                ctx.lineWidth = this.isBoosting ? cellSize * 0.8 : cellSize * 0.6;
                ctx.lineCap = 'round';
                ctx.lineJoin = 'round';
                ctx.strokeStyle = this.colorScheme.secondary;
                ctx.shadowBlur = this.isBoosting ? 20 : 10;
                ctx.shadowColor = this.colorScheme.glow;
                ctx.stroke();
            }

            // Inner bright core ribbon
            ctx.beginPath();
            ctx.moveTo(this.body[0].pixelX, this.body[0].pixelY);
            for (let i = 1; i < this.body.length; i++) {
                ctx.lineTo(this.body[i].pixelX, this.body[i].pixelY);
            }
            ctx.lineWidth = cellSize * 0.28;
            ctx.strokeStyle = '#ffffff';
            ctx.shadowBlur = 4;
            ctx.shadowColor = '#ffffff';
            ctx.stroke();
        }

        // Draw individual cyber nodes / segments
        for (let i = this.body.length - 1; i >= 0; i--) {
            const seg = this.body[i];
            const isHead = i === 0;
            const progress = 1 - (i / this.body.length);
            const radius = isHead ? cellSize * 0.48 : (cellSize * 0.32 + progress * 2);

            ctx.save();
            ctx.translate(seg.pixelX, seg.pixelY);

            // Glow aura
            ctx.shadowBlur = isHead ? 24 : 12;
            ctx.shadowColor = this.colorScheme.glow;

            // Node body
            if (isHead) {
                const angle = Math.atan2(this.dir.y, this.dir.x);
                ctx.rotate(angle);

                const model = this.headModel || 'apex';
                if (model === 'mecha') {
                    // Armored Hexagonal Warhead
                    ctx.fillStyle = '#e6f7ff';
                    ctx.beginPath();
                    for (let s = 0; s < 6; s++) {
                        const a = (s * Math.PI) / 3;
                        const px = Math.cos(a) * radius * 1.05;
                        const py = Math.sin(a) * radius * 0.95;
                        if (s === 0) ctx.moveTo(px, py);
                        else ctx.lineTo(px, py);
                    }
                    ctx.closePath();
                    ctx.fill();
                    ctx.strokeStyle = this.colorScheme.primary;
                    ctx.lineWidth = 2.5;
                    ctx.stroke();

                    // Forward ram mandibles
                    ctx.fillStyle = '#ff0055';
                    ctx.beginPath();
                    ctx.moveTo(radius * 0.7, -radius * 0.6);
                    ctx.lineTo(radius * 1.4, -radius * 0.3);
                    ctx.lineTo(radius * 0.7, 0);
                    ctx.lineTo(radius * 1.4, radius * 0.3);
                    ctx.lineTo(radius * 0.7, radius * 0.6);
                    ctx.fill();

                    // Central target sensor
                    ctx.fillStyle = '#00f0ff';
                    ctx.beginPath();
                    ctx.arc(radius * 0.1, 0, 3, 0, Math.PI * 2);
                    ctx.fill();

                } else if (model === 'skull') {
                    // Cybernetic Skull
                    ctx.fillStyle = '#f0f3f8';
                    ctx.beginPath();
                    ctx.arc(-radius * 0.1, 0, radius * 0.85, 0, Math.PI * 2);
                    ctx.fill();
                    ctx.fillRect(radius * 0.1, -radius * 0.45, radius * 0.8, radius * 0.9);

                    // Hollow eye sockets
                    ctx.fillStyle = '#05070f';
                    ctx.beginPath();
                    ctx.arc(0, -radius * 0.3, 3.5, 0, Math.PI * 2);
                    ctx.arc(0, radius * 0.3, 3.5, 0, Math.PI * 2);
                    ctx.fill();

                    // Red laser eye glare
                    ctx.fillStyle = '#ff0055';
                    ctx.shadowBlur = 10;
                    ctx.shadowColor = '#ff0055';
                    ctx.beginPath();
                    ctx.arc(0.5, -radius * 0.3, 1.8, 0, Math.PI * 2);
                    ctx.arc(0.5, radius * 0.3, 1.8, 0, Math.PI * 2);
                    ctx.fill();

                    // Grille lines
                    ctx.strokeStyle = '#05070f';
                    ctx.lineWidth = 1.5;
                    ctx.beginPath();
                    ctx.moveTo(radius * 0.35, -radius * 0.35); ctx.lineTo(radius * 0.35, radius * 0.35);
                    ctx.moveTo(radius * 0.6, -radius * 0.35); ctx.lineTo(radius * 0.6, radius * 0.35);
                    ctx.stroke();

                } else if (model === 'lightcycle') {
                    // Streamlined Tron Lightcycle Canopy
                    ctx.fillStyle = '#0f172a';
                    ctx.beginPath();
                    ctx.moveTo(radius * 1.25, 0);
                    ctx.lineTo(radius * 0.3, -radius * 0.85);
                    ctx.lineTo(-radius * 0.9, -radius * 0.7);
                    ctx.lineTo(-radius * 0.9, radius * 0.7);
                    ctx.lineTo(radius * 0.3, radius * 0.85);
                    ctx.closePath();
                    ctx.fill();

                    // Glowing wrap-around visor cockpit
                    ctx.fillStyle = this.colorScheme.glow;
                    ctx.shadowBlur = 16;
                    ctx.shadowColor = this.colorScheme.glow;
                    ctx.beginPath();
                    ctx.ellipse(radius * 0.15, 0, radius * 0.6, radius * 0.45, 0, 0, Math.PI * 2);
                    ctx.fill();

                    // Side runner strips
                    ctx.strokeStyle = '#ffffff';
                    ctx.lineWidth = 2;
                    ctx.beginPath();
                    ctx.moveTo(-radius * 0.8, -radius * 0.6);
                    ctx.lineTo(radius * 0.6, -radius * 0.4);
                    ctx.moveTo(-radius * 0.8, radius * 0.6);
                    ctx.lineTo(radius * 0.6, radius * 0.4);
                    ctx.stroke();

                } else {
                    // 'apex': Aerodynamic Cyber Visor (Default)
                    ctx.fillStyle = '#ffffff';
                    ctx.beginPath();
                    ctx.ellipse(0, 0, radius * 1.1, radius * 0.85, 0, 0, Math.PI * 2);
                    ctx.fill();

                    // Sleek visor slit
                    ctx.fillStyle = this.colorScheme.glow;
                    ctx.shadowBlur = 12;
                    ctx.shadowColor = this.colorScheme.glow;
                    ctx.fillRect(radius * 0.1, -radius * 0.5, radius * 0.35, radius);

                    // Dual optic cores
                    ctx.fillStyle = '#ff0055';
                    ctx.beginPath();
                    ctx.arc(radius * 0.35, -radius * 0.28, 2.5, 0, Math.PI * 2);
                    ctx.arc(radius * 0.35, radius * 0.28, 2.5, 0, Math.PI * 2);
                    ctx.fill();

                    // Crest fin
                    ctx.strokeStyle = this.colorScheme.primary;
                    ctx.lineWidth = 2;
                    ctx.beginPath();
                    ctx.moveTo(-radius * 0.8, 0);
                    ctx.lineTo(radius * 0.2, 0);
                    ctx.stroke();
                }

            } else {
                // Segment ring / node
                ctx.fillStyle = this.colorScheme.primary;
                ctx.beginPath();
                ctx.arc(0, 0, radius, 0, Math.PI * 2);
                ctx.fill();

                // Cyber tech core dot
                ctx.fillStyle = '#ffffff';
                ctx.beginPath();
                ctx.arc(0, 0, radius * 0.4, 0, Math.PI * 2);
                ctx.fill();
            }

            ctx.restore();
        }

        // Shield aura ring if active
        if (isShielded) {
            const head = this.body[0];
            ctx.save();
            ctx.translate(head.pixelX, head.pixelY);
            ctx.beginPath();
            ctx.arc(0, 0, cellSize * 1.2, 0, Math.PI * 2);
            ctx.strokeStyle = '#ffe600';
            ctx.lineWidth = 2.5;
            ctx.shadowBlur = 15;
            ctx.shadowColor = '#ffe600';
            ctx.setLineDash([6, 4]);
            ctx.stroke();
            ctx.restore();
        }

        // Holographic Hexagonal Kinetic Deflector Barrier
        if (this.parryTimer > 0 && this.body.length > 0) {
            const head = this.body[0];
            ctx.save();
            ctx.translate(head.pixelX, head.pixelY);
            ctx.rotate(Date.now() * 0.009);

            const hexRadius = cellSize * 1.5;
            ctx.beginPath();
            for (let i = 0; i < 6; i++) {
                const angle = (i * Math.PI) / 3;
                const px = Math.cos(angle) * hexRadius;
                const py = Math.sin(angle) * hexRadius;
                if (i === 0) ctx.moveTo(px, py);
                else ctx.lineTo(px, py);
            }
            ctx.closePath();
            ctx.strokeStyle = '#00f0ff';
            ctx.lineWidth = 3;
            ctx.shadowBlur = 24;
            ctx.shadowColor = '#00f0ff';
            ctx.fillStyle = 'rgba(0, 240, 255, 0.22)';
            ctx.fill();
            ctx.stroke();

            // Inner electric rotating ring
            ctx.beginPath();
            ctx.arc(0, 0, hexRadius * 0.65, 0, Math.PI * 2);
            ctx.strokeStyle = '#ffe600';
            ctx.lineWidth = 2;
            ctx.shadowColor = '#ffe600';
            ctx.setLineDash([6, 6]);
            ctx.stroke();

            ctx.restore();
        }

        // Quantum Warp Overdrive Dual-Color Aura
        if (this.warpOverdriveTimer > 0 && this.body.length > 0) {
            const head = this.body[0];
            ctx.save();
            ctx.translate(head.pixelX, head.pixelY);
            ctx.rotate(-Date.now() * 0.008);
            ctx.beginPath();
            ctx.arc(0, 0, cellSize * 1.35, 0, Math.PI * 2);
            ctx.strokeStyle = '#00f0ff';
            ctx.lineWidth = 2.5;
            ctx.shadowBlur = 18;
            ctx.shadowColor = '#00f0ff';
            ctx.setLineDash([4, 6]);
            ctx.stroke();

            ctx.beginPath();
            ctx.arc(0, 0, cellSize * 1.05, 0, Math.PI * 2);
            ctx.strokeStyle = '#ff7700';
            ctx.lineWidth = 2;
            ctx.shadowColor = '#ff7700';
            ctx.stroke();
            ctx.restore();
        }

        // Quantum Vortex Gravitational Siphon Aura
        if (this.vortexTimer > 0 && this.body.length > 0) {
            const head = this.body[0];
            ctx.save();
            ctx.translate(head.pixelX, head.pixelY);
            const vortexAngle = Date.now() * 0.012;
            ctx.rotate(vortexAngle);

            // Expanding / Contracting Gravitational Event Horizon
            const siphonRadius = cellSize * 2.8;
            ctx.beginPath();
            ctx.arc(0, 0, siphonRadius, 0, Math.PI * 2);
            ctx.strokeStyle = 'rgba(0, 240, 255, 0.45)';
            ctx.lineWidth = 2;
            ctx.setLineDash([8, 6]);
            ctx.shadowBlur = 16;
            ctx.shadowColor = '#00f0ff';
            ctx.stroke();

            // Spiral Siphon Arms
            for (let arm = 0; arm < 4; arm++) {
                const startA = (arm * Math.PI) / 2;
                ctx.beginPath();
                for (let r = 8; r < siphonRadius; r += 4) {
                    const theta = startA + (r / siphonRadius) * 2.2;
                    const sx = Math.cos(theta) * r;
                    const sy = Math.sin(theta) * r;
                    if (r === 8) ctx.moveTo(sx, sy);
                    else ctx.lineTo(sx, sy);
                }
                ctx.strokeStyle = arm % 2 === 0 ? '#00f0ff' : '#ffe600';
                ctx.lineWidth = 1.8;
                ctx.shadowBlur = 10;
                ctx.shadowColor = arm % 2 === 0 ? '#00f0ff' : '#ffe600';
                ctx.stroke();
            }
            ctx.restore();
        }

        // Cryogenic Sub-Zero Frost Aura
        if (this.cryoFieldTimer > 0 && this.body.length > 0) {
            const head = this.body[0];
            ctx.save();
            ctx.translate(head.pixelX, head.pixelY);
            ctx.rotate(Date.now() * 0.003);

            const frostRadius = cellSize * 2.6;
            ctx.beginPath();
            ctx.arc(0, 0, frostRadius, 0, Math.PI * 2);
            ctx.strokeStyle = 'rgba(125, 211, 252, 0.6)';
            ctx.lineWidth = 2.2;
            ctx.shadowBlur = 18;
            ctx.shadowColor = '#38bdf8';
            ctx.setLineDash([6, 6]);
            ctx.stroke();

            // 6-pointed crystalline snowflake nodes
            for (let i = 0; i < 6; i++) {
                const a = (i * Math.PI) / 3;
                const fx = Math.cos(a) * frostRadius;
                const fy = Math.sin(a) * frostRadius;
                ctx.fillStyle = '#ffffff';
                ctx.shadowBlur = 8;
                ctx.shadowColor = '#38bdf8';
                ctx.beginPath();
                ctx.arc(fx, fy, 3, 0, Math.PI * 2);
                ctx.fill();
            }
            ctx.restore();
        }

        // Autonomous Orbiting Nanite Repair Drones
        if (this.naniteTimer > 0 && this.body.length > 0) {
            const head = this.body[0];
            ctx.save();
            ctx.translate(head.pixelX, head.pixelY);
            const droneOrbitRadius = cellSize * 1.55;
            const time = Date.now() * 0.007;
            for (let d = 0; d < 3; d++) {
                const angle = time + (d * Math.PI * 2) / 3;
                const dx = Math.cos(angle) * droneOrbitRadius;
                const dy = Math.sin(angle) * droneOrbitRadius;

                // Drone glow & core
                ctx.fillStyle = '#39ff14';
                ctx.shadowBlur = 12;
                ctx.shadowColor = '#39ff14';
                ctx.beginPath();
                ctx.arc(dx, dy, 3.5, 0, Math.PI * 2);
                ctx.fill();

                // Connecting beam to head
                ctx.strokeStyle = 'rgba(57, 255, 20, 0.4)';
                ctx.lineWidth = 1.2;
                ctx.beginPath();
                ctx.moveTo(0, 0);
                ctx.lineTo(dx, dy);
                ctx.stroke();
            }
            ctx.restore();
        }

        // Ablative Overshield Barrier
        if (this.overshield && this.body.length > 0) {
            const head = this.body[0];
            ctx.save();
            ctx.translate(head.pixelX, head.pixelY);
            ctx.rotate(Date.now() * 0.005);
            ctx.beginPath();
            ctx.arc(0, 0, cellSize * 1.4, 0, Math.PI * 2);
            ctx.strokeStyle = '#39ff14';
            ctx.lineWidth = 2;
            ctx.shadowBlur = 15;
            ctx.shadowColor = '#39ff14';
            ctx.setLineDash([5, 5]);
            ctx.stroke();
            ctx.restore();
        }

        // Plasma Orbital Defense Satellites & Micro-Laser Grid
        if (this.orbitalSatellitesActive && this.body.length > 0) {
            const head = this.body[0];
            ctx.save();
            ctx.translate(head.pixelX, head.pixelY);
            const orbitRadius = cellSize * 2.2;
            const orbitTime = -Date.now() * 0.006; // Counter-clockwise rapid orbit

            // Orbital boundary ring
            ctx.beginPath();
            ctx.arc(0, 0, orbitRadius, 0, Math.PI * 2);
            ctx.strokeStyle = 'rgba(56, 189, 248, 0.4)';
            ctx.lineWidth = 1.5;
            ctx.setLineDash([4, 4]);
            ctx.stroke();

            // 2 Counter-orbiting plasma satellites
            for (let s = 0; s < 2; s++) {
                const angle = orbitTime + (s * Math.PI);
                const sx = Math.cos(angle) * orbitRadius;
                const sy = Math.sin(angle) * orbitRadius;

                // Laser connection arc to snake head
                ctx.beginPath();
                ctx.moveTo(0, 0);
                ctx.lineTo(sx, sy);
                ctx.strokeStyle = 'rgba(56, 189, 248, 0.35)';
                ctx.lineWidth = 1.2;
                ctx.stroke();

                // Satellite body & core
                ctx.beginPath();
                ctx.arc(sx, sy, 4.5, 0, Math.PI * 2);
                ctx.fillStyle = '#38bdf8';
                ctx.shadowBlur = 14;
                ctx.shadowColor = '#38bdf8';
                ctx.fill();

                // Inner white plasma spark
                ctx.beginPath();
                ctx.arc(sx, sy, 2, 0, Math.PI * 2);
                ctx.fillStyle = '#ffffff';
                ctx.fill();
            }
            ctx.restore();
        }

        // Rank SSS Hyper-Streak Rainbow Aura
        if (this.sssAura && this.body.length > 0) {
            const head = this.body[0];
            ctx.save();
            ctx.translate(head.pixelX, head.pixelY);
            const hue = (Date.now() * 0.25) % 360;
            ctx.strokeStyle = `hsl(${hue}, 100%, 60%)`;
            ctx.lineWidth = 2.8;
            ctx.shadowBlur = 22;
            ctx.shadowColor = `hsl(${hue}, 100%, 60%)`;
            ctx.beginPath();
            ctx.arc(0, 0, cellSize * 1.65 + Math.sin(Date.now() * 0.01) * 3, 0, Math.PI * 2);
            ctx.stroke();
            ctx.restore();
        }

        // Draw Boss Health Bar above head
        if (this.isBoss && this.body.length > 0) {
            const head = this.body[0];
            ctx.save();
            ctx.translate(head.pixelX, head.pixelY - cellSize * 1.6);
            ctx.font = "900 11px 'Orbitron', monospace";
            ctx.fillStyle = '#ff0055';
            ctx.textAlign = 'center';
            ctx.shadowBlur = 8;
            ctx.shadowColor = '#ff0055';
            ctx.fillText(`⚡ ${this.name} [BOSS]`, 0, -6);

            // Bar background
            ctx.fillStyle = 'rgba(0,0,0,0.7)';
            ctx.strokeStyle = '#ff0055';
            ctx.lineWidth = 1;
            ctx.strokeRect(-40, 0, 80, 8);
            ctx.fillRect(-40, 0, 80, 8);

            // Health fill
            const pct = Math.max(0, this.bossHealth / this.maxBossHealth);
            ctx.fillStyle = '#ff0055';
            ctx.fillRect(-40, 0, 80 * pct, 8);
            ctx.restore();
        }

        ctx.restore();
    }
}

window.CyberSnake = CyberSnake;
