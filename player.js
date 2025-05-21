export function createPlayerEntity(app, camera) {
    // Create player entity
    const player = new pc.Entity('player');
    
    // Add player components
    player.addComponent('model', {
        type: 'box',  // Placeholder until we have a real model
    });
    
    // Set material for visible representation
    const material = new pc.StandardMaterial();
    material.diffuse = new pc.Color(0.2, 0.3, 0.8);
    material.update();
    player.model.material = material;
    
    // Add a rigidbody and collision component
    player.addComponent('rigidbody', {
        type: 'dynamic',
        mass: 80,
        linearDamping: 0.9,
        angularDamping: 0.9
    });
    
    player.addComponent('collision', {
        type: 'capsule',
        radius: 0.5,
        height: 1.8
    });
    
    // Add script component for custom behavior
    player.addComponent('script');
    player.script.create('playerController', {
        attributes: {
            speed: 7,
            sprintMultiplier: 1.5,
            jumpForce: 400,
            cameraDistance: 5
        }
    });
    
    // Position the player in the world
    player.setLocalPosition(0, 1, 0);
    app.root.addChild(player);
    
    // Set up third-person camera follow
    setupThirdPersonCamera(app, player, camera);
    
    // Set up controls
    setupControls(app, player, camera);
    
    return player;
}

function setupThirdPersonCamera(app, player, camera) {
    // Position the camera behind the player
    const cameraOffset = new pc.Vec3(0, 2, -5);
    
    // Camera follow script
    player.script.create('cameraFollow', {
        attributes: {
            camera: camera,
            offset: cameraOffset,
            smoothness: 0.1
        }
    });
}

function setupControls(app, player, camera) {
    const keyboard = new pc.Keyboard(document);
    const mouse = new pc.Mouse(document.body);
    
    // Mouse look variables
    let mouseX = 0;
    let mouseY = 0;
    let playerYaw = 0;
    
    mouse.on('mousemove', function (e) {
        mouseX += e.dx * 0.2;
        mouseY += e.dy * 0.2;
        mouseY = pc.math.clamp(mouseY, -89, 89);
    });
    
    // Create player control script
    player.script.create('playerInput', {
        attributes: {
            keyboard: keyboard,
            mouseX: mouseX,
            mouseY: mouseY,
            playerYaw: playerYaw,
            camera: camera
        }
    });
}

// Register the camera follow script
pc.script.create('cameraFollow', {
    initialize: function() {
        this.camera = this.camera || this.app.root.findByName('camera');
        this.offset = this.offset || new pc.Vec3(0, 2, -5);
        this.smoothness = this.smoothness || 0.1;
    },
    
    update: function(dt) {
        if (!this.camera) return;
        
        // Get player position
        const playerPos = this.entity.getPosition();
        
        // Calculate target camera position (behind and above player)
        const targetPos = new pc.Vec3(
            playerPos.x + this.offset.x,
            playerPos.y + this.offset.y,
            playerPos.z + this.offset.z
        );
        
        // Smoothly move camera to target position
        const currentPos = this.camera.getPosition();
        const newPos = new pc.Vec3(
            pc.math.lerp(currentPos.x, targetPos.x, this.smoothness),
            pc.math.lerp(currentPos.y, targetPos.y, this.smoothness),
            pc.math.lerp(currentPos.z, targetPos.z, this.smoothness)
        );
        
        this.camera.setPosition(newPos);
        
        // Make camera look at player
        this.camera.lookAt(playerPos.x, playerPos.y + 1, playerPos.z);
    }
});

// Register the player input script
pc.script.create('playerInput', {
    initialize: function() {
        this.keyboard = this.keyboard || new pc.Keyboard(document);
        this.mouseX = this.mouseX || 0;
        this.mouseY = this.mouseY || 0;
        this.playerYaw = this.playerYaw || 0;
        this.camera = this.camera || this.app.root.findByName('camera');
    },
    
    update: function(dt) {
        if (!this.entity.rigidbody) return;
        
        // Update player rotation based on mouse
        this.playerYaw = this.mouseX;
        this.entity.setLocalEulerAngles(0, this.playerYaw, 0);
        
        // Get current forward and right vectors
        const forward = this.camera.forward;
        const right = this.camera.right;
        forward.y = 0;
        right.y = 0;
        forward.normalize();
        right.normalize();
        
        // Calculate movement direction
        const movement = new pc.Vec3();
        
        if (this.keyboard.isPressed(pc.KEY_W)) {
            movement.add(forward);
        }
        if (this.keyboard.isPressed(pc.KEY_S)) {
            movement.sub(forward);
        }
        if (this.keyboard.isPressed(pc.KEY_A)) {
            movement.sub(right);
        }
        if (this.keyboard.isPressed(pc.KEY_D)) {
            movement.add(right);
        }
        
        // Normalize movement vector if needed
        if (movement.length() > 0) {
            movement.normalize();
        }
        
        // Apply movement speed
        const controller = this.entity.script.playerController;
        const speed = this.keyboard.isPressed(pc.KEY_SHIFT) && controller ? 
            controller.speed * controller.sprintMultiplier : 
            (controller ? controller.speed : 7);
        
        movement.scale(speed * dt);
        
        // Set player velocity
        const currentVelocity = this.entity.rigidbody.linearVelocity;
        this.entity.rigidbody.linearVelocity = new pc.Vec3(
            movement.x, 
            currentVelocity.y, 
            movement.z
        );
        
        // Handle jumping
        if (this.keyboard.wasPressed(pc.KEY_SPACE) && controller) {
            this.entity.rigidbody.applyImpulse(0, controller.jumpForce, 0);
        }
    }
});