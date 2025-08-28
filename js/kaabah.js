import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';

export class KaabahBuilder {
    create() {
        const kaabahGroup = new THREE.Group();
        
        // Realistic Ka'bah dimensions (approximately 13.1m x 11.03m x 12.86m)
        // Scaled down for better gameplay experience
        const width = 11;   // East-West
        const depth = 13;   // North-South  
        const height = 12.8; // Height
        
        // Main Ka'bah structure with realistic proportions
        const kaabahGeometry = new THREE.BoxGeometry(width, height, depth);
        
        // Enhanced black material with subtle variations
        const kaabahMaterial = new THREE.MeshStandardMaterial({ 
            color: 0x0a0a0a,
            roughness: 0.9,
            metalness: 0.1,
            bumpScale: 0.1
        });
        
        const kaabah = new THREE.Mesh(kaabahGeometry, kaabahMaterial);
        kaabah.position.y = height / 2;
        kaabah.castShadow = true;
        kaabah.receiveShadow = true;
        kaabahGroup.add(kaabah);

        // Kiswah (golden decorative band) - more realistic proportions
        const kiswahHeight = 2.0;
        const kiswahGeometry = new THREE.BoxGeometry(width * 1.02, kiswahHeight, depth * 1.02);
        const kiswahMaterial = new THREE.MeshStandardMaterial({ 
            color: 0xDAA520,
            metalness: 0.7,
            roughness: 0.3,
            emissive: 0x221100,
            emissiveIntensity: 0.1
        });
        const kiswah = new THREE.Mesh(kiswahGeometry, kiswahMaterial);
        kiswah.position.y = height - kiswahHeight/2 - 1;
        kiswah.castShadow = true;
        kaabahGroup.add(kiswah);

        // Add detailed Kiswah patterns
        this.addKiswahDetails(kaabahGroup, width, depth, height);

        // Hajar Aswad (Black Stone) - positioned correctly on east corner
        const hajarGeometry = new THREE.SphereGeometry(0.6, 16, 16);
        const hajarMaterial = new THREE.MeshStandardMaterial({
            color: 0x1a1a1a,
            roughness: 0.95,
            metalness: 0.05,
            emissive: 0x0a0a0a,
            emissiveIntensity: 0.1
        });
        // Hajar Aswad (Black Stone) - bentuk oval/tetesan air
        hajarGeometry.scale(1.2, 1.7, 1); // Membuat oval/tetesan air
        const hajarAswad = new THREE.Mesh(hajarGeometry, hajarMaterial);
        hajarAswad.position.set(width/2 + 0.2, 1.5, depth * 0.3); // Posisi tetap
        hajarAswad.castShadow = true;
        kaabahGroup.add(hajarAswad);

        // Silver frame around Hajar Aswad
        const frameGeometry = new THREE.RingGeometry(0.6, 0.8, 16);
        const frameMaterial = new THREE.MeshStandardMaterial({
            color: 0xC0C0C0,
            metalness: 0.9,
            roughness: 0.1
        });
        const frame = new THREE.Mesh(frameGeometry, frameMaterial);
        frame.position.set(width/2 + 0.25, 1.5, depth * 0.3);
        frame.rotation.y = -Math.PI/2;
        kaabahGroup.add(frame);

        // Door (Bab al-Ka'bah) - positioned on north-east wall
        this.addDoor(kaabahGroup, width, depth, height);

        // Roof details and Maqam Ibrahim area
        this.addRoofDetails(kaabahGroup, width, depth, height);
        
        // Multazam (area between door and Black Stone)
        this.addMultazam(kaabahGroup, width, depth, height);

        // Add subtle lighting around Ka'bah
        this.addKaabahLighting(kaabahGroup, width, depth, height);

        return kaabahGroup;
    }

    addKiswahDetails(kaabahGroup, width, depth, height) {
        // Create Arabic calligraphy patterns on four sides
        const sides = [
            { pos: [0, 0, depth/2 + 0.01], rot: [0, 0, 0] }, // Front
            { pos: [0, 0, -depth/2 - 0.01], rot: [0, Math.PI, 0] }, // Back  
            { pos: [width/2 + 0.01, 0, 0], rot: [0, Math.PI/2, 0] }, // Right
            { pos: [-width/2 - 0.01, 0, 0], rot: [0, -Math.PI/2, 0] } // Left
        ];

        sides.forEach((side, index) => {
            const patternGeometry = new THREE.PlaneGeometry(width * 0.7, 1.2);
            const patternMaterial = new THREE.MeshStandardMaterial({
                color: 0xFFD700,
                transparent: true,
                opacity: 0.9,
                side: THREE.DoubleSide,
                emissive: 0x332200,
                emissiveIntensity: 0.05
            });

            const pattern = new THREE.Mesh(patternGeometry, patternMaterial);
            pattern.position.set(...side.pos);
            pattern.rotation.set(...side.rot);
            pattern.position.y = height - 2;
            kaabahGroup.add(pattern);
        });
    }

    addDoor(kaabahGroup, width, depth, height) {
        // Ka'bah door dimensions and position
        const doorWidth = 2.5;
        const doorHeight = 4;
        const doorGeometry = new THREE.BoxGeometry(doorWidth, doorHeight, 0.2);
        const doorMaterial = new THREE.MeshStandardMaterial({
            color: 0xDAA520,
            metalness: 0.8,
            roughness: 0.2,
            emissive: 0x221100,
            emissiveIntensity: 0.05
        });
        
        const door = new THREE.Mesh(doorGeometry, doorMaterial);
        door.position.set(width * 0.3, doorHeight/2 + 0.5, depth/2 + 0.1);
        door.castShadow = true;
        kaabahGroup.add(door);

        // Door handle
        const handleGeometry = new THREE.SphereGeometry(0.1, 8, 8);
        const handle = new THREE.Mesh(handleGeometry, doorMaterial);
        handle.position.set(width * 0.3 - 0.8, doorHeight/2 + 0.5, depth/2 + 0.2);
        kaabahGroup.add(handle);

        // Door frame decorations
        const frameGeometry = new THREE.BoxGeometry(doorWidth + 0.4, doorHeight + 0.4, 0.1);
        const frameMaterial = new THREE.MeshStandardMaterial({
            color: 0xFFD700,
            metalness: 0.9,
            roughness: 0.1
        });
        const doorFrame = new THREE.Mesh(frameGeometry, frameMaterial);
        doorFrame.position.set(width * 0.3, doorHeight/2 + 0.5, depth/2 + 0.05);
        kaabahGroup.add(doorFrame);
    }

    addRoofDetails(kaabahGroup, width, depth, height) {
        // Main roof platform
        const roofGeometry = new THREE.BoxGeometry(width * 1.1, 0.3, depth * 1.1);
        const roofMaterial = new THREE.MeshStandardMaterial({
            color: 0x2a2a2a,
            roughness: 0.7,
            metalness: 0.1
        });
        
        const roof = new THREE.Mesh(roofGeometry, roofMaterial);
        roof.position.y = height + 0.15;
        roof.castShadow = true;
        roof.receiveShadow = true;
        kaabahGroup.add(roof);

        // Roof drainage (mizab)
        const mizabGeometry = new THREE.CylinderGeometry(0.1, 0.1, 1, 8);
        const mizabMaterial = new THREE.MeshStandardMaterial({
            color: 0xDAA520,
            metalness: 0.8,
            roughness: 0.2
        });
        const mizab = new THREE.Mesh(mizabGeometry, mizabMaterial);
        mizab.position.set(0, height + 0.3, -depth/2 - 0.5);
        mizab.rotation.x = Math.PI/2;
        kaabahGroup.add(mizab);
    }

    addMultazam(kaabahGroup, width, depth, height) {
        // Multazam area - space between door and Hajar Aswad
        const multazamGeometry = new THREE.PlaneGeometry(3, height * 0.8);
        const multazamMaterial = new THREE.MeshStandardMaterial({
            color: 0x0a0a0a,
            transparent: true,
            opacity: 0.95,
            side: THREE.DoubleSide
        });
        
        const multazam = new THREE.Mesh(multazamGeometry, multazamMaterial);
        multazam.position.set(width/2 + 0.005, height/2, depth * 0.15);
        multazam.rotation.y = -Math.PI/2;
        kaabahGroup.add(multazam);
    }

    addKaabahLighting(kaabahGroup, width, depth, height) {
        // Subtle ambient lighting around Ka'bah
        const positions = [
            [width/2 + 2, height/2, 0],
            [-width/2 - 2, height/2, 0],
            [0, height/2, depth/2 + 2],
            [0, height/2, -depth/2 - 2]
        ];

        positions.forEach(([x, y, z]) => {
            const light = new THREE.PointLight(0xfff8dc, 0.3, 15);
            light.position.set(x, y, z);
            kaabahGroup.add(light);
        });
    }
}
