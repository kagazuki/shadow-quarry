// Voxel configuration and block definitions for Shadow Quarry
export const CHUNK_SIZE = 16;
export const WORLD_CHUNKS_X = 5;
export const WORLD_CHUNKS_Z = 5;
export const WORLD_HEIGHT = 24;

export const BLOCK_AIR = 0;
export const BLOCK_STONE = 1;
export const BLOCK_MARBLE = 2;
export const BLOCK_AMBER = 3;
export const BLOCK_PRISM = 4;
export const BLOCK_GEM = 5;
export const BLOCK_SHADOW = 6; // Walking bridge formed by cast shadow

export const BLOCK_COLORS = {
  [BLOCK_STONE]: 0x64748b,
  [BLOCK_MARBLE]: 0xe2e8f0,
  [BLOCK_AMBER]: 0xf59e0b,
  [BLOCK_PRISM]: 0x06b6d4,
  [BLOCK_GEM]: 0xec4899,
  [BLOCK_SHADOW]: 0x8b5cf6 // Vibrant purple luminous shadow bridge
};

export const SUN_DIR = { x: 0.6, y: -0.8, z: 0.6 }; // Fixed light vector for shadow projection
