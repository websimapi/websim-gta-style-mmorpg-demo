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
    
    // Store NPC properties directly on the entity instead of using scripts
    npc.moveSpeed = 2 + Math.random() * 2;
    npc.wanderRadius = 20;
    npc.updateFrequency = 3; // seconds between direction changes
    
    // Add nametag
    addNametag(app, npc, `Player_${100 + id}`);
    
    // Add to scene
    app.root.addChild(npc);
    
    // Start NPC wandering behavior
    startWandering(app, npc);
    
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
    
    // Make the nametag face the camera directly instead of using scripts
    npc.on('update', function() {
        // Get camera position (assuming it's the first camera)
        const camera = app.root.findByName('camera');
        if (camera) {
            // Make the nametag face the camera
            const position = nametag.getPosition();
            const cameraPos = camera.getPosition();
            
            // Calculate direction from nametag to camera
            const direction = new pc.Vec3().sub2(cameraPos, position).normalize();
            
            // Make the nametag face the camera
            nametag.lookAt(cameraPos);
        }
    });
    
    // Add as child of NPC
    npc.addChild(nametag);
}

function startWandering(app, npc) {
    // Set up random movement
    let targetPosition = new pc.Vec3();
    let moveDirection = new pc.Vec3();
    let timeSinceDirectionChange = 0;
    
    // Instead of using script system, use the app's update event
    app.on('update', function(dt) {
        timeSinceDirectionChange += dt;
        
        // Change direction periodically
        if (timeSinceDirectionChange >= npc.updateFrequency) {
            // Pick a random point within wander radius
            const angle = Math.random() * Math.PI * 2;
            const distance = Math.random() * npc.wanderRadius;
            
            targetPosition.set(
                npc.getPosition().x + Math.cos(angle) * distance,
                npc.getPosition().y,
                npc.getPosition().z + Math.sin(angle) * distance
            );
            
            // Calculate direction to target
            moveDirection.sub2(targetPosition, npc.getPosition());
            moveDirection.y = 0; // Keep on ground plane
            
            if (moveDirection.length() > 0.1) {
                moveDirection.normalize();
                
                // Update NPC rotation to face movement direction
                const newRotation = Math.atan2(moveDirection.x, moveDirection.z) * 180 / Math.PI;
                npc.setLocalEulerAngles(0, newRotation, 0);
            }
            
            timeSinceDirectionChange = 0;
        }
        
        // Move in the current direction
        const distance = npc.moveSpeed * dt;
        
        const currentPos = npc.getPosition();
        npc.setPosition(
            currentPos.x + moveDirection.x * distance,
            currentPos.y,
            currentPos.z + moveDirection.z * distance
        );
    });
}