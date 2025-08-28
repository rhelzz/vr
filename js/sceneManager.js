import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';
import { KaabahBuilder } from './kaabah.js';
import { PilgrimManager } from './pilgrims.js';
import { EnvironmentBuilder } from './environment.js';

export class SceneManager {
    constructor() {
        this.scene = new THREE.Scene();
        this.camera = new THREE.PerspectiveCamera(70, window.innerWidth / window.innerHeight, 0.1, 300); // Reduced far plane
        this.renderer = new THREE.WebGLRenderer({ 
            antialias: false, // Disable antialiasing for performance
            powerPreference: "high-performance",
            stencil: false,
            depth: true,
            logarithmicDepthBuffer: false
        });
        
        this.setupRenderer();
        this.setupCamera();
        
        this.clock = new THREE.Clock();
        this.kaabahBuilder = new KaabahBuilder();
        this.pilgrimManager = new PilgrimManager();
        this.environmentBuilder = new EnvironmentBuilder();
        
        this.kaabah = null;
        this.pilgrims = [];
    }

    setupRenderer() {
        this.renderer.setSize(window.innerWidth, window.innerHeight);
        
        // Performance optimized settings
        this.renderer.shadowMap.enabled = true;
        this.renderer.shadowMap.type = THREE.BasicShadowMap; // Most performant shadow type
        this.renderer.shadowMap.autoUpdate = false; // Manual shadow updates
        
        this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5)); // Limit pixel ratio
        this.renderer.outputColorSpace = THREE.SRGBColorSpace;
        
        // Performance settings
        this.renderer.info.autoReset = false;
        this.renderer.sortObjects = true;
    }

    setupCamera() {
        this.yawObject = new THREE.Object3D();
        this.pitchObject = new THREE.Object3D();
        this.pitchObject.add(this.camera);
        this.yawObject.add(this.pitchObject);
        this.yawObject.position.set(0, 1.7, 15);
        this.scene.add(this.yawObject);

        // Optimized camera settings
        this.camera.fov = 70; // Slightly reduced for better performance
        this.camera.near = 0.1;
        this.camera.far = 300; // Reduced far plane
        
        window.addEventListener('resize', () => this.onWindowResize());
    }

    createScene() {
        console.log('Creating optimized scene...');
        
        // Sky and environment
        this.environmentBuilder.createSky(this.scene);
        this.environmentBuilder.createFloor(this.scene);
        
        // Ka'bah
        this.kaabah = this.kaabahBuilder.create();
        this.scene.add(this.kaabah);
        
        // Buildings and structures (reduced)
        this.environmentBuilder.createBuildings(this.scene);
        this.environmentBuilder.createPillars(this.scene);
        this.environmentBuilder.createMinarets(this.scene);
        this.environmentBuilder.createJamarat(this.scene);
        
        // Lighting
        this.environmentBuilder.createLighting(this.scene, this.kaabah);
        
        // Pilgrims (reduced count)
        this.pilgrims = this.pilgrimManager.createPilgrims(20); // Reduced from 40
        this.pilgrims.forEach(pilgrim => {
            if (pilgrim) this.scene.add(pilgrim);
        });
        
        // Update shadows once after scene creation
        setTimeout(() => {
            this.renderer.shadowMap.needsUpdate = true;
        }, 100);
        
        console.log(`Scene created with ${this.scene.children.length} objects and ${this.pilgrims.length} pilgrims`);
    }

    animate() {
        const delta = Math.min(this.clock.getDelta(), 0.1); // Cap delta to prevent large jumps
        const elapsed = this.clock.getElapsedTime();
        
        // Update pilgrims with error handling
        try {
            if (this.pilgrims && this.pilgrims.length > 0 && this.kaabah) {
                this.pilgrimManager.updatePilgrims(this.pilgrims, delta, elapsed, this.kaabah);
            }
        } catch (error) {
            console.warn('Error updating pilgrims:', error);
        }
        
        // Update lighting less frequently
        if (Math.floor(elapsed) % 2 === 0) { // Update every 2 seconds
            this.environmentBuilder.updateLighting(elapsed);
        }
        
        // Render
        this.renderer.render(this.scene, this.camera);
    }

    onWindowResize() {
        this.camera.aspect = window.innerWidth / window.innerHeight;
        this.camera.updateProjectionMatrix();
        this.renderer.setSize(window.innerWidth, window.innerHeight);
    }

    getCameraRig() {
        return this.yawObject;
    }

    getCollidableObjects() {
        const objects = [];
        
        if (this.kaabah) {
            objects.push({
                type: 'kaabah',
                position: this.kaabah.position,
                radius: 8
            });
        }
        
        objects.push(...this.environmentBuilder.getPillarCollisions());
        objects.push(...this.environmentBuilder.getJamaratCollisions());
        
        return objects;
    }
}
