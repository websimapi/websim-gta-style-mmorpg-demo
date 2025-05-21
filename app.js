import { createPlayerEntity } from './player.js';
import { createWorld } from './world.js';
import { spawnNPCs } from './npc.js';

// Create the PlayCanvas application
const canvas = document.getElementById('application-canvas');
const app = new pc.Application(canvas);

// Fill the available space at full resolution
app.setCanvasFillMode(pc.FILLMODE_FILL_WINDOW);
app.setCanvasResolution(pc.RESOLUTION_AUTO);

// Ensure our canvas is resized when window changes size
window.addEventListener('resize', () => app.resizeCanvas());

// Register script types before creating entities
// This ensures scripts are available when we create entities
app.scripts.create('playerController', {
    initialize: function() {
        // Initialize player properties
        this.speed = this.speed || 7;
        this.sprintMultiplier = this.sprintMultiplier || 1.5;
        this.jumpForce = this.jumpForce || 400;
        this.cameraDistance = this.cameraDistance || 5;
    }
});

// Create a camera
const camera = new pc.Entity('camera');
camera.addComponent('camera', {
    clearColor: new pc.Color(0.5, 0.6, 0.9),
    farClip: 1000
});
camera.addComponent('audiolistener');
app.root.addChild(camera);

// Create directional light
const light = new pc.Entity('light');
light.addComponent('light', {
    type: 'directional',
    color: new pc.Color(1, 1, 1),
    castShadows: true,
    shadowBias: 0.2,
    shadowDistance: 80,
    normalOffsetBias: 0.05,
    intensity: 1.5
});
light.setLocalEulerAngles(45, 30, 0);
app.root.addChild(light);

// Load assets
let assetsLoaded = false;
const assets = {
    playerModel: {
        url: 'player_model.json',
        type: 'model'
    },
    npcModel: {
        url: 'npc_model.json',
        type: 'model'
    },
    vehicleModel: {
        url: 'vehicle_model.json',
        type: 'model'
    }
};

// Mock asset loading (since we're using placeholders)
setTimeout(() => {
    assetsLoaded = true;
    init();
}, 500);

function init() {
    // Create world environment
    const world = createWorld(app);
    
    // Create player entity
    const player = createPlayerEntity(app, camera);
    
    // Spawn NPCs (other players in the MMORPG)
    const npcs = spawnNPCs(app, 20); // Spawn 20 NPCs
    
    // Start the application update loop
    app.start();
}