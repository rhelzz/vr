import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';

export class GameState {
    constructor() {
        this.stones = 9;
        this.thrownStones = [];
        this.scene = null;
        this.totalStones = 9;
        this.score = 0;
        this.hits = 0;
    }

    setScene(scene) {
        this.scene = scene;
    }

    throwStone(camera) {
        if (this.stones <= 0 || !this.scene) return;
        
        this.stones--;
        this.updateStoneDisplay();
        
        const stone = this.createStone();
        const startPos = camera.getWorldPosition(new THREE.Vector3());
        startPos.y -= 0.1; // Adjust for hand position
        stone.position.copy(startPos);
        
        // Calculate throwing direction with slight arc
        const direction = new THREE.Vector3(0, 0, -1);
        direction.applyQuaternion(camera.getWorldQuaternion(new THREE.Quaternion()));
        direction.y += 0.15; // Slight upward trajectory for realistic arc
        
        stone.userData = {
            velocity: direction.multiplyScalar(20), // Realistic throwing speed
            life: 8.0, // 8 seconds max flight time
            hasHit: false,
            thrownAt: Date.now()
        };
        
        this.thrownStones.push(stone);
        this.scene.add(stone);
        
        // Add throwing sound effect (placeholder)
        this.playThrowSound();
    }

    createStone() {
        const stoneGeometry = new THREE.SphereGeometry(0.06, 8, 8); // Smaller, more realistic size
        const stoneMaterial = new THREE.MeshStandardMaterial({
            color: 0x8B4513,
            roughness: 0.95,
            metalness: 0.05,
            bumpScale: 0.1
        });
        
        const stone = new THREE.Mesh(stoneGeometry, stoneMaterial);
        stone.castShadow = true;
        
        // Add slight random color variation
        const colorVariation = 0.2;
        stone.material.color.offsetHSL(
            (Math.random() - 0.5) * colorVariation,
            (Math.random() - 0.5) * colorVariation,
            (Math.random() - 0.5) * colorVariation
        );
        
        return stone;
    }

    update(delta) {
        this.updateStones(delta);
    }

    updateStones(delta) {
        for (let i = this.thrownStones.length - 1; i >= 0; i--) {
            const stone = this.thrownStones[i];
            
            // Apply realistic physics
            this.updateStonePhysics(stone, delta);
            
            // Check for collisions
            this.checkStoneCollisions(stone);
            
            // Remove old stones
            stone.userData.life -= delta;
            if (stone.userData.life <= 0) {
                this.removeStone(i);
            }
        }
    }

    updateStonePhysics(stone, delta) {
        // Apply gravity
        stone.userData.velocity.y -= 9.8 * delta; // Realistic gravity
        
        // Apply air resistance
        const airResistance = 0.99;
        stone.userData.velocity.multiplyScalar(airResistance);
        
        // Update position
        stone.position.addScaledVector(stone.userData.velocity, delta);
        
        // Add slight rotation for realism
        stone.rotation.x += stone.userData.velocity.length() * delta * 0.1;
        stone.rotation.z += stone.userData.velocity.length() * delta * 0.05;
        
        // Ground collision with realistic bounce
        if (stone.position.y <= 0.1) {
            stone.position.y = 0.1;
            
            // Bounce with energy loss
            if (stone.userData.velocity.y < 0) {
                stone.userData.velocity.y = -stone.userData.velocity.y * 0.4; // Bounce damping
                stone.userData.velocity.x *= 0.7; // Friction
                stone.userData.velocity.z *= 0.7; // Friction
                
                // Play bounce sound on significant bounces
                if (Math.abs(stone.userData.velocity.y) > 2) {
                    this.playBounceSound();
                }
            }
        }
    }

    checkStoneCollisions(stone) {
        if (stone.userData.hasHit) return;
        
        // Check collision with Jamarat pillars
        this.checkJamaratHit(stone);
        
        // Check collision with other objects
        this.checkGeneralCollisions(stone);
    }

    checkJamaratHit(stone) {
        const jamaratPositions = [
            { x: 35, z: 25, name: "Jamarat al-Aqaba", points: 10 },
            { x: 30, z: 30, name: "Jamarat al-Wusta", points: 8 },
            { x: 25, z: 35, name: "Jamarat as-Sughra", points: 6 }
        ];
        
        jamaratPositions.forEach(jamarat => {
            const distance = stone.position.distanceTo(new THREE.Vector3(jamarat.x, 4, jamarat.z));
            
            if (distance < 2.5 && !stone.userData.hasHit) {
                stone.userData.hasHit = true;
                this.hits++;
                this.score += jamarat.points;
                
                // Visual hit effect
                this.createHitEffect(stone.position.clone(), jamarat.name);
                
                // Play hit sound
                this.playHitSound();
                
                // Update UI
                this.updateScoreDisplay();
                
                console.log(`Hit ${jamarat.name}! +${jamarat.points} points`);
            }
        });
    }

    checkGeneralCollisions(stone) {
        // Check collision with Ka'bah area (should not be hit)
        const kaabahDistance = stone.position.distanceTo(new THREE.Vector3(0, 0, 0));
        if (kaabahDistance < 8) {
            // Gentle deflection away from Ka'bah
            const direction = stone.position.clone().normalize();
            stone.userData.velocity.reflect(direction).multiplyScalar(0.5);
        }
        
        // Check collision with pillars
        this.checkPillarCollisions(stone);
    }

    checkPillarCollisions(stone) {
        const pillarRadius = 25;
        const pillarCount = 20;
        
        for (let i = 0; i < pillarCount; i++) {
            const angle = (i / pillarCount) * Math.PI * 2;
            const px = Math.cos(angle) * pillarRadius;
            const pz = Math.sin(angle) * pillarRadius;
            
            const distance = stone.position.distanceTo(new THREE.Vector3(px, stone.position.y, pz));
            
            if (distance < 2 && !stone.userData.hasHit) {
                // Bounce off pillar
                const direction = stone.position.clone().sub(new THREE.Vector3(px, stone.position.y, pz)).normalize();
                stone.userData.velocity.reflect(direction).multiplyScalar(0.6);
                stone.userData.hasHit = true; // Prevent multiple collisions
                
                this.playBounceSound();
            }
        }
    }

    createHitEffect(position, targetName) {
        if (!this.scene) return;
        
        // Create particle effect for hit
        const particleCount = 20;
        const particles = new THREE.Group();
        
        for (let i = 0; i < particleCount; i++) {
            const particleGeometry = new THREE.SphereGeometry(0.02, 4, 4);
            const particleMaterial = new THREE.MeshBasicMaterial({
                color: new THREE.Color().setHSL(Math.random(), 0.7, 0.5),
                transparent: true,
                opacity: 0.8
            });
            
            const particle = new THREE.Mesh(particleGeometry, particleMaterial);
            particle.position.copy(position);
            
            // Random velocity for particles
            particle.userData = {
                velocity: new THREE.Vector3(
                    (Math.random() - 0.5) * 10,
                    Math.random() * 8 + 2,
                    (Math.random() - 0.5) * 10
                ),
                life: 2.0
            };
            
            particles.add(particle);
        }
        
        this.scene.add(particles);
        
        // Animate and remove particles
        const animateParticles = () => {
            const delta = 0.016; // ~60fps
            let allDead = true;
            
            particles.children.forEach(particle => {
                if (particle.userData.life > 0) {
                    allDead = false;
                    
                    // Update particle physics
                    particle.userData.velocity.y -= 5 * delta; // Gravity
                    particle.position.addScaledVector(particle.userData.velocity, delta);
                    
                    // Fade out
                    particle.userData.life -= delta;
                    particle.material.opacity = particle.userData.life / 2.0;
                }
            });
            
            if (!allDead) {
                requestAnimationFrame(animateParticles);
            } else {
                this.scene.remove(particles);
            }
        };
        
        animateParticles();
    }

    removeStone(index) {
        const stone = this.thrownStones[index];
        this.scene.remove(stone);
        this.thrownStones.splice(index, 1);
        
        // Dispose of geometry and material to prevent memory leaks
        stone.geometry.dispose();
        stone.material.dispose();
    }

    updateStoneDisplay() {
        const display = document.getElementById('stones-display');
        if (display) {
            display.innerHTML = '';
            for (let i = 0; i < this.stones; i++) {
                const stoneIcon = document.createElement('div');
                stoneIcon.className = 'stone-icon';
                display.appendChild(stoneIcon);
            }
        }
    }

    updateScoreDisplay() {
        // Update score in inventory panel
        const inventoryElement = document.getElementById('inventory');
        if (inventoryElement) {
            const existingScore = inventoryElement.querySelector('.score-display');
            if (existingScore) {
                existingScore.remove();
            }
            
            const scoreDisplay = document.createElement('div');
            scoreDisplay.className = 'score-display text-sm mt-2 text-yellow-400';
            scoreDisplay.innerHTML = `Score: ${this.score} | Hits: ${this.hits}`;
            inventoryElement.appendChild(scoreDisplay);
        }
    }

    restockStones() {
        this.stones = this.totalStones;
        this.updateStoneDisplay();
    }

    // Sound effect placeholders (to be implemented with Web Audio API)
    playThrowSound() {
        // Placeholder for throw sound
        console.log('🪨 Stone thrown');
    }

    playHitSound() {
        // Placeholder for hit sound
        console.log('🎯 Target hit!');
    }

    playBounceSound() {
        // Placeholder for bounce sound
        console.log('💥 Stone bounced');
    }

    // Get game statistics
    getStats() {
        return {
            stones: this.stones,
            thrownStones: this.thrownStones.length,
            totalThrown: this.totalStones - this.stones,
            hits: this.hits,
            score: this.score,
            accuracy: this.totalStones - this.stones > 0 ? (this.hits / (this.totalStones - this.stones) * 100).toFixed(1) : 0
        };
    }

    // Reset game state
    reset() {
        // Remove all thrown stones
        this.thrownStones.forEach(stone => {
            if (this.scene) this.scene.remove(stone);
            stone.geometry.dispose();
            stone.material.dispose();
        });
        
        this.thrownStones = [];
        this.stones = this.totalStones;
        this.score = 0;
        this.hits = 0;
        
        this.updateStoneDisplay();
        this.updateScoreDisplay();
    }
}
