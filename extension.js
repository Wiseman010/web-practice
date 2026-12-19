const vscode = require('vscode');

function activate(context) {
  let disposable = vscode.commands.registerCommand('all-previewer.open', function () {
    const panel = vscode.window.createWebviewPanel(
      'allPreviewer',
      'All Previewer',
      vscode.ViewColumn.Beside,
      {
        enableScripts: true
      }
    );

    panel.webview.html = getWebviewContent();
  });

  context.subscriptions.push(disposable);
}

function getWebviewContent() {
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <style>
    * {
      box-sizing: border-box;
    }
    html, body {
      width: 100%;
      height: 100%;
      background-color: #181818;
      color: #fff;
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
      display: flex;
      flex-direction: column;
      align-items: center;
      padding: 8px 10px 10px 10px;
      margin: 0;
      overflow: hidden;
    }

    /* TOP HEADER BAR WITH MENU TOGGLE BUTTON */
    .top-header {
      width: 100%;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      margin-bottom: 6px;
      flex-shrink: 0;
    }

    .size-badge {
      font-size: 11px;
      color: #aaa;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }

    .menu-toggle-btn {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      padding: 5px 11px;
      border-radius: 20px;
      background: #252526;
      color: #e4e4e7;
      border: 1px solid #3f3f46;
      font-size: 11.5px;
      font-weight: 600;
      cursor: pointer;
      flex-shrink: 0;
      transition: background 0.2s ease, border-color 0.2s ease, transform 0.15s ease;
    }
    .menu-toggle-btn:hover {
      background: #2e2e32;
      border-color: #52525b;
    }
    .menu-toggle-btn:active {
      transform: scale(0.95);
    }
    .menu-toggle-btn svg {
      width: 13px;
      height: 13px;
      stroke: currentColor;
      stroke-width: 2.2;
      fill: none;
      stroke-linecap: round;
      stroke-linejoin: round;
      transition: transform 0.3s cubic-bezier(0.22, 1, 0.36, 1);
    }
    .menu-toggle-btn.collapsed svg {
      transform: rotate(180deg);
    }

    /* COLLAPSIBLE TOOLBAR DRAWER */
    .toolbar-drawer {
      width: 100%;
      max-height: 140px;
      opacity: 1;
      transform: translateY(0);
      overflow: hidden;
      transition:
        max-height 0.36s cubic-bezier(0.22, 1, 0.36, 1),
        opacity 0.26s ease,
        margin-bottom 0.36s cubic-bezier(0.22, 1, 0.36, 1),
        transform 0.32s cubic-bezier(0.22, 1, 0.36, 1);
      margin-bottom: 8px;
      flex-shrink: 0;
    }
    .toolbar-drawer.hidden {
      max-height: 0;
      opacity: 0;
      transform: translateY(-8px);
      margin-bottom: 0;
      pointer-events: none;
    }

    .toolbar {
      display: flex;
      flex-wrap: wrap;
      gap: 6px;
      justify-content: center;
      width: 100%;
      padding: 2px 0;
    }
    input, select, button {
      padding: 5px 8px;
      border-radius: 6px;
      border: 1px solid #444;
      background: #252526;
      color: white;
      font-size: 12px;
    }
    input[type="text"] { width: 145px; }
    .toolbar button {
      background: #00b894;
      border: none;
      cursor: pointer;
      font-weight: bold;
    }
    .toolbar button:hover { background: #009879; }
    .toolbar .btn-blue { background: #0984e3; }
    .toolbar .btn-blue:hover { background: #0769b5; }
    .toolbar .btn-gray { background: #636e72; }
    .toolbar .btn-gray:hover { background: #535c60; }

    /* SCROLLABLE PREVIEW STAGE */
    .preview-stage {
      flex: 1;
      width: 100%;
      overflow: auto;
      padding: 4px 8px 16px 8px;
      transition: padding-top 0.35s cubic-bezier(0.22, 1, 0.36, 1);
      scrollbar-width: thin;
      scrollbar-color: #4b4b52 #181818;
    }
    .preview-stage::-webkit-scrollbar {
      width: 8px;
      height: 8px;
    }
    .preview-stage::-webkit-scrollbar-track {
      background: #181818;
      border-radius: 4px;
    }
    .preview-stage::-webkit-scrollbar-thumb {
      background: #3f3f46;
      border-radius: 4px;
    }
    .preview-stage::-webkit-scrollbar-thumb:hover {
      background: #52525b;
    }
    .preview-stage::-webkit-scrollbar-corner {
      background: #181818;
    }

    /* SIZER BOX SO SCROLLBARS MATCH SCALED DIMENSIONS */
    .frame-sizer {
      margin: 0 auto;
      position: relative;
      transition: width 0.3s ease, height 0.3s ease;
    }

    .frame-wrapper {
      transform-origin: top left;
      transition: transform 0.35s cubic-bezier(0.22, 1, 0.36, 1);
      position: relative;
      display: inline-block;
    }
    .phone-frame {
      box-sizing: content-box;
      width: 360px;
      height: 740px;
      border-style: solid;
      border-color: #1a1a1a;
      border-width: 26px 8px 26px 8px;
      border-radius: 36px;
      overflow: hidden;
      background: #ffffff;
      box-shadow: inset 0 0 0 1px rgba(255,255,255,0.12), 0 12px 35px rgba(0,0,0,0.6);
      transition: width 0.25s ease, height 0.25s ease, border-radius 0.25s ease, border-width 0.25s ease;
      position: relative;
      display: flex;
      flex-direction: column;
    }

    /* SCREEN AREA WRAPPER & CARD STACK EFFECT */
    .screen-area {
      position: relative;
      width: 100%;
      flex: 1;
      display: flex;
      flex-direction: column;
      overflow: hidden;
      background: #0b0b0e;
    }

    /* UNDERLAY CARD */
    .stack-underlay {
      position: absolute;
      inset: 0;
      background: #f4f4f6;
      z-index: 1;
      opacity: 0;
      transform: scale(0.93) translateX(-14px);
      border-radius: 14px;
      box-shadow: inset 0 0 0 1px rgba(0,0,0,0.06);
      pointer-events: none;
      transition:
        transform 0.36s cubic-bezier(0.22, 1, 0.36, 1),
        opacity 0.28s ease,
        border-radius 0.36s ease;
    }
    .stack-underlay.dark-theme {
      background: #16161a;
      box-shadow: inset 0 0 0 1px rgba(255,255,255,0.08);
    }
    .stack-underlay.active {
      opacity: 1;
      transform: scale(1) translateX(0);
      border-radius: 0px;
    }

    /* TOP PAGE (IFRAME) */
    iframe {
      position: relative;
      z-index: 2;
      width: 100%;
      flex: 1;
      border: none;
      display: block;
      background: #ffffff;
      will-change: transform, box-shadow;
    }
    iframe.sliding-out {
      transition:
        transform 0.34s cubic-bezier(0.32, 0.72, 0, 1),
        box-shadow 0.34s ease,
        border-radius 0.25s ease;
      transform: translateX(102%);
      border-radius: 16px 0 0 16px;
      box-shadow: -16px 0 32px rgba(0, 0, 0, 0.32);
    }
    iframe.rising-in {
      transition:
        transform 0.32s cubic-bezier(0.22, 1, 0.36, 1),
        opacity 0.25s ease;
      transform: scale(1) translateX(0);
      opacity: 1;
    }

    /* MODERN GLASSMORPHISM FLOATING BACK BUTTON */
    .floating-back-btn {
      position: absolute;
      top: 12px;
      left: 12px;
      width: 36px;
      height: 36px;
      border-radius: 50%;
      padding: 0;
      display: flex;
      align-items: center;
      justify-content: center;
      z-index: 950;
      cursor: pointer;
      backdrop-filter: blur(12px) saturate(160%);
      -webkit-backdrop-filter: blur(12px) saturate(160%);
      transition:
        opacity 0.45s ease,
        background 0.25s ease,
        color 0.25s ease,
        border-color 0.25s ease,
        box-shadow 0.25s ease,
        transform 0.2s cubic-bezier(0.34, 1.56, 0.64, 1);
      opacity: 1;
      background: linear-gradient(145deg, rgba(24, 24, 28, 0.92), rgba(10, 10, 14, 0.85));
      color: #ffffff;
      border: 1px solid rgba(255, 255, 255, 0.18);
      box-shadow:
        0 6px 16px rgba(0, 0, 0, 0.28),
        0 1px 3px rgba(0, 0, 0, 0.2),
        inset 0 1px 1px rgba(255, 255, 255, 0.22);
    }
    .floating-back-btn svg {
      width: 17px;
      height: 17px;
      stroke: currentColor;
      stroke-width: 2.3;
      fill: none;
      stroke-linecap: round;
      stroke-linejoin: round;
      transition: transform 0.2s ease;
    }
    .floating-back-btn:hover {
      background: linear-gradient(145deg, rgba(32, 32, 38, 0.96), rgba(14, 14, 18, 0.92));
      transform: scale(1.08);
      opacity: 1 !important;
      box-shadow:
        0 8px 20px rgba(0, 0, 0, 0.35),
        inset 0 1px 1px rgba(255, 255, 255, 0.3);
    }
    .floating-back-btn:hover svg {
      transform: translateX(-1.5px);
    }
    .floating-back-btn:active {
      transform: scale(0.92);
    }
    .floating-back-btn.for-dark-screen {
      background: linear-gradient(145deg, rgba(255, 255, 255, 0.94), rgba(235, 238, 245, 0.86));
      color: #111115;
      border: 1px solid rgba(255, 255, 255, 0.65);
      box-shadow:
        0 6px 18px rgba(0, 0, 0, 0.45),
        0 1px 3px rgba(0, 0, 0, 0.3),
        inset 0 1px 1px rgba(255, 255, 255, 0.9);
    }
    .floating-back-btn.for-dark-screen:hover {
      background: linear-gradient(145deg, rgba(255, 255, 255, 0.98), rgba(242, 245, 250, 0.94));
      box-shadow:
        0 8px 22px rgba(0, 0, 0, 0.55),
        inset 0 1px 1px rgba(255, 255, 255, 1);
    }
    .floating-back-btn.faded {
      opacity: 0.5;
    }

    /* MODERN IPHONE SE HOME BUTTON */
    .se-home-btn {
      display: none;
      position: absolute;
      bottom: 6px;
      left: 50%;
      transform: translateX(-50%);
      width: 40px;
      height: 40px;
      border-radius: 50%;
      background: radial-gradient(circle at 35% 35%, #242428, #0f0f12 75%);
      border: 2px solid #52525b;
      box-shadow:
        inset 0 2px 4px rgba(0, 0, 0, 0.85),
        0 1px 2px rgba(255, 255, 255, 0.14);
      cursor: pointer;
      z-index: 999;
      padding: 0;
      transition: transform 0.15s ease, border-color 0.2s ease;
    }
    .se-home-btn:hover {
      background: radial-gradient(circle at 35% 35%, #2c2c32, #141418 75%);
      border-color: #71717a;
    }
    .se-home-btn:active {
      transform: translateX(-50%) scale(0.93);
    }

    /* STATUS BAR & BATTERY */
    .status-bar {
      width: 100%;
      height: 32px;
      background: #ffffff;
      color: #111111;
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 0 18px;
      font-size: 12px;
      font-weight: 700;
      flex-shrink: 0;
      z-index: 900;
      user-select: none;
      border-bottom: 1px solid rgba(0,0,0,0.05);
    }
    .status-bar.dark-bar {
      background: #111111;
      color: #ffffff;
      border-bottom: 1px solid rgba(255,255,255,0.08);
    }
    .status-right {
      display: flex;
      align-items: center;
      gap: 6px;
    }
    .signal-bars {
      display: flex;
      align-items: flex-end;
      gap: 1.5px;
      height: 10px;
    }
    .signal-bars span {
      width: 2.5px;
      background: currentColor;
      border-radius: 1px;
    }
    .signal-bars span:nth-child(1) { height: 4px; }
    .signal-bars span:nth-child(2) { height: 6px; }
    .signal-bars span:nth-child(3) { height: 8px; }
    .signal-bars span:nth-child(4) { height: 10px; }

    .battery-box {
      display: flex;
      align-items: center;
      gap: 4px;
    }
    .battery-icon {
      width: 22px;
      height: 11px;
      border: 1.5px solid currentColor;
      border-radius: 3px;
      padding: 1px;
      position: relative;
      display: flex;
      align-items: center;
    }
    .battery-icon::after {
      content: "";
      position: absolute;
      right: -3.5px;
      top: 2px;
      width: 2px;
      height: 4px;
      background: currentColor;
      border-radius: 0 1px 1px 0;
    }
    .battery-fill {
      height: 100%;
      width: 85%;
      background: #00b894;
      border-radius: 1.5px;
      transition: width 0.25s ease, background 0.25s ease;
    }

    /* 1. DYNAMIC ISLAND */
    .cutout-island {
      position: absolute;
      top: 6px;
      left: 50%;
      transform: translateX(-50%);
      width: 104px;
      height: 24px;
      background: #000000;
      border-radius: 20px;
      z-index: 999;
      pointer-events: none;
      display: flex;
      align-items: center;
      justify-content: flex-end;
      padding-right: 9px;
    }
    .cutout-island::after {
      content: "";
      width: 9px;
      height: 9px;
      border-radius: 50%;
      background: radial-gradient(circle, #1a2a4a 30%, #090d16 70%);
      border: 1px solid #1f1f1f;
    }
    .cutout-island.landscape {
      top: 50%;
      left: 11px;
      transform: translateY(-50%);
      width: 24px;
      height: 104px;
      flex-direction: column;
      justify-content: flex-start;
      padding-right: 0;
      padding-top: 9px;
    }

    /* 2. PUNCH-HOLE CAMERA */
    .cutout-punch {
      position: absolute;
      top: 9px;
      left: 50%;
      transform: translateX(-50%);
      width: 13px;
      height: 13px;
      background: #0a0a0a;
      border-radius: 50%;
      border: 2px solid #222;
      z-index: 999;
      pointer-events: none;
      display: flex;
      align-items: center;
      justify-content: center;
    }
    .cutout-punch::after {
      content: "";
      width: 5px;
      height: 5px;
      border-radius: 50%;
      background: #1d3557;
    }
    .cutout-punch.landscape {
      top: 50%;
      left: 12px;
      transform: translateY(-50%);
    }

    /* 3. SMALL BAR BEZEL */
    .cutout-bar {
      width: 100%;
      height: 16px;
      background: #1a1a1a;
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 10px;
      flex-shrink: 0;
      z-index: 999;
    }
    .cutout-bar::before {
      content: "";
      width: 44px;
      height: 4px;
      background: #3a3a3a;
      border-radius: 4px;
    }
    .cutout-bar::after {
      content: "";
      width: 7px;
      height: 7px;
      background: #1d3557;
      border-radius: 50%;
      border: 1px solid #333;
    }

    /* 4. CLEAN BEZEL */
    .cutout-none {
      display: none !important;
    }
  </style>
</head>
<body>

  <!-- TOP HEADER WITH MENU BUTTON -->
  <div class="top-header" id="topHeader">
    <div class="size-badge" id="sizeBadge">Viewport: 360 x 740 px • Small Bar Bezel</div>
    <button class="menu-toggle-btn" id="menuToggleBtn" onclick="toggleToolbarMenu()" title="Show/Hide Controls">
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <polyline points="18 15 12 9 6 15"></polyline>
      </svg>
      <span id="menuToggleText">Hide Menu</span>
    </button>
  </div>

  <!-- COLLAPSIBLE TOOLBAR DRAWER -->
  <div class="toolbar-drawer" id="toolbarDrawer">
    <div class="toolbar">
      <input type="text" id="urlInput" value="http://127.0.0.1:5500" placeholder="Enter URL..." />
      <button onclick="loadPage()">Go</button>
      <button class="btn-gray" onclick="reloadPage()">Reload</button>

      <select id="deviceSelect" onchange="changeDevice()">
        <optgroup label="Phones">
          <option value="360x740" data-cutout="bar" data-radius="36px" data-bezel="26px 8px 26px 8px" selected>Samsung Galaxy S8 / S9+ (360 x 740)</option>
          <option value="375x667" data-device="iphone-se" data-cutout="bar" data-radius="38px" data-bezel="52px 12px 52px 12px">iPhone SE (375 x 667)</option>
          <option value="412x891" data-cutout="punch" data-radius="16px" data-bezel="8px 8px 8px 8px">Samsung Galaxy S26 Ultra (412 x 891)</option>
          <option value="440x956" data-cutout="island" data-radius="54px" data-bezel="8px 8px 8px 8px">iPhone 18 Pro Max (440 x 956)</option>
        </optgroup>
        <optgroup label="Foldables">
          <option value="626x890" data-cutout="island" data-radius="24px" data-bezel="12px 12px 12px 12px">iPhone Duo - Unfolded (626 x 890)</option>
          <option value="466x678" data-cutout="island" data-radius="34px" data-bezel="10px 12px 10px 4px">iPhone Duo - Cover (466 x 678)</option>
          <option value="752x835" data-cutout="punch" data-radius="24px" data-bezel="12px 12px 12px 12px">Galaxy Z Fold 8 Ultra - Unfolded (752 x 835)</option>
          <option value="412x961" data-cutout="punch" data-radius="22px" data-bezel="10px 12px 10px 4px">Galaxy Z Fold 8 Ultra - Cover (412 x 961)</option>
          <option value="816x616" data-cutout="punch" data-radius="24px" data-bezel="12px 12px 12px 12px">Galaxy Z Fold 8 - Unfolded (816 x 616)</option>
          <option value="416x657" data-cutout="punch" data-radius="22px" data-bezel="10px 12px 10px 4px">Galaxy Z Fold 8 - Cover (416 x 657)</option>
          <option value="412x961" data-cutout="punch" data-radius="28px" data-bezel="10px 10px 10px 10px">Galaxy Z Flip 8 - Unfolded (412 x 961)</option>
          <option value="361x399" data-cutout="none" data-radius="24px" data-bezel="10px 10px 28px 10px">Galaxy Z Flip 8 - Flex Cover (361 x 399)</option>
        </optgroup>
        <optgroup label="Tablets">
          <option value="924x1480" data-cutout="bar" data-radius="20px" data-bezel="16px 16px 16px 16px">Galaxy Tab S11 Ultra (924 x 1480)</option>
          <option value="1032x1376" data-cutout="none" data-radius="24px" data-bezel="16px 16px 16px 16px">iPad Pro 13" M5 (1032 x 1376)</option>
          <option value="834x1210" data-cutout="none" data-radius="24px" data-bezel="16px 16px 16px 16px">iPad Pro 11" M5 (834 x 1210)</option>
          <option value="1024x1366" data-cutout="none" data-radius="24px" data-bezel="16px 16px 16px 16px">iPad Air 13" M4 (1024 x 1366)</option>
          <option value="820x1180" data-cutout="none" data-radius="24px" data-bezel="16px 16px 16px 16px">iPad Air 11" M4 (820 x 1180)</option>
          <option value="756x1158" data-cutout="none" data-radius="22px" data-bezel="16px 16px 16px 16px">iPad mini 2026 OLED (756 x 1158)</option>
        </optgroup>
      </select>

      <select id="batterySelect" onchange="changeBattery()" title="Battery Percentage">
        <option value="auto" selected>Battery: Auto</option>
        <option value="100">100%</option>
        <option value="85">85%</option>
        <option value="50">50%</option>
        <option value="20">20% (Low)</option>
        <option value="10">10% (Critical)</option>
      </select>

      <button class="btn-gray" onclick="toggleStatusBarTheme()" title="Switch Light/Dark Screen Theme">Bar Theme</button>

      <select id="zoomSelect" onchange="changeZoom()" title="Frame Zoom">
        <option value="auto" selected>Frame: Auto</option>
        <option value="1">Frame: 100%</option>
        <option value="0.75">Frame: 75%</option>
        <option value="0.5">Frame: 50%</option>
      </select>

      <button class="btn-blue" onclick="rotateDevice()">Rotate</button>
    </div>
  </div>

  <!-- SCROLLABLE PREVIEW STAGE -->
  <div class="preview-stage" id="previewStage">
    <div class="frame-sizer" id="frameSizer">
      <div class="frame-wrapper" id="frameWrapper">
        <div class="phone-frame" id="phoneFrame">
          <div class="cutout-bar" id="deviceCutout"></div>
          <div class="status-bar" id="statusBar">
            <span id="statusTime">10:45</span>
            <div class="status-right">
              <div class="signal-bars">
                <span></span><span></span><span></span><span></span>
              </div>
              <span>5G</span>
              <div class="battery-box">
                <span id="batteryText">85%</span>
                <div class="battery-icon">
                  <div class="battery-fill" id="batteryFill"></div>
                </div>
              </div>
            </div>
          </div>

          <div class="screen-area">
            <div class="stack-underlay" id="stackUnderlay"></div>
            <button class="floating-back-btn" id="floatingBackBtn" onclick="goBack()" title="Go Back">
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <line x1="19" y1="12" x2="5" y2="12"></line>
                <polyline points="12 19 5 12 12 5"></polyline>
              </svg>
            </button>
            <iframe id="previewIframe" src="http://127.0.0.1:5500"></iframe>
          </div>
        </div>

        <!-- iPhone SE Home Button -->
        <button class="se-home-btn" id="seHomeBtn" onclick="goBack()" title="Home / Go Back"></button>
      </div>
    </div>
  </div>

  <script>
    const frame = document.getElementById('phoneFrame');
    const frameSizer = document.getElementById('frameSizer');
    const wrapper = document.getElementById('frameWrapper');
    const previewStage = document.getElementById('previewStage');
    const toolbarDrawer = document.getElementById('toolbarDrawer');
    const menuToggleBtn = document.getElementById('menuToggleBtn');
    const menuToggleText = document.getElementById('menuToggleText');
    const iframe = document.getElementById('previewIframe');
    const stackUnderlay = document.getElementById('stackUnderlay');
    const badge = document.getElementById('sizeBadge');
    const zoomSelect = document.getElementById('zoomSelect');
    const deviceSelect = document.getElementById('deviceSelect');
    const cutout = document.getElementById('deviceCutout');
    const statusBar = document.getElementById('statusBar');
    const statusTime = document.getElementById('statusTime');
    const batterySelect = document.getElementById('batterySelect');
    const batteryText = document.getElementById('batteryText');
    const batteryFill = document.getElementById('batteryFill');
    const floatingBackBtn = document.getElementById('floatingBackBtn');
    const seHomeBtn = document.getElementById('seHomeBtn');

    let currentW = 360;
    let currentH = 740;
    let currentCutout = 'bar';
    let isLandscape = false;
    let isIphoneSE = false;
    let bezelW = 16;
    let bezelH = 52;
    let fadeTimer = null;
    let isNavigatingBack = false;
    let deviceBatteryManager = null;
    let isMenuOpen = true;

    const cutoutLabels = {
      island: 'Dynamic Island',
      punch: 'Punch-Hole Camera',
      bar: 'Small Bar Bezel',
      none: 'Clean Bezel'
    };

    // Apply transform scale AND update sizer box so scrollbars work accurately
    function applyScale(scale) {
      const totalFrameW = currentW + bezelW;
      const totalFrameH = currentH + bezelH;

      wrapper.style.transform = 'scale(' + scale.toFixed(3) + ')';
      frameSizer.style.width = Math.round(totalFrameW * scale) + 'px';
      frameSizer.style.height = Math.round(totalFrameH * scale) + 'px';
    }

    function toggleToolbarMenu() {
      isMenuOpen = !isMenuOpen;
      if (isMenuOpen) {
        toolbarDrawer.classList.remove('hidden');
        menuToggleBtn.classList.remove('collapsed');
        menuToggleText.textContent = 'Hide Menu';
      } else {
        toolbarDrawer.classList.add('hidden');
        menuToggleBtn.classList.add('collapsed');
        menuToggleText.textContent = 'Menu';
      }

      if (zoomSelect.value === 'auto') {
        requestAnimationFrame(() => autoFit(!isMenuOpen));
        setTimeout(() => autoFit(!isMenuOpen), 180);
        setTimeout(() => autoFit(!isMenuOpen), 370);
      }
    }

    function resetBackBtnTimer() {
      floatingBackBtn.classList.remove('faded');
      if (fadeTimer) clearTimeout(fadeTimer);
      fadeTimer = setTimeout(() => {
        floatingBackBtn.classList.add('faded');
      }, 10000);
    }

    floatingBackBtn.addEventListener('mouseenter', resetBackBtnTimer);
    floatingBackBtn.addEventListener('mousemove', resetBackBtnTimer);

    function goBack() {
      resetBackBtnTimer();
      if (isNavigatingBack) return;
      isNavigatingBack = true;

      if (statusBar.classList.contains('dark-bar')) {
        stackUnderlay.classList.add('dark-theme');
      } else {
        stackUnderlay.classList.remove('dark-theme');
      }

      iframe.classList.remove('rising-in');
      stackUnderlay.classList.add('active');
      iframe.classList.add('sliding-out');

      setTimeout(() => {
        try {
          if (iframe.contentWindow && iframe.contentWindow.history) {
            iframe.contentWindow.history.back();
          }
        } catch (err) {
          window.history.back();
        }
      }, 210);

      setTimeout(() => {
        iframe.classList.remove('sliding-out');
        iframe.style.transition = 'none';
        iframe.style.transform = 'scale(0.95) translateX(-10px)';
        iframe.style.opacity = '0.88';

        requestAnimationFrame(() => {
          requestAnimationFrame(() => {
            iframe.style.transition = '';
            iframe.classList.add('rising-in');
            iframe.style.transform = '';
            iframe.style.opacity = '';
          });
        });
      }, 330);

      setTimeout(() => {
        stackUnderlay.classList.remove('active');
        iframe.classList.remove('rising-in');
        isNavigatingBack = false;
      }, 660);
    }

    function updateBackControls() {
      if (isIphoneSE) {
        seHomeBtn.style.display = 'block';
        floatingBackBtn.style.display = 'none';
      } else {
        seHomeBtn.style.display = 'none';
        floatingBackBtn.style.display = 'flex';
        resetBackBtnTimer();
      }
    }

    function syncBackButtonTheme() {
      const isDark = statusBar.classList.contains('dark-bar');
      if (isDark) {
        floatingBackBtn.classList.add('for-dark-screen');
        stackUnderlay.classList.add('dark-theme');
      } else {
        floatingBackBtn.classList.remove('for-dark-screen');
        stackUnderlay.classList.remove('dark-theme');
      }
      resetBackBtnTimer();
    }

    iframe.addEventListener('load', () => {
      resetBackBtnTimer();
      try {
        const doc = iframe.contentDocument || iframe.contentWindow.document;
        if (!doc || !doc.body) return;
        const bg = window.getComputedStyle(doc.body).backgroundColor;
        const rgb = bg.match(/\d+/g);
        if (rgb && rgb.length >= 3) {
          const r = parseInt(rgb[0], 10);
          const g = parseInt(rgb[1], 10);
          const b = parseInt(rgb[2], 10);
          const a = rgb[3] !== undefined ? parseFloat(rgb[3]) : 1;
          if (a > 0) {
            const brightness = (r * 299 + g * 587 + b * 114) / 1000;
            if (brightness < 128) {
              statusBar.classList.add('dark-bar');
            } else {
              statusBar.classList.remove('dark-bar');
            }
            syncBackButtonTheme();
          }
        }
      } catch (e) {}
    });

    function updateClock() {
      const now = new Date();
      const hrs = String(now.getHours()).padStart(2, '0');
      const mins = String(now.getMinutes()).padStart(2, '0');
      statusTime.textContent = hrs + ':' + mins;
    }
    updateClock();
    setInterval(updateClock, 15000);

    function renderBatteryUI(level, isCharging = false) {
      const clamped = Math.max(0, Math.min(100, Math.round(level)));
      batteryText.textContent = clamped + '%' + (isCharging ? '⚡' : '');
      batteryFill.style.width = clamped + '%';

      if (isCharging) {
        batteryFill.style.background = '#00b894';
      } else if (clamped <= 15) {
        batteryFill.style.background = '#d63031';
      } else if (clamped <= 25) {
        batteryFill.style.background = '#fdcb6e';
      } else {
        batteryFill.style.background = '#00b894';
      }
    }

    function syncDeviceBattery() {
      if (!navigator.getBattery) {
        renderBatteryUI(85, false);
        return;
      }

      navigator.getBattery().then((battery) => {
        deviceBatteryManager = battery;

        const updateFromHost = () => {
          if (batterySelect.value === 'auto') {
            renderBatteryUI(battery.level * 100, battery.charging);
          }
        };

        updateFromHost();
        battery.addEventListener('levelchange', updateFromHost);
        battery.addEventListener('chargingchange', updateFromHost);
      }).catch(() => {
        renderBatteryUI(85, false);
      });
    }

    function changeBattery() {
      const val = batterySelect.value;
      if (val === 'auto') {
        if (deviceBatteryManager) {
          renderBatteryUI(deviceBatteryManager.level * 100, deviceBatteryManager.charging);
        } else {
          syncDeviceBattery();
        }
      } else {
        renderBatteryUI(parseInt(val, 10), false);
      }
    }

    function toggleStatusBarTheme() {
      statusBar.classList.toggle('dark-bar');
      syncBackButtonTheme();
    }

    function updateBadge() {
      badge.textContent = 'Viewport: ' + currentW + ' x ' + currentH + ' px • ' + cutoutLabels[currentCutout];
    }

    function applyCutoutStyle() {
      cutout.className = 'cutout-' + currentCutout;
      if (isLandscape && (currentCutout === 'island' || currentCutout === 'punch')) {
        cutout.classList.add('landscape');
      }
    }

    function setFrameSize(w, h) {
      frame.style.width = w + 'px';
      frame.style.height = h + 'px';
      updateBadge();
    }

    function autoFit(forceCollapsed = !isMenuOpen) {
      const totalFrameW = currentW + bezelW;
      const totalFrameH = currentH + bezelH;

      const stageRect = previewStage.getBoundingClientRect();
      const availableW = window.innerWidth - 28;
      const availableH = (forceCollapsed
        ? window.innerHeight - document.getElementById('topHeader').getBoundingClientRect().bottom - 20
        : stageRect.height - 16);

      let scale = Math.min(availableW / totalFrameW, availableH / totalFrameH, 1);
      scale = Math.max(scale, 0.1);

      applyScale(scale);
    }

    function loadPage() {
      let url = document.getElementById('urlInput').value.trim();
      if (!url.startsWith('http://') && !url.startsWith('https://')) {
        url = 'http://' + url;
      }
      iframe.src = url;
    }

    function reloadPage() {
      iframe.src = iframe.src;
    }

    function changeDevice() {
      const selectedOption = deviceSelect.options[deviceSelect.selectedIndex];
      const size = selectedOption.value.split('x');
      const bezelStr = selectedOption.dataset.bezel || '14px 14px 14px 14px';
      const b = bezelStr.split(' ').map(v => parseInt(v, 10) || 0);

      bezelH = (b[0] || 0) + (b[2] || b[0] || 0);
      bezelW = (b[1] || b[0] || 0) + (b[3] || b[1] || b[0] || 0);

      isIphoneSE = selectedOption.dataset.device === 'iphone-se';
      currentCutout = selectedOption.dataset.cutout || 'none';
      frame.style.borderRadius = selectedOption.dataset.radius || '36px';
      frame.style.borderWidth = bezelStr;

      currentW = parseInt(size[0], 10);
      currentH = parseInt(size[1], 10);
      isLandscape = false;

      seHomeBtn.style.bottom = '6px';
      seHomeBtn.style.top = 'auto';
      seHomeBtn.style.left = '50%';
      seHomeBtn.style.right = 'auto';
      seHomeBtn.style.transform = 'translateX(-50%)';

      updateBackControls();
      applyCutoutStyle();
      setFrameSize(currentW, currentH);
      changeZoom();
    }

    function rotateDevice() {
      const temp = currentW;
      currentW = currentH;
      currentH = temp;
      isLandscape = !isLandscape;

      if (isIphoneSE) {
        if (isLandscape) {
          frame.style.borderWidth = '12px 52px 12px 52px';
          bezelW = 104;
          bezelH = 24;
          seHomeBtn.style.bottom = 'auto';
          seHomeBtn.style.top = '50%';
          seHomeBtn.style.left = 'auto';
          seHomeBtn.style.right = '6px';
          seHomeBtn.style.transform = 'translateY(-50%)';
        } else {
          frame.style.borderWidth = '52px 12px 52px 12px';
          bezelW = 24;
          bezelH = 104;
          seHomeBtn.style.top = 'auto';
          seHomeBtn.style.right = 'auto';
          seHomeBtn.style.bottom = '6px';
          seHomeBtn.style.left = '50%';
          seHomeBtn.style.transform = 'translateX(-50%)';
        }
      } else {
        const tempBezel = bezelW;
        bezelW = bezelH;
        bezelH = tempBezel;
      }

      applyCutoutStyle();
      setFrameSize(currentW, currentH);
      changeZoom();
    }

    function changeZoom() {
      const val = zoomSelect.value;
      if (val === 'auto') {
        autoFit();
      } else {
        applyScale(parseFloat(val));
      }
    }

    window.addEventListener('resize', () => {
      if (zoomSelect.value === 'auto') autoFit();
    });

    syncDeviceBattery();
    updateBackControls();
    syncBackButtonTheme();
    applyCutoutStyle();
    setFrameSize(currentW, currentH);
    requestAnimationFrame(() => autoFit());
  </script>
</body>
</html>`;
}

function deactivate() {}

module.exports = { activate, deactivate };
