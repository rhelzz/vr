import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';

export class EnvironmentBuilder {
    constructor() {
        this.lightingSystem = null;
        this.pillarPositions = [];
        this.buildingCollisions = []; // <-- Tambahkan ini
        this.jamaratPositions = [
            { x: 35, z: 25, name: "Jamarat al-Aqaba" },
            { x: 30, z: 30, name: "Jamarat al-Wusta" },
            { x: 25, z: 35, name: "Jamarat as-Sughra" }
        ];
    }

    createSky(scene) {
        // Simplified sky - solid color for better performance
    const skyColor = new THREE.Color(0xA4D8F0); // biru cerah
        scene.background = skyColor;
        scene.fog = new THREE.Fog(skyColor, 100, 300); // Add fog for depth
    }

    createBuildings(scene) {
        // Bangunan utama: Abraj Al Bait (Menara Jam)
        const abraj = this.createAbrajAlBait();
        abraj.position.set(0, 0, -70);
        scene.add(abraj);

        // Hitung bounding box dan collision untuk Abraj Al Bait
        const abrajBox = new THREE.Box3().setFromObject(abraj);
        this.buildingCollisions.push({
            min: abrajBox.min.clone(),
            max: abrajBox.max.clone()
        });

        // Hotel dan gedung di sekitar Masjidil Haram
        this.createBuildingRing(scene, 18, 65, 18, {
            minHeight: 18,
            maxHeight: 32,
            colors: [0xd4c4a8, 0xc9b895, 0xe0d5c0, 0xbfae8f, 0xede6d6]
        });

        // Gedung lebih jauh (area Ajyad, Misfalah, dll)
        this.createBuildingRing(scene, 14, 90, 25, {
            minHeight: 22,
            maxHeight: 40,
            colors: [0xc2b280, 0x9e8f6e, 0x8d7b5a, 0xd7c9a3, 0xe5d8b0]
        });

        // Variasi bentuk dan tinggi
        for (let i = 0; i < 10; i++) {
            const building = this.createVariedBuilding();
            const angle = Math.random() * Math.PI * 2;
            const radius = 110 + Math.random() * 30;
            building.position.set(Math.cos(angle) * radius, 0, Math.sin(angle) * radius);
            scene.add(building);

            // Hitung bounding box dan collision untuk bangunan acak
            const box = new THREE.Box3().setFromObject(building);
            this.buildingCollisions.push({
                min: box.min.clone(),
                max: box.max.clone()
            });
        }
    }

    createAbrajAlBait() {
        const group = new THREE.Group();

        // Menara utama (jam)
        const towerGeometry = new THREE.BoxGeometry(10, 60, 10);
    const towerMaterial = new THREE.MeshLambertMaterial({ color: 0xEDE6D6 });
        const tower = new THREE.Mesh(towerGeometry, towerMaterial);
        tower.position.y = 30;
        group.add(tower);

        // Balkon menara
        const balconyGeometry = new THREE.TorusGeometry(5.5, 0.25, 8, 32);
    const balconyMaterial = new THREE.MeshLambertMaterial({ color: 0xFFD700 });
        const balcony = new THREE.Mesh(balconyGeometry, balconyMaterial);
        balcony.position.y = 58;
        balcony.rotation.x = Math.PI/2;
        group.add(balcony);

        // Jam besar
        const clockGeometry = new THREE.CylinderGeometry(4, 4, 2, 32);
    const clockMaterial = new THREE.MeshLambertMaterial({ color: 0xFDFDFD, emissive: 0xFFD700, emissiveIntensity: 0.12 });
        const clock = new THREE.Mesh(clockGeometry, clockMaterial);
        clock.position.y = 61;
        clock.rotation.x = Math.PI / 2;
        group.add(clock);

        // Jarum jam
        const hourHandGeometry = new THREE.BoxGeometry(0.3, 2.2, 0.2);
        const hourHandMaterial = new THREE.MeshLambertMaterial({ color: 0x333333 });
        const hourHand = new THREE.Mesh(hourHandGeometry, hourHandMaterial);
        hourHand.position.set(0, 61.8, 4.2);
        hourHand.rotation.z = Math.PI/6;
        group.add(hourHand);

        const minuteHandGeometry = new THREE.BoxGeometry(0.18, 3.2, 0.18);
        const minuteHandMaterial = new THREE.MeshLambertMaterial({ color: 0x666666 });
        const minuteHand = new THREE.Mesh(minuteHandGeometry, minuteHandMaterial);
        minuteHand.position.set(0, 62.2, 4.2);
        minuteHand.rotation.z = Math.PI/3;
        group.add(minuteHand);

        // Ornamen emas di atas jam
        const ornamentGeometry = new THREE.SphereGeometry(0.7, 12, 8);
    const ornamentMaterial = new THREE.MeshLambertMaterial({ color: 0xFFD700, emissive: 0xFFD700, emissiveIntensity: 0.18 });
        const ornament = new THREE.Mesh(ornamentGeometry, ornamentMaterial);
        ornament.position.y = 64.5;
        group.add(ornament);

        // Kubah menara
        const domeGeometry = new THREE.SphereGeometry(3, 16, 8);
    const domeMaterial = new THREE.MeshLambertMaterial({ color: 0xF5F5F5 });
        const dome = new THREE.Mesh(domeGeometry, domeMaterial);
        dome.position.y = 65;
        group.add(dome);

        // Ornamen puncak menara
        const spireGeometry = new THREE.CylinderGeometry(0.25, 0.5, 3, 8);
        const spireMaterial = new THREE.MeshLambertMaterial({ color: 0xFFD700 });
        const spire = new THREE.Mesh(spireGeometry, spireMaterial);
        spire.position.y = 68;
        group.add(spire);

        // Tambahkan beberapa menara kecil di samping
        for (let i = 0; i < 2; i++) {
            const minaret = this.createSimpleMinaret();
            minaret.position.set((i === 0 ? -8 : 8), 0, -5);
            group.add(minaret);
        }

        return group;
    }

    createBuildingRing(scene, count, baseRadius, radiusVariation, options) {
        for (let i = 0; i < count; i++) {
            const angle = (i / count) * Math.PI * 2;
            const radius = baseRadius + Math.random() * radiusVariation;
            const x = Math.cos(angle) * radius;
            const z = Math.sin(angle) * radius;

            const building = this.createVariedBuilding(options);
            building.position.set(x, 0, z);
            scene.add(building);

            // Hitung bounding box dan collision untuk setiap bangunan
            const box = new THREE.Box3().setFromObject(building);
            this.buildingCollisions.push({
                min: box.min.clone(),
                max: box.max.clone()
            });
        }
    }

    createVariedBuilding(options = {}) {
        // Randomize bentuk: persegi, silinder, L-shape
        const type = Math.random();
        let mesh;
    const colorList = options.colors || [0xF5F5F5, 0xEDE6D6, 0xD4C4A8, 0xC9B895, 0xBFAE8F]; // putih, krem, abu muda
        const color = colorList[Math.floor(Math.random() * colorList.length)];
        const minHeight = options.minHeight || 12;
        const maxHeight = options.maxHeight || 28;
        const height = minHeight + Math.random() * (maxHeight - minHeight);

        if (type < 0.5) {
            // Persegi sederhana dengan tekstur yang lebih menarik
            const width = 8 + Math.random() * 8;
            const depth = 8 + Math.random() * 8;
            const group = new THREE.Group();
            
            // Bangunan utama
            const building = new THREE.Mesh(
                new THREE.BoxGeometry(width, height, depth),
                new THREE.MeshLambertMaterial({ color: color, emissive: 0xF5F5F5, emissiveIntensity: 0.05 })
            );
            building.position.y = height / 2;
            group.add(building);

            // Atap sederhana yang menempel
            const roofGeometry = new THREE.BoxGeometry(width * 1.02, 0.3, depth * 1.02);
            const roofMaterial = new THREE.MeshLambertMaterial({ color: 0x8B4513 });
            const roof = new THREE.Mesh(roofGeometry, roofMaterial);
            roof.position.y = height + 0.15;
            group.add(roof);

            mesh = group;
        } else if (type < 0.8) {
            // Silinder sederhana dengan detail minimal
            const radius = 5 + Math.random() * 5;
            const group = new THREE.Group();
            
            // Bangunan utama
            const building = new THREE.Mesh(
                new THREE.CylinderGeometry(radius, radius, height, 16),
                new THREE.MeshLambertMaterial({ color: color, emissive: 0xF5F5F5, emissiveIntensity: 0.05 })
            );
            building.position.y = height / 2;
            group.add(building);

            // Atap kubah sederhana
            const domeGeometry = new THREE.SphereGeometry(radius * 0.9, 16, 8);
            const domeMaterial = new THREE.MeshLambertMaterial({ color: 0xF5F5F5 });
            const dome = new THREE.Mesh(domeGeometry, domeMaterial);
            dome.position.y = height + radius * 0.5;
            dome.scale.y = 0.6; // Buat kubah lebih flat
            group.add(dome);

            mesh = group;
        } else {
            // L-shape sederhana dan rapi
            const group = new THREE.Group();
            
            const box1 = new THREE.Mesh(
                new THREE.BoxGeometry(8, height, 4),
                new THREE.MeshLambertMaterial({ color: color })
            );
            box1.position.set(0, height / 2, 0);
            group.add(box1);

            const box2 = new THREE.Mesh(
                new THREE.BoxGeometry(4, height * 0.7, 8),
                new THREE.MeshLambertMaterial({ color: color })
            );
            box2.position.set(3, height * 0.35, 2);
            group.add(box2);

            // Atap sederhana untuk kedua box
            const roof1 = new THREE.Mesh(
                new THREE.BoxGeometry(8.2, 0.3, 4.2),
                new THREE.MeshLambertMaterial({ color: 0x8B4513 })
            );
            roof1.position.set(0, height + 0.15, 0);
            group.add(roof1);

            const roof2 = new THREE.Mesh(
                new THREE.BoxGeometry(4.2, 0.3, 8.2),
                new THREE.MeshLambertMaterial({ color: 0x8B4513 })
            );
            roof2.position.set(3, height * 0.7 + 0.15, 2);
            group.add(roof2);

            mesh = group;
        }

        mesh.castShadow = true;
        mesh.receiveShadow = true;
        // Tidak perlu simpan collision di sini, sudah di createBuildingRing
        return mesh;
    }

    createFloor(scene) {
        // Tanah marmer Masjidil Haram
        const floorSize = 200;
        const floorGeometry = new THREE.PlaneGeometry(floorSize, floorSize, 32, 32);
        const floorMaterial = new THREE.MeshLambertMaterial({ 
            color: 0xFDFDFD, // putih marmer
            emissive: 0xFDFDFD,
            emissiveIntensity: 0.08
        });
        const floor = new THREE.Mesh(floorGeometry, floorMaterial);
        floor.rotation.x = -Math.PI / 2;
        floor.receiveShadow = true;
        floor.name = 'floor';
        scene.add(floor);

        // Area tawaf (lingkaran marmer lebih mengkilap)
        for (let i = 1; i <= 3; i++) {
            const radius = i * 8;
            const circleGeometry = new THREE.RingGeometry(radius - 0.2, radius + 0.2, 64);
            const circleMaterial = new THREE.MeshLambertMaterial({
                color: 0xe0d5c0,
                transparent: true,
                opacity: 0.4
            });
            const circle = new THREE.Mesh(circleGeometry, circleMaterial);
            circle.rotation.x = -Math.PI / 2;
            circle.position.y = 0.02;
            scene.add(circle);
        }

        // Area hijr Ismail (setengah lingkaran di samping Ka'bah)
        const hijrGeometry = new THREE.RingGeometry(6, 7, 32, 1, Math.PI * 0.2, Math.PI * 0.6);
        const hijrMaterial = new THREE.MeshLambertMaterial({
            color: 0xf5e6c8,
            transparent: true,
            opacity: 0.7
        });
        const hijr = new THREE.Mesh(hijrGeometry, hijrMaterial);
        hijr.rotation.x = -Math.PI / 2;
        hijr.position.set(0, 0.03, 6.5);
        scene.add(hijr);

        return floor;
    }

    addSimpleFloorPatterns(scene) {
        // Only essential circular patterns
        for (let i = 1; i <= 3; i++) {
            const radius = i * 8;
            const circleGeometry = new THREE.RingGeometry(radius - 0.1, radius + 0.1, 32); // Reduced segments
            const circleMaterial = new THREE.MeshLambertMaterial({
                color: 0xe0d5c0,
                transparent: true,
                opacity: 0.3
            });
            
            const circle = new THREE.Mesh(circleGeometry, circleMaterial);
            circle.rotation.x = -Math.PI / 2;
            circle.position.y = 0.01;
            scene.add(circle);
        }
    }

    createPillars(scene) {
        const pillarGroup = new THREE.Group();
        const pillarRadius = 25;
        const pillarCount = 12; // Reduced from 20
        
        for (let i = 0; i < pillarCount; i++) {
            const angle = (i / pillarCount) * Math.PI * 2;
            const x = Math.cos(angle) * pillarRadius;
            const z = Math.sin(angle) * pillarRadius;
            
            const pillar = this.createSimplePillar();
            pillar.position.set(x, 0, z);
            pillarGroup.add(pillar);
            
            this.pillarPositions.push({ x, z, radius: 2.5 });
        }
        
        scene.add(pillarGroup);
        return pillarGroup;
    }

    createSimplePillar() {
        const pillarGroup = new THREE.Group();
        // Marble shaft with subtle bump
        const shaftGeometry = new THREE.CylinderGeometry(1.6, 1.6, 12, 24);
        const shaftMaterial = new THREE.MeshStandardMaterial({
            color: 0xf0e6d2,
            roughness: 0.5,
            metalness: 0.2,
            bumpScale: 0.08
        });
        const shaft = new THREE.Mesh(shaftGeometry, shaftMaterial);
        shaft.position.y = 6;
        shaft.castShadow = true;
        shaft.receiveShadow = true;
        pillarGroup.add(shaft);

        // Gold bands (top and bottom)
        const goldMaterial = new THREE.MeshStandardMaterial({
            color: 0xFFD700,
            metalness: 1,
            roughness: 0.15,
            emissive: 0x332200,
            emissiveIntensity: 0.2
        });
        const topBand = new THREE.Mesh(new THREE.CylinderGeometry(1.7, 1.7, 0.25, 24), goldMaterial);
        topBand.position.y = 12.1;
        pillarGroup.add(topBand);
        const bottomBand = new THREE.Mesh(new THREE.CylinderGeometry(1.7, 1.7, 0.18, 24), goldMaterial);
        bottomBand.position.y = 0.1;
        pillarGroup.add(bottomBand);

        // Fluting (vertical grooves)
        for (let i = 0; i < 8; i++) {
            const angle = (i / 8) * Math.PI * 2;
            const fluteGeom = new THREE.BoxGeometry(0.12, 11.5, 0.18);
            const flute = new THREE.Mesh(fluteGeom, shaftMaterial);
            flute.position.set(Math.cos(angle) * 1.45, 6, Math.sin(angle) * 1.45);
            pillarGroup.add(flute);
        }

        // Ornamental top (simple dome)
        const domeGeom = new THREE.SphereGeometry(0.6, 12, 8);
        const dome = new THREE.Mesh(domeGeom, goldMaterial);
        dome.position.y = 12.3;
        pillarGroup.add(dome);

        // Marble base
        const baseGeometry = new THREE.CylinderGeometry(2.0, 2.0, 1.2, 24);
        const baseMaterial = new THREE.MeshStandardMaterial({
            color: 0xe8e0d0,
            roughness: 0.6,
            metalness: 0.1
        });
        const base = new THREE.Mesh(baseGeometry, baseMaterial);
        base.position.y = 0.6;
        base.castShadow = true;
        pillarGroup.add(base);

        return pillarGroup;
    }

    createMinarets(scene) {
        // Reduced from 4 to 2 minarets
        const minaretPositions = [
            [-45, -45], [45, 45]
        ];
        
        minaretPositions.forEach(([x, z]) => {
            const minaret = this.createSimpleMinaret();
            minaret.position.set(x, 0, z);
            scene.add(minaret);
        });
    }

    createSimpleMinaret() {
        const minaretGroup = new THREE.Group();
        
        // Simplified minaret structure
        const minaretGeometry = new THREE.CylinderGeometry(2, 3, 25, 8);
        const minaretMaterial = new THREE.MeshLambertMaterial({ 
            color: 0xe8dcc0
        });
        const minaret = new THREE.Mesh(minaretGeometry, minaretMaterial);
        minaret.position.y = 12.5;
        minaret.castShadow = true;
        minaretGroup.add(minaret);
        
        // Simple dome
        const domeGeometry = new THREE.SphereGeometry(2.5, 8, 4, 0, Math.PI * 2, 0, Math.PI / 2);
        const domeMaterial = new THREE.MeshLambertMaterial({ 
            color: 0x4a9c59
        });
        const dome = new THREE.Mesh(domeGeometry, domeMaterial);
        dome.position.y = 25;
        dome.castShadow = true;
        minaretGroup.add(dome);
        
        return minaretGroup;
    }

    createJamarat(scene) {
        const jamaratGroup = new THREE.Group();
        
        this.jamaratPositions.forEach((pos, index) => {
            const jamarat = this.createSimpleJamaratPillar(pos.name, index);
            jamarat.position.set(pos.x, 0, pos.z);
            jamaratGroup.add(jamarat);
        });
        
        scene.add(jamaratGroup);
        return jamaratGroup;
    }

    createSimpleJamaratPillar(name, index) {
        const jamaratGroup = new THREE.Group();
        
        // Simplified pillar
        const pillarGeometry = new THREE.CylinderGeometry(1.5, 1.5, 8, 8);
        const pillarMaterial = new THREE.MeshLambertMaterial({ 
            color: 0xd0c0a0
        });
        const pillar = new THREE.Mesh(pillarGeometry, pillarMaterial);
        pillar.position.y = 4;
        pillar.castShadow = true;
        pillar.userData = { isJamarat: true, name: name };
        jamaratGroup.add(pillar);
        
        // Simplified wall
        const wallGeometry = new THREE.CylinderGeometry(4, 4, 2.5, 8, 1, true);
        const wallMaterial = new THREE.MeshLambertMaterial({ 
            color: 0xe0d5c0,
            side: THREE.DoubleSide
        });
        const wall = new THREE.Mesh(wallGeometry, wallMaterial);
        wall.position.y = 1.25;
        wall.castShadow = true;
        jamaratGroup.add(wall);
        
        return jamaratGroup;
    }

    createLighting(scene, kaabah) {
        this.lightingSystem = {
            sun: null,
            ambient: null,
            timeOfDay: 0
        };
        
        // Simplified lighting - only essential lights
        const sunLight = new THREE.DirectionalLight(0xfff8e1, 1.0);
        sunLight.position.set(50, 50, 30);
        sunLight.castShadow = true;
        
        // Reduced shadow map size for performance
        sunLight.shadow.mapSize.width = 1024;
        sunLight.shadow.mapSize.height = 1024;
        sunLight.shadow.camera.near = 1;
        sunLight.shadow.camera.far = 200;
        sunLight.shadow.camera.left = -50;
        sunLight.shadow.camera.right = 50;
        sunLight.shadow.camera.top = 50;
        sunLight.shadow.camera.bottom = -50;
        
        scene.add(sunLight);
        this.lightingSystem.sun = sunLight;

        // Simple ambient light
    const ambientLight = new THREE.AmbientLight(0xFFF8DC, 0.7); // cahaya hangat kekuningan
        scene.add(ambientLight);
        this.lightingSystem.ambient = ambientLight;
    }

    updateLighting(elapsed) {
        // Simplified lighting updates
        if (!this.lightingSystem) return;
        
        this.lightingSystem.timeOfDay = (elapsed * 0.02) % (Math.PI * 2);
        
        if (this.lightingSystem.sun) {
            const intensity = 0.8 + Math.sin(this.lightingSystem.timeOfDay) * 0.2;
            this.lightingSystem.sun.intensity = Math.max(0.5, intensity);
        }
    }

    getPillarCollisions() {
        return this.pillarPositions.map(pos => ({
            type: 'pillar',
            position: pos,
            radius: pos.radius
        }));
    }

    getJamaratCollisions() {
        return this.jamaratPositions.map(pos => ({
            type: 'jamarat',
            position: { x: pos.x, z: pos.z },
            radius: 5
        }));
    }

    getBuildingCollisions() {
        return this.buildingCollisions.map(box => ({
            type: 'building',
            min: box.min,
            max: box.max
        }));
    }
}
