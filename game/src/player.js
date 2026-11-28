// 3D First-Person Player Controller, Voxel Physics & Raycast Mining/Building
import { BLOCK_AIR, BLOCK_GEM } from './config.js';

export class PlayerController {
  constructor(camera, world, shadowProjector) {
    this.camera = camera;
    this.world = world;
    this.shadowProjector = shadowProjector;

    this.position = new THREE.Vector3(0, 10, 0);
    this.velocity = new THREE.Vector3();
    this.isGrounded = false;
    this.height = 1.7;
    this.width = 0.5;

    this.gemsCollected = 0;
    this.isDead = false;
    this.selectedBlockType = 1; // Default Stone

    // Controls wrapper
    if (typeof THREE.PointerLockControls !== 'undefined') {
      this.controls = new THREE.PointerLockControls(this.camera, document.body);
    }
  }

  isSolidAt(x, y, z) {
    const bx = Math.round(x);
    const by = Math.round(y);
    const bz = Math.round(z);

    // Physical block
    const block = this.world.getBlock(bx, by, bz);
    if (block !== BLOCK_AIR && block !== BLOCK_GEM) return true;

    // Shadow bridge block
    if (this.shadowProjector.isShadowBridge(bx, by, bz)) return true;

    return false;
  }

  update(delta, input) {
    if (this.isDead) return;

    // Movement acceleration
    const moveDir = new THREE.Vector3();
    if (input.forward) moveDir.z -= 1;
    if (input.backward) moveDir.z += 1;
    if (input.left) moveDir.x -= 1;
    if (input.right) moveDir.x += 1;
    moveDir.normalize();

    // Rotate with camera yaw
    const forward = new THREE.Vector3(0, 0, -1).applyQuaternion(this.camera.quaternion);
    forward.y = 0;
    forward.normalize();
    const right = new THREE.Vector3(1, 0, 0).applyQuaternion(this.camera.quaternion);
    right.y = 0;
    right.normalize();

    const speed = 7.0;
    const accel = new THREE.Vector3();
    accel.addScaledVector(forward, -moveDir.z * speed);
    accel.addScaledVector(right, moveDir.x * speed);

    this.velocity.x = accel.x;
    this.velocity.z = accel.z;

    // Jump
    if (input.jump && this.isGrounded) {
      this.velocity.y = 7.5;
      this.isGrounded = false;
    }

    // Gravity
    this.velocity.y -= 19.6 * delta;

    // Apply Velocity with Simple Axis-Aligned Voxel Collision
    const nextY = this.position.y + this.velocity.y * delta;
    if (this.velocity.y < 0 && this.isSolidAt(this.position.x, nextY - this.height, this.position.z)) {
      this.position.y = Math.ceil(nextY - this.height) + this.height;
      this.velocity.y = 0;
      this.isGrounded = true;
    } else {
      this.position.y = nextY;
      this.isGrounded = false;
    }

    const nextX = this.position.x + this.velocity.x * delta;
    if (!this.isSolidAt(nextX, this.position.y - this.height * 0.5, this.position.z)) {
      this.position.x = nextX;
    }

    const nextZ = this.position.z + this.velocity.z * delta;
    if (!this.isSolidAt(this.position.x, this.position.y - this.height * 0.5, nextZ)) {
      this.position.z = nextZ;
    }

    // Camera follow player position
    this.camera.position.set(this.position.x, this.position.y, this.position.z);

    // Abyss Check
    if (this.position.y < -5) {
      this.isDead = true;
    }

    // Check Gem Collection
    const cx = Math.round(this.position.x);
    const cy = Math.round(this.position.y - 0.5);
    const cz = Math.round(this.position.z);
    for (const gem of this.world.gems) {
      if (!gem.collected && Math.hypot(gem.x - cx, gem.y - cy, gem.z - cz) < 1.5) {
        gem.collected = true;
        this.world.setBlock(gem.x, gem.y, gem.z, BLOCK_AIR);
        this.gemsCollected++;
      }
    }
  }

  raycast(maxDist = 6) {
    const raycaster = new THREE.Raycaster();
    raycaster.setFromCamera(new THREE.Vector2(0, 0), this.camera);
    const origin = raycaster.ray.origin;
    const dir = raycaster.ray.direction;

    let closestDist = maxDist;
    let hit = null;

    // Step along ray
    for (let d = 0.5; d <= maxDist; d += 0.2) {
      const px = Math.round(origin.x + dir.x * d);
      const py = Math.round(origin.y + dir.y * d);
      const pz = Math.round(origin.z + dir.z * d);

      const block = this.world.getBlock(px, py, pz);
      if (block !== BLOCK_AIR && block !== BLOCK_GEM) {
        // Calculate normal
        const prevX = Math.round(origin.x + dir.x * (d - 0.2));
        const prevY = Math.round(origin.y + dir.y * (d - 0.2));
        const prevZ = Math.round(origin.z + dir.z * (d - 0.2));
        return {
          blockPos: { x: px, y: py, z: pz },
          placePos: { x: prevX, y: prevY, z: prevZ },
          type: block
        };
      }
    }
    return null;
  }
}
