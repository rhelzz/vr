import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';

export class OptimizationManager {
    constructor(scene, camera) {
        this.scene = scene;
        this.camera = camera;
        this.frustum = new THREE.Frustum();
        this.cameraMatrix = new THREE.Matrix4();
        
        // Performance settings - all enabled for medium quality
        this.enableFrustumCulling = true;
        this.enableDistanceCulling = true;
        this.enableLOD = false; // Keep disabled to avoid issues
        
        // Distance thresholds
        this.cullDistance = 150; // Objects beyond this distance are hidden
        this.lodDistances = {
            high: 30,
            medium: 60,
            low: 120
        };
        
        // Update intervals for performance
        this.lastCullTime = 0;
        this.cullInterval = 100; // ms
        
        this.visibleObjects = new Set();
        this.culledObjects = new Set();
    }

    init() {
        try {
            this.optimizeTextures();
            this.optimizeMaterials();
            console.log('Optimization manager initialized for medium quality');
        } catch (error) {
            console.warn('Optimization initialization failed:', error);
        }
    }

    update() {
        const now = Date.now();
        
        if (now - this.lastCullTime > this.cullInterval) {
            this.updateCulling();
            this.lastCullTime = now;
        }
    }

    updateCulling() {
        if (!this.camera) return;
        
        try {
            // Update frustum
            this.cameraMatrix.multiplyMatrices(
                this.camera.projectionMatrix, 
                this.camera.matrixWorldInverse
            );
            this.frustum.setFromProjectionMatrix(this.cameraMatrix);
            
            const cameraPosition = this.camera.getWorldPosition(new THREE.Vector3());
            
            this.scene.traverse((object) => {
                if (object.isMesh) {
                    const distance = cameraPosition.distanceTo(object.getWorldPosition(new THREE.Vector3()));
                    const wasVisible = object.visible;
                    
                    // Distance culling
                    const tooFar = distance > this.cullDistance;
                    
                    // Frustum culling
                    const inFrustum = this.enableFrustumCulling ? 
                        this.frustum.intersectsObject(object) : true;
                    
                    object.visible = !tooFar && inFrustum;
                    
                    // Track visibility changes
                    if (wasVisible !== object.visible) {
                        if (object.visible) {
                            this.visibleObjects.add(object.uuid);
                            this.culledObjects.delete(object.uuid);
                        } else {
                            this.visibleObjects.delete(object.uuid);
                            this.culledObjects.add(object.uuid);
                        }
                    }
                }
            });
        } catch (error) {
            console.warn('Culling error:', error);
        }
    }

    optimizeTextures() {
        this.scene.traverse((object) => {
            if (object.material) {
                const materials = Array.isArray(object.material) ? 
                                object.material : [object.material];
                
                materials.forEach(material => {
                    this.optimizeMaterial(material);
                });
            }
        });
    }

    optimizeMaterial(material) {
        // Optimize texture properties
        if (material.map) {
            this.optimizeTexture(material.map);
        }
        if (material.normalMap) {
            this.optimizeTexture(material.normalMap);
        }
        
        // Force material updates for performance
        material.needsUpdate = true;
    }

    optimizeTexture(texture) {
        if (!texture) return;
        
        // Performance settings
        texture.generateMipmaps = true;
        texture.minFilter = THREE.LinearMipmapLinearFilter;
        texture.magFilter = THREE.LinearFilter;
        
        // Reduced anisotropy for performance
        texture.anisotropy = 2;
        
        texture.wrapS = THREE.RepeatWrapping;
        texture.wrapT = THREE.RepeatWrapping;
    }

    optimizeMaterials() {
        this.scene.traverse((object) => {
            if (object.material) {
                // Convert MeshStandardMaterial to MeshLambertMaterial for pilgrims
                if (object.material.isMeshStandardMaterial && 
                    object.parent && object.parent.userData && 
                    object.parent.userData.pilgrimId !== undefined) {
                    
                    const oldMaterial = object.material;
                    object.material = new THREE.MeshLambertMaterial({
                        color: oldMaterial.color,
                        map: oldMaterial.map,
                        transparent: oldMaterial.transparent,
                        opacity: oldMaterial.opacity
                    });
                    
                    // Dispose old material
                    oldMaterial.dispose();
                }
            }
        });
    }

    getPerformanceStats() {
        return {
            visibleObjects: this.visibleObjects.size,
            culledObjects: this.culledObjects.size,
            totalObjects: this.visibleObjects.size + this.culledObjects.size,
            cullDistance: this.cullDistance,
            frustumCulling: this.enableFrustumCulling,
            distanceCulling: this.enableDistanceCulling
        };
    }

    // Settings
    setCullDistance(distance) {
        this.cullDistance = Math.max(50, Math.min(300, distance));
    }

    setFrustumCullingEnabled(enabled) {
        this.enableFrustumCulling = enabled;
    }

    dispose() {
        this.visibleObjects.clear();
        this.culledObjects.clear();
    }
}
