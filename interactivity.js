// interactivity.js
// This file defines helper functions for cube and scene interactivity

// Named export
export function setupInteractivity(scene, cube, number) {
  // Example: Play sound on click
  if (scene.numberSounds[number]) {
    cube.actionManager.registerAction(
      new BABYLON.ExecuteCodeAction(BABYLON.ActionManager.OnPickTrigger, () => {
        scene.numberSounds[number].play();
      })
    );
  }
}

// Named export
export function setupSceneInteractivity(scene, camera) {
  // Optional: Stop auto rotation when pointer is down
  scene.onPointerDown = function () {
    if (camera.autoRotationBehavior) camera.autoRotationBehavior.idleRotationSpeed = 0;
  };
  scene.onPointerUp = function () {
    if (camera.autoRotationBehavior) camera.autoRotationBehavior.idleRotationSpeed = 0.0003;
  };
}