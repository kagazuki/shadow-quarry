// Voxel World generator and chunk manager
import {
  BLOCK_AIR, BLOCK_STONE, BLOCK_MARBLE, BLOCK_AMBER, BLOCK_PRISM, BLOCK_GEM,
  CHUNK_SIZE, WORLD_CHUNKS_X, WORLD_CHUNKS_Z, WORLD_HEIGHT
} from './config.js';

export class WorldManager {
  constructor(seed = 12345) {
    this.seed = seed;
    this.grid = new Map(); // "x,y,z" => block_id
    this.gems = [];
    this.initIslands();
  }

  coordKey(x, y, z) {
    return `${x},${y},${z}`;
  }

  setBlock(x, y, z, id) {
    if (y < 0 || y >= WORLD_HEIGHT) return;
    const key = this.coordKey(x, y, z);
    if (id === BLOCK_AIR) {
      this.grid.delete(key);
    } else {
      this.grid.set(key, id);
    }
  }

  getBlock(x, y, z) {
    if (y < 0 || y >= WORLD_HEIGHT) return BLOCK_AIR;
    return this.grid.get(this.coordKey(x, y, z)) || BLOCK_AIR;
  }

  initIslands() {
    this.grid.clear();
    this.gems = [];

    // Island 1: Starting Quarry (Center: 0, 8, 0)
    this.generateIsland(0, 8, 0, 7, BLOCK_STONE, BLOCK_MARBLE);

    // Island 2: Amber Heights (Separated by chasm: 18, 12, 10)
    this.generateIsland(18, 11, 10, 6, BLOCK_AMBER, BLOCK_STONE);

    // Island 3: Prism Ridge (Separated by chasm: -16, 14, 14)
    this.generateIsland(-16, 13, 14, 6, BLOCK_PRISM, BLOCK_MARBLE);

    // Island 4: Zenith Sanctuary (Distant destination: 6, 16, 26)
    this.generateIsland(6, 15, 26, 7, BLOCK_MARBLE, BLOCK_PRISM);

    // Place 6 Void Gems across distant peaks
    this.placeGem(18, 14, 10);
    this.placeGem(20, 13, 12);
    this.placeGem(-16, 16, 14);
    this.placeGem(-18, 15, 12);
    this.placeGem(6, 18, 26);
    this.placeGem(8, 17, 28);
  }

  generateIsland(cx, cy, cz, radius, primaryBlock, secondaryBlock) {
    for (let dx = -radius; dx <= radius; dx++) {
      for (let dz = -radius; dz <= radius; dz++) {
        const dist = Math.sqrt(dx * dx + dz * dz);
        if (dist <= radius) {
          const depth = Math.floor((radius - dist) * 1.5) + 2;
          for (let dy = 0; dy < depth; dy++) {
            const blockType = (dy === depth - 1) ? secondaryBlock : primaryBlock;
            this.setBlock(cx + dx, cy - dy, cz + dz, blockType);
          }
        }
      }
    }
  }

  placeGem(x, y, z) {
    this.setBlock(x, y, z, BLOCK_GEM);
    this.gems.push({ x, y, z, collected: false });
  }
}
