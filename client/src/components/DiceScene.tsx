import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import * as CANNON from 'cannon-es';
import { DiceType, RollResult, DICE_CONFIGS } from '../types';
import './DiceScene.css';

interface DiceSceneProps {
  selectedDice: DiceType[];
  rollTrigger: number;
  onRollComplete: (results: RollResult[]) => void;
}

interface DiceObject {
  mesh: THREE.Mesh;
  body: CANNON.Body;
  type: DiceType;
}

const DiceScene: React.FC<DiceSceneProps> = ({ selectedDice, rollTrigger, onRollComplete }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const sceneRef = useRef<THREE.Scene>();
  const rendererRef = useRef<THREE.WebGLRenderer>();
  const cameraRef = useRef<THREE.PerspectiveCamera>();
  const worldRef = useRef<CANNON.World>();
  const diceObjectsRef = useRef<DiceObject[]>([]);
  const animationIdRef = useRef<number>();

  // Initialize scene
  useEffect(() => {
    if (!canvasRef.current) return;

    // Scene setup
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x1a1a2e);
    scene.fog = new THREE.Fog(0x1a1a2e, 10, 50);
    sceneRef.current = scene;

    // Camera setup
    const camera = new THREE.PerspectiveCamera(
      50,
      window.innerWidth / window.innerHeight,
      0.1,
      1000
    );
    camera.position.set(0, 8, 12);
    camera.lookAt(0, 0, 0);
    cameraRef.current = camera;

    // Renderer setup
    const renderer = new THREE.WebGLRenderer({
      canvas: canvasRef.current,
      antialias: true,
      alpha: false
    });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    rendererRef.current = renderer;

    // Lighting
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.6);
    scene.add(ambientLight);

    const directionalLight = new THREE.DirectionalLight(0xffffff, 0.8);
    directionalLight.position.set(5, 10, 7);
    directionalLight.castShadow = true;
    directionalLight.shadow.camera.near = 0.5;
    directionalLight.shadow.camera.far = 50;
    directionalLight.shadow.camera.left = -10;
    directionalLight.shadow.camera.right = 10;
    directionalLight.shadow.camera.top = 10;
    directionalLight.shadow.camera.bottom = -10;
    directionalLight.shadow.mapSize.width = 2048;
    directionalLight.shadow.mapSize.height = 2048;
    scene.add(directionalLight);

    // Add point lights for better dice visibility
    const pointLight1 = new THREE.PointLight(0x4ecdc4, 0.5, 20);
    pointLight1.position.set(-5, 5, 5);
    scene.add(pointLight1);

    const pointLight2 = new THREE.PointLight(0xff6b6b, 0.5, 20);
    pointLight2.position.set(5, 5, -5);
    scene.add(pointLight2);

    // Physics world
    const world = new CANNON.World();
    world.gravity.set(0, -20, 0);
    world.defaultContactMaterial.friction = 0.3;
    world.defaultContactMaterial.restitution = 0.4;
    worldRef.current = world;

    // Floor
    const floorGeometry = new THREE.PlaneGeometry(20, 20);
    const floorMaterial = new THREE.MeshStandardMaterial({
      color: 0x2d3561,
      roughness: 0.8,
      metalness: 0.2
    });
    const floor = new THREE.Mesh(floorGeometry, floorMaterial);
    floor.rotation.x = -Math.PI / 2;
    floor.receiveShadow = true;
    scene.add(floor);

    const floorBody = new CANNON.Body({
      mass: 0,
      shape: new CANNON.Plane()
    });
    floorBody.quaternion.setFromEuler(-Math.PI / 2, 0, 0);
    world.addBody(floorBody);

    // Walls to contain dice
    const wallMaterial = new CANNON.Material();
    const wallHeight = 5;
    const wallDistance = 8;

    const createWall = (x: number, z: number, rotationY: number) => {
      const wallBody = new CANNON.Body({
        mass: 0,
        shape: new CANNON.Box(new CANNON.Vec3(wallDistance, wallHeight, 0.5)),
        material: wallMaterial
      });
      wallBody.position.set(x, wallHeight, z);
      wallBody.quaternion.setFromEuler(0, rotationY, 0);
      world.addBody(wallBody);
    };

    createWall(0, -wallDistance, 0);
    createWall(0, wallDistance, 0);
    createWall(-wallDistance, 0, Math.PI / 2);
    createWall(wallDistance, 0, Math.PI / 2);

    // Handle window resize
    const handleResize = () => {
      if (!camera || !renderer) return;
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth, window.innerHeight);
    };
    window.addEventListener('resize', handleResize);

    // Animation loop
    const clock = new THREE.Clock();
    const animate = () => {
      const delta = Math.min(clock.getDelta(), 0.1);
      world.step(1 / 60, delta, 3);

      // Update dice meshes to match physics bodies
      diceObjectsRef.current.forEach(dice => {
        dice.mesh.position.copy(dice.body.position as any);
        dice.mesh.quaternion.copy(dice.body.quaternion as any);
      });

      renderer.render(scene, camera);
      animationIdRef.current = requestAnimationFrame(animate);
    };
    animate();

    return () => {
      window.removeEventListener('resize', handleResize);
      if (animationIdRef.current) {
        cancelAnimationFrame(animationIdRef.current);
      }
      renderer.dispose();
    };
  }, []);

  // Handle dice rolling
  useEffect(() => {
    if (rollTrigger === 0 || !sceneRef.current || !worldRef.current) return;

    // Clear previous dice
    diceObjectsRef.current.forEach(dice => {
      sceneRef.current?.remove(dice.mesh);
      worldRef.current?.removeBody(dice.body);
    });
    diceObjectsRef.current = [];

    // Create new dice
    const newDice: DiceObject[] = [];

    selectedDice.forEach((diceType, index) => {
      const config = DICE_CONFIGS[diceType];
      const size = 1;

      // Create mesh
      let geometry: THREE.BufferGeometry;
      switch (config.geometry) {
        case 'tetrahedron':
          geometry = new THREE.TetrahedronGeometry(size);
          break;
        case 'box':
          geometry = new THREE.BoxGeometry(size, size, size);
          break;
        case 'octahedron':
          geometry = new THREE.OctahedronGeometry(size);
          break;
        case 'dodecahedron':
          geometry = new THREE.DodecahedronGeometry(size);
          break;
        case 'icosahedron':
          geometry = new THREE.IcosahedronGeometry(size);
          break;
        default:
          geometry = new THREE.DodecahedronGeometry(size * 0.9);
      }

      const material = new THREE.MeshStandardMaterial({
        color: config.color,
        roughness: 0.5,
        metalness: 0.3,
        emissive: config.color,
        emissiveIntensity: 0.2
      });

      const mesh = new THREE.Mesh(geometry, material);
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      sceneRef.current!.add(mesh);

      // Create physics body
      let shape: CANNON.Shape;
      switch (config.geometry) {
        case 'box':
          shape = new CANNON.Box(new CANNON.Vec3(size / 2, size / 2, size / 2));
          break;
        default:
          // Use sphere approximation for other shapes
          shape = new CANNON.Sphere(size);
      }

      const body = new CANNON.Body({
        mass: 1,
        shape: shape,
        linearDamping: 0.3,
        angularDamping: 0.3
      });

      // Position dice in a cluster above the floor
      const angle = (index / selectedDice.length) * Math.PI * 2;
      const radius = Math.max(2, selectedDice.length * 0.5);
      const x = Math.cos(angle) * radius;
      const z = Math.sin(angle) * radius;
      const y = 8 + Math.random() * 2;

      body.position.set(x, y, z);
      mesh.position.copy(body.position as any);

      // Add random rotation and force
      body.angularVelocity.set(
        (Math.random() - 0.5) * 20,
        (Math.random() - 0.5) * 20,
        (Math.random() - 0.5) * 20
      );

      body.velocity.set(
        (Math.random() - 0.5) * 5,
        -2,
        (Math.random() - 0.5) * 5
      );

      worldRef.current!.addBody(body);

      newDice.push({ mesh, body, type: diceType });
    });

    diceObjectsRef.current = newDice;

    // Calculate results after dice settle
    setTimeout(() => {
      const results: RollResult[] = newDice.map(dice => {
        // Simple random result for now
        const config = DICE_CONFIGS[dice.type];
        const value = Math.floor(Math.random() * config.sides) + 1;
        return { diceType: dice.type, value };
      });
      onRollComplete(results);
    }, 3000);

  }, [rollTrigger, selectedDice, onRollComplete]);

  return <canvas ref={canvasRef} className="dice-canvas" />;
};

export default DiceScene;
