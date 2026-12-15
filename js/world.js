import * as THREE from 'three';

/**
 * 程式生成石磚貼圖
 */
function createStoneBrickTexture({
  baseColor = '#4b4640',
  mortarColor = '#282522',
  variation = 18,
  rows = 6,
  cols = 4,
  repeatX = 2,
  repeatY = 2,
} = {}) {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = mortarColor;
  ctx.fillRect(0, 0, 512, 512);

  const base = new THREE.Color(baseColor);
  const brickH = 512 / rows;
  const brickW = 512 / cols;
  const gap = 5;

  for (let r = 0; r < rows; r++) {
    const offset = (r % 2) * (brickW * 0.5);
    for (let c = -1; c <= cols; c++) {
      const x = c * brickW + offset;
      const y = r * brickH;
      const shade = ((Math.sin(r * 17.3 + c * 31.7) * 0.5 + 0.5) - 0.5) * (variation / 255);
      const col = base.clone().offsetHSL(0, 0, shade);
      ctx.fillStyle = `#${col.getHexString()}`;
      ctx.fillRect(x + gap, y + gap, brickW - gap * 2, brickH - gap * 2);

      // 細微風化斑點
      ctx.fillStyle = 'rgba(0, 0, 0, 0.12)';
      for (let i = 0; i < 6; i++) {
        const sx = x + gap + ((Math.abs(Math.sin(r * 11 + c * 7 + i * 3)) * 100) % (brickW - gap * 2 - 8));
        const sy = y + gap + ((Math.abs(Math.cos(r * 5 + c * 13 + i * 9)) * 100) % (brickH - gap * 2 - 8));
        ctx.fillRect(sx, sy, 6, 4);
      }
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * 程式生成木紋貼圖
 */
function createWoodTexture(baseHex = '#5b3b24') {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, 256, 256);

  for (let i = 0; i < 42; i++) {
    ctx.strokeStyle = i % 2 === 0 ? 'rgba(20, 10, 4, 0.25)' : 'rgba(130, 88, 52, 0.18)';
    ctx.lineWidth = 2 + (i % 3);
    ctx.beginPath();
    const y = (i / 42) * 256;
    ctx.moveTo(0, y);
    ctx.bezierCurveTo(85, y + Math.sin(i) * 8, 170, y - Math.cos(i) * 8, 256, y);
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * 程式生成石柱雕刻紋理
 */
function createCarvedPillarTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#4e4841';
  ctx.fillRect(0, 0, 256, 512);

  // 水平雕刻線條與菱形圖騰
  ctx.strokeStyle = '#2a2520';
  ctx.lineWidth = 4;
  for (let y = 40; y < 480; y += 88) {
    ctx.strokeRect(10, y, 236, 62);
    ctx.strokeStyle = '#6b6257';
    ctx.lineWidth = 2;
    for (let x = 32; x < 230; x += 48) {
      ctx.beginPath();
      ctx.moveTo(x, y + 12);
      ctx.lineTo(x + 16, y + 31);
      ctx.lineTo(x, y + 50);
      ctx.lineTo(x - 16, y + 31);
      ctx.closePath();
      ctx.stroke();
    }
    ctx.strokeStyle = '#2a2520';
    ctx.lineWidth = 4;
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * 建立整個地下遺跡世界
 */
export function createWorld(scene) {
  const root = new THREE.Group();
  root.name = 'DungeonWorld';
  scene.add(root);

  const colliders = [];
  const cameraObstacles = [];
  const torches = [];
  const floorZones = [];

  const wallTex = createStoneBrickTexture({
    baseColor: '#4c463f',
    mortarColor: '#25211e',
    rows: 6,
    cols: 4,
    repeatX: 2,
    repeatY: 2,
  });
  const floorTex = createStoneBrickTexture({
    baseColor: '#3a3733',
    mortarColor: '#1d1b18',
    rows: 8,
    cols: 8,
    repeatX: 4,
    repeatY: 4,
  });
  const woodTex = createWoodTexture('#5d3c23');
  const carvedTex = createCarvedPillarTexture();

  const wallMat = new THREE.MeshStandardMaterial({
    map: wallTex,
    roughness: 0.9,
    metalness: 0.05,
  });

  const floorMat = new THREE.MeshStandardMaterial({
    map: floorTex,
    roughness: 0.88,
    metalness: 0.08,
  });

  const ceilingMat = new THREE.MeshStandardMaterial({
    color: 0x201d1a,
    roughness: 0.95,
    metalness: 0.05,
  });

  const carvedMat = new THREE.MeshStandardMaterial({
    map: carvedTex,
    roughness: 0.82,
    metalness: 0.08,
  });

  const woodMat = new THREE.MeshStandardMaterial({
    map: woodTex,
    roughness: 0.78,
    metalness: 0.05,
  });

  const goldAccentMat = new THREE.MeshStandardMaterial({
    color: 0xd9a441,
    roughness: 0.35,
    metalness: 0.8,
  });

  // 輔助建立實體方塊（可選是否加入碰撞與攝影機遮擋）
  function addBox({
    x,
    y,
    z,
    w,
    h,
    d,
    mat = wallMat,
    collide = true,
    camBlock = true,
    castShadow = true,
    receiveShadow = true,
    id = null,
    isFloorZone = false,
  }) {
    const geo = new THREE.BoxGeometry(w, h, d);
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.set(x, y, z);
    mesh.castShadow = castShadow;
    mesh.receiveShadow = receiveShadow;
    root.add(mesh);

    if (collide) {
      colliders.push({
        id,
        active: true,
        minX: x - w / 2,
        maxX: x + w / 2,
        minY: y - h / 2,
        maxY: y + h / 2,
        minZ: z - d / 2,
        maxZ: z + d / 2,
      });
    }
    if (camBlock) {
      cameraObstacles.push(mesh);
    }
    if (isFloorZone) {
      floorZones.push({
        minX: x - w / 2,
        maxX: x + w / 2,
        minZ: z - d / 2,
        maxZ: z + d / 2,
        topY: y + h / 2,
      });
    }
    return mesh;
  }

  // 輔助建立牆段（從 minX..maxX, minZ..maxZ, 高度 0..height）
  function addWallSpan(minX, maxX, minZ, maxZ, height = 5.2, baseY = 0) {
    const w = maxX - minX;
    const d = maxZ - minZ;
    addBox({
      x: (minX + maxX) / 2,
      y: baseY + height / 2,
      z: (minZ + maxZ) / 2,
      w,
      h: height,
      d,
      mat: wallMat,
      collide: true,
      camBlock: true,
    });
  }

  // 輔助建立牆面火把
  function addTorch(x, y, z, dirX = 0, dirZ = 0, color = 0xff9d42, intensity = 4.2, distance = 16, withLight = true) {
    const group = new THREE.Group();
    group.position.set(x, y, z);

    const bracket = new THREE.Mesh(
      new THREE.BoxGeometry(0.14, 0.14, 0.36),
      new THREE.MeshStandardMaterial({ color: 0x2b2927, metalness: 0.7, roughness: 0.4 })
    );
    bracket.position.set(dirX * 0.16, 0, dirZ * 0.16);
    group.add(bracket);

    const handle = new THREE.Mesh(
      new THREE.CylinderGeometry(0.06, 0.04, 0.55, 8),
      woodMat
    );
    handle.position.set(dirX * 0.3, 0.16, dirZ * 0.3);
    handle.rotation.z = -dirX * 0.28;
    handle.rotation.x = dirZ * 0.28;
    group.add(handle);

    const flame = new THREE.Mesh(
      new THREE.ConeGeometry(0.11, 0.3, 7),
      new THREE.MeshBasicMaterial({ color: 0xffb347 })
    );
    flame.position.set(dirX * 0.36, 0.48, dirZ * 0.36);
    group.add(flame);

    const innerFlame = new THREE.Mesh(
      new THREE.ConeGeometry(0.06, 0.18, 6),
      new THREE.MeshBasicMaterial({ color: 0xfff3b0 })
    );
    innerFlame.position.copy(flame.position);
    innerFlame.position.y -= 0.03;
    group.add(innerFlame);

    let light = null;
    if (withLight) {
      light = new THREE.PointLight(color, intensity, distance, 1.45);
      light.position.set(dirX * 0.55, 0.55, dirZ * 0.55);
      group.add(light);
    }

    root.add(group);
    torches.push({
      flame,
      innerFlame,
      light,
      baseIntensity: intensity,
      phase: Math.random() * Math.PI * 2,
    });
  }

  // 輔助建立雕刻石柱
  function addPillar(x, z, height = 5.0, isGold = false) {
    const base = new THREE.Mesh(
      new THREE.BoxGeometry(1.15, 0.4, 1.15),
      carvedMat
    );
    base.position.set(x, 0.2, z);
    base.castShadow = true;
    base.receiveShadow = true;
    root.add(base);

    const shaft = new THREE.Mesh(
      new THREE.CylinderGeometry(0.42, 0.46, height - 0.8, 12),
      carvedMat
    );
    shaft.position.set(x, height / 2, z);
    shaft.castShadow = true;
    shaft.receiveShadow = true;
    root.add(shaft);

    const cap = new THREE.Mesh(
      new THREE.BoxGeometry(1.18, 0.42, 1.18),
      isGold ? goldAccentMat : carvedMat
    );
    cap.position.set(x, height - 0.21, z);
    cap.castShadow = true;
    cap.receiveShadow = true;
    root.add(cap);

    colliders.push({
      active: true,
      minX: x - 0.58,
      maxX: x + 0.58,
      minY: 0,
      maxY: height,
      minZ: z - 0.58,
      maxZ: z + 0.58,
    });
    cameraObstacles.push(shaft, base, cap);
  }

  // 輔助建立古代木架
  function addWoodenShelf(x, z, rotY = 0) {
    const shelfGroup = new THREE.Group();
    shelfGroup.position.set(x, 0, z);
    shelfGroup.rotation.y = rotY;

    const postGeo = new THREE.BoxGeometry(0.12, 2.3, 0.12);
    const offsets = [
      [-0.85, -0.3],
      [0.85, -0.3],
      [-0.85, 0.3],
      [0.85, 0.3],
    ];
    for (const [px, pz] of offsets) {
      const post = new THREE.Mesh(postGeo, woodMat);
      post.position.set(px, 1.15, pz);
      post.castShadow = true;
      post.receiveShadow = true;
      shelfGroup.add(post);
    }

    for (const py of [0.35, 1.15, 1.95]) {
      const plank = new THREE.Mesh(new THREE.BoxGeometry(1.85, 0.08, 0.75), woodMat);
      plank.position.set(0, py, 0);
      plank.castShadow = true;
      plank.receiveShadow = true;
      shelfGroup.add(plank);
    }

    // 架上擺放陶罐與古書卷裝飾
    const potMat = new THREE.MeshStandardMaterial({ color: 0x8b5a3c, roughness: 0.72 });
    const pot1 = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.18, 0.34, 10), potMat);
    pot1.position.set(-0.45, 0.56, 0);
    pot1.castShadow = true;
    shelfGroup.add(pot1);

    const pot2 = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.15, 0.28, 10), potMat);
    pot2.position.set(0.45, 1.33, 0);
    pot2.castShadow = true;
    shelfGroup.add(pot2);

    const crate = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.32, 0.42), woodMat);
    crate.position.set(0.05, 0.55, 0);
    crate.castShadow = true;
    shelfGroup.add(crate);

    root.add(shelfGroup);

    const halfX = Math.abs(Math.cos(rotY)) * 0.95 + Math.abs(Math.sin(rotY)) * 0.42;
    const halfZ = Math.abs(Math.sin(rotY)) * 0.95 + Math.abs(Math.cos(rotY)) * 0.42;
    colliders.push({
      active: true,
      minX: x - halfX,
      maxX: x + halfX,
      minY: 0,
      maxY: 2.35,
      minZ: z - halfZ,
      maxZ: z + halfZ,
    });
  }

  // 全域環境光（微弱幽暗藍灰，襯托火把暖光）
  const ambient = new THREE.AmbientLight(0x8ea2be, 0.42);
  scene.add(ambient);

  const hemi = new THREE.HemisphereLight(0x6e85a8, 0x261d15, 0.38);
  scene.add(hemi);

  // =========================================================
  // 區域 1：地下入口與石階 (Z: 23.5 ~ 4.0)
  // =========================================================
  // 上層平台 (Y = 3.0)
  addBox({
    x: 0,
    y: 1.5,
    z: 19.75,
    w: 10.2,
    h: 3.0,
    d: 7.5,
    mat: floorMat,
    collide: false,
    camBlock: false,
    isFloorZone: true,
  });
  // 下層前廳地板 (Y = 0.0)
  addBox({
    x: 0,
    y: -0.25,
    z: 7.0,
    w: 12.2,
    h: 0.5,
    d: 6.2,
    mat: floorMat,
    collide: false,
    camBlock: false,
    isFloorZone: true,
  });
  // 樓梯區域底面
  addBox({
    x: 0,
    y: -0.25,
    z: 13.0,
    w: 6.6,
    h: 0.5,
    d: 6.0,
    mat: floorMat,
    collide: false,
    camBlock: false,
  });

  // 12 階石階：從 Z = 16 (Y = 3.0) 降至 Z = 10 (Y = 0.0)
  const stepCount = 12;
  const stepDepth = 6.0 / stepCount; // 0.5m
  const stepHeight = 3.0 / stepCount; // 0.25m
  for (let i = 0; i < stepCount; i++) {
    const topY = 3.0 - i * stepHeight;
    const zCenter = 16.0 - (i + 0.5) * stepDepth;
    addBox({
      x: 0,
      y: topY / 2,
      z: zCenter,
      w: 6.4,
      h: topY,
      d: stepDepth + 0.02,
      mat: floorMat,
      collide: false,
      camBlock: false,
      isFloorZone: true,
    });
  }

  // 區域 1 牆壁與天花板
  addWallSpan(-5.4, 5.4, 23.5, 24.0, 6.8, 0); // 南牆
  addWallSpan(-5.4, -5.0, 16.0, 24.0, 6.8, 0); // 上層西牆
  addWallSpan(5.0, 5.4, 16.0, 24.0, 6.8, 0); // 上層東牆
  addWallSpan(-5.4, -3.2, 15.6, 16.2, 6.8, 0); // 階梯口左牆
  addWallSpan(3.2, 5.4, 15.6, 16.2, 6.8, 0); // 階梯口右牆
  addWallSpan(-3.8, -3.2, 10.0, 16.0, 6.8, 0); // 階梯西側護牆
  addWallSpan(3.2, 3.8, 10.0, 16.0, 6.8, 0); // 階梯東側護牆
  addWallSpan(-6.4, -6.0, 4.0, 10.4, 6.8, 0); // 下層西牆
  addWallSpan(6.0, 6.4, 4.0, 10.4, 6.8, 0); // 下層東牆
  addWallSpan(-6.4, -3.2, 9.8, 10.4, 6.8, 0); // 下層南左牆
  addWallSpan(3.2, 6.4, 9.8, 10.4, 6.8, 0); // 下層南右牆
  addWallSpan(-6.4, -2.6, 3.7, 4.3, 6.8, 0); // 通往走廊左門牆
  addWallSpan(2.6, 6.4, 3.7, 4.3, 6.8, 0); // 通往走廊右門牆
  addWallSpan(-2.6, 2.6, 3.7, 4.3, 2.3, 4.5); // 門楣

  // 入口天井天花板（留透光天窗）
  addBox({ x: 0, y: 7.0, z: 13.0, w: 13.0, h: 0.4, d: 18.0, mat: ceilingMat, collide: false, camBlock: false });
  const shaftLight = new THREE.SpotLight(0x9dc2ff, 4.8, 16, Math.PI / 5, 0.55, 1.2);
  shaftLight.position.set(0, 6.8, 20.5);
  shaftLight.target.position.set(0, 3.0, 19.5);
  shaftLight.castShadow = true;
  root.add(shaftLight, shaftLight.target);

  addTorch(-4.85, 5.2, 19.0, 1, 0, 0xff9d42, 4.2, 16, true);
  addTorch(4.85, 5.2, 19.0, -1, 0, 0xff9d42, 4.2, 16, false);
  addTorch(-5.85, 2.6, 7.0, 1, 0, 0xff9d42, 4.2, 16, true);
  addTorch(5.85, 2.6, 7.0, -1, 0, 0xff9d42, 4.2, 16, false);

  // =========================================================
  // 區域 2：石磚走廊 (Z: 4.0 ~ -8.0) + 東側壁龕
  // =========================================================
  addBox({ x: 0, y: -0.25, z: -2.0, w: 5.4, h: 0.5, d: 12.2, mat: floorMat, collide: false, camBlock: false, isFloorZone: true });
  addBox({ x: 4.7, y: -0.25, z: -2.0, w: 4.4, h: 0.5, d: 4.6, mat: floorMat, collide: false, camBlock: false, isFloorZone: true });
  addBox({ x: 1.5, y: 4.7, z: -2.0, w: 11.2, h: 0.4, d: 12.6, mat: ceilingMat, collide: false, camBlock: false });

  addWallSpan(-3.0, -2.6, -8.0, 4.0, 4.8, 0); // 走廊西牆
  addWallSpan(2.6, 3.0, 0.2, 4.0, 4.8, 0); // 走廊東牆南段
  addWallSpan(2.6, 3.0, -8.0, -4.2, 4.8, 0); // 走廊東牆北段
  addWallSpan(2.6, 7.2, 0.2, 0.6, 4.8, 0); // 壁龕南牆
  addWallSpan(2.6, 7.2, -4.6, -4.2, 4.8, 0); // 壁龕北牆
  addWallSpan(6.8, 7.2, -4.6, 0.6, 4.8, 0); // 壁龕東牆

  // 壁龕中央石台（放置太陽錢幣）
  addBox({ x: 4.9, y: 0.45, z: -2.0, w: 0.9, h: 0.9, d: 0.9, mat: carvedMat, collide: true, camBlock: true });

  addTorch(-2.45, 2.5, 0.5, 1, 0, 0xff9d42, 3.8, 15, true);
  addTorch(-2.45, 2.5, -5.5, 1, 0, 0xff9d42, 3.8, 15, false);
  addTorch(6.65, 2.5, -2.0, -1, 0, 0xffb347, 4.2, 12, true);

  // =========================================================
  // 區域 3：古代儲藏室 (Z: -8.0 ~ -20.0)
  // =========================================================
  addBox({ x: 0, y: -0.25, z: -14.0, w: 17.2, h: 0.5, d: 12.2, mat: floorMat, collide: false, camBlock: false, isFloorZone: true });
  addBox({ x: 0, y: 5.4, z: -14.0, w: 17.6, h: 0.4, d: 12.6, mat: ceilingMat, collide: false, camBlock: false });

  addWallSpan(-8.9, -2.6, -8.3, -7.8, 5.4, 0); // 南左牆
  addWallSpan(2.6, 8.9, -8.3, -7.8, 5.4, 0); // 南右牆
  addWallSpan(-8.9, -8.5, -20.3, -7.8, 5.4, 0); // 西牆
  addWallSpan(8.5, 8.9, -20.3, -7.8, 5.4, 0); // 東牆
  addWallSpan(-8.9, -2.6, -20.3, -19.8, 5.4, 0); // 北左牆
  addWallSpan(2.6, 8.9, -20.3, -19.8, 5.4, 0); // 北右牆
  addWallSpan(-2.6, 2.6, -20.3, -19.8, 1.3, 4.1); // 出口門楣

  // 4 根儲藏室石柱
  addPillar(-4.8, -11.4, 5.2);
  addPillar(4.8, -11.4, 5.2);
  addPillar(-4.8, -16.6, 5.2);
  addPillar(4.8, -16.6, 5.2);

  // 古代木製架子
  addWoodenShelf(-7.8, -10.5, Math.PI / 2);
  addWoodenShelf(-7.8, -17.2, Math.PI / 2);
  addWoodenShelf(7.8, -10.5, -Math.PI / 2);
  addWoodenShelf(7.8, -17.2, -Math.PI / 2);

  // 展示台：西側油畫展示桌、東側指南針石台
  addBox({ x: -5.4, y: 0.42, z: -14.0, w: 1.2, h: 0.84, d: 1.0, mat: woodMat, collide: true, camBlock: true });
  addBox({ x: 5.4, y: 0.45, z: -14.0, w: 0.95, h: 0.9, d: 0.95, mat: carvedMat, collide: true, camBlock: true });

  addTorch(-8.35, 2.7, -14.0, 1, 0, 0xff9d42, 4.4, 17, true);
  addTorch(8.35, 2.7, -14.0, -1, 0, 0xff9d42, 4.4, 17, false);
  addTorch(-5.5, 3.0, -19.65, 0, 1, 0xffaa4c, 4.5, 16, true);
  addTorch(5.5, 3.0, -19.65, 0, 1, 0xff9d42, 4.0, 15, false);

  // 儲藏室通往機關室短通道 (Z: -20.0 ~ -23.0)
  addBox({ x: 0, y: -0.25, z: -21.5, w: 5.4, h: 0.5, d: 3.2, mat: floorMat, collide: false, camBlock: false, isFloorZone: true });
  addBox({ x: 0, y: 4.7, z: -21.5, w: 5.8, h: 0.4, d: 3.4, mat: ceilingMat, collide: false, camBlock: false });
  addWallSpan(-3.0, -2.6, -23.2, -19.8, 4.8, 0);
  addWallSpan(2.6, 3.0, -23.2, -19.8, 4.8, 0);

  // =========================================================
  // 區域 4：中央機關室 (Z: -23.0 ~ -37.0)
  // =========================================================
  addBox({ x: 0, y: -0.25, z: -30.0, w: 18.2, h: 0.5, d: 14.2, mat: floorMat, collide: false, camBlock: false, isFloorZone: true });
  addBox({ x: 0, y: 6.4, z: -30.0, w: 18.6, h: 0.4, d: 14.6, mat: ceilingMat, collide: false, camBlock: false });

  addWallSpan(-9.4, -2.6, -23.3, -22.8, 6.4, 0); // 南左牆
  addWallSpan(2.6, 9.4, -23.3, -22.8, 6.4, 0); // 南右牆
  addWallSpan(-9.4, -9.0, -37.3, -22.8, 6.4, 0); // 西牆
  addWallSpan(9.0, 9.4, -37.3, -22.8, 6.4, 0); // 東牆
  addWallSpan(-9.4, -2.2, -37.3, -36.8, 6.4, 0); // 北左牆
  addWallSpan(2.2, 9.4, -37.3, -36.8, 6.4, 0); // 北右牆
  addWallSpan(-2.2, 2.2, -37.3, -36.8, 2.2, 4.2); // 石門門楣

  // 中央石製平台
  addBox({
    x: 0,
    y: 0.125,
    z: -30.6,
    w: 11.0,
    h: 0.25,
    d: 4.8,
    mat: carvedMat,
    collide: false,
    camBlock: false,
    isFloorZone: true,
  });

  addPillar(-6.6, -26.5, 6.2);
  addPillar(6.6, -26.5, 6.2);
  addPillar(-6.6, -33.6, 6.2);
  addPillar(6.6, -33.6, 6.2);

  addTorch(-8.85, 3.0, -27.0, 1, 0, 0xff9d42, 4.4, 18, true);
  addTorch(8.85, 3.0, -27.0, -1, 0, 0xff9d42, 4.4, 18, false);
  addTorch(-8.85, 3.0, -33.5, 1, 0, 0xff9d42, 4.4, 18, false);
  addTorch(8.85, 3.0, -33.5, -1, 0, 0xff9d42, 4.4, 18, true);
  addTorch(-3.2, 3.2, -36.65, 0, 1, 0xff9d42, 4.0, 15, false);
  addTorch(3.2, 3.2, -36.65, 0, 1, 0xff9d42, 4.0, 15, false);

  // =========================================================
  // 區域 5：最終寶藏室 (Z: -37.0 ~ -49.0)
  // =========================================================
  addBox({ x: 0, y: -0.25, z: -43.0, w: 15.2, h: 0.5, d: 12.2, mat: floorMat, collide: false, camBlock: false, isFloorZone: true });
  addBox({ x: 0, y: 6.4, z: -43.0, w: 15.6, h: 0.4, d: 12.6, mat: ceilingMat, collide: false, camBlock: false });

  addWallSpan(-7.9, -7.5, -49.3, -36.8, 6.4, 0); // 西牆
  addWallSpan(7.5, 7.9, -49.3, -36.8, 6.4, 0); // 東牆
  addWallSpan(-7.9, 7.9, -49.3, -48.9, 6.4, 0); // 北牆

  // 寶藏室金色祭壇台階
  addBox({
    x: 0,
    y: 0.175,
    z: -44.8,
    w: 5.0,
    h: 0.35,
    d: 3.6,
    mat: carvedMat,
    collide: false,
    camBlock: false,
    isFloorZone: true,
  });

  // 裝飾金色石柱
  addPillar(-5.0, -40.5, 6.2, true);
  addPillar(5.0, -40.5, 6.2, true);
  addPillar(-5.0, -46.2, 6.2, true);
  addPillar(5.0, -46.2, 6.2, true);

  // 寶藏室角落金幣堆與金壺裝飾
  const goldPilePositions = [
    [-4.2, 0.18, -45.5],
    [4.2, 0.18, -45.5],
    [-3.6, 0.18, -42.0],
    [3.6, 0.18, -42.0],
  ];
  for (const [gx, gy, gz] of goldPilePositions) {
    const mound = new THREE.Mesh(new THREE.ConeGeometry(0.65, 0.36, 12), goldAccentMat);
    mound.position.set(gx, gy, gz);
    mound.castShadow = true;
    root.add(mound);
  }

  // 寶藏室金色燈光
  const treasureGlow = new THREE.PointLight(0xffcb57, 6.5, 18, 1.3);
  treasureGlow.position.set(0, 4.6, -44.5);
  treasureGlow.castShadow = true;
  root.add(treasureGlow);

  addTorch(-7.35, 3.0, -43.0, 1, 0, 0xffd060, 4.5, 16, false);
  addTorch(7.35, 3.0, -43.0, -1, 0, 0xffd060, 4.5, 16, false);

  /**
   * 更新火把火焰動態光影
   */
  function updateWorld(elapsed) {
    for (const t of torches) {
      const flicker =
        Math.sin(elapsed * 9.5 + t.phase) * 0.14 +
        Math.sin(elapsed * 17.3 + t.phase * 1.7) * 0.08;
      if (t.light) {
        t.light.intensity = t.baseIntensity * (1 + flicker);
      }
      const scaleY = 1 + flicker * 0.9;
      const scaleXZ = 1 - flicker * 0.25;
      t.flame.scale.set(scaleXZ, scaleY, scaleXZ);
      t.innerFlame.scale.set(scaleXZ, scaleY * 1.05, scaleXZ);
    }
  }

  /**
   * 依據 Z 座標回傳區域名稱
   */
  function getAreaName(z) {
    if (z >= 4.0) return '地下入口與石階';
    if (z >= -8.0) return '石磚走廊';
    if (z >= -20.5) return '古代儲藏室';
    if (z >= -37.0) return '中央機關室';
    return '最終寶藏室';
  }

  /**
   * 取得指定位置應承受的地面高度（包含石階斜坡與平台）
   */
  function getGroundHeight(x, z, currentY) {
    let highest = 0;

    // 石階平滑斜坡區：Z ∈ [10, 16], X ∈ [-3.2, 3.2]
    if (x >= -3.2 && x <= 3.2 && z >= 10.0 && z <= 16.0) {
      const stairY = ((z - 10.0) / 6.0) * 3.0;
      if (stairY <= currentY + 0.65) {
        highest = Math.max(highest, stairY);
      }
    }

    for (const zone of floorZones) {
      if (x >= zone.minX && x <= zone.maxX && z >= zone.minZ && z <= zone.maxZ) {
        if (zone.topY <= currentY + 0.55) {
          highest = Math.max(highest, zone.topY);
        }
      }
    }
    return highest;
  }

  return {
    root,
    colliders,
    cameraObstacles,
    addCollider(box) {
      colliders.push(box);
    },
    addCameraObstacle(mesh) {
      cameraObstacles.push(mesh);
    },
    updateWorld,
    getAreaName,
    getGroundHeight,
  };
}
