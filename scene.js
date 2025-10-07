import { NUMBERS } from "./data/numbers.js";
import { setupInteractivity, setupSceneInteractivity } from "./interactivity.js";

export async function createScene(engine, canvas) {
  const scene = new BABYLON.Scene(engine);
  scene.clearColor = new BABYLON.Color3(0.9, 0.95, 1);

  // Detect mobile
  const isMobile = /Mobi|Android/i.test(navigator.userAgent);

  // --- Camera ---
  const camera = new BABYLON.ArcRotateCamera(
    "camera",
    Math.PI / 2,
    Math.PI / 3,
    35,
    new BABYLON.Vector3(0, 3, 0),
    scene
  );
  camera.attachControl(canvas, true);
  camera.lowerBetaLimit = 0.2;
  camera.upperBetaLimit = Math.PI / 2.1;
  camera.lowerRadiusLimit = 15;
  camera.upperRadiusLimit = 70;
  camera.useAutoRotationBehavior = true;
  camera.autoRotationBehavior.idleRotationSpeed = 0.02;

  // --- Lights ---
  const hemiLight = new BABYLON.HemisphericLight("hemi", new BABYLON.Vector3(0, 1, 0), scene);
  hemiLight.intensity = 0.9;
  const dirLight = new BABYLON.DirectionalLight("dirLight", new BABYLON.Vector3(-0.3, -1, -0.5), scene);
  dirLight.position = new BABYLON.Vector3(10, 20, 10);
  dirLight.intensity = 0.8;

  // --- Ground ---
  const ground = BABYLON.MeshBuilder.CreateGround("ground", { width: 120, height: 120 }, scene);
  const groundMat = new BABYLON.StandardMaterial("groundMat", scene);
  groundMat.albedoColor = new BABYLON.Color3(0.2, 0.5, 0.85);
  groundMat.metallic = 0.1;
  groundMat.roughness = 0.3;
  ground.material = groundMat;

  // --- Skybox ---
  const skybox = BABYLON.MeshBuilder.CreateBox("skyBox", { size: 500 }, scene);
  const skyMat = new BABYLON.StandardMaterial("skyBoxMat", scene);
  skyMat.backFaceCulling = false;
  skyMat.disableLighting = true;
  skyMat.reflectionTexture = new BABYLON.CubeTexture("https://playground.babylonjs.com/textures/skybox", scene);
  skyMat.reflectionTexture.coordinatesMode = BABYLON.Texture.SKYBOX_MODE;
  skybox.material = skyMat;

  // --- Glow Layer (desktop only) ---
  if (!isMobile) {
    const glow = new BABYLON.GlowLayer("glow", scene, { blurKernelSize: 32 });
    glow.intensity = 0.6;
  }

  // --- Bookkeeping ---
  scene.numberMeshes = {};
  scene.numberSounds = {};
  scene.selectedCube = null;
  scene.autoRotate = true;

  const radius = 18;

  // --- Cubes & Balls ---
  NUMBERS.forEach((entry, i) => {
    const angle = (i / NUMBERS.length) * Math.PI * 2;
    const x = Math.cos(angle) * radius;
    const z = Math.sin(angle) * radius;

    // Cube
    const cube = BABYLON.MeshBuilder.CreateBox(`cube_${entry.number}`, { size: 3 }, scene);
    cube.position = new BABYLON.Vector3(x, 1.5, z);
    const cubeMat = new BABYLON.PBRMaterial(`cubeMat_${entry.number}`, scene);
    cubeMat.albedoColor = new BABYLON.Color3(0.95, 0.6, 0.35);
    cubeMat.metallic = 0.3;
    cubeMat.roughness = 0.2;
    cube.material = cubeMat;
    cube.originalColor = cubeMat.albedoColor.clone();

    // Hover (skip mobile)
    cube.actionManager = new BABYLON.ActionManager(scene);
    if (!isMobile) {
      cube.actionManager.registerAction(
        new BABYLON.ExecuteCodeAction(BABYLON.ActionManager.OnPointerOverTrigger, () => {
          if (scene.selectedCube !== cube) cube.material.albedoColor = new BABYLON.Color3(1, 0.8, 0.3);
          document.body.style.cursor = "pointer";
        })
      );
      cube.actionManager.registerAction(
        new BABYLON.ExecuteCodeAction(BABYLON.ActionManager.OnPointerOutTrigger, () => {
          if (scene.selectedCube !== cube) cube.material.albedoColor = cube.originalColor;
          document.body.style.cursor = "default";
        })
      );
    }

    // Click / select
    cube.actionManager.registerAction(
      new BABYLON.ExecuteCodeAction(BABYLON.ActionManager.OnPickTrigger, () => {
        if (scene.selectedCube && scene.selectedCube !== cube)
          scene.selectedCube.material.albedoColor = scene.selectedCube.originalColor;

        if (scene.selectedCube === cube) {
          cube.material.albedoColor = cube.originalColor;
          scene.selectedCube = null;
          scene.autoRotate = true;
        } else {
          cube.material.albedoColor = new BABYLON.Color3(0.3, 1, 0.5);
          scene.selectedCube = cube;
          scene.autoRotate = false;
        }
      })
    );

    // Balls
    const ballRadius = 0.45;
    const ballCount = entry.number;
    const ballDistance = 1.5;
    const balls = [];
    for (let j = 0; j < ballCount; j++) {
      const ball = BABYLON.MeshBuilder.CreateSphere(
        `ball_${entry.number}_${j}`,
        { diameter: ballRadius * 2, segments: isMobile ? 6 : 16 },
        scene
      );
      const angleOffset = (j / ballCount) * Math.PI * 2;
      ball.position = new BABYLON.Vector3(x + Math.cos(angleOffset), 3 + 0.25, z + Math.sin(angleOffset));

      const ballMat = new BABYLON.StandardMaterial(`ballMat_${entry.number}_${j}`, scene);
      const hue = j / ballCount;
      const color = BABYLON.Color3.FromHSV(hue, 0.9, 1);
      ballMat.diffuseColor = color;
      ballMat.emissiveColor = color.scale(0.7);
      ball.material = ballMat;

      balls.push({ mesh: ball, angleOffset });
    }

    // Ball animation
    scene.registerBeforeRender(() => {
      const t = performance.now() / 1000;
      balls.forEach(b => {
        b.mesh.position.x = x + Math.cos(t + b.angleOffset) * ballDistance;
        b.mesh.position.z = z + Math.sin(t + b.angleOffset) * ballDistance;
        b.mesh.position.y = 3 + ballRadius + Math.sin(t * 2 + b.angleOffset) * 0.2;
      });
    });

    // Number label
    const numberLabel = BABYLON.MeshBuilder.CreatePlane(`label_${entry.number}`, { size: 2 }, scene);
    numberLabel.position = new BABYLON.Vector3(x, 4.7, z);
    numberLabel.billboardMode = BABYLON.Mesh.BILLBOARDMODE_ALL;
    const gui = BABYLON.GUI.AdvancedDynamicTexture.CreateForMesh(numberLabel);
    const text = new BABYLON.GUI.TextBlock();
    text.text = `${entry.number}`;
    text.color = "white";
    text.fontSize = 320;
    text.fontWeight = "bold";
    text.outlineColor = "black";
    text.outlineWidth = 12;
    gui.addControl(text);

    // Sound
    if (entry.sound) {
      const sound = new BABYLON.Sound(`sound_${entry.number}`, entry.sound, scene, null, { autoplay: false });
      scene.numberSounds[entry.number] = sound;
    }

    scene.numberMeshes[entry.number] = cube;
    setupInteractivity(scene, cube, entry.number);
  });

  // Scene interactivity
  setupSceneInteractivity(scene, camera);

  // WebXR
  try {
    if (!isMobile) {
      const xr = await scene.createDefaultXRExperienceAsync({ floorMeshes: [ground] });
      scene.xrHelper = xr;
      xr.baseExperience.onStateChangedObservable.add(state => {
        const ui = document.getElementById("ui");
        if (ui) ui.style.display = state === BABYLON.WebXRState.IN_XR ? "none" : "block";
      });
      console.log("✅ VR Ready");
    }
  } catch (err) {
    console.warn("⚠️ WebXR not supported:", err);
  }

  // Auto-rotate cubes
  scene.registerBeforeRender(() => {
    scene.meshes.forEach(mesh => {
      if (mesh.name.startsWith("cube_") && scene.autoRotate) {
        mesh.rotation.y += 0.003;
      }
    });
  });

  return scene;
}