export function createWorld(app) {
    // Create ground plane
    createGround(app);
    
    // Create city environment
    createCity(app);
    
    // Create sky
    createSky(app);
    
    return {
        // Return any world-related functions or objects here
    };
}

function createGround(app) {
    // Create ground entity
    const ground = new pc.Entity('ground');
    
    // Add a render component with a plane mesh
    ground.addComponent('render', {
        type: 'plane'
    });
    
    // Add a collision component
    ground.addComponent('collision', {
        type: 'box',
        halfExtents: new pc.Vec3(100, 0.1, 100)
    });
    
    // Add a rigidbody component
    ground.addComponent('rigidbody', {
        type: 'static'
    });
    
    // Set the scale for a large ground plane
    ground.setLocalScale(200, 1, 200);
    
    // Create a material for the ground
    const material = new pc.StandardMaterial();
    material.diffuse = new pc.Color(0.4, 0.4, 0.4);
    material.update();
    ground.render.material = material;
    
    // Add the ground to the scene
    app.root.addChild(ground);
}

function createCity(app) {
    // Create a city layout with buildings
    const buildingCount = 30;
    const citySize = 80;
    
    for (let i = 0; i < buildingCount; i++) {
        // Random position within the city limits
        const x = Math.random() * citySize - citySize/2;
        const z = Math.random() * citySize - citySize/2;
        
        // Random building size
        const width = 3 + Math.random() * 10;
        const depth = 3 + Math.random() * 10;
        const height = 5 + Math.random() * 15;
        
        createBuilding(app, x, z, width, depth, height);
    }
    
    // Create roads
    createRoads(app, citySize);
}

function createBuilding(app, x, z, width, depth, height) {
    // Create building entity
    const building = new pc.Entity('building');
    
    // Add a model component with a box mesh
    building.addComponent('model', {
        type: 'box'
    });
    
    // Add a collision component
    building.addComponent('collision', {
        type: 'box',
        halfExtents: new pc.Vec3(width/2, height/2, depth/2)
    });
    
    // Add a rigidbody component
    building.addComponent('rigidbody', {
        type: 'static'
    });
    
    // Position and scale the building
    building.setLocalPosition(x, height/2, z);
    building.setLocalScale(width, height, depth);
    
    // Create a material for the building
    const material = new pc.StandardMaterial();
    
    // Random building color
    const r = 0.3 + Math.random() * 0.3;
    const g = 0.3 + Math.random() * 0.3;
    const b = 0.3 + Math.random() * 0.3;
    material.diffuse = new pc.Color(r, g, b);
    
    material.update();
    building.model.material = material;
    
    // Add the building to the scene
    app.root.addChild(building);
}

function createRoads(app, citySize) {
    // Create a grid of roads
    const roadWidth = 6;
    const roadCount = 7;
    const roadSpacing = citySize / (roadCount - 1);
    
    for (let i = 0; i < roadCount; i++) {
        // X-direction road
        createRoad(
            app, 
            0, 
            (i * roadSpacing) - citySize/2, 
            citySize, 
            roadWidth, 
            true
        );
        
        // Z-direction road
        createRoad(
            app, 
            (i * roadSpacing) - citySize/2, 
            0, 
            citySize, 
            roadWidth, 
            false
        );
    }
}

function createRoad(app, x, z, length, width, isXAxis) {
    // Create road entity
    const road = new pc.Entity('road');
    
    // Add a model component with a plane mesh
    road.addComponent('model', {
        type: 'plane'
    });
    
    // Position and scale the road
    if (isXAxis) {
        road.setLocalPosition(x, 0.01, z);
        road.setLocalScale(length, 1, width);
    } else {
        road.setLocalPosition(x, 0.01, z);
        road.setLocalScale(width, 1, length);
    }
    
    // Create a material for the road
    const material = new pc.StandardMaterial();
    material.diffuse = new pc.Color(0.1, 0.1, 0.1);
    material.update();
    road.model.material = material;
    
    // Add the road to the scene
    app.root.addChild(road);
}

function createSky(app) {
    // Create a light blue skybox
    const assets = {
        skybox: new pc.Asset('skybox', 'cubemap', {
            url: 'skybox.png'
        })
    };
    
    // Set the skybox
    app.scene.skyboxMip = 0;
    app.scene.skyboxIntensity = 0.6;
    app.scene.envAtlas = assets.skybox.resource;
}

