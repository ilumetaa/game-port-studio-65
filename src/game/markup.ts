export const SMASHDOWN_MARKUP = `<canvas id="game" tabindex="0" aria-label="SMASHDOWN voxel demolition game"></canvas>
<div id="vignette"></div>
<div id="flash"></div>
<div id="hud" aria-hidden="true">
  <div id="stats" class="px">
    <div class="row"><span>DAMAGE</span><b id="score">$0</b></div>
    <div class="row"><span>WRECKED</span><b id="pct">0%</b></div>
    <div id="bar"><i id="barfill"></i></div>
  </div>
  <div id="info" class="px"><div id="fps">-- FPS</div><div id="mapname">WEN'S HOUSE</div><div id="viewmode">THIRD PERSON [V]</div><div>[R] REBUILD / [M] MAP</div></div>
  <canvas id="cross" width="11" height="11"></canvas>
  <div id="bottom">
    <div id="wname" class="px"><span>SLEDGEHAMMER</span></div>
    <div id="hotbar"></div>
  </div>
  <div id="hint">WASD MOVE / SPACE JUMP<br>CLICK TO SMASH / 1-6 TOOLS<br>V SWITCH VIEW / ESC MENU / F FULLSCREEN</div>
  <div id="slamHud" class="px hidden">
    <div class="slam-head"><span>AERIAL SLAM</span><b id="slamTier">FALLING</b></div>
    <div class="slam-bar"><i id="slamfill"></i></div>
    <div class="slam-copy" id="slamHelp">FALL, THEN HIT WITH THE HAMMER FOR A SHOCKWAVE</div>
  </div>
  <div id="slamNotice" class="hidden">
    <b id="slamNoticeTitle">AERIAL SLAM</b>
    <span id="slamNoticeCopy">SHOCKWAVE</span>
  </div>
  <div id="ride" class="px hidden">
    <div class="row"><span>VEHICLE</span><b id="vname">TAXI</b></div>
    <div class="row"><span>SPEED</span><b id="vspeed">0 KM/H</b></div>
    <div class="row"><span>DRIFT</span><b id="vdrift">0°</b></div>
    <div class="bar"><i id="vbar"></i></div>
    <div class="keys"><em>W/S</em> GAS · <em>A/D</em> STEER · <em>SPACE</em> BRAKE · <em>SHIFT</em> DRIFT · <em>E</em> EXIT</div>
  </div>
</div>
<div id="vprompt" class="px hidden"><span class="key">E</span><span class="label"><span id="vlabel">DRIVE</span><small id="vsub">PRESS E TO GET IN</small></span></div>
<div id="overlay">
  <div id="card" class="px">
    <button id="settingsBtn" class="settings-cog px" type="button" aria-label="Open settings" aria-haspopup="dialog" aria-expanded="false" title="Settings">
      <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
        <path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z" />
        <circle cx="12" cy="12" r="3" />
      </svg>
    </button>
    <h1>SMASHDOWN</h1>
    <p class="sub" id="subtitle">VOXEL DEMOLITION SANDBOX</p>
    <div id="maps">
      <p class="label">CHOOSE A MAP</p>
      <div id="maprow"></div>
      <p id="mapdesc">SMASH A TWO-STOREY HOUSE AND EVERYTHING AROUND IT.</p>
    </div>
    <dl id="keys">
      <dt>WASD</dt><dd>MOVE</dd>
      <dt>MOUSE</dt><dd>LOOK / HOLD CLICK TO USE TOOL</dd>
      <dt>SPACE / SHIFT</dt><dd>JUMP / SPRINT</dd>
      <dt>1-6 / WHEEL</dt><dd>SWITCH TOOL</dd>
      <dt>V</dt><dd>THIRD / FIRST PERSON</dd>
      <dt>E</dt><dd>ENTER / LEAVE VEHICLE (DOWNTOWN)</dd>
      <dt>SHIFT (DRIVING)</dt><dd>HANDBRAKE / DRIFT</dd>
      <dt>FALL + HAMMER</dt><dd>AERIAL SLAM SHOCKWAVE</dd>
      <dt>R / M</dt><dd>REBUILD / NEXT MAP</dd>
      <dt>F</dt><dd>FULLSCREEN</dd>
      <dt>ESC / P</dt><dd>MENU (FREES THE MOUSE)</dd>
    </dl>
    <div id="actions">
      <button id="play" class="px" type="button"><span>CLICK TO PLAY</span></button>
      <button id="fs" class="px" type="button"><span>FULLSCREEN</span></button>
    </div>
    <p id="note">THIS EMBEDDED VIEW BLOCKS MOUSE CAPTURE. <a id="newtab" href="/" target="_blank" rel="noopener">OPEN THE GAME IN ITS OWN TAB</a> TO LOCK THE MOUSE TO THE CENTRE.</p>
    <div id="err"></div>
  </div>

  <section id="settingsPanel" class="settings-panel px" role="dialog" aria-modal="true" aria-labelledby="settingsTitle" hidden>
    <div class="settings-topline">
      <div class="settings-heading">
        <p class="settings-eyebrow">GAME OPTIONS</p>
        <h2 id="settingsTitle">SETTINGS</h2>
        <p class="settings-note">Changes apply instantly and are saved on this device.</p>
      </div>
      <button id="settingsClose" class="settings-icon-btn" type="button" aria-label="Close settings" title="Close settings">
        <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M18 6 6 18M6 6l12 12" /></svg>
      </button>
    </div>

    <div class="settings-scroll">
      <section class="settings-group" aria-labelledby="cameraSettingsTitle">
        <div class="settings-group-head"><h3 id="cameraSettingsTitle">CAMERA</h3><span>VIEW &amp; AIM</span></div>

        <div class="setting-row">
          <div class="setting-copy"><label for="fovRange">Field of view</label><span>Wide views show more of the demolition around you.</span></div>
          <div class="setting-control"><input id="fovRange" type="range" min="55" max="115" step="1" value="75"><output id="fovValue" for="fovRange">75°</output></div>
        </div>

        <div class="setting-row">
          <div class="setting-copy"><label for="sensitivityRange">Mouse sensitivity</label><span>Adjust how quickly the camera turns.</span></div>
          <div class="setting-control"><input id="sensitivityRange" type="range" min="40" max="200" step="5" value="100"><output id="sensitivityValue" for="sensitivityRange">100%</output></div>
        </div>

        <div class="setting-row">
          <div class="setting-copy"><label for="cameraDistanceRange">Third-person distance</label><span>Move the chase camera closer or farther away.</span></div>
          <div class="setting-control"><input id="cameraDistanceRange" type="range" min="220" max="450" step="5" value="315"><output id="cameraDistanceValue" for="cameraDistanceRange">3.15m</output></div>
        </div>

        <div class="setting-row">
          <div class="setting-copy"><label for="cameraViewSelect">Default camera</label><span>You can still switch at any time with V.</span></div>
          <div class="setting-control single"><select id="cameraViewSelect"><option value="third">THIRD PERSON</option><option value="first">FIRST PERSON</option></select></div>
        </div>

        <label class="setting-row toggle-row" for="invertYToggle">
          <span class="setting-copy"><span class="setting-label">Invert vertical aim</span><span>Reverse mouse movement on the vertical axis.</span></span>
          <span class="switch-wrap"><input id="invertYToggle" type="checkbox"><span class="switch" aria-hidden="true"></span></span>
        </label>
      </section>

      <section class="settings-group" aria-labelledby="renderSettingsTitle">
        <div class="settings-group-head"><h3 id="renderSettingsTitle">RENDER</h3><span>RESOLUTION &amp; DISTANCE</span></div>

        <label class="setting-row toggle-row" for="autoResolutionToggle">
          <span class="setting-copy"><span class="setting-label">Automatic resolution</span><span>Let the game adapt resolution to keep gameplay smooth.</span></span>
          <span class="switch-wrap"><input id="autoResolutionToggle" type="checkbox" checked><span class="switch" aria-hidden="true"></span></span>
        </label>

        <div class="setting-row">
          <div class="setting-copy"><label for="renderScaleRange">Render resolution</label><span>Lower values can greatly improve performance.</span></div>
          <div class="setting-control"><input id="renderScaleRange" type="range" min="45" max="125" step="5" value="100"><output id="renderScaleValue" for="renderScaleRange">100%</output></div>
        </div>

        <div class="setting-row">
          <div class="setting-copy"><label for="msaaSelect">Anti-aliasing</label><span>Smooths jagged edges on the 3D view.</span></div>
          <div class="setting-control single"><select id="msaaSelect"><option value="0">OFF</option><option value="2">2X MSAA</option><option value="4" selected>4X MSAA</option></select></div>
        </div>

        <div class="setting-row">
          <div class="setting-copy"><label for="renderDistanceRange">Render distance</label><span>Controls how far away the world remains visible.</span></div>
          <div class="setting-control"><input id="renderDistanceRange" type="range" min="150" max="650" step="10" value="430"><output id="renderDistanceValue" for="renderDistanceRange">430m</output></div>
        </div>
      </section>

      <section class="settings-group" aria-labelledby="graphicsSettingsTitle">
        <div class="settings-group-head"><h3 id="graphicsSettingsTitle">GRAPHICS</h3><span>LIGHTING &amp; EFFECTS</span></div>

        <div class="setting-row">
          <div class="setting-copy"><label for="graphicsPresetSelect">Graphics preset</label><span>Choose a starting point, then fine-tune below.</span></div>
          <div class="setting-control single"><select id="graphicsPresetSelect"><option value="performance">PERFORMANCE</option><option value="balanced" selected>BALANCED</option><option value="quality">QUALITY</option><option value="ultra">ULTRA</option><option value="custom">CUSTOM</option></select></div>
        </div>

        <label class="setting-row toggle-row" for="bloomToggle">
          <span class="setting-copy"><span class="setting-label">Bloom glow</span><span>Adds a glow to fire, lamps and explosions.</span></span>
          <span class="switch-wrap"><input id="bloomToggle" type="checkbox" checked><span class="switch" aria-hidden="true"></span></span>
        </label>

        <div class="setting-row">
          <div class="setting-copy"><label for="bloomRange">Bloom intensity</label><span>Strength of the glow effect.</span></div>
          <div class="setting-control"><input id="bloomRange" type="range" min="0" max="100" step="1" value="42"><output id="bloomValue" for="bloomRange">42%</output></div>
        </div>

        <div class="setting-row">
          <div class="setting-copy"><label for="shadowSelect">Shadows</label><span>Higher shadow quality uses more GPU power.</span></div>
          <div class="setting-control single"><select id="shadowSelect"><option value="off">OFF</option><option value="low">LOW</option><option value="high" selected>HIGH</option></select></div>
        </div>

        <div class="setting-row">
          <div class="setting-copy"><label for="textureSelect">Texture detail</label><span>Controls texture sharpness at glancing angles.</span></div>
          <div class="setting-control single"><select id="textureSelect"><option value="low">LOW</option><option value="medium">MEDIUM</option><option value="high" selected>HIGH</option><option value="ultra">ULTRA</option></select></div>
        </div>

        <div class="setting-row">
          <div class="setting-copy"><label for="brightnessRange">Brightness</label><span>Adjust the final rendered exposure.</span></div>
          <div class="setting-control"><input id="brightnessRange" type="range" min="70" max="130" step="1" value="100"><output id="brightnessValue" for="brightnessRange">100%</output></div>
        </div>
      </section>

      <section class="settings-group" aria-labelledby="interfaceSettingsTitle">
        <div class="settings-group-head"><h3 id="interfaceSettingsTitle">INTERFACE &amp; AUDIO</h3><span>DISPLAY &amp; SOUND</span></div>

        <label class="setting-row toggle-row" for="vignetteToggle">
          <span class="setting-copy"><span class="setting-label">Screen vignette</span><span>Darkens the corners of the screen while playing.</span></span>
          <span class="switch-wrap"><input id="vignetteToggle" type="checkbox" checked><span class="switch" aria-hidden="true"></span></span>
        </label>

        <div class="setting-row">
          <div class="setting-copy"><label for="hudOpacityRange">HUD opacity</label><span>Make the on-screen interface more subtle.</span></div>
          <div class="setting-control"><input id="hudOpacityRange" type="range" min="40" max="100" step="5" value="100"><output id="hudOpacityValue" for="hudOpacityRange">100%</output></div>
        </div>

        <div class="setting-row">
          <div class="setting-copy"><label for="volumeRange">Master volume</label><span>Controls tools, impacts, engines and ambience.</span></div>
          <div class="setting-control"><input id="volumeRange" type="range" min="0" max="100" step="1" value="45"><output id="volumeValue" for="volumeRange">45%</output></div>
        </div>
      </section>
    </div>

    <div class="settings-footer">
      <button id="settingsReset" class="settings-btn px" type="button"><span>RESET DEFAULTS</span></button>
      <button id="settingsBack" class="settings-btn primary px" type="button"><span>BACK TO MENU</span></button>
    </div>
  </section>
</div>`;
