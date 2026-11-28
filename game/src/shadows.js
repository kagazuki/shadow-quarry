// Shadow Projector & Shadow Grid (The Twist Engine)
// Projects shadows from elevated blocks onto a bridge elevation plane across the void
import { BLOCK_AIR, BLOCK_SHADOW, SUN_DIR } from './config.js';

export const BRIDGE_ELEVATION = 9; // Height of the walkable shadow plane

export class ShadowProjector {
  constructor(world) {
    this.world = world;
    this.shadowGrid = new Map(); // "x,z" => count of cast rays
  }

  updateShadows() {
    this.shadowGrid.clear();

    // Iterate all placed physical blocks in the world
    for (const [key, blockId] of this.world.grid.entries()) {
      if (blockId === BLOCK_AIR || blockId === BLOCK_SHADOW) continue;
      const [bx, by, bz] = key.split(',').map(Number);

      // Only blocks above the bridge plane cast shadows down onto the bridge elevation
      if (by > BRIDGE_ELEVATION) {
        const heightDiff = by - BRIDGE_ELEVATION;
        // Project along inverse sun ray
        const shadowX = Math.round(bx + heightDiff * (SUN_DIR.x / Math.abs(SUN_DIR.y)));
        const shadowZ = Math.round(bz + heightDiff * (SUN_DIR.z / Math.abs(SUN_DIR.y)));

        // Check if there is already a solid block in the world at this bridge spot
        if (this.world.getBlock(shadowX, BRIDGE_ELEVATION, shadowZ) === BLOCK_AIR) {
          const sKey = `${shadowX},${shadowZ}`;
          this.shadowGrid.set(sKey, (this.shadowGrid.get(sKey) || 0) + 1);
        }
      }
    }
  }

  isShadowBridge(x, y, z) {
    if (Math.round(y) !== BRIDGE_ELEVATION) return false;
    return (this.shadowGrid.get(`${Math.round(x)},${Math.round(z)}`) || 0) > 0;
  }
}
