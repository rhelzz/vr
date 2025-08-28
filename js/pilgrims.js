import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';

export class PilgrimManager {
    constructor() {
        this.pilgrimTemplates = this.createPilgrimTemplates();
        this.instancedMeshes = null;
        this.pilgrimCount = 25; // Reduced from 40 for better performance
    }

    createPilgrimTemplates() {
        const templates = [];
        
        const bodyTypes = [
            { scale: [0.9, 0.9, 0.9], name: 'slim' },
            { scale: [1.0, 1.0, 1.0], name: 'average' },
            { scale: [1.1, 0.95, 1.1], name: 'robust' }
        ];
        
        bodyTypes.forEach(bodyType => {
            templates.push({
                bodyType: bodyType,
                skinTone: this.getRandomSkinTone(),
                clothingColor: this.getRandomClothingColor(),
                hasHeadwear: Math.random() > 0.5
            });
        });
        
        return templates;
    }

    getRandomSkinTone() {
        const skinTones = [
            0x8D5524, 0xC68642, 0xE0AC69, 0xF1C27D, 
            0xFFDBAE, 0x654321, 0x8B4513, 0xA0522D,
            0xD2B48C, 0xDEB887, 0xF5DEB3, 0xFFE4B5
        ];
        return skinTones[Math.floor(Math.random() * skinTones.length)];
    }

    getRandomClothingColor() {
        const ihramColors = [
            0xffffff, 0xfef8f0, 0xf8f8f3, 0xf5f5f0
        ];
        return ihramColors[Math.floor(Math.random() * ihramColors.length)];
    }

    createPilgrims(count = this.pilgrimCount) {
        const pilgrims = [];
        
        for (let i = 0; i < count; i++) {
            const template = this.pilgrimTemplates[Math.floor(Math.random() * this.pilgrimTemplates.length)];
            const pilgrim = this.createOptimizedPilgrim(template, i);
            if (pilgrim) {
                pilgrims.push(pilgrim);
            }
        }
        
        console.log(`Created ${pilgrims.length} pilgrims`);
        return pilgrims;
    }

    createOptimizedPilgrim(template, index) {
        try {
            const pilgrimGroup = new THREE.Group();
            
            // Body
            const bodyGeometry = new THREE.CapsuleGeometry(0.25, 1.1, 2, 4);
            const bodyMaterial = new THREE.MeshLambertMaterial({ color: template.clothingColor });
            const body = new THREE.Mesh(bodyGeometry, bodyMaterial);
            body.position.y = 0.9;
            body.scale.set(...template.bodyType.scale);
            body.castShadow = false;
            body.receiveShadow = false;
            pilgrimGroup.add(body);

            // Sabuk ihram (belt)
            const beltGeometry = new THREE.TorusGeometry(0.25, 0.035, 8, 16);
            const beltMaterial = new THREE.MeshLambertMaterial({ color: 0x888888 });
            const belt = new THREE.Mesh(beltGeometry, beltMaterial);
            belt.position.y = 0.55;
            belt.rotation.x = Math.PI/2;
            pilgrimGroup.add(belt);

            // Leher
            const neckGeometry = new THREE.CylinderGeometry(0.09, 0.09, 0.09, 6);
            const neckMaterial = new THREE.MeshLambertMaterial({ color: template.skinTone });
            const neck = new THREE.Mesh(neckGeometry, neckMaterial);
            neck.position.y = 1.35;
            pilgrimGroup.add(neck);

            // Kepala
            const headGeometry = new THREE.SphereGeometry(0.20, 8, 8);
            const headMaterial = new THREE.MeshLambertMaterial({ color: template.skinTone });
            const head = new THREE.Mesh(headGeometry, headMaterial);
            head.position.y = 1.55;
            head.castShadow = false;
            head.receiveShadow = false;
            pilgrimGroup.add(head);

            // Headwear (optional)
            if (template.hasHeadwear) {
                const headwearGeometry = new THREE.CylinderGeometry(0.18, 0.18, 0.08, 8);
                const headwearMaterial = new THREE.MeshLambertMaterial({ color: 0xeeeeee });
                const headwear = new THREE.Mesh(headwearGeometry, headwearMaterial);
                headwear.position.y = 1.7;
                pilgrimGroup.add(headwear);
            }

            // Arms (lebih proporsional)
            const armGeometry = new THREE.CapsuleGeometry(0.06, 0.55, 2, 3);
            const leftArm = new THREE.Mesh(armGeometry, neckMaterial);
            leftArm.position.set(-0.28, 1.05, 0);
            leftArm.rotation.z = 0.25;
            leftArm.castShadow = false;
            pilgrimGroup.add(leftArm);

            const rightArm = new THREE.Mesh(armGeometry, neckMaterial);
            rightArm.position.set(0.28, 1.05, 0);
            rightArm.rotation.z = -0.25;
            rightArm.castShadow = false;
            pilgrimGroup.add(rightArm);

            // Legs (lebih proporsional dan terpisah)
            const legGeometry = new THREE.CapsuleGeometry(0.08, 0.7, 2, 3);
            const leftLeg = new THREE.Mesh(legGeometry, neckMaterial);
            leftLeg.position.set(-0.10, 0.35, 0);
            leftLeg.castShadow = false;
            pilgrimGroup.add(leftLeg);

            const rightLeg = new THREE.Mesh(legGeometry, neckMaterial);
            rightLeg.position.set(0.10, 0.35, 0);
            rightLeg.castShadow = false;
            pilgrimGroup.add(rightLeg);
            
            // Position in Tawaf circle
            const circleLevel = Math.floor(Math.random() * 3);
            const angle = Math.random() * Math.PI * 2;
            const baseRadius = 12;
            const radius = baseRadius + (circleLevel * 2.5) + Math.random() * 1.5;
            
            pilgrimGroup.position.set(
                Math.cos(angle) * radius,
                0,
                Math.sin(angle) * radius
            );
            
            // Animation data with bounds checking
            pilgrimGroup.userData = {
                angle: angle,
                radius: Math.max(12, Math.min(25, radius)), // Clamp radius
                speed: 0.002 + Math.random() * 0.003,
                bobPhase: Math.random() * Math.PI * 2,
                walkPhase: Math.random() * Math.PI * 2,
                restTime: 0,
                maxRestTime: 5 + Math.random() * 10,
                isResting: false,
                
                // Animation references
                leftArm: leftArm,
                rightArm: rightArm,
                leftLeg: leftLeg,
                rightLeg: rightLeg,
                head: head,
                
                pilgrimId: index,
                template: template,
                
                completedRounds: 0,
                targetRounds: 7,
                lastAngle: angle,
                
                // Performance optimization
                lastUpdateTime: 0,
                updateInterval: 16 // Update every 16ms (60fps)
            };
            
            return pilgrimGroup;
        } catch (error) {
            console.warn(`Failed to create pilgrim ${index}:`, error);
            return null;
        }
    }

    updatePilgrims(pilgrims, delta, elapsed, kaabah) {
        if (!pilgrims || pilgrims.length === 0) return;
        
        const now = Date.now();
        
        pilgrims.forEach((pilgrim, index) => {
            try {
                if (!pilgrim || !pilgrim.userData) return;
                
                // Throttle updates for performance
                if (now - pilgrim.userData.lastUpdateTime < pilgrim.userData.updateInterval) {
                    return;
                }
                pilgrim.userData.lastUpdateTime = now;
                
                this.updatePilgrimMovement(pilgrim, delta, elapsed, kaabah);
                this.updatePilgrimAnimation(pilgrim, delta, elapsed);
            } catch (error) {
                console.warn(`Error updating pilgrim ${index}:`, error);
            }
        });
    }

    updatePilgrimMovement(pilgrim, delta, elapsed, kaabah) {
        const userData = pilgrim.userData;
        if (!userData) return;
        
        if (userData.isResting) {
            userData.restTime += delta;
            if (userData.restTime >= userData.maxRestTime) {
                userData.isResting = false;
                userData.restTime = 0;
                userData.maxRestTime = 5 + Math.random() * 10;
            }
            return;
        }
        
        // Random rest chance
        if (Math.random() < 0.0003) {
            userData.isResting = true;
            return;
        }
        
        // Update angle for Tawaf
        const previousAngle = userData.angle;
        userData.angle += userData.speed;
        
        // Normalize angle
        if (userData.angle > Math.PI * 2) {
            userData.angle -= Math.PI * 2;
            userData.completedRounds++;
        }
        
        // Calculate position with bounds checking
        const x = Math.cos(userData.angle) * userData.radius;
        const z = Math.sin(userData.angle) * userData.radius;
        
        // Bounds checking
        if (isNaN(x) || isNaN(z)) {
            userData.angle = Math.random() * Math.PI * 2;
            return;
        }
        
        // Walking animation
        userData.walkPhase += userData.speed * 20;
        const bobOffset = Math.sin(userData.walkPhase) * 0.04;
        
        pilgrim.position.set(x, Math.max(0, bobOffset), z);
        
        // Look towards Ka'bah
        if (kaabah && !userData.isResting) {
            try {
                const lookTarget = new THREE.Vector3(0, pilgrim.position.y, 0);
                pilgrim.lookAt(lookTarget);
            } catch (error) {
                // Silent fail for lookAt errors
            }
        }
    }

    updatePilgrimAnimation(pilgrim, delta, elapsed) {
        const userData = pilgrim.userData;
        if (!userData) return;
        
        try {
            if (userData.isResting) {
                // Resting pose
                if (userData.leftArm) userData.leftArm.rotation.x = 0.2;
                if (userData.rightArm) userData.rightArm.rotation.x = 0.2;
                if (userData.leftLeg) userData.leftLeg.rotation.x = 0;
                if (userData.rightLeg) userData.rightLeg.rotation.x = 0;
                
                // Breathing
                const breathe = Math.sin(elapsed * 2) * 0.01;
                if (userData.head) userData.head.position.y = 1.75 + breathe;
                return;
            }
            
            // Walking animation
            const armSwing = Math.sin(userData.walkPhase) * 0.2;
            const legSwing = Math.sin(userData.walkPhase + Math.PI) * 0.15;
            
            // Apply animations with null checks
            if (userData.leftArm) userData.leftArm.rotation.x = armSwing;
            if (userData.rightArm) userData.rightArm.rotation.x = -armSwing;
            if (userData.leftLeg) userData.leftLeg.rotation.x = legSwing;
            if (userData.rightLeg) userData.rightLeg.rotation.x = -legSwing;
            
            // Head movement
            const headBob = Math.sin(userData.walkPhase * 2) * 0.02;
            if (userData.head) userData.head.position.y = 1.75 + headBob;
            
        } catch (error) {
            // Silent fail for animation errors
        }
    }

    getPilgrimStats(pilgrims) {
        if (!pilgrims || pilgrims.length === 0) {
            return {
                total: 0,
                resting: 0,
                walking: 0,
                averageRounds: 0,
                averageRadius: 0
            };
        }
        
        const stats = {
            total: pilgrims.length,
            resting: 0,
            walking: 0,
            averageRounds: 0,
            averageRadius: 0
        };
        
        let totalRounds = 0;
        let totalRadius = 0;
        
        pilgrims.forEach(pilgrim => {
            if (!pilgrim || !pilgrim.userData) return;
            
            const userData = pilgrim.userData;
            
            if (userData.isResting) {
                stats.resting++;
            } else {
                stats.walking++;
            }
            
            totalRounds += userData.completedRounds || 0;
            totalRadius += userData.radius || 0;
        });
        
        stats.averageRounds = stats.total > 0 ? totalRounds / stats.total : 0;
        stats.averageRadius = stats.total > 0 ? totalRadius / stats.total : 0;
        
        return stats;
    }
}
