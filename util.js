export function focusOnNumber(scene, camera, number) {
  const mesh = scene.numberMeshes[number];
  if (!mesh) return;

  // Animate camera to cube
  const target = mesh.getAbsolutePosition().clone();
  target.y += 2;
  BABYLON.Animation.CreateAndStartAnimation(
    "camTargetAnim",
    camera,
    "target",
    30,
    60,
    camera.target.clone(),
    target,
    BABYLON.Animation.ANIMATIONLOOPMODE_CONSTANT
  );

  BABYLON.Animation.CreateAndStartAnimation(
    "camRadiusAnim",
    camera,
    "radius",
    30,
    60,
    camera.radius,
    15,
    BABYLON.Animation.ANIMATIONLOOPMODE_CONSTANT
  );
}

export function resetCamera(camera) {
  BABYLON.Animation.CreateAndStartAnimation(
    "camReset",
    camera,
    "target",
    30,
    60,
    camera.target.clone(),
    new BABYLON.Vector3(0, 0, 0),
    BABYLON.Animation.ANIMATIONLOOPMODE_CONSTANT
  );
  BABYLON.Animation.CreateAndStartAnimation(
    "radiusReset",
    camera,
    "radius",
    30,
    60,
    camera.radius,
    50,
    BABYLON.Animation.ANIMATIONLOOPMODE_CONSTANT
  );
}

export function playNumberSound(scene, number) {
  if (scene.currentlyPlayingSound) {
    scene.currentlyPlayingSound.stop();
    scene.currentlyPlayingSound = null;
  }
  const sound = scene.numberSounds[number];
  if (sound && !sound.isPlaying) {
    sound.play();
    scene.currentlyPlayingSound = sound;
  }
}

export function stopCurrentSound(scene) {
  if (scene.currentlyPlayingSound) {
    scene.currentlyPlayingSound.stop();
    scene.currentlyPlayingSound = null;
  }
}