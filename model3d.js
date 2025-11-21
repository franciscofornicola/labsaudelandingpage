// 3D Model Loader and Animation Controller
let scene, camera, renderer, model, mixer, clock;
let animationActions = [];
let activeAction = null;

// Immediate test to see if script is running
console.log('model3d.js script loaded!');

// Try to show immediate visual feedback
if (typeof window !== 'undefined') {
    window.addEventListener('DOMContentLoaded', function() {
        const testContainer = document.getElementById('model3d-container');
        if (testContainer) {
            console.log('Container found immediately!');
            // Removed debug borders
        } else {
            console.log('Container NOT found on DOMContentLoaded');
        }
    });
}

// Initialize 3D Scene - prevent multiple initializations
let isInitializing = false;
let isInitialized = false;

function init3DModel() {
    // Prevent multiple initializations
    if (isInitializing || isInitialized) {
        console.log('Already initializing or initialized, skipping...');
        return;
    }
    
    isInitializing = true;
    
    // Wait for THREE and GLTFLoader to be available
    if (typeof THREE === 'undefined') {
        console.log('Waiting for THREE.js...');
        isInitializing = false;
        setTimeout(init3DModel, 100);
        return;
    }
    
    // Check for GLTFLoader in multiple places
    const hasGLTFLoader = typeof GLTFLoader !== 'undefined' || 
                          (typeof window !== 'undefined' && typeof window.GLTFLoader !== 'undefined') ||
                          (typeof THREE !== 'undefined' && (THREE.GLTFLoader || (THREE.examples && THREE.examples.GLTFLoader)));
    
    if (!hasGLTFLoader) {
        console.log('Waiting for GLTFLoader...');
        setTimeout(init3DModel, 100);
        return;
    }

    const container = document.getElementById('model3d-container');
    if (!container) {
        console.error('Container model3d-container not found');
        return;
    }

    console.log('Initializing 3D scene...');
    console.log('THREE:', typeof THREE);
    console.log('GLTFLoader (global):', typeof GLTFLoader);
    console.log('window.GLTFLoader:', typeof window !== 'undefined' ? typeof window.GLTFLoader : 'window not available');
    console.log('THREE.GLTFLoader:', typeof THREE !== 'undefined' ? typeof THREE.GLTFLoader : 'THREE not available');
    
    // Show loading indicator
    container.innerHTML = '<div style="color: #666; text-align: center; padding: 2rem; font-size: 0.9rem;">Carregando modelo 3D...</div>';
    
    // Force container visibility
    container.style.visibility = 'visible';
    container.style.opacity = '1';
    container.style.display = 'block';

    // Scene setup
    scene = new THREE.Scene();
    // Use a light gray background for debugging (can remove later)
    scene.background = new THREE.Color(0xf0f0f0);

    // Ensure container has proper dimensions FIRST
    if (!container.style.width || container.clientWidth === 0) {
        container.style.width = '100%';
    }
    if (!container.style.height || container.clientHeight === 0) {
        container.style.height = '400px';
        container.style.minHeight = '400px';
    }
    
    // Force a reflow to get actual dimensions
    container.offsetHeight;
    
    // Camera setup - use actual container dimensions
    const width = container.clientWidth || 400;
    const height = container.clientHeight || 400;
    
    console.log('Container dimensions before renderer:', width, 'x', height);
    
    // Prevent division by zero
    const aspect = height > 0 ? width / height : 1;
    
    camera = new THREE.PerspectiveCamera(45, aspect, 0.1, 1000);
    camera.position.set(0, 2, 5);
    camera.lookAt(0, 1, 0);
    camera.updateProjectionMatrix();

    // Renderer setup
    renderer = new THREE.WebGLRenderer({ 
        alpha: true, 
        antialias: true,
        powerPreference: "high-performance"
    });
    
    // Set actual pixel size
    const pixelRatio = Math.min(window.devicePixelRatio, 2);
    renderer.setPixelRatio(pixelRatio);
    renderer.setSize(width, height);
    
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    
    // Clear container and add renderer
    container.innerHTML = '';
    container.appendChild(renderer.domElement);
    
    // Ensure canvas is visible and not clipped
    const canvas = renderer.domElement;
    canvas.style.display = 'block';
    canvas.style.position = 'relative';
    canvas.style.width = '100%';
    canvas.style.height = '100%';
    canvas.style.maxWidth = 'none';
    canvas.style.maxHeight = 'none';
    canvas.style.objectFit = 'contain';
    canvas.style.overflow = 'visible';
    
    // No border - clean display
    
    // Ensure container doesn't clip
    container.style.overflow = 'visible';
    container.style.clipPath = 'none';
    
    console.log('Renderer created');
    console.log('Canvas element:', canvas);
    console.log('Canvas actual size:', canvas.width, 'x', canvas.height);
    console.log('Canvas display size:', canvas.clientWidth, 'x', canvas.clientHeight);

    // Lighting
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.7);
    scene.add(ambientLight);

    const directionalLight1 = new THREE.DirectionalLight(0xffffff, 0.9);
    directionalLight1.position.set(5, 10, 5);
    directionalLight1.castShadow = true;
    scene.add(directionalLight1);

    const directionalLight2 = new THREE.DirectionalLight(0xffffff, 0.5);
    directionalLight2.position.set(-5, 5, -5);
    scene.add(directionalLight2);

    // Clock for animations
    clock = new THREE.Clock();

    // Add a simple test object to verify rendering works - make it very visible
    const testGeometry = new THREE.BoxGeometry(2, 2, 2);
    const testMaterial = new THREE.MeshStandardMaterial({ 
        color: 0x00ff00,
        metalness: 0.5,
        roughness: 0.5
    });
    const testCube = new THREE.Mesh(testGeometry, testMaterial);
    testCube.position.set(0, 1.5, 0);
    testCube.userData.isTestObject = true;
    scene.add(testCube);
    
    // Add a ground plane for reference
    const groundGeometry = new THREE.PlaneGeometry(10, 10);
    const groundMaterial = new THREE.MeshStandardMaterial({ 
        color: 0x888888,
        side: THREE.DoubleSide
    });
    const ground = new THREE.Mesh(groundGeometry, groundMaterial);
    ground.rotation.x = -Math.PI / 2;
    ground.position.y = 0;
    ground.userData.isTestObject = true;
    scene.add(ground);
    
    console.log('Test objects added to verify rendering');
    console.log('Canvas element:', renderer.domElement);
    console.log('Canvas dimensions:', renderer.domElement.width, 'x', renderer.domElement.height);
    console.log('Container dimensions:', container.clientWidth, 'x', container.clientHeight);

    // Force initial render multiple times to ensure it shows
    renderer.render(scene, camera);
    requestAnimationFrame(() => {
        renderer.render(scene, camera);
        console.log('Initial render completed');
        
        // Check if canvas is actually in DOM
        const canvasInDOM = container.querySelector('canvas');
        console.log('Canvas in DOM:', !!canvasInDOM);
        if (canvasInDOM) {
            console.log('Canvas is visible:', canvasInDOM.offsetWidth > 0 && canvasInDOM.offsetHeight > 0);
            console.log('Canvas computed style:', window.getComputedStyle(canvasInDOM).display);
        }
    });

    // Mark as initialized
    isInitialized = true;
    isInitializing = false;
    
    // Load model
    loadModel();

    // Handle window resize (only once)
    if (!window.resizeHandlerAdded) {
        window.addEventListener('resize', onWindowResize);
        window.resizeHandlerAdded = true;
    }

    // Start animation loop (only once)
    if (!window.animationStarted) {
        animate();
        window.animationStarted = true;
    }
    
    // Animate test cube
    let testCubeRotation = 0;
    setInterval(function() {
        if (testCube && testCube.parent) {
            testCubeRotation += 0.02;
            testCube.rotation.y = testCubeRotation;
        }
    }, 16);
    
    // Remove test objects after model loads (will be removed in loadModel callback)
    window.removeTestObjects = function() {
        const testObjects = scene.children.filter(child => child.userData.isTestObject);
        testObjects.forEach(obj => {
            scene.remove(obj);
            if (obj.geometry) obj.geometry.dispose();
            if (obj.material) obj.material.dispose();
        });
    };
}

// Create GLTFLoader if not available
function getGLTFLoader() {
    console.log('Getting GLTFLoader...');
    console.log('typeof GLTFLoader:', typeof GLTFLoader);
    console.log('typeof window.GLTFLoader:', typeof window.GLTFLoader);
    console.log('typeof THREE.GLTFLoader:', typeof (typeof THREE !== 'undefined' ? THREE.GLTFLoader : 'undefined'));
    
    // Try multiple ways to access GLTFLoader
    if (typeof GLTFLoader !== 'undefined') {
        console.log('Using global GLTFLoader');
        return new GLTFLoader();
    }
    
    if (typeof window !== 'undefined' && typeof window.GLTFLoader !== 'undefined') {
        console.log('Using window.GLTFLoader');
        return new window.GLTFLoader();
    }
    
    if (typeof THREE !== 'undefined' && THREE.GLTFLoader) {
        console.log('Using THREE.GLTFLoader');
        return new THREE.GLTFLoader();
    }
    
    // Try accessing via THREE examples namespace
    if (typeof THREE !== 'undefined' && THREE.examples && THREE.examples.GLTFLoader) {
        console.log('Using THREE.examples.GLTFLoader');
        return new THREE.examples.GLTFLoader();
    }
    
    console.error('GLTFLoader not found in any location!');
    console.log('Available THREE properties:', typeof THREE !== 'undefined' ? Object.keys(THREE).slice(0, 20) : 'THREE not available');
    
    return null;
}

// Load GLB Model
function loadModel() {
    const loader = getGLTFLoader();
    
    if (!loader) {
        console.error('GLTFLoader not available');
        const container = document.getElementById('model3d-container');
        if (container) {
            container.innerHTML = '<div style="color: #f00; text-align: center; padding: 2rem;">Erro: GLTFLoader não disponível. Verifique o console.</div>';
        }
        return;
    }

    console.log('Creating GLTFLoader instance...');
    console.log('Loader instance:', loader);
    
    // Test if loader has the load method
    if (typeof loader.load !== 'function') {
        console.error('Loader does not have a load method!');
        const container = document.getElementById('model3d-container');
        if (container) {
            container.innerHTML = '<div style="color: #f00; text-align: center; padding: 2rem;">Erro: GLTFLoader inválido. Verifique o console.</div>';
        }
        return;
    }
    
    // Try to load the animated model first
    const modelPath = './lumi/Animation_Walking_withSkin.glb';
    console.log('Attempting to load model from:', modelPath);
    
    loader.load(
        modelPath,
        function(gltf) {
            console.log('Model loaded successfully!');
            model = gltf.scene;
            
            scene.add(model);
            console.log('Model added to scene');
            
            // Wait longer to ensure model is rendered and visible before removing test objects
            setTimeout(function() {
                // Check if model is actually visible before removing test objects
                const box = new THREE.Box3().setFromObject(model);
                const isModelVisible = !box.isEmpty() && box.getSize(new THREE.Vector3()).length() > 0;
                
                console.log('Checking if model is visible before removing test objects...');
                console.log('Model box:', box);
                console.log('Is model visible:', isModelVisible);
                
                if (window.removeTestObjects && model && model.parent && isModelVisible) {
                    console.log('Removing test objects as model loaded successfully and is visible');
                    window.removeTestObjects();
                } else {
                    console.warn('Keeping test objects - model may not be visible yet');
                    // Try again after more time
                    setTimeout(function() {
                        if (window.removeTestObjects && model && model.parent) {
                            console.log('Removing test objects after delay');
                            window.removeTestObjects();
                        }
                    }, 1000);
                }
            }, 500);

            // Set model scale and position - center at origin
            model.scale.set(1, 1, 1);
            model.position.set(0, 0, 0);
            
            // Make sure model is visible by updating matrix
            model.updateMatrixWorld(true);
            
            console.log('Model position:', model.position);
            console.log('Model scale:', model.scale);
            console.log('Model visible:', model.visible);

            // Enable shadows
            model.traverse(function(child) {
                if (child.isMesh) {
                    child.castShadow = true;
                    child.receiveShadow = true;
                }
            });

            // Setup animations
            if (gltf.animations && gltf.animations.length > 0) {
                console.log('Found animations:', gltf.animations.length);
                mixer = new THREE.AnimationMixer(model);
                
                gltf.animations.forEach((clip) => {
                    const action = mixer.clipAction(clip);
                    animationActions.push(action);
                    action.play();
                });
            } else {
                console.log('No animations found in model');
            }

            // Center and adjust camera AFTER model is added and positioned
            setTimeout(function() {
                const box = new THREE.Box3().setFromObject(model);
                const center = box.getCenter(new THREE.Vector3());
                const size = box.getSize(new THREE.Vector3());
                
                console.log('Model bounding box:', box);
                console.log('Model center:', center);
                console.log('Model size:', size);
                
                // Check if bounding box is valid
                if (size.x === 0 && size.y === 0 && size.z === 0) {
                    console.warn('Model bounding box is empty, using default camera position');
                    camera.position.set(0, 2, 5);
                    camera.lookAt(0, 1, 0);
                } else {
                    // Adjust camera to fit entire model - ensure nothing is clipped
                    const maxDim = Math.max(size.x, size.y, size.z);
                    const fov = camera.fov * (Math.PI / 180);
                    let distance = Math.abs(maxDim / 2 / Math.tan(fov / 2));
                    distance = Math.max(distance, 1); // Minimum distance
                    distance *= 3.0; // Add extra padding to ensure entire model is visible
                    
                    // Calculate aspect ratio to ensure model fits in both dimensions
                    const aspect = camera.aspect;
                    const width = size.x;
                    const height = size.y;
                    const depth = size.z;
                    
                    // Ensure model fits considering aspect ratio
                    const distanceX = (width / 2) / Math.tan(fov / 2);
                    const distanceY = (height / 2) / Math.tan(fov / 2) * aspect;
                    distance = Math.max(distance, distanceX, distanceY) * 1.5;
                    
                    // Position camera to view the entire model
                    camera.position.set(
                        center.x, 
                        center.y + size.y * 0.15, // Slightly above center for better view
                        center.z + distance
                    );
                    camera.lookAt(center);
                }
                
                camera.updateProjectionMatrix();
                
                console.log('Camera position:', camera.position);
                console.log('Camera looking at:', center);
                
                // Force render to ensure model is visible
                renderer.render(scene, camera);
                console.log('Model should now be visible!');
            }, 100);

            // Add subtle rotation animation with GSAP (if available)
            if (typeof gsap !== 'undefined') {
                gsap.to(model.rotation, {
                    y: Math.PI * 2,
                    duration: 20,
                    repeat: -1,
                    ease: "none"
                });
            }
        },
        function(progress) {
            // Loading progress
            if (progress.total > 0) {
                const percentComplete = (progress.loaded / progress.total * 100).toFixed(0);
                console.log('Loading model: ' + percentComplete + '%');
            }
        },
        function(error) {
            console.error('Error loading model:', error);
            console.error('Error details:', error.message || error);
            console.error('Error stack:', error.stack);
            console.log('Trying fallback model...');
            
            // Keep test objects visible since model failed to load
            console.log('Model loading failed, keeping test objects visible');
            
            // Show user-friendly error (but don't replace the entire container)
            const container = document.getElementById('model3d-container');
            if (container && error) {
                const errorMsg = error.message || 'Erro ao carregar modelo';
                console.error('Error message:', errorMsg);
                
                // Show error overlay without replacing canvas
                let errorDiv = container.querySelector('.model-error-message');
                if (!errorDiv) {
                    errorDiv = document.createElement('div');
                    errorDiv.className = 'model-error-message';
                    errorDiv.style.cssText = 'position: absolute; top: 10px; left: 10px; right: 10px; background: rgba(255, 0, 0, 0.8); color: white; padding: 1rem; border-radius: 4px; z-index: 1000; font-size: 0.9rem;';
                    container.appendChild(errorDiv);
                }
                
                if (errorMsg.includes('CORS') || errorMsg.includes('Access-Control')) {
                    errorDiv.textContent = 'Erro CORS: Use um servidor local (não file://)';
                } else if (errorMsg.includes('404') || errorMsg.includes('Not Found')) {
                    errorDiv.textContent = 'Arquivo não encontrado. Tentando modelo alternativo...';
                } else {
                    errorDiv.textContent = 'Erro ao carregar modelo. Tentando alternativa...';
                }
            }
            
            // Fallback: try loading the other model
            setTimeout(loadFallbackModel, 500);
        }
    );
}

// Fallback model loader
function loadFallbackModel() {
    const loader = getGLTFLoader();
    
    if (!loader) {
        console.error('GLTFLoader not available for fallback');
        return;
    }
    
    loader.load(
        './lumi/Character_output.glb',
        function(gltf) {
            console.log('Fallback model loaded successfully!');
            model = gltf.scene;
            scene.add(model);
            
            // Remove error message if exists
            const container = document.getElementById('model3d-container');
            if (container) {
                const errorDiv = container.querySelector('.model-error-message');
                if (errorDiv) {
                    errorDiv.remove();
                }
            }
            
            // Remove test objects now that fallback model loaded
            if (window.removeTestObjects) {
                window.removeTestObjects();
            }

            model.scale.set(1, 1, 1);
            model.position.set(0, 0, 0);

            model.traverse(function(child) {
                if (child.isMesh) {
                    child.castShadow = true;
                    child.receiveShadow = true;
                }
            });

            if (gltf.animations && gltf.animations.length > 0) {
                console.log('Found animations:', gltf.animations.length);
                mixer = new THREE.AnimationMixer(model);
                
                gltf.animations.forEach((clip) => {
                    const action = mixer.clipAction(clip);
                    animationActions.push(action);
                    action.play();
                });
            }

            const box = new THREE.Box3().setFromObject(model);
            const center = box.getCenter(new THREE.Vector3());
            const size = box.getSize(new THREE.Vector3());
            
            const maxDim = Math.max(size.x, size.y, size.z);
            const fov = camera.fov * (Math.PI / 180);
            let cameraZ = Math.abs(maxDim / 2 / Math.tan(fov / 2));
            cameraZ *= 1.5;
            
            camera.position.set(center.x, center.y + size.y * 0.2, center.z + cameraZ);
            camera.lookAt(center);

            // Add subtle rotation animation with GSAP (if available)
            if (typeof gsap !== 'undefined') {
                gsap.to(model.rotation, {
                    y: Math.PI * 2,
                    duration: 20,
                    repeat: -1,
                    ease: "none"
                });
            }
        },
        undefined,
        function(error) {
            console.error('Error loading fallback model:', error);
            // Show error message on screen
            const container = document.getElementById('model3d-container');
            if (container) {
                container.innerHTML = '<div style="color: #666; text-align: center; padding: 2rem;">Erro ao carregar modelo 3D. Verifique o console.</div>';
            }
        }
    );
}

// Animation loop
let animationRunning = false;
function animate() {
    if (!animationRunning) {
        animationRunning = true;
        console.log('Animation loop started');
    }
    
    requestAnimationFrame(animate);

    if (!renderer || !scene || !camera) {
        return;
    }

    const delta = clock.getDelta();

    if (mixer) {
        mixer.update(delta);
    }

    // Always render
    renderer.render(scene, camera);
}

// Handle window resize
function onWindowResize() {
    const container = document.getElementById('model3d-container');
    if (!container || !camera || !renderer) return;

    const width = container.clientWidth || 400;
    const height = container.clientHeight || 400;

    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    renderer.setSize(width, height);
}

// Initialize when DOM and scripts are ready
let initAttempts = 0;
const maxAttempts = 50; // Try for 10 seconds

function checkAndInit() {
    initAttempts++;
    console.log(`Attempt ${initAttempts}: Checking for dependencies...`);
    console.log('THREE available:', typeof THREE !== 'undefined');
    console.log('GLTFLoader available:', typeof GLTFLoader !== 'undefined');
    console.log('Document ready:', document.readyState);
    
    const container = document.getElementById('model3d-container');
    console.log('Container found:', !!container);
    
    if (initAttempts > maxAttempts) {
        console.error('Max attempts reached. Could not initialize 3D model.');
        if (container) {
            container.innerHTML = '<div style="color: #f00; text-align: center; padding: 2rem;">Erro: Não foi possível carregar o modelo 3D. Verifique o console.</div>';
        }
        return;
    }
    
    if (typeof THREE === 'undefined') {
        console.log('THREE.js not loaded yet, waiting...');
        setTimeout(checkAndInit, 200);
        return;
    }
    
    // Check for GLTFLoader in multiple places
    const hasGLTFLoader = typeof GLTFLoader !== 'undefined' || 
                          (typeof window !== 'undefined' && typeof window.GLTFLoader !== 'undefined') ||
                          (typeof THREE !== 'undefined' && (THREE.GLTFLoader || (THREE.examples && THREE.examples.GLTFLoader)));
    
    if (!hasGLTFLoader) {
        console.log('GLTFLoader not loaded yet, waiting...');
        setTimeout(checkAndInit, 200);
        return;
    }
    
    if (!container) {
        console.log('Container not found yet, waiting...');
        setTimeout(checkAndInit, 200);
        return;
    }
    
    // Everything is ready! But only initialize once
    if (!isInitialized && !isInitializing) {
        console.log('All dependencies loaded! Initializing 3D model...');
        setTimeout(init3DModel, 100);
    } else {
        console.log('Model already initialized or initializing, skipping...');
    }
}

// Start checking after window load
window.addEventListener('load', function() {
    console.log('Window loaded, starting initialization check...');
    setTimeout(checkAndInit, 500);
});

// Also try on DOMContentLoaded as backup
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function() {
        console.log('DOM loaded, starting initialization check...');
        setTimeout(checkAndInit, 500);
    });
} else {
    // DOM already loaded
    setTimeout(checkAndInit, 500);
}
