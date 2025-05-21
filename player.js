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
    
    app.on('update', function(dt) {
        // Get player position
        const playerPos = player.getPosition();
        
        // Calculate target camera position (behind and above player)
        const targetPos = new pc.Vec3(
            playerPos.x + cameraOffset.x,
            playerPos.y + cameraOffset.y,
            playerPos.z + cameraOffset.z
        );
        
        // Smoothly move camera to target position
        const currentPos = camera.getPosition();
        const newPos = new pc.Vec3(
            pc.math.lerp(currentPos.x, targetPos.x, 0.1),
            pc.math.lerp(currentPos.y, targetPos.y, 0.1),
            pc.math.lerp(currentPos.z, targetPos.z, 0.1)
        );
        
        camera.setPosition(newPos);
        
        // Make camera look at player
        camera.lookAt(playerPos.x, playerPos.y + 1, playerPos.z);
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
    
    app.on('update', function (dt) {
        // Update player rotation based on mouse
        playerYaw = mouseX;
        player.setLocalEulerAngles(0, playerYaw, 0);
        
        // Get current forward and right vectors
        const forward = camera.forward;
        const right = camera.right;
        forward.y = 0;
        right.y = 0;
        forward.normalize();
        right.normalize();
        
        // Calculate movement direction
        const movement = new pc.Vec3();
        
        if (keyboard.isPressed(pc.KEY_W)) {
            movement.add(forward);
        }
        if (keyboard.isPressed(pc.KEY_S)) {
            movement.sub(forward);
        }
        if (keyboard.isPressed(pc.KEY_A)) {
            movement.sub(right);
        }
        if (keyboard.isPressed(pc.KEY_D)) {
            movement.add(right);
        }
        
        // Normalize movement vector if needed
        if (movement.length() > 0) {
            movement.normalize();
        }
        
        // Apply movement speed
        const speed = keyboard.isPressed(pc.KEY_SHIFT) ? 
            player.script.playerController.speed * player.script.playerController.sprintMultiplier : 
            player.script.playerController.speed;
        
        movement.scale(speed * dt);
        
        // Set player velocity
        const currentVelocity = player.rigidbody.linearVelocity;
        player.rigidbody.linearVelocity = new pc.Vec3(
            movement.x, 
            currentVelocity.y, 
            movement.z
        );
        
        // Handle jumping
        if (keyboard.wasPressed(pc.KEY_SPACE)) {
            player.rigidbody.applyImpulse(0, player.script.playerController.jumpForce, 0);
        }
    });
}

