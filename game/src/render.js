// High-Performance Instanced WebGL Voxel & Shadow Renderer
import {
  BLOCK_AIR, BLOCK_STONE, BLOCK_MARBLE, BLOCK_AMBER, BLOCK_PRISM, BLOCK_GEM, BLOCK_SHADOW,
  BLOCK_COLORS
} from './config.js';
import { BRIDGE_ELEVATION } from './shadows.js';

export class VoxelRenderer {
  constructor(canvas, world, shadowProjector) {
    this.canvas = canvas;
    this.world = world;
    this.shadowProjector = shadowProjector;

    // Three.js Scene Setup
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x0c101d);
    this.scene.fog = new THREE.FogExp2(0x0c101d, 0.015);

    this.camera = new THREE.PerspectiveCamera(70, window.innerWidth / window.innerHeight, 0.1, 150);
    this.camera.position.set(0, 11, 6);

    this.renderer = new THREE.WebGLRenderer({ canvas: this.canvas, antialias: true });
    this.renderer.setSize(window.innerWidth, window.innerHeight);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));

    // Lighting
    const ambientLight = new THREE.AmbientLight(0xdbeafe, 0.6);
    this.scene.add(ambientLight);

    const dirLight = new THREE.DirectionalLight(0xfffbeb, 1.2);
    dirLight.position.set(20, 40, 20);
    this.scene.add(dirLight);

    // Geometry & Materials
    this.boxGeometry = new THREE.BoxGeometry(1, 1, 1);
    this.materials = {
      [BLOCK_STONE]: new THREE.MeshLambertMaterial({ color: BLOCK_COLORS[BLOCK_STONE] }),
      [BLOCK_MARBLE]: new THREE.MeshLambertMaterial({ color: BLOCK_COLORS[BLOCK_MARBLE] }),
      [BLOCK_AMBER]: new THREE.MeshLambertMaterial({ color: BLOCK_COLORS[BLOCK_AMBER] }),
      [BLOCK_PRISM]: new THREE.MeshLambertMaterial({ color: BLOCK_COLORS[BLOCK_PRISM] }),
      [BLOCK_GEM]: new THREE.MeshBasicMaterial({ color: BLOCK_COLORS[BLOCK_GEM] }),
      [BLOCK_SHADOW]: new THREE.MeshBasicMaterial({
        color: BLOCK_COLORS[BLOCK_SHADOW],
        transparent: true,
        opacity: 0.85
      })
    };

    this.instancedMeshes = new Map();
    this.dummy = new THREE.Object3D();

    // Wireframe cursor for targeted block
    const wireGeo = new THREE.BoxGeometry(1.02, 1.02, 1.02);
    const wireMat = new THREE.LineBasicMaterial({ color: 0xffffff, linewidth: 2 });
    this.selectionBox = new THREE.LineSegments(new THREE.EdgesGeometry(wireGeo), wireMat);
    this.selectionBox.visible = false;
    this.scene.add(this.selectionBox);

    window.addEventListener('resize', () => this.onResize());
  }

  onResize() {
    this.camera.aspect = window.innerWidth / window.innerHeight;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(window.innerWidth, window.innerHeight);
  }

  rebuildScene() {
    // Clean old instanced meshes
    for (const mesh of this.instancedMeshes.values()) {
      this.scene.remove(mesh);
      mesh.geometry.dispose();
    }
    this.instancedMeshes.clear();

    // Group blocks by type
    const groups = new Map();
    for (const [key, blockId] of this.world.grid.entries()) {
      if (blockId === BLOCK_AIR) continue;
      const [x, y, z] = key.split(',').map(Number);
      if (!groups.has(blockId)) groups.set(blockId, []);
      groups.get(blockId).push({ x, y, z });
    }

    // Add shadow bridge blocks to groups
    const shadowBlocks = [];
    for (const sKey of this.shadowProjector.shadowGrid.keys()) {
      const [sx, sz] = sKey.split(',').map(Number);
      shadowBlocks.push({ x: sx, y: BRIDGE_ELEVATION, z: sz });
    }
    if (shadowBlocks.length > 0) {
      groups.set(BLOCK_SHADOW, shadowBlocks);
    }

    // Build InstancedMesh per group
    for (const [blockId, list] of groups.entries()) {
      const mat = this.materials[blockId];
      if (!mat) continue;
      const instMesh = new THREE.InstancedMesh(this.boxGeometry, mat, list.length);
      for (let i = 0; i < list.length; i++) {
        this.dummy.position.set(list[i].x, list[i].y, list[i].z);
        this.dummy.updateMatrix();
        instMesh.setMatrixAt(i, this.dummy.matrix);
      }
      instMesh.instanceMatrix.needsUpdate = true;
      this.scene.add(instMesh);
      this.instancedMeshes.set(blockId, instMesh);
    }
  }

  setSelection(targetPos) {
    if (targetPos) {
      this.selectionBox.position.set(targetPos.x, targetPos.y, targetPos.z);
      this.selectionBox.visible = true;
    } else {
      this.selectionBox.visible = false;
    }
  }

  render() {
    this.renderer.render(this.scene, this.camera);
  }
}
