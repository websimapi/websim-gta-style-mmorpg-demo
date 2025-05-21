export function spawnNPCs(app, count) {
    const npcs = [];
    const spawnRadius = 50;
    
    for (let i = 0; i < count; i++) {
        // Calculate random position
        const angle = Math.random() * Math.PI * 2;
        const distance = Math.random() * spawnRadius;
        const x = Math.cos(angle) * distance;
        const z = Math.sin(angle) * distance;
        
        // Create NPC
        const npc = createNPC(app, i, x, z);
        npcs.push(npc);
    }
    
    return npcs;
}

function createNPC(app, id, x, z) {
    // Create NPC entity
    const npc = new pc.Entity(`npc_${id}`);
    
    // Add model component (placeholder box)
    npc.addComponent('model', {
        type: 'box'
    });
    
    // Resize the box to look humanoid
    npc.setLocalScale(0.8, 1.8, 0.5);
    
    // Set position
    npc.setLocalPosition(x, 0.9, z);
    
    // Add collision
    npc.addComponent('collision', {
        type: 'capsule',
        radius: 0.5,
        height: 1.8
    });
    
    // Add rigidbody
    npc.addComponent('rigidbody', {
        type: 'dynamic',
        mass: 80
    });
    
    // Create a random color material
    const material = new pc.StandardMaterial();
    const r = Math.random();
    const g = Math.random();
    const b = Math.random();
    material.diffuse = new pc.Color(r, g, b);
    material.update();
    npc.model.material = material;
    
    // Store NPC properties as custom properties
    npc.npcData = {
        moveSpeed: 2 + Math.random() * 2,
        wanderRadius: 20,
        updateFrequency: 3, // seconds between direction changes
        timeSinceDirectionChange: 0,
        moveDirection: new pc.Vec3(0, 0, 0),
        targetPosition: new pc.Vec3()
    };
    
    // Add nametag
    addNametag(app, npc, `Player_${100 + id}`);
    
    // Add to scene
    app.root.addChild(npc);
    
    return npc;
}

function addNametag(app, npc, name) {
    // Create nametag entity
    const nametag = new pc.Entity('nametag');
    
    // Add text element
    nametag.addComponent('element', {
        type: 'text',
        text: name,
        fontAsset: null, // This would be a font asset in a real project
        fontSize: 16,
        color: new pc.Color(1, 1, 1),
        width: 200,
        height: 50,
        pivot: new pc.Vec2(0.5, 0.5),
        alignment: new pc.Vec2(0.5, 0.5)
    });
    
    // Position above the NPC
    nametag.setLocalPosition(0, 1.2, 0);
    
    // Add as child of NPC
    npc.addChild(nametag);
    
    return nametag;
}

// Global NPC update function instead of individual handlers
export function setupNPCBehavior(app, npcs) {
    // Set up a single update handler for all NPCs
    app.on('update', function(dt) {
        // Safe check to ensure npcs is an array
        if (!Array.isArray(npcs)) return;
        
        // Update each NPC
        npcs.forEach(npc => {
            if (!npc || !npc.npcData) return;
            
            // Update nametag to face camera
            updateNPCNametagRotation(app, npc);
            
            // Update wandering behavior
            updateNPCWandering(app, npc, dt);
        });
    });
}

function updateNPCNametagRotation(app, npc) {
    const nametag = npc.findByName('nametag');
    const camera = app.root.findByName('camera');
    
    if (nametag && camera) {
        const npcPos = npc.getPosition();
        const cameraPos = camera.getPosition();
        
        // Make the nametag face the camera
        nametag.lookAt(cameraPos);
        // Cancel any rotation on X and Z axes
        const rot = nametag.getLocalEulerAngles();
        nametag.setLocalEulerAngles(0, rot.y, 0);
    }
}

function updateNPCWandering(app, npc, dt) {
    const data = npc.npcData;
    data.timeSinceDirectionChange += dt;
    
    // Change direction periodically
    if (data.timeSinceDirectionChange >= data.updateFrequency) {
        // Pick a random point within wander radius
        const angle = Math.random() * Math.PI * 2;
        const distance = Math.random() * data.wanderRadius;
        const currentPos = npc.getPosition();
        
        data.targetPosition.set(
            currentPos.x + Math.cos(angle) * distance,
            currentPos.y,
            currentPos.z + Math.sin(angle) * distance
        );
        
        // Calculate direction to target
        data.moveDirection.sub2(data.targetPosition, currentPos);
        data.moveDirection.y = 0; // Keep on ground plane
        
        if (data.moveDirection.length() > 0.1) {
            data.moveDirection.normalize();
            
            // Update NPC rotation to face movement direction
            const newRotation = Math.atan2(data.moveDirection.x, data.moveDirection.z) * 180 / Math.PI;
            npc.setLocalEulerAngles(0, newRotation, 0);
        }
        
        data.timeSinceDirectionChange = 0;
    }
    
    // Move in the current direction
    const distance = data.moveSpeed * dt;
    const currentPos = npc.getPosition();
    
    npc.setPosition(
        currentPos.x + data.moveDirection.x * distance,
        currentPos.y,
        currentPos.z + data.moveDirection.z * distance
    );
}