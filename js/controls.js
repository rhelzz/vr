import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';

export class Controls {
    constructor(camera, gameState, environmentBuilder) {
        this.camera = camera;
        this.gameState = gameState;
        this.environmentBuilder = environmentBuilder; // <-- Tambahkan ini
        this.keys = {};
        this.pitch = 0;
        this.yaw = 0;
        this.sensitivity = 0.002;
        this.isLocked = false;
        
        // Movement settings optimized for human scale
        this.moveSpeed = 0.12; // Reduced for more realistic movement
        this.velocityY = 0;
        this.gravity = -0.012;
        this.jumpForce = 0.25;
        this.canJump = false;
        
        // Player height (realistic human height)
        this.playerHeight = 1.7;
        
        // Collision detection
        this.playerRadius = 0.5; // Player collision radius
        
        this.setupEventListeners();
    }

    init(domElement) {
        this.domElement = domElement;
    }

    setupEventListeners() {
        document.addEventListener('keydown', e => {
            this.keys[e.key.toLowerCase()] = true;
            // Prevent default for space key to avoid page scrolling
            if (e.key === ' ') e.preventDefault();
        });
        
        document.addEventListener('keyup', e => {
            this.keys[e.key.toLowerCase()] = false;
        });
        
        document.addEventListener('pointerlockchange', () => {
            this.isLocked = document.pointerLockElement === this.domElement;
            const crosshair = document.getElementById('crosshair');
            if (crosshair) {
                crosshair.style.display = this.isLocked ? 'block' : 'none';
            }
        });

        document.addEventListener('mousemove', e => this.onMouseMove(e));
        
        // Handle pointer lock errors
        document.addEventListener('pointerlockerror', () => {
            console.warn('Pointer lock failed');
        });
    }

    onMouseMove(event) {
        if (!this.isLocked) return;
        
        this.yaw -= event.movementX * this.sensitivity;
        this.pitch -= event.movementY * this.sensitivity;
        
        // Limit pitch to prevent over-rotation
        this.pitch = Math.max(-Math.PI/2 + 0.1, Math.min(Math.PI/2 - 0.1, this.pitch));
        
        // Apply rotation to camera rig
        const cameraRig = this.camera.parent.parent;
        cameraRig.rotation.y = this.yaw;
        this.camera.parent.rotation.x = this.pitch;
    }

    checkCollisions(nextPos) {
        // Get all collidable objects from scene
        const collidables = this.getCollidableObjects();
        
        for (let object of collidables) {
            if (this.checkObjectCollision(nextPos, object)) {
                return false;
            }
        }
        
        // World boundary check (Masjid al-Haram boundaries)
        const boundary = 95;
        if (Math.abs(nextPos.x) > boundary || Math.abs(nextPos.z) > boundary) {
            return false;
        }
        
        return true;
    }

    getCollidableObjects() {
        // Return array of objects that should have collision
        const kaabahWidth = 11;
        const kaabahDepth = 13;
        const kaabahHeight = 12.8;
        const kaabahMin = { x: -kaabahWidth/2 - 0.5, z: -kaabahDepth/2 - 0.5 };
        const kaabahMax = { x: kaabahWidth/2 + 0.5, z: kaabahDepth/2 + 0.5 };
        const objects = [
            // Ka'bah area - kotak (AABB)
            {
                type: 'building',
                min: kaabahMin,
                max: kaabahMax
            },
            // Jamarat pillars
            {
                type: 'jamarat',
                position: { x: 35, z: 25 },
                radius: 5
            },
            {
                type: 'jamarat',
                position: { x: 30, z: 30 },
                radius: 5
            },
            {
                type: 'jamarat',
                position: { x: 25, z: 35 },
                radius: 5
            }
        ];
        
        // Add masjid pillars
        objects.push(...this.getPillarCollisions());
        
        // Add building collisions
        objects.push(...this.getBuildingCollisions());
        
        return objects;
    }

    getPillarCollisions() {
        // Ambil data dari environmentBuilder, bukan generate statis
        if (this.environmentBuilder && typeof this.environmentBuilder.getPillarCollisions === 'function') {
            return this.environmentBuilder.getPillarCollisions();
        }
        return [];
    }

    getBuildingCollisions() {
        // Ambil data dari environmentBuilder
        if (this.environmentBuilder && typeof this.environmentBuilder.getBuildingCollisions === 'function') {
            return this.environmentBuilder.getBuildingCollisions();
        }
        return [];
    }

    checkObjectCollision(playerPos, object) {
        if (object.type === 'building' && object.min && object.max) {
            // Axis-Aligned Bounding Box (AABB) collision for buildings (termasuk Ka'bah)
            return (
                playerPos.x + this.playerRadius > object.min.x &&
                playerPos.x - this.playerRadius < object.max.x &&
                playerPos.z + this.playerRadius > object.min.z &&
                playerPos.z - this.playerRadius < object.max.z
            );
        } else {
            // Circular collision untuk pilar dan jamarat
            const dx = playerPos.x - object.position.x;
            const dz = playerPos.z - object.position.z;
            const distance = Math.sqrt(dx * dx + dz * dz);
            return distance < (object.radius + this.playerRadius);
        }
    }

    update() {
        this.updateMovement();
        this.updateJump();
    }

    updateMovement() {
        const direction = new THREE.Vector3();
        const cameraRig = this.camera.parent.parent;
        
        // Get forward and right vectors relative to camera rotation
        const forward = new THREE.Vector3(0, 0, -1).applyQuaternion(cameraRig.quaternion);
        const right = new THREE.Vector3(1, 0, 0).applyQuaternion(cameraRig.quaternion);

        // Flatten vectors to prevent flying
        forward.y = 0;
        right.y = 0;
        forward.normalize();
        right.normalize();

        // Check movement keys
        if (this.keys['w'] || this.keys['arrowup']) {
            direction.add(forward);
        }
        if (this.keys['s'] || this.keys['arrowdown']) {
            direction.add(forward.clone().negate());
        }
        if (this.keys['a'] || this.keys['arrowleft']) {
            direction.add(right.clone().negate());
        }
        if (this.keys['d'] || this.keys['arrowright']) {
            direction.add(right);
        }

        // Apply movement with collision detection
        if (direction.length() > 0) {
            direction.normalize();
            
            // Use smaller movement increments for smoother collision
            const moveStep = this.moveSpeed * 0.5;
            const steps = Math.ceil(this.moveSpeed / moveStep);
            
            for (let i = 0; i < steps; i++) {
                const nextPos = cameraRig.position.clone().addScaledVector(direction, moveStep);

                if (this.checkCollisions(nextPos)) {
                    cameraRig.position.copy(nextPos);
                } else {
                    // Try sliding along walls
                    this.trySliding(cameraRig, direction, moveStep);
                    break;
                }
            }
        }
    }

    trySliding(cameraRig, direction, moveStep) {
        // Try moving only in X direction
        const xOnly = new THREE.Vector3(direction.x, 0, 0).normalize();
        const nextPosX = cameraRig.position.clone().addScaledVector(xOnly, moveStep);
        
        if (this.checkCollisions(nextPosX)) {
            cameraRig.position.copy(nextPosX);
            return;
        }
        
        // Try moving only in Z direction
        const zOnly = new THREE.Vector3(0, 0, direction.z).normalize();
        const nextPosZ = cameraRig.position.clone().addScaledVector(zOnly, moveStep);
        
        if (this.checkCollisions(nextPosZ)) {
            cameraRig.position.copy(nextPosZ);
        }
    }

    updateJump() {
        const cameraRig = this.camera.parent.parent;
        
        // Jump input
        if ((this.keys[' '] || this.keys['space']) && this.canJump) {
            this.velocityY = this.jumpForce;
            this.canJump = false;
        }

        // Apply vertical movement
        cameraRig.position.y += this.velocityY;
        this.velocityY += this.gravity;

        // Ground collision
        if (cameraRig.position.y <= this.playerHeight) {
            this.velocityY = 0;
            cameraRig.position.y = this.playerHeight;
            this.canJump = true;
        }
    }

    handleClick() {
        if (this.isLocked) {
            // Throw stone
            this.gameState.throwStone(this.camera);
        } else {
            // Request pointer lock
            if (this.domElement && this.domElement.requestPointerLock) {
                this.domElement.requestPointerLock();
            }
        }
    }

    // Helper methods
    getPosition() {
        return this.camera.parent.parent.position;
    }

    getRotation() {
        return {
            yaw: this.yaw,
            pitch: this.pitch
        };
    }

    // Debug method
    getDebugInfo() {
        const pos = this.getPosition();
        return {
            position: `(${pos.x.toFixed(2)}, ${pos.y.toFixed(2)}, ${pos.z.toFixed(2)})`,
            rotation: `Yaw: ${(this.yaw * 180 / Math.PI).toFixed(1)}°, Pitch: ${(this.pitch * 180 / Math.PI).toFixed(1)}°`,
            locked: this.isLocked,
            canJump: this.canJump
        };
    }
}
