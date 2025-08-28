import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';
import { VRButton } from 'https://cdn.jsdelivr.net/npm/three@0.160.0/examples/jsm/webxr/VRButton.js';

import { SceneManager } from './sceneManager.js';
import { Controls } from './controls.js';
import { GameState } from './gameState.js';
import { OptimizationManager } from './optimization.js';

class MekahSimulation {
    constructor() {
        this.gameState = new GameState();
        this.sceneManager = new SceneManager();
        this.controls = new Controls(
            this.sceneManager.camera,
            this.gameState,
            this.sceneManager.environmentBuilder // <-- Tambahkan ini
        );
        this.optimization = new OptimizationManager(this.sceneManager.scene, this.sceneManager.camera);
        
        this.init();
    }

    init() {
        // Setup renderer with optimization
        this.setupRenderer();
        
        // Create scene
        this.sceneManager.createScene();
        
        // Connect game state to scene
        this.gameState.setScene(this.sceneManager.scene);
        
        // Setup controls
        this.controls.init(this.sceneManager.renderer.domElement);
        
        // Setup optimization
        this.optimization.init();
        
        // Initialize UI
        this.initUI();
        
        // Start animation loop
        this.animate();
        
        // Show interface after loading
        setTimeout(() => this.showInterface(), 1500);
    }

    setupRenderer() {
        const renderer = this.sceneManager.renderer;
        
        // Optimized settings for better performance
        renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
        renderer.shadowMap.type = THREE.PCFShadowMap; // Less expensive than PCFSoft
        renderer.outputColorSpace = THREE.SRGBColorSpace;
        
        // Add to DOM
        document.body.appendChild(renderer.domElement);
        
        // VR support
        if (renderer.xr.isPresenting === false) {
            document.body.appendChild(VRButton.createButton(renderer));
        }
    }

    initUI() {
        this.gameState.updateStoneDisplay();
        
        // Add click handler for throwing stones
        this.sceneManager.renderer.domElement.addEventListener('click', () => {
            this.controls.handleClick();
        });
    }

    showInterface() {
        document.getElementById('loading').style.display = 'none';
        document.getElementById('info').classList.remove('hidden');
        document.getElementById('inventory').classList.remove('hidden');
    }

    animate() {
        // Update all systems
        this.sceneManager.animate();
        this.controls.update();
        this.optimization.update();
        this.gameState.update(this.sceneManager.clock.getDelta());
        
        // Continue animation loop
        requestAnimationFrame(() => this.animate());
    }
}

// Start the simulation when page loads
document.addEventListener('DOMContentLoaded', () => {
    new MekahSimulation();
});
