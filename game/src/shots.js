// Screenshot staging for make.fun (?shot=start|play|end)
import { BLOCK_STONE, BLOCK_AMBER, BLOCK_PRISM } from './config.js';

export function stageScreenshotScene(name, world, shadowProjector, player, renderer) {
  if (name === 'start') {
    // Title scene view: Panoramic view of floating islands and sun
    renderer.camera.position.set(0, 16, -14);
    renderer.camera.lookAt(0, 8, 10);
    shadowProjector.updateShadows();
    renderer.rebuildScene();
  } else if (name === 'play') {
    // Play scene: A tower has been built by player, projecting a dramatic purple shadow bridge
    for (let ty = 9; ty <= 17; ty++) {
      world.setBlock(3, ty, 2, BLOCK_STONE);
    }
    world.setBlock(3, 18, 2, BLOCK_AMBER);
    world.setBlock(3, 19, 2, BLOCK_PRISM);

    shadowProjector.updateShadows();
    renderer.rebuildScene();

    // Position player standing directly on the shadow bridge over the abyss
    player.position.set(8, 10.7, 8);
    renderer.camera.position.set(4, 12, 4);
    renderer.camera.lookAt(18, 11, 10);
    renderer.setSelection({ x: 3, y: 17, z: 2 });
  } else if (name === 'end') {
    // Fall / abyss or end scene
    for (let ty = 9; ty <= 15; ty++) {
      world.setBlock(3, ty, 2, BLOCK_STONE);
    }
    shadowProjector.updateShadows();
    renderer.rebuildScene();

    // Dramatic downward perspective of the void abyss
    renderer.camera.position.set(0, 7, 0);
    renderer.camera.lookAt(10, -5, 10);
  }
}
