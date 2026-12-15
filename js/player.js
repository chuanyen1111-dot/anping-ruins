import * as THREE from 'three';

/**
 * 建立現代考古探險者 3D 角色模型
 */
export function createExplorerModel({ withHeadlamp = true } = {}) {
  const root = new THREE.Group();
  root.name = 'ExplorerCharacter';

  const skinMat = new THREE.MeshStandardMaterial({ color: 0xe6b89c, roughness: 0.72 });
  const eyeMat = new THREE.MeshStandardMaterial({ color: 0x1e1c1a, roughness: 0.4 });
  const jacketMat = new THREE.MeshStandardMaterial({ color: 0xb58d58, roughness: 0.75 });
  const shirtMat = new THREE.MeshStandardMaterial({ color: 0x3b4d47, roughness: 0.8 });
  const pantsMat = new THREE.MeshStandardMaterial({ color: 0x3d3630, roughness: 0.85 });
  const bootMat = new THREE.MeshStandardMaterial({ color: 0x241912, roughness: 0.7 });
  const packMat = new THREE.MeshStandardMaterial({ color: 0x5c4632, roughness: 0.82 });
  const hatMat = new THREE.MeshStandardMaterial({ color: 0x8b6b43, roughness: 0.75 });
  const bandMat = new THREE.MeshStandardMaterial({ color: 0x2b1d12, roughness: 0.6 });
  const metalMat = new THREE.MeshStandardMaterial({ color: 0x383c42, metalness: 0.75, roughness: 0.35 });
  const lensMat = new THREE.MeshStandardMaterial({
    color: 0xfff6d6,
    emissive: 0xffdf8e,
    emissiveIntensity: withHeadlamp ? 2.2 : 0.4,
    roughness: 0.2,
  });

  const bodyPivot = new THREE.Group();
  root.add(bodyPivot);

  // 軀幹
  const torso = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.58, 0.28), jacketMat);
  torso.position.y = 1.05;
  torso.castShadow = true;
  torso.receiveShadow = true;
  bodyPivot.add(torso);

  // 內搭領口
  const chest = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.24, 0.295), shirtMat);
  chest.position.set(0, 1.18, 0.005);
  bodyPivot.add(chest);

  // 探險背包（在背面 -Z 朝向角色前方時為 -Z？注意角色面向 +Z 還是 -Z：讓角色本地前方為 +Z，背包在 -Z）
  const backpack = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.46, 0.2), packMat);
  backpack.position.set(0, 1.08, -0.22);
  backpack.castShadow = true;
  bodyPivot.add(backpack);

  const bedroll = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.4, 10), shirtMat);
  bedroll.rotation.z = Math.PI / 2;
  bedroll.position.set(0, 1.33, -0.22);
  bedroll.castShadow = true;
  bodyPivot.add(bedroll);

  // 頭部
  const headGroup = new THREE.Group();
  headGroup.position.set(0, 1.48, 0);
  bodyPivot.add(headGroup);

  const head = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.3, 0.3), skinMat);
  head.castShadow = true;
  headGroup.add(head);

  // 五官細節（雙眼）
  const leftEye = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.045, 0.02), eyeMat);
  leftEye.position.set(-0.06, 0.02, 0.148);
  headGroup.add(leftEye);
  const rightEye = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.045, 0.02), eyeMat);
  rightEye.position.set(0.06, 0.02, 0.148);
  headGroup.add(rightEye);

  // 探險寬邊帽
  const hatBrim = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.04, 16), hatMat);
  hatBrim.position.y = 0.14;
  hatBrim.castShadow = true;
  headGroup.add(hatBrim);

  const hatCrown = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.18, 0.15, 14), hatMat);
  hatCrown.position.y = 0.22;
  hatCrown.castShadow = true;
  headGroup.add(hatCrown);

  const hatBand = new THREE.Mesh(new THREE.CylinderGeometry(0.182, 0.185, 0.04, 14), bandMat);
  hatBand.position.y = 0.165;
  headGroup.add(hatBand);

  // 頭頂探明燈（頭燈固定帶、金屬燈座與發光燈鏡）
  const lampStrap = new THREE.Mesh(new THREE.CylinderGeometry(0.175, 0.178, 0.032, 16), metalMat);
  lampStrap.position.y = 0.21;
  headGroup.add(lampStrap);

  const lampHousing = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.075, 0.075), metalMat);
  lampHousing.position.set(0, 0.21, 0.18);
  lampHousing.castShadow = true;
  headGroup.add(lampHousing);

  const lampLens = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.042, 0.032, 14), lensMat);
  lampLens.rotation.x = Math.PI / 2;
  lampLens.position.set(0, 0.21, 0.222);
  headGroup.add(lampLens);

  // 手臂（肩關節樞軸）
  const leftArmPivot = new THREE.Group();
  leftArmPivot.position.set(-0.31, 1.29, 0);
  bodyPivot.add(leftArmPivot);
  const leftArm = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.52, 0.14), jacketMat);
  leftArm.position.y = -0.23;
  leftArm.castShadow = true;
  leftArmPivot.add(leftArm);
  const leftHand = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.12, 0.12), skinMat);
  leftHand.position.y = -0.52;
  leftArmPivot.add(leftHand);

  const rightArmPivot = new THREE.Group();
  rightArmPivot.position.set(0.31, 1.29, 0);
  bodyPivot.add(rightArmPivot);
  const rightArm = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.52, 0.14), jacketMat);
  rightArm.position.y = -0.23;
  rightArm.castShadow = true;
  rightArmPivot.add(rightArm);
  const rightHand = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.12, 0.12), skinMat);
  rightHand.position.y = -0.52;
  rightArmPivot.add(rightHand);

  // 雙腿（髖關節樞軸）
  const leftLegPivot = new THREE.Group();
  leftLegPivot.position.set(-0.13, 0.76, 0);
  bodyPivot.add(leftLegPivot);
  const leftLeg = new THREE.Mesh(new THREE.BoxGeometry(0.17, 0.58, 0.18), pantsMat);
  leftLeg.position.y = -0.29;
  leftLeg.castShadow = true;
  leftLegPivot.add(leftLeg);
  const leftBoot = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.18, 0.24), bootMat);
  leftBoot.position.set(0, -0.67, 0.03);
  leftBoot.castShadow = true;
  leftLegPivot.add(leftBoot);

  const rightLegPivot = new THREE.Group();
  rightLegPivot.position.set(0.13, 0.76, 0);
  bodyPivot.add(rightLegPivot);
  const rightLeg = new THREE.Mesh(new THREE.BoxGeometry(0.17, 0.58, 0.18), pantsMat);
  rightLeg.position.y = -0.29;
  rightLeg.castShadow = true;
  rightLegPivot.add(rightLeg);
  const rightBoot = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.18, 0.24), bootMat);
  rightBoot.position.set(0, -0.67, 0.03);
  rightBoot.castShadow = true;
  rightLegPivot.add(rightBoot);

  // 頭頂探明燈聚光光束（隨角色位置與朝向照亮前方石磚與階梯）
  if (withHeadlamp) {
    const headlampSpot = new THREE.SpotLight(0xfff0c8, 22, 24, Math.PI / 4.8, 0.65, 1.35);
    headlampSpot.position.set(0, 0.21, 0.25);
    const headlampTarget = new THREE.Object3D();
    headlampTarget.position.set(0, -0.95, 6.5);
    headGroup.add(headlampTarget);
    headlampSpot.target = headlampTarget;
    headGroup.add(headlampSpot);

    // 柔和體積光錐視覺效果
    const beamGeo = new THREE.ConeGeometry(1.15, 4.4, 20, 1, true);
    beamGeo.translate(0, -2.2, 0);
    beamGeo.rotateX(-Math.PI / 2);
    const beamMat = new THREE.MeshBasicMaterial({
      color: 0xffefc2,
      transparent: true,
      opacity: 0.045,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
    const beamMesh = new THREE.Mesh(beamGeo, beamMat);
    beamMesh.position.set(0, 0.21, 0.24);
    beamMesh.rotation.x = 0.14;
    headGroup.add(beamMesh);

    // 輕微後方輪廓補光，避免臉部過度曝光
    const rimLight = new THREE.PointLight(0xffddb0, 0.45, 3.2, 1.8);
    rimLight.position.set(0, 1.85, -0.35);
    bodyPivot.add(rimLight);
  }

  return {
    root,
    bodyPivot,
    headGroup,
    leftArmPivot,
    rightArmPivot,
    leftLegPivot,
    rightLegPivot,
  };
}

/**
 * 建立並管理玩家控制器（移動、跳躍、碰撞、第三人稱攝影機）
 */
export function createPlayer(scene, camera, domElement, world, onFootstep) {
  const model = createExplorerModel({ withHeadlamp: true });
  scene.add(model.root);

  const SPAWN_POS = new THREE.Vector3(0, 3.0, 21.0);
  const PLAYER_RADIUS = 0.36;
  const PLAYER_HEIGHT = 1.72;
  const GRAVITY = -18.5;
  const JUMP_SPEED = 6.4;
  const WALK_SPEED = 4.6;
  const RUN_SPEED = 7.2;

  const state = {
    position: SPAWN_POS.clone(),
    velocityY: 0,
    isGrounded: true,
    facingYaw: Math.PI, // 本地前方為 +Z，Math.PI 表示朝向 -Z（樓梯方向）
    camYaw: 0,
    camPitch: 0.32,
    camDistance: 4.3,
    walkPhase: 0,
    lastStepHalf: 0,
    isDragging: false,
    lastMouseX: 0,
    lastMouseY: 0,
    controlEnabled: true,
  };

  const keys = {
    w: false,
    a: false,
    s: false,
    d: false,
    shift: false,
    space: false,
  };

  const raycaster = new THREE.Raycaster();
  const camTarget = new THREE.Vector3();
  const desiredCamPos = new THREE.Vector3();
  const camDir = new THREE.Vector3();

  // 鍵盤輸入
  function handleKeyDown(e) {
    const code = e.code;
    if (code === 'KeyW' || code === 'ArrowUp') keys.w = true;
    if (code === 'KeyS' || code === 'ArrowDown') keys.s = true;
    if (code === 'KeyA' || code === 'ArrowLeft') keys.a = true;
    if (code === 'KeyD' || code === 'ArrowRight') keys.d = true;
    if (code === 'ShiftLeft' || code === 'ShiftRight') keys.shift = true;
    if (code === 'Space') {
      if (state.controlEnabled && state.isGrounded) {
        state.velocityY = JUMP_SPEED;
        state.isGrounded = false;
      }
      keys.space = true;
    }
  }

  function handleKeyUp(e) {
    const code = e.code;
    if (code === 'KeyW' || code === 'ArrowUp') keys.w = false;
    if (code === 'KeyS' || code === 'ArrowDown') keys.s = false;
    if (code === 'KeyA' || code === 'ArrowLeft') keys.a = false;
    if (code === 'KeyD' || code === 'ArrowRight') keys.d = false;
    if (code === 'ShiftLeft' || code === 'ShiftRight') keys.shift = false;
    if (code === 'Space') keys.space = false;
  }

  // 滑鼠左右鍵拖曳旋轉攝影機
  function handleMouseDown(e) {
    if (!state.controlEnabled) return;
    if (e.button === 0 || e.button === 2) {
      state.isDragging = true;
      state.lastMouseX = e.clientX;
      state.lastMouseY = e.clientY;
    }
  }

  function handleMouseMove(e) {
    if (!state.isDragging || !state.controlEnabled) return;
    const dx = e.clientX - state.lastMouseX;
    const dy = e.clientY - state.lastMouseY;
    state.lastMouseX = e.clientX;
    state.lastMouseY = e.clientY;

    const sensitivity = 0.0055;
    state.camYaw -= dx * sensitivity;
    state.camPitch = THREE.MathUtils.clamp(state.camPitch + dy * sensitivity, -0.1, 0.92);
  }

  function handleMouseUp() {
    state.isDragging = false;
  }

  function handleWheel(e) {
    if (!state.controlEnabled) return;
    state.camDistance = THREE.MathUtils.clamp(
      state.camDistance + e.deltaY * 0.0025,
      2.6,
      6.2
    );
  }

  function handleContextMenu(e) {
    e.preventDefault();
  }

  window.addEventListener('keydown', handleKeyDown);
  window.addEventListener('keyup', handleKeyUp);
  domElement.addEventListener('mousedown', handleMouseDown);
  window.addEventListener('mousemove', handleMouseMove);
  window.addEventListener('mouseup', handleMouseUp);
  domElement.addEventListener('wheel', handleWheel, { passive: true });
  domElement.addEventListener('contextmenu', handleContextMenu);

  /**
   * 碰撞檢查：圓柱對 AABB（水平 XZ 分離軸解析）
   */
  function resolveHorizontalCollisions(prevX, prevZ, nextX, nextZ, y) {
    let x = nextX;
    let z = nextZ;

    const minFootY = y + 0.35; // 允許跨越低矮台階（<= 0.35m）
    const maxHeadY = y + PLAYER_HEIGHT;

    // 先處理 X 軸
    for (const box of world.colliders) {
      if (!box.active) continue;
      if (maxHeadY <= box.minY || minFootY >= box.maxY) continue;
      if (
        x + PLAYER_RADIUS > box.minX &&
        x - PLAYER_RADIUS < box.maxX &&
        prevZ + PLAYER_RADIUS > box.minZ &&
        prevZ - PLAYER_RADIUS < box.maxZ
      ) {
        if (prevX <= box.minX) x = box.minX - PLAYER_RADIUS - 0.001;
        else if (prevX >= box.maxX) x = box.maxX + PLAYER_RADIUS + 0.001;
        else {
          const dLeft = Math.abs(x - box.minX);
          const dRight = Math.abs(box.maxX - x);
          x = dLeft < dRight ? box.minX - PLAYER_RADIUS - 0.001 : box.maxX + PLAYER_RADIUS + 0.001;
        }
      }
    }

    // 再處理 Z 軸
    for (const box of world.colliders) {
      if (!box.active) continue;
      if (maxHeadY <= box.minY || minFootY >= box.maxY) continue;
      if (
        x + PLAYER_RADIUS > box.minX &&
        x - PLAYER_RADIUS < box.maxX &&
        z + PLAYER_RADIUS > box.minZ &&
        z - PLAYER_RADIUS < box.maxZ
      ) {
        if (prevZ <= box.minZ) z = box.minZ - PLAYER_RADIUS - 0.001;
        else if (prevZ >= box.maxZ) z = box.maxZ + PLAYER_RADIUS + 0.001;
        else {
          const dBack = Math.abs(z - box.minZ);
          const dFront = Math.abs(box.maxZ - z);
          z = dBack < dFront ? box.minZ - PLAYER_RADIUS - 0.001 : box.maxZ + PLAYER_RADIUS + 0.001;
        }
      }
    }

    return { x, z };
  }

  /**
   * 套用角色肢體動畫
   */
  function applyLimbAnimation(speedRatio, isGrounded, dt, elapsed) {
    if (!isGrounded) {
      // 跳躍姿勢
      model.leftLegPivot.rotation.x = THREE.MathUtils.lerp(model.leftLegPivot.rotation.x, 0.45, 0.2);
      model.rightLegPivot.rotation.x = THREE.MathUtils.lerp(model.rightLegPivot.rotation.x, -0.35, 0.2);
      model.leftArmPivot.rotation.x = THREE.MathUtils.lerp(model.leftArmPivot.rotation.x, -0.65, 0.2);
      model.rightArmPivot.rotation.x = THREE.MathUtils.lerp(model.rightArmPivot.rotation.x, -0.65, 0.2);
      model.bodyPivot.position.y = THREE.MathUtils.lerp(model.bodyPivot.position.y, 0.04, 0.2);
      return;
    }

    if (speedRatio > 0.05) {
      const freq = speedRatio > 1.2 ? 12.5 : 8.5;
      const amp = speedRatio > 1.2 ? 0.72 : 0.48;
      state.walkPhase += dt * freq;

      const swing = Math.sin(state.walkPhase) * amp;
      model.leftLegPivot.rotation.x = swing;
      model.rightLegPivot.rotation.x = -swing;
      model.leftArmPivot.rotation.x = -swing * 0.85;
      model.rightArmPivot.rotation.x = swing * 0.85;
      model.bodyPivot.position.y = Math.abs(Math.cos(state.walkPhase)) * 0.05;

      // 腳步聲觸發
      const stepHalf = Math.floor(state.walkPhase / Math.PI);
      if (stepHalf !== state.lastStepHalf) {
        state.lastStepHalf = stepHalf;
        if (onFootstep) onFootstep(speedRatio > 1.2);
      }
    } else {
      // 待機呼吸動作
      const breath = Math.sin(elapsed * 2.2) * 0.015;
      model.leftLegPivot.rotation.x = THREE.MathUtils.lerp(model.leftLegPivot.rotation.x, 0, 0.18);
      model.rightLegPivot.rotation.x = THREE.MathUtils.lerp(model.rightLegPivot.rotation.x, 0, 0.18);
      model.leftArmPivot.rotation.x = THREE.MathUtils.lerp(model.leftArmPivot.rotation.x, 0, 0.18);
      model.rightArmPivot.rotation.x = THREE.MathUtils.lerp(model.rightArmPivot.rotation.x, 0, 0.18);
      model.bodyPivot.position.y = breath;
    }
  }

  /**
   * 更新第三人稱攝影機位置（含防穿牆射線檢測）
   */
  function updateCamera() {
    camTarget.set(state.position.x, state.position.y + 1.42, state.position.z);

    const horizDist = Math.cos(state.camPitch) * state.camDistance;
    const vertDist = Math.sin(state.camPitch) * state.camDistance;

    desiredCamPos.set(
      camTarget.x + Math.sin(state.camYaw) * horizDist,
      camTarget.y + vertDist,
      camTarget.z + Math.cos(state.camYaw) * horizDist
    );

    camDir.subVectors(desiredCamPos, camTarget);
    const maxDist = camDir.length();
    if (maxDist > 0.001) {
      camDir.normalize();
      raycaster.set(camTarget, camDir);
      raycaster.far = maxDist;
      const hits = raycaster.intersectObjects(world.cameraObstacles, false);
      if (hits.length > 0) {
        const clampedDist = Math.max(0.9, hits[0].distance - 0.35);
        camera.position.copy(camTarget).addScaledVector(camDir, clampedDist);
      } else {
        camera.position.copy(desiredCamPos);
      }
    } else {
      camera.position.copy(desiredCamPos);
    }

    // 防止攝影機低於腳下地板
    const minCamY = state.position.y + 0.55;
    if (camera.position.y < minCamY) {
      camera.position.y = minCamY;
    }

    camera.lookAt(camTarget);
  }

  /**
   * 每幀更新玩家移動、重力與攝影機
   */
  function update(dt, elapsed) {
    const safeDt = Math.min(dt, 0.05);

    if (state.controlEnabled) {
      // 依據攝影機水平角度計算前後左右向量
      const forwardX = -Math.sin(state.camYaw);
      const forwardZ = -Math.cos(state.camYaw);
      const rightX = Math.cos(state.camYaw);
      const rightZ = -Math.sin(state.camYaw);

      let moveX = 0;
      let moveZ = 0;
      if (keys.w) {
        moveX += forwardX;
        moveZ += forwardZ;
      }
      if (keys.s) {
        moveX -= forwardX;
        moveZ -= forwardZ;
      }
      if (keys.d) {
        moveX += rightX;
        moveZ += rightZ;
      }
      if (keys.a) {
        moveX -= rightX;
        moveZ -= rightZ;
      }

      const len = Math.hypot(moveX, moveZ);
      let speedRatio = 0;

      if (len > 0.001) {
        moveX /= len;
        moveZ /= len;

        const isRunning = keys.shift;
        const speed = isRunning ? RUN_SPEED : WALK_SPEED;
        speedRatio = isRunning ? 1.5 : 1.0;

        const prevX = state.position.x;
        const prevZ = state.position.z;
        const targetX = prevX + moveX * speed * safeDt;
        const targetZ = prevZ + moveZ * speed * safeDt;

        const resolved = resolveHorizontalCollisions(
          prevX,
          prevZ,
          targetX,
          targetZ,
          state.position.y
        );
        state.position.x = resolved.x;
        state.position.z = resolved.z;

        // 平滑轉向移動方向
        const targetYaw = Math.atan2(moveX, moveZ);
        let diff = targetYaw - state.facingYaw;
        while (diff > Math.PI) diff -= Math.PI * 2;
        while (diff < -Math.PI) diff += Math.PI * 2;
        state.facingYaw += diff * Math.min(1, safeDt * 12);
      }

      // 垂直重力與階梯高度跟隨
      state.velocityY += GRAVITY * safeDt;
      state.position.y += state.velocityY * safeDt;

      const groundY = world.getGroundHeight(state.position.x, state.position.z, state.position.y);
      if (state.position.y <= groundY) {
        state.position.y = groundY;
        state.velocityY = 0;
        state.isGrounded = true;
      } else {
        state.isGrounded = false;
      }

      applyLimbAnimation(speedRatio, state.isGrounded, safeDt, elapsed);
      updateCamera();
    }

    model.root.position.copy(state.position);
    model.root.rotation.y = state.facingYaw;
  }

  /**
   * 重置玩家回到入口
   */
  function reset() {
    state.position.copy(SPAWN_POS);
    state.velocityY = 0;
    state.isGrounded = true;
    state.facingYaw = Math.PI;
    state.camYaw = 0;
    state.camPitch = 0.32;
    state.camDistance = 4.3;
    state.walkPhase = 0;
    state.isDragging = false;
    state.controlEnabled = true;
    clearKeys();
    model.root.position.copy(state.position);
    model.root.rotation.y = state.facingYaw;
    model.leftArmPivot.rotation.x = 0;
    model.rightArmPivot.rotation.x = 0;
    model.leftLegPivot.rotation.x = 0;
    model.rightLegPivot.rotation.x = 0;
    updateCamera();
  }

  function clearKeys() {
    keys.w = false;
    keys.a = false;
    keys.s = false;
    keys.d = false;
    keys.shift = false;
    keys.space = false;
    state.isDragging = false;
  }

  function setControlEnabled(enabled) {
    state.controlEnabled = enabled;
    if (!enabled) clearKeys();
  }

  function setVisible(visible) {
    model.root.visible = visible;
  }

  function setCutscenePose(x, y, z, yaw, animSpeedRatio = 0, dt = 0.016, elapsed = 0) {
    state.position.set(x, y, z);
    state.facingYaw = yaw;
    model.root.position.copy(state.position);
    model.root.rotation.y = yaw;
    applyLimbAnimation(animSpeedRatio, true, dt, elapsed);
  }

  function getPosition() {
    return state.position;
  }

  function getModel() {
    return model;
  }

  // 初始化角色與攝影機位置
  model.root.position.copy(state.position);
  model.root.rotation.y = state.facingYaw;
  updateCamera();

  return {
    update,
    reset,
    clearKeys,
    setControlEnabled,
    setVisible,
    setCutscenePose,
    getPosition,
    getModel,
  };
}
