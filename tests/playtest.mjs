import assert from 'node:assert/strict';
import { createServer } from 'vite';
import { chromium } from 'playwright';

const server = await createServer({ server: { host: '127.0.0.1', port: 5187, strictPort: true } });
let browser;

function checkFinite(state, name) {
  for (const value of [state.player.x, state.player.y, state.player.z, state.camera.x, state.camera.y, state.camera.z]) {
    assert(Number.isFinite(value), `${name}: player/camera position is not finite`);
  }
  assert(state.distance >= 0 && state.distance < 5, `${name}: camera left follow range (${state.distance})`);
}

try {
  await server.listen();
  browser = await chromium.launch({
    headless: true,
    args: ['--enable-webgl', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--disable-gpu-sandbox', '--no-sandbox'],
  });
  const page = await browser.newPage({ viewport: { width: 1100, height: 700 } });
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  page.on('console', message => { if (message.type() === 'error') errors.push(message.text()); });

  const snapshot = () => page.evaluate(() => {
    const g = window.__game;
    return {
      ...g.stats(),
      map: document.getElementById('mapname').textContent,
      player: { x: g.player.x, y: g.player.y, z: g.player.z, ground: g.player.ground },
      camera: { x: g.camera.position.x, y: g.camera.position.y, z: g.camera.position.z },
      distance: g.stats().cameraDistance,
      shoulder: g.avatar.joints.rightArm.shoulder.rotation.x,
      otherShoulder: g.avatar.joints.leftArm.shoulder.rotation.x,
      knee: g.avatar.joints.leftLeg.knee.rotation.x,
      vehicleCount: g.vehicles.length,
    };
  });

  await page.goto('http://127.0.0.1:5187/', { waitUntil: 'domcontentloaded' });
  await page.waitForFunction(() => !!window.__game, { timeout: 120000 });
  const initial = await snapshot();
  assert.equal(initial.map, "WEN'S HOUSE");
  assert.equal(initial.view, 'third');
  assert(initial.avatarVisible);
  checkFinite(initial, 'initial');

  // Every limb segment must be bound to the skeleton, every joint must be a
  // real parent/child bone pair, and no vertex may be left unweighted.
  const anatomy = await page.evaluate(() => {
    const avatar = window.__game.avatar;
    const geometry = avatar.body.geometry;
    const weights = geometry.attributes.skinWeight.array;
    let unweighted = 0, badSum = 0;
    for (let i = 0; i < weights.length; i += 4) {
      const sum = weights[i] + weights[i + 1] + weights[i + 2] + weights[i + 3];
      if (sum === 0) unweighted++;
      if (Math.abs(sum - 1) > 1e-3) badSum++;
    }
    const joints = [['shoulderL', 'elbowL'], ['elbowL', 'wristL'], ['shoulderR', 'elbowR'],
      ['elbowR', 'wristR'], ['hipL', 'kneeL'], ['kneeL', 'ankleL'], ['hipR', 'kneeR'], ['kneeR', 'ankleR']];
    const broken = joints.filter(([a, b]) => avatar.bones[b].parent !== avatar.bones[a]);
    let height = 0;
    const box = new (avatar.body.geometry.boundingBox?.constructor ?? Object)();
    geometry.computeBoundingBox();
    height = geometry.boundingBox.max.y - geometry.boundingBox.min.y;
    return {
      vertices: geometry.attributes.position.count,
      triangles: geometry.index.count / 3,
      skinned: avatar.body.isSkinnedMesh,
      bones: Object.keys(avatar.bones).length,
      unweighted, badSum, broken: broken.length, height, box: !!box,
    };
  });
  assert(anatomy.skinned, 'the character is not a skinned mesh');
  assert.equal(anatomy.unweighted, 0, 'some vertices are not bound to the skeleton');
  assert.equal(anatomy.badSum, 0, 'skin weights are not normalised');
  assert.equal(anatomy.broken, 0, 'a limb joint is detached from its parent bone');
  assert(anatomy.height > 1.7 && anatomy.height < 1.9, `unexpected character height ${anatomy.height}`);
  console.log('Body:', anatomy);

  await page.evaluate(() => { window.__game.start(); window.__game.setResScale(0.45); });
  // Software WebGL needs a little time to allocate the smaller render buffers.
  await page.waitForTimeout(1000);
  await page.keyboard.down('w');
  await page.waitForTimeout(1100);
  const walking = await snapshot();
  await page.keyboard.up('w');
  console.log('Walk sample:', { startZ: initial.player.z, endZ: walking.player.z, shoulder: walking.shoulder, otherShoulder: walking.otherShoulder, knee: walking.knee, fpsScale: walking.resScale });
  assert(walking.player.z > initial.player.z + 0.15, `walking failed to move the player (${initial.player.z} to ${walking.player.z})`);
  assert(Math.max(Math.abs(walking.shoulder), Math.abs(walking.otherShoulder)) > 0.04, 'the arms are not animating while walking');
  assert(Math.abs(walking.knee) > 0.01, 'the legs are not animating while walking');
  checkFinite(walking, 'walking');
  console.log('Walk:', { z: walking.player.z, shoulder: walking.shoulder, knee: walking.knee });

  await page.keyboard.down('Space');
  await page.waitForFunction(() => window.__game.player.y > 0.1, null, { timeout: 15000 });
  const jumping = await snapshot();
  await page.keyboard.up('Space');
  assert(jumping.player.y > 0.02, 'jump animation did not lift the player');
  checkFinite(jumping, 'jumping');
  await page.waitForFunction(() => window.__game.player.ground && window.__game.player.y < 0.15, null, { timeout: 30000 });
  const landed = await snapshot();
  assert(landed.player.ground, 'the player did not land');
  console.log('Jump and landing:', { airborneHeight: jumping.player.y, landedHeight: landed.player.y });

  await page.evaluate(() => window.__game.setWeapon(1));
  await page.waitForFunction(() => window.__game.avatar.joints.rightArm.shoulder.rotation.x > 0.25, null, { timeout: 20000 });
  const armed = await snapshot();
  assert(armed.shoulder > 0.25, `the firing arm is not posed with a weapon (${armed.shoulder})`);
  await page.evaluate(() => window.__game.hold(true));
  await page.waitForFunction(() => window.__game.stats().score > 0, null, { timeout: 30000 });
  await page.evaluate(() => window.__game.hold(false));
  const shooting = await snapshot();
  assert(shooting.solidCount < shooting.initialCount, 'the shotgun did not destroy voxels');
  checkFinite(shooting, 'shooting');
  console.log('Shotgun:', { score: shooting.score, solidCount: shooting.solidCount });

  await page.evaluate(() => { window.__game.setWeapon(0); window.__game.hold(true); });
  await page.waitForFunction(() => window.__game.avatar.joints.rightArm.shoulder.rotation.x > 0.6, null, { timeout: 30000 });
  const swinging = await snapshot();
  await page.evaluate(() => window.__game.hold(false));
  checkFinite(swinging, 'hammer swing');
  console.log('Hammer windup:', { shoulder: swinging.shoulder });

  await page.keyboard.press('v');
  await page.waitForTimeout(400);
  const first = await snapshot();
  assert.equal(first.view, 'first');
  assert(!first.avatarVisible);
  assert(first.distance < 0.25, 'first-person camera did not return to the player');
  await page.keyboard.press('v');
  await page.waitForTimeout(450);
  const third = await snapshot();
  assert.equal(third.view, 'third');
  assert(third.avatarVisible);
  checkFinite(third, 'camera toggle');
  console.log('Camera toggle:', { firstDistance: first.distance, thirdDistance: third.distance });

  // Aerial hammer slam: fall at speed, strike on touchdown, and release a
  // shockwave. A perfect strike needs both a fast fall and a deep drop.
  await page.evaluate(() => {
    const g = window.__game;
    g.setWeapon(0);
    g.player.x = 40; g.player.z = 40;
    g.player.y = 7; g.player.peakY = 18; g.player.vy = -16;
    g.player.ground = false; g.player.pitch = -1.4;
    g.hold(true);
  });
  await page.waitForFunction(() => window.__game.stats().slamCount > 0, null, { timeout: 30000 });
  const slam = await page.evaluate(() => window.__game.stats());
  await page.evaluate(() => window.__game.hold(false));
  assert(slam.lastSlam, 'slam state was not recorded');
  assert(slam.lastSlam.perfect, 'a fast, deep fall should count as a perfect slam');
  assert(slam.lastSlam.speed > 5.5, `slam did not use the fall speed (${slam.lastSlam.speed})`);
  assert(slam.shockwaveCount > 0, 'slam produced no shockwave effect');
  console.log('Aerial slam:', { speed: slam.lastSlam.speed.toFixed(1), drop: slam.lastSlam.height.toFixed(1), perfect: slam.lastSlam.perfect, shockwaves: slam.shockwaveCount });

  await page.keyboard.press('p');
  await page.waitForTimeout(110);
  assert.equal((await snapshot()).running, false, 'pause failed');

  // The cog in the pause card opens a live settings menu. Every control below
  // is asserted against the actual renderer/camera state, not just the DOM.
  assert(await page.locator('#settingsBtn').isVisible(), 'settings cog is not visible in the pause menu');
  await page.getByRole('button', { name: 'Open settings' }).click();
  await page.waitForFunction(() => window.__game.stats().settingsOpen, null, { timeout: 20000 });
  assert(await page.locator('#settingsPanel').isVisible(), 'settings panel did not open');
  assert.equal(await page.locator('#card').isVisible(), false, 'pause card should hide behind settings');

  await page.evaluate(() => {
    const el = document.getElementById('fovRange');
    el.value = '96';
    el.dispatchEvent(new Event('input', { bubbles: true }));
  });
  await page.waitForFunction(() => window.__game.stats().fov === 96, null, { timeout: 20000 });

  await page.evaluate(() => {
    const auto = document.getElementById('autoResolutionToggle');
    auto.checked = false;
    auto.dispatchEvent(new Event('change', { bubbles: true }));
    const scale = document.getElementById('renderScaleRange');
    scale.value = '70';
    scale.dispatchEvent(new Event('input', { bubbles: true }));
  });
  await page.waitForFunction(() => Math.abs(window.__game.stats().resScale - 0.7) < 0.001, null, { timeout: 20000 });

  await page.locator('#graphicsPresetSelect').selectOption('performance');
  await page.waitForFunction(() => {
    const stats = window.__game.stats();
    return stats.settings.graphicsPreset === 'performance' && !stats.bloomEnabled && !stats.shadowsEnabled && stats.msaa === 0;
  }, null, { timeout: 20000 });

  await page.getByRole('button', { name: 'RESET DEFAULTS' }).click();
  await page.waitForFunction(() => {
    const stats = window.__game.stats();
    return stats.fov === 75 && stats.settings.graphicsPreset === 'balanced' && stats.settings.autoResolution && stats.bloomEnabled && stats.shadowsEnabled;
  }, null, { timeout: 20000 });
  await page.keyboard.press('Escape');
  await page.waitForFunction(() => !window.__game.stats().settingsOpen, null, { timeout: 20000 });
  assert(await page.locator('#card').isVisible(), 'closing settings did not return to the pause menu');
  console.log('Settings cog, FOV, render scale, preset, reset, and Escape close passed.');

  await page.evaluate(() => window.__game.start());
  assert.equal((await snapshot()).running, true, 'resume failed');
  // Resetting settings restored the normal target resolution; return the
  // headless software renderer to the low test resolution for the map checks.
  await page.evaluate(() => window.__game.setResScale(0.45));

  const maps = ['BACKYARD SHED', 'DOWNTOWN', 'DOCKSIDE WAREHOUSE', "WEN'S HOUSE"];
  for (const map of maps) {
    await page.keyboard.press('m');
    await page.waitForFunction(expected => document.getElementById('mapname').textContent === expected, map, { timeout: 120000 });
    await page.waitForTimeout(170);
    const state = await snapshot();
    checkFinite(state, map);
    assert(state.avatarVisible, `${map}: character not visible`);
    assert(state.solidCount > 0, `${map}: map did not build`);
    console.log('Map:', map, 'voxels:', state.solidCount, 'vehicles:', state.vehicleCount);

    if (map === 'DOWNTOWN') {
      assert(state.vehicleCount > 0, 'Downtown has no vehicles');
      const beforeDrive = await page.evaluate(() => {
        const g = window.__game;
        const v = g.vehicles[0];
        // Test drift and seat lock on the open plane beyond the city grid.
        v.x = 42; v.z = 42; v.y = 0.2;
        g.enterVehicle(v);
        v.speed = 12;
        return { x: v.x, z: v.z };
      });
      await page.waitForTimeout(130);
      assert(!(await snapshot()).avatarVisible, 'character should be hidden in a vehicle');

      // The camera must be rigidly welded to the seat at speed: no spring lag.
      await page.keyboard.down('w');
      await page.waitForTimeout(900);
      const seatLock = await page.evaluate(() => window.__game.stats());
      assert(seatLock.cameraSeatGap < 0.01, `camera was not locked to the vehicle seat (${seatLock.cameraSeatGap})`);

      // Handbrake drift: sideways slip accumulates and reports through the HUD state.
      await page.keyboard.down('Shift');
      await page.keyboard.down('a');
      await page.waitForTimeout(2200);
      const driftState = await page.evaluate(() => window.__game.stats());
      await page.keyboard.up('a');
      await page.keyboard.up('Shift');
      assert(driftState.drift && driftState.drift.handbrake, 'handbrake drift was not active');
      assert(Math.abs(driftState.drift.lateral) > 0.3, `vehicle did not slide sideways (${driftState.drift.lateral})`);
      assert(driftState.drift.angle > 2, `drift angle too small (${driftState.drift.angle})`);
      assert(driftState.cameraSeatGap < 0.01, 'camera detached from the seat while drifting');

      await page.waitForTimeout(700);
      await page.keyboard.up('w');
      const afterDrive = await page.evaluate(() => ({ x: window.__game.vehicles[0].x, z: window.__game.vehicles[0].z }));
      assert(Math.hypot(afterDrive.x - beforeDrive.x, afterDrive.z - beforeDrive.z) > 0.08, 'driving failed');
      await page.keyboard.press('e');
      await page.waitForTimeout(200);
      assert((await snapshot()).avatarVisible, 'character did not reappear after exiting vehicle');
      console.log('Vehicle camera lock, drift, drive and exit:', { seatGap: seatLock.cameraSeatGap, drift: driftState.drift, afterDrive });
    }
  }

  await page.keyboard.press('r');
  await page.waitForTimeout(200);
  const rebuilt = await snapshot();
  assert.equal(rebuilt.map, "WEN'S HOUSE");
  assert.equal(rebuilt.score, 0);
  assert.equal(rebuilt.solidCount, rebuilt.initialCount);
  checkFinite(rebuilt, 'rebuild');

  await page.setViewportSize({ width: 760, height: 640 });
  await page.waitForTimeout(350);
  checkFinite(await snapshot(), 'resize');

  // Settings are saved locally and restored after a reload.
  await page.evaluate(() => window.__game.setSettings({ fov: 88 }));
  await page.reload({ waitUntil: 'domcontentloaded' });
  await page.waitForFunction(() => !!window.__game, { timeout: 120000 });
  assert.equal((await snapshot()).fov, 88, 'settings did not persist after reload');
  await page.evaluate(() => { window.__game.setSettings({ fov: 75 }); window.__game.setResScale(0.45); });

  // Real click-to-play and pointer lock are covered by tests/production-smoke.mjs;
  // this long software-rendered session keeps the deterministic fallback path.
  assert.deepEqual(errors, [], 'browser reported errors');
  console.log('Aerial slam, vehicle camera lock, drift, settings, maps, weapons, and all browser playtests passed.');
} finally {
  if (browser) await browser.close();
  await server.close();
}