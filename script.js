 const wrap = document.getElementById('canvasWrap');
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x60a5fa);
scene.fog = new THREE.Fog(0x93c5fd, 45, 190);

const camera = new THREE.PerspectiveCamera(72, window.innerWidth / window.innerHeight, 0.1, 320);
const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
wrap.appendChild(renderer.domElement);

window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

scene.add(new THREE.HemisphereLight(0xffffff, 0x78716c, 1.55));
const sunLight = new THREE.DirectionalLight(0xfffbeb, 1.35);
sunLight.position.set(50, 85, 40);
scene.add(sunLight);

const ground = new THREE.Mesh(
  new THREE.PlaneGeometry(180, 180),
  new THREE.MeshStandardMaterial({ color: 0x57534e, roughness: 0.85 })
);
ground.rotation.x = -Math.PI / 2;
scene.add(ground);

const roadMat = new THREE.MeshStandardMaterial({ color: 0x292524, roughness: 0.9 });
const roadNS = new THREE.Mesh(new THREE.PlaneGeometry(18, 170), roadMat);
roadNS.rotation.x = -Math.PI / 2;
roadNS.position.y = 0.02;
const roadEW = new THREE.Mesh(new THREE.PlaneGeometry(170, 18), roadMat);
roadEW.rotation.x = -Math.PI / 2;
roadEW.position.y = 0.02;
scene.add(roadNS, roadEW);

const walls = [];
function addBoxObstacle(x, z, w, d, h, color) {
  const mesh = new THREE.Mesh(
    new THREE.BoxGeometry(w, h, d),
    new THREE.MeshStandardMaterial({ color, roughness: 0.72 })
  );
  mesh.position.set(x, h / 2, z);
  scene.add(mesh);
  walls.push({ x, z, w, d });
  return mesh;
}

function addCityBuilding(x, z, w, d, h, wallColor) {
  addBoxObstacle(x, z, w, d, h, wallColor);
  const winMat = new THREE.MeshBasicMaterial({ color: 0xbae6fd });
  for (let y = 3.2; y < h - 2; y += 3.5) {
    for (let offset = -w / 2 + 2.5; offset <= w / 2 - 2.5; offset += 4) {
      const wFront = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 1.8), winMat);
      wFront.position.set(x + offset, y, z + d / 2 + 0.03);
      const wBack = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 1.8), winMat);
      wBack.rotation.y = Math.PI;
      wBack.position.set(x + offset, y, z - d / 2 - 0.03);
      scene.add(wFront, wBack);
    }
  }
}

addBoxObstacle(0, -85, 172, 3, 12, 0x78716c);
addBoxObstacle(0, 85, 172, 3, 12, 0x78716c);
addBoxObstacle(-85, 0, 3, 172, 12, 0x78716c);
addBoxObstacle(85, 0, 3, 172, 12, 0x78716c);

addCityBuilding(-34, -36, 20, 20, 17, 0xd6d3d1);
addCityBuilding(34, -36, 20, 20, 19, 0xe7e5e4);
addCityBuilding(-34, 34, 20, 20, 15, 0xd6d3d1);
addCityBuilding(34, 34, 20, 20, 18, 0xcbd5e1);
addCityBuilding(-46, 0, 16, 18, 14, 0xe7e5e4);
addCityBuilding(46, 0, 16, 18, 16, 0xd6d3d1);

addBoxObstacle(-11, -14, 3.6, 3.6, 2.3, 0xb45309);
addBoxObstacle(11, -14, 3.6, 3.6, 2.3, 0xb45309);
addBoxObstacle(-12, 16, 4.2, 2.8, 2.4, 0x0284c7);
addBoxObstacle(12, 16, 4.2, 2.8, 2.4, 0x15803d);
addBoxObstacle(0, -28, 6, 2.4, 2.1, 0x92400e);

const WEAPONS = [
  { id: '1: AK-47', magSize: 30, reserve: 150, dmg: 36, pellets: 1, spread: 0.015, cooldown: 130, speed: 2.9, bodyCol: 0x78350f, barrelCol: 0x1e293b, scaleZ: 1.05 },
  { id: '2: M4A1-S', magSize: 30, reserve: 150, dmg: 32, pellets: 1, spread: 0.010, cooldown: 105, speed: 3.1, bodyCol: 0x1e293b, barrelCol: 0x090d16, scaleZ: 1.12 },
  { id: '3: P90', magSize: 50, reserve: 200, dmg: 22, pellets: 1, spread: 0.024, cooldown: 75, speed: 2.8, bodyCol: 0x334155, barrelCol: 0x475569, scaleZ: 0.85 },
  { id: '4: SHOTGUN', magSize: 8, reserve: 48, dmg: 28, pellets: 6, spread: 0.085, cooldown: 480, speed: 2.4, bodyCol: 0x451a03, barrelCol: 0x1e293b, scaleZ: 1.15 },
  { id: '5: AWP', magSize: 5, reserve: 30, dmg: 120, pellets: 1, spread: 0.001, cooldown: 720, speed: 4.5, bodyCol: 0x14532d, barrelCol: 0x090d16, scaleZ: 1.45 }
];

const gunGroup = new THREE.Group();
const gunBody = new THREE.Mesh(
  new THREE.BoxGeometry(0.12, 0.16, 0.72),
  new THREE.MeshStandardMaterial({ color: 0x78350f, metalness: 0.6, roughness: 0.3 })
);
const gunBarrel = new THREE.Mesh(
  new THREE.CylinderGeometry(0.028, 0.028, 0.42, 8),
  new THREE.MeshStandardMaterial({ color: 0x1e293b, metalness: 0.9 })
);
gunBarrel.rotation.x = Math.PI / 2;
gunBarrel.position.set(0, 0.04, -0.52);
const gunMag = new THREE.Mesh(
  new THREE.BoxGeometry(0.08, 0.24, 0.14),
  new THREE.MeshStandardMaterial({ color: 0x090d16 })
);
gunMag.position.set(0, -0.14, -0.1);
gunMag.rotation.x = 0.25;
gunGroup.add(gunBody, gunBarrel, gunMag);
gunGroup.position.set(0.35, -0.31, -0.66);
camera.add(gunGroup);
scene.add(camera);

let started = false;
let hp = 100;
let grenadesCount = 3;
let score = 0;
let yaw = 0;
let pitch = 0;
let playerVy = 0;
let onGround = true;
let reloading = false;
let lastShotTime = 0;
let weaponIdx = 0;
let fireHeld = false;
const ammoState = WEAPONS.map(w => ({ mag: w.magSize, reserve: w.reserve }));
const playerPos = new THREE.Vector3(0, 1.75, 58);
const keys = {};
const bullets = [];
const grenades = [];
const enemies = [];
const allies = [];

function showMsg(text) {
  const el = document.getElementById('msgBox');
  el.textContent = text;
  el.style.opacity = '1';
  clearTimeout(showMsg._t);
  showMsg._t = setTimeout(() => { el.style.opacity = '0'; }, 1400);
}

function updateHUD() {
  const w = WEAPONS[weaponIdx];
  const st = ammoState[weaponIdx];
  document.getElementById('hpText').textContent = Math.max(0, Math.round(hp));
  document.getElementById('weaponText').textContent = w.id;
  document.getElementById('ammoText').textContent = `${st.mag} / ${st.reserve}`;
  document.getElementById('nadeText').textContent = grenadesCount;
  document.getElementById('alliesText').textContent = allies.length;
  document.getElementById('botsText').textContent = enemies.length;
  document.getElementById('scoreText').textContent = score;

  WEAPONS.forEach((_, idx) => {
    const slot = document.getElementById(`ws${idx}`);
    if (slot) slot.classList.toggle('active', idx === weaponIdx);
  });
}

window.equipWeapon = function (idx) {
  if (idx < 0 || idx >= WEAPONS.length || reloading) return;
  weaponIdx = idx;
  const w = WEAPONS[weaponIdx];
  gunBody.material.color.setHex(w.bodyCol);
  gunBarrel.material.color.setHex(w.barrelCol);
  gunBody.scale.z = w.scaleZ;
  updateHUD();
  showMsg(`Avtomat: ${w.id}`);
};

window.nextWeapon = function () {
  equipWeapon((weaponIdx + 1) % WEAPONS.length);
};

window.triggerJump = function () {
  if (started && onGround) {
    playerVy = 0.24;
    onGround = false;
  }
};

// ==========================================
// BOMBA (GRANATA) OTISH VA PORTLASH
// ==========================================
window.throwGrenade = function () {
  if (!started) return;
  if (grenadesCount <= 0) {
    showMsg("Bomba tugadi!");
    return;
  }
  grenadesCount--;
  updateHUD();
  showMsg("💣 Bomba otildi!");

  const dir = new THREE.Vector3();
  camera.getWorldDirection(dir);

  const nadeMesh = new THREE.Mesh(
    new THREE.SphereGeometry(0.22, 12, 12),
    new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.4 })
  );
  nadeMesh.position.copy(camera.position).addScaledVector(dir, 1.0);
  scene.add(nadeMesh);

  grenades.push({
    mesh: nadeMesh,
    vel: dir.multiplyScalar(0.65).add(new THREE.Vector3(0, 0.22, 0)),
    fuse: 105
  });
};

function explodeGrenade(pos) {
  // Portlash to'lqini
  const blast = new THREE.Mesh(
    new THREE.SphereGeometry(5.5, 16, 16),
    new THREE.MeshBasicMaterial({ color: 0xf97316, transparent: true, opacity: 0.78 })
  );
  blast.position.copy(pos);
  scene.add(blast);
  setTimeout(() => scene.remove(blast), 240);

  let kills = 0;
  for (let j = enemies.length - 1; j >= 0; j--) {
    const b = enemies[j];
    if (b.root.position.distanceTo(pos) < 13.5) {
      scene.remove(b.root);
      enemies.splice(j, 1);
      score += 150;
      kills++;
    }
  }
  updateHUD();
  if (kills > 0) {
    showMsg(`💥 BOMBA PORTLADI! ${kills} ta terror yo'q qilindi!`);
  }
  if (enemies.length === 0) {
    showMsg("G'alaba! Shahar tozalandi — yangi raund...");
    setTimeout(resetArena, 1500);
  }
}

function createHumanoidSoldier(shirtColor, pantsColor, helmetColor) {
  const root = new THREE.Group();
  const skinMat = new THREE.MeshStandardMaterial({ color: 0xf1c27d });
  const shirtMat = new THREE.MeshStandardMaterial({ color: shirtColor, roughness: 0.6 });
  const pantsMat = new THREE.MeshStandardMaterial({ color: pantsColor, roughness: 0.7 });
  const helmetMat = new THREE.MeshStandardMaterial({ color: helmetColor, roughness: 0.4 });
  const gunMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, metalness: 0.8 });

  const torso = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.85, 0.36), shirtMat);
  torso.position.y = 1.18;
  root.add(torso);

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.24, 12, 12), skinMat);
  head.position.y = 1.82;
  const helmet = new THREE.Mesh(new THREE.SphereGeometry(0.26, 12, 12, 0, Math.PI * 2, 0, Math.PI * 0.6), helmetMat);
  helmet.position.y = 1.85;
  root.add(head, helmet);

  const legGeo = new THREE.BoxGeometry(0.24, 0.76, 0.26);
  const legL = new THREE.Mesh(legGeo, pantsMat);
  legL.position.set(-0.18, 0.38, 0);
  const legR = new THREE.Mesh(legGeo, pantsMat);
  legR.position.set(0.18, 0.38, 0);
  root.add(legL, legR);

  const armGeo = new THREE.BoxGeometry(0.2, 0.68, 0.22);
  const armL = new THREE.Mesh(armGeo, shirtMat);
  armL.position.set(-0.44, 1.25, 0.16);
  armL.rotation.x = -0.75;
  const armR = new THREE.Mesh(armGeo, shirtMat);
  armR.position.set(0.44, 1.25, 0.2);
  armR.rotation.x = -0.85;

  const rifle = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.14, 0.85), gunMat);
  rifle.position.set(0.25, 1.18, 0.55);
  root.add(armL, armR, rifle);

  scene.add(root);
  return { root, legL, legR, armL, armR, walkPhase: Math.random() * 6 };
}

function spawnEnemy(x, z) {
  const rig = createHumanoidSoldier(0xb91c1c, 0x1c1917, 0x450a0a);
  rig.root.position.set(x, 0, z);
  enemies.push({
    ...rig,
    hp: 100,
    dirTimer: 0,
    vx: 0,
    vz: 0,
    fireTimer: 55 + Math.floor(Math.random() * 55)
  });
}

function spawnAlly(x, z) {
  const rig = createHumanoidSoldier(0x1d4ed8, 0x1e293b, 0x0f172a);
  rig.root.position.set(x, 0, z);
  allies.push({
    ...rig,
    dirTimer: 0,
    vx: 0,
    vz: 0,
    fireTimer: 45 + Math.floor(Math.random() * 40)
  });
}

function resetArena() {
  enemies.forEach(b => scene.remove(b.root));
  enemies.length = 0;
  allies.forEach(a => scene.remove(a.root));
  allies.length = 0;
  bullets.forEach(b => scene.remove(b.mesh));
  bullets.length = 0;
  grenades.forEach(g => scene.remove(g.mesh));
  grenades.length = 0;

  hp = 100;
  grenadesCount = 3;
  score = 0;
  reloading = false;
  fireHeld = false;
  weaponIdx = 0;
  WEAPONS.forEach((w, i) => {
    ammoState[i] = { mag: w.magSize, reserve: w.reserve };
  });

  playerPos.set(0, 1.75, 58);
  yaw = 0;
  pitch = 0;

  spawnAlly(-5, 52);
  spawnAlly(5, 52);
  spawnAlly(-3, 45);
  spawnAlly(3, 45);

  const enemySpawns = [
    [-20, -56], [20, -56], [0, -62],
    [-22, 4], [22, 4],
    [-16, -24], [16, -24], [0, -38]
  ];
  enemySpawns.forEach(([x, z]) => spawnEnemy(x, z));
  equipWeapon(0);
}

function collidesWall(nx, nz, radius = 0.95) {
  for (const w of walls) {
    if (Math.abs(nx - w.x) < w.w / 2 + radius && Math.abs(nz - w.z) < w.d / 2 + radius) {
      return true;
    }
  }
  return false;
}

window.reloadGun = function () {
  const w = WEAPONS[weaponIdx];
  const st = ammoState[weaponIdx];
  if (reloading || st.mag === w.magSize || st.reserve <= 0) return;
  reloading = true;
  showMsg("O'q o'qlanmoqda...");
  setTimeout(() => {
    const need = w.magSize - st.mag;
    const take = Math.min(need, st.reserve);
    st.mag += take;
    st.reserve -= take;
    reloading = false;
    updateHUD();
    showMsg("O'q tayyor!");
  }, 850);
};

function shootBullet() {
  if (!started || reloading) return;
  const now = performance.now();
  const w = WEAPONS[weaponIdx];
  const st = ammoState[weaponIdx];

  if (now - lastShotTime < w.cooldown) return;
  if (st.mag <= 0) {
    reloadGun();
    return;
  }

  lastShotTime = now;
  st.mag--;
  updateHUD();

  gunGroup.position.z = -0.48;
  setTimeout(() => { gunGroup.position.z = -0.66; }, 75);

  const baseDir = new THREE.Vector3();
  camera.getWorldDirection(baseDir);

  for (let p = 0; p < w.pellets; p++) {
    const dir = baseDir.clone();
    dir.x += (Math.random() - 0.5) * w.spread;
    dir.y += (Math.random() - 0.5) * w.spread;
    dir.z += (Math.random() - 0.5) * w.spread;
    dir.normalize();

    const mesh = new THREE.Mesh(
      new THREE.SphereGeometry(0.11, 6, 6),
      new THREE.MeshBasicMaterial({ color: 0xfacc15 })
    );
    mesh.position.copy(camera.position).addScaledVector(dir, 1.1);
    scene.add(mesh);
    bullets.push({ mesh, vel: dir.multiplyScalar(w.speed), owner: 'player', dmg: w.dmg, life: 85 });
  }
}

function botFireAt(fromPos, toPos, ownerType, colorHex, dmg) {
  const start = fromPos.clone().add(new THREE.Vector3(0, 1.35, 0));
  const dir = toPos.clone().sub(start).normalize();
  dir.x += (Math.random() - 0.5) * 0.08;
  dir.y += (Math.random() - 0.5) * 0.05;
  dir.z += (Math.random() - 0.5) * 0.08;
  dir.normalize();

  const mesh = new THREE.Mesh(
    new THREE.SphereGeometry(0.12, 6, 6),
    new THREE.MeshBasicMaterial({ color: colorHex })
  );
  mesh.position.copy(start).addScaledVector(dir, 1.0);
  scene.add(mesh);
  bullets.push({ mesh, vel: dir.multiplyScalar(1.65), owner: ownerType, dmg, life: 95 });
}

window.startCSGame = function () {
  resetArena();
  started = true;
  document.getElementById('startScreen').style.display = 'none';
  if (renderer.domElement.requestPointerLock && !('ontouchstart' in window)) {
    renderer.domElement.requestPointerLock();
  }
};

// ==========================================
// NOUTBUK MISHKASI VA TELEFON SENSORI
// ==========================================
const canvasEl = renderer.domElement;

// Noutbuk mishkasi bosilganda
canvasEl.addEventListener('mousedown', e => {
  if (!started) return;
  if (e.button === 0) {
    fireHeld = true;
    shootBullet();
    if (document.pointerLockElement !== canvasEl && canvasEl.requestPointerLock) {
      canvasEl.requestPointerLock();
    }
  }
});

window.addEventListener('mouseup', e => {
  if (e.button === 0) fireHeld = false;
});

window.addEventListener('mousemove', e => {
  if (!started) return;
  if (document.pointerLockElement === canvasEl) {
    yaw -= e.movementX * 0.0024;
    pitch -= e.movementY * 0.0024;
    pitch = Math.max(-1.05, Math.min(1.05, pitch));
  }
});

// Telefonda ekranni surib qarash
let touchLookId = null;
let lastTouchX = 0;
let lastTouchY = 0;

canvasEl.addEventListener('touchstart', e => {
  if (!started) return;
  const t = e.changedTouches[0];
  touchLookId = t.identifier;
  lastTouchX = t.clientX;
  lastTouchY = t.clientY;
}, { passive: false });

canvasEl.addEventListener('touchmove', e => {
  if (!started) return;
  for (let i = 0; i < e.changedTouches.length; i++) {
    const t = e.changedTouches[i];
    if (t.identifier === touchLookId) {
      const dx = t.clientX - lastTouchX;
      const dy = t.clientY - lastTouchY;
      lastTouchX = t.clientX;
      lastTouchY = t.clientY;
      yaw -= dx * 0.0055;
      pitch -= dy * 0.0055;
      pitch = Math.max(-1.05, Math.min(1.05, pitch));
    }
  }
}, { passive: false });

canvasEl.addEventListener('touchend', e => {
  for (let i = 0; i < e.changedTouches.length; i++) {
    if (e.changedTouches[i].identifier === touchLookId) touchLookId = null;
  }
});

// Telefon harakat tugmalari
function bindHold(btnId, keyCode) {
  const el = document.getElementById(btnId);
  const start = e => { e.preventDefault(); keys[keyCode] = true; el.classList.add('on'); };
  const end = e => { e.preventDefault(); keys[keyCode] = false; el.classList.remove('on'); };
  el.addEventListener('touchstart', start, { passive: false });
  el.addEventListener('touchend', end, { passive: false });
  el.addEventListener('mousedown', start);
  window.addEventListener('mouseup', () => { keys[keyCode] = false; el.classList.remove('on'); });
}

bindHold('btnUp', 'KeyW');
bindHold('btnDown', 'KeyS');
bindHold('btnLeft', 'KeyA');
bindHold('btnRight', 'KeyD');

const fireBtn = document.getElementById('btnFire');
fireBtn.addEventListener('touchstart', e => {
  e.preventDefault();
  fireHeld = true;
  fireBtn.classList.add('on');
  shootBullet();
}, { passive: false });
fireBtn.addEventListener('touchend', e => {
  e.preventDefault();
  fireHeld = false;
  fireBtn.classList.remove('on');
}, { passive: false });
fireBtn.addEventListener('mousedown', e => { e.stopPropagation(); fireHeld = true; shootBullet(); });
window.addEventListener('mouseup', () => { fireHeld = false; fireBtn.classList.remove('on'); });

window.addEventListener('wheel', e => {
  if (!started) return;
  const next = (weaponIdx + (e.deltaY > 0 ? 1 : WEAPONS.length - 1)) % WEAPONS.length;
  equipWeapon(next);
});

window.addEventListener('keydown', e => {
  keys[e.code] = true;
  if (e.code === 'Digit1') equipWeapon(0);
  if (e.code === 'Digit2') equipWeapon(1);
  if (e.code === 'Digit3') equipWeapon(2);
  if (e.code === 'Digit4') equipWeapon(3);
  if (e.code === 'Digit5') equipWeapon(4);
  if (e.code === 'KeyR') reloadGun();
  if (e.code === 'KeyG') throwGrenade();
  if (e.code === 'Space') triggerJump();
});

window.addEventListener('keyup', e => {
  keys[e.code] = false;
});

function animateSoldierLimbs(fighter, isMoving) {
  if (isMoving) {
    fighter.walkPhase += 0.18;
    fighter.legL.rotation.x = Math.sin(fighter.walkPhase) * 0.55;
    fighter.legR.rotation.x = -Math.sin(fighter.walkPhase) * 0.55;
  } else {
    fighter.legL.rotation.x = 0;
    fighter.legR.rotation.x = 0;
  }
}

function animate() {
  requestAnimationFrame(animate);

  if (started) {
    if (fireHeld) shootBullet();
    if (keys['KeyQ']) yaw += 0.035;
    if (keys['KeyE']) yaw -= 0.035;

    const euler = new THREE.Euler(pitch, yaw, 0, 'YXZ');
    camera.quaternion.setFromEuler(euler);

    const fwd = new THREE.Vector3(0, 0, -1).applyAxisAngle(new THREE.Vector3(0, 1, 0), yaw);
    const rgt = new THREE.Vector3(1, 0, 0).applyAxisAngle(new THREE.Vector3(0, 1, 0), yaw);
    const speed = 0.28;

    let mx = 0, mz = 0;
    if (keys['KeyW'] || keys['ArrowUp']) { mx += fwd.x; mz += fwd.z; }
    if (keys['KeyS'] || keys['ArrowDown']) { mx -= fwd.x; mz -= fwd.z; }
    if (keys['KeyD'] || keys['ArrowRight']) { mx += rgt.x; mz += rgt.z; }
    if (keys['KeyA'] || keys['ArrowLeft']) { mx -= rgt.x; mz -= rgt.z; }

    const len = Math.hypot(mx, mz);
    if (len > 0) {
      mx = (mx / len) * speed;
      mz = (mz / len) * speed;
      if (!collidesWall(playerPos.x + mx, playerPos.z)) playerPos.x += mx;
      if (!collidesWall(playerPos.x, playerPos.z + mz)) playerPos.z += mz;
    }

    if (!onGround) {
      playerPos.y += playerVy;
      playerVy -= 0.014;
      if (playerPos.y <= 1.75) {
        playerPos.y = 1.75;
        playerVy = 0;
        onGround = true;
      }
    }
    camera.position.copy(playerPos);

    // Bombalar (Granatalar) fizikasi
    for (let i = grenades.length - 1; i >= 0; i--) {
      const g = grenades[i];
      g.vel.y -= 0.015;
      g.mesh.position.add(g.vel);
      if (g.mesh.position.y <= 0.22) {
        g.mesh.position.y = 0.22;
        g.vel.y *= -0.45;
        g.vel.x *= 0.82;
        g.vel.z *= 0.82;
      }
      g.fuse--;
      if (g.fuse <= 0) {
        explodeGrenade(g.mesh.position.clone());
        scene.remove(g.mesh);
        grenades.splice(i, 1);
      }
    }

    for (const a of allies) {
      a.dirTimer--;
      if (a.dirTimer <= 0) {
        a.dirTimer = 45 + Math.floor(Math.random() * 45);
        const ang = Math.random() * Math.PI * 2;
        a.vx = Math.cos(ang) * 0.11;
        a.vz = Math.sin(ang) * 0.11;
      }
      let moved = false;
      if (!collidesWall(a.root.position.x + a.vx, a.root.position.z, 1.0)) { a.root.position.x += a.vx; moved = true; }
      if (!collidesWall(a.root.position.x, a.root.position.z + a.vz, 1.0)) { a.root.position.z += a.vz; moved = true; }
      animateSoldierLimbs(a, moved);

      if (enemies.length > 0) {
        const targetEnemy = enemies[0];
        a.root.lookAt(targetEnemy.root.position.x, 0, targetEnemy.root.position.z);
        a.fireTimer--;
        if (a.fireTimer <= 0 && a.root.position.distanceTo(targetEnemy.root.position) < 75) {
          a.fireTimer = 50 + Math.floor(Math.random() * 35);
          botFireAt(a.root.position, targetEnemy.root.position.clone().add(new THREE.Vector3(0, 1.2, 0)), 'ally', 0x38bdf8, 25);
        }
      }
    }

    for (const b of enemies) {
      b.dirTimer--;
      if (b.dirTimer <= 0) {
        b.dirTimer = 40 + Math.floor(Math.random() * 50);
        const ang = Math.random() * Math.PI * 2;
        b.vx = Math.cos(ang) * 0.11;
        b.vz = Math.sin(ang) * 0.11;
      }
      let moved = false;
      if (!collidesWall(b.root.position.x + b.vx, b.root.position.z, 1.0)) { b.root.position.x += b.vx; moved = true; }
      if (!collidesWall(b.root.position.x, b.root.position.z + b.vz, 1.0)) { b.root.position.z += b.vz; moved = true; }
      animateSoldierLimbs(b, moved);
      b.root.lookAt(playerPos.x, 0, playerPos.z);

      b.fireTimer--;
      if (b.fireTimer <= 0 && b.root.position.distanceTo(playerPos) < 75) {
        b.fireTimer = 65 + Math.floor(Math.random() * 45);
        botFireAt(b.root.position, playerPos, 'enemy', 0xef4444, 10);
      }
    }

    for (let i = bullets.length - 1; i >= 0; i--) {
      const bl = bullets[i];
      bl.mesh.position.add(bl.vel);
      bl.life--;

      let hit = bl.life <= 0 || collidesWall(bl.mesh.position.x, bl.mesh.position.z, 0.15);

      if (!hit && (bl.owner === 'player' || bl.owner === 'ally')) {
        for (let j = enemies.length - 1; j >= 0; j--) {
          const b = enemies[j];
          if (bl.mesh.position.distanceTo(b.root.position.clone().add(new THREE.Vector3(0, 1.15, 0))) < 1.35) {
            b.hp -= bl.dmg;
            hit = true;
            if (b.hp <= 0) {
              scene.remove(b.root);
              enemies.splice(j, 1);
              if (bl.owner === 'player') score += 100;
              updateHUD();
              showMsg("Terror yo'q qilindi! +100");
              if (enemies.length === 0) {
                showMsg("G'alaba! Shahar tozalandi — yangi raund...");
                setTimeout(resetArena, 1500);
              }
            }
            break;
          }
        }
      } else if (!hit && bl.owner === 'enemy') {
        if (bl.mesh.position.distanceTo(playerPos) < 1.15) {
          hp -= bl.dmg;
          hit = true;
          updateHUD();
          const flash = document.getElementById('hitFlash');
          flash.style.opacity = '1';
          setTimeout(() => { flash.style.opacity = '0'; }, 160);
          if (hp <= 0) {
            showMsg("Siz yaralandingiz! Qayta boshlanmoqda...");
            setTimeout(resetArena, 1500);
          }
        }
      }

      if (hit) {
        scene.remove(bl.mesh);
        bullets.splice(i, 1);
      }
    }
  }

  renderer.render(scene, camera);
}

resetArena();
animate();