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
    
    // Add NPC behavior component
    npc.addComponent('script');
    npc.script.create('npcController', {
        attributes: {
            moveSpeed: 2 + Math.random() * 2,
            wanderRadius: 20,
            updateFrequency: 3
        }
    });
    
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
    
    // Add script component for billboard behavior
    nametag.addComponent('script');
    nametag.script.create('billboardText', {
        attributes: {
            camera: app.root.findByName('camera')
        }
    });
    
    // Add as child of NPC
    npc.addChild(nametag);
}

// NPC Controller script - register before creating entities
pc.script.create('npcController', {
    initialize: function() {
        this.targetPosition = new pc.Vec3();
        this.moveDirection = new pc.Vec3();
        this.timeSinceDirectionChange = 0;
        
        // Get attributes with default values if not set
        this.moveSpeed = this.moveSpeed || 2;
        this.wanderRadius = this.wanderRadius || 20;
        this.updateFrequency = this.updateFrequency || 3;
    },

    update: function(dt) {
        this.timeSinceDirectionChange += dt;
        
        // Change direction periodically
        if (this.timeSinceDirectionChange >= this.updateFrequency) {
            // Pick a random point within wander radius
            const angle = Math.random() * Math.PI * 2;
            const distance = Math.random() * this.wanderRadius;
            const npcPos = this.entity.getPosition();
            
            this.targetPosition.set(
                npcPos.x + Math.cos(angle) * distance,
                npcPos.y,
                npcPos.z + Math.sin(angle) * distance
            );
            
            // Calculate direction to target
            this.moveDirection.sub2(this.targetPosition, npcPos);
            this.moveDirection.y = 0; // Keep on ground plane
            
            if (this.moveDirection.length() > 0.1) {
                this.moveDirection.normalize();
                
                // Update NPC rotation to face movement direction
                const newRotation = Math.atan2(this.moveDirection.x, this.moveDirection.z) * 180 / Math.PI;
                this.entity.setLocalEulerAngles(0, newRotation, 0);
            }
            
            this.timeSinceDirectionChange = 0;
        }
        
        // Move in the current direction
        const distance = this.moveSpeed * dt;
        const currentPos = this.entity.getPosition();
        
        this.entity.setPosition(
            currentPos.x + this.moveDirection.x * distance,
            currentPos.y,
            currentPos.z + this.moveDirection.z * distance
        );
    }
});

// Billboard script for making text face camera
pc.script.create('billboardText', {
    initialize: function() {
        // Default to first camera if not specified
        if (!this.camera) {
            this.camera = this.app.root.findByName('camera');
        }
    },
    
    update: function() {
        if (this.camera) {
            // Make the text face the camera
            const cameraPos = this.camera.getPosition();
            this.entity.lookAt(cameraPos);
        }
    }
});