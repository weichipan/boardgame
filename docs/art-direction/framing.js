(() => {
  "use strict";
  const root = document.getElementById("framing");
  if (!root) return;

  // Distances are metres. Positive z points down in the plan, towards the camera.
  const radii = { 4: 1, 5: 1, 6: 1.08, 7: 1.15, 8: 1.15 };
  const headRadius = 0.32;
  const originX = 280;
  const originY = 180;
  const scale = 110;
  const degrees = 180 / Math.PI;
  const epsilon = 1e-9;
  const defaults = { seats: 8, angle: 96, back: 43 };
  const seats = count => Array.from({ length: count - 1 }, (_, i) => {
    const bearing = (i + 1) * 2 * Math.PI / count;
    const radius = radii[count];
    return { x: radius * Math.sin(bearing), z: radius * Math.cos(bearing), radius };
  });
  const span = ({ x, z, radius }, back) => {
    const depth = radius + back / 100 - z;
    const bearing = Math.atan2(x, depth) * degrees;
    const tangent = Math.asin(headRadius / Math.hypot(x, depth)) * degrees;
    return { bearing, tangent };
  };
  const allInFrame = (players, back) => Math.max(...players.map(seat => {
    const { bearing, tangent } = span(seat, back);
    return 2 * (Math.abs(bearing) + tangent);
  }));

  root.innerHTML = `
    <style>
      #framing {
        --fr-ink: #10272d;
        --fr-cream: #f6e8cd;
        --fr-gold: #ffbc54;
        --fr-mint: #7ad2bc;
        --fr-red: #ff8268;
        --fr-quiet: #b0c7c1;
        --fr-hairline: rgba(171,211,199,.19);
        container: framing / inline-size;
        width: 100%;
        max-width: 1120px;
        margin-inline: auto;
        color: var(--fr-cream);
        font-family: "Segoe UI", "PingFang SC", "Microsoft YaHei", sans-serif;
        font-size: 15px;
        font-variant-numeric: tabular-nums;
        line-height: 1.5;
        text-align: left;
        letter-spacing: normal;
      }
      #framing *, #framing *::before, #framing *::after { box-sizing: border-box; }
      #framing .fr-board {
        display: grid;
        grid-template-columns: minmax(0, 1.38fr) minmax(320px, 1fr);
        overflow: hidden;
        border-radius: 20px;
        border: 1px solid var(--fr-hairline);
        background: var(--fr-ink);
      }
      #framing .fr-map {
        position: relative;
        display: flex;
        flex-direction: column;
        justify-content: center;
        background: radial-gradient(ellipse at center, #183b40, #0c2027 80%);
        border-right: 1px solid var(--fr-hairline);
        min-width: 0;
      }
      #framing .fr-plan {
        display: block;
        width: 100%;
        height: auto;
        aspect-ratio: 560 / 400;
        font-family: inherit;
        overflow: hidden;
      }
      #framing .fr-plan text { font-family: inherit; letter-spacing: normal; }
      #framing .fr-spec {
        display: flex;
        flex-wrap: wrap;
        gap: 4px 22px;
        padding: 0 12px 13px;
        color: var(--fr-quiet);
        justify-content: center;
        font-size: 13px;
      }
      #framing .fr-projection {
        margin: 0 clamp(14px, 3cqw, 36px) 16px;
        padding-top: 12px;
        border-top: 1px solid var(--fr-hairline);
      }
      #framing .fr-caption {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 4px;
        flex-wrap: wrap;
        font-size: 13px;
        color: var(--fr-quiet);
      }
      #framing .fr-overlap { color: var(--fr-gold); }
      #framing .fr-strip { display: block; width: 100%; height: 32px; margin-top: 6px; }
      #framing .fr-controls {
        display: flex;
        flex-direction: column;
        justify-content: center;
        gap: 16px;
        min-width: 0;
        padding: clamp(18px, 2.9cqw, 32px);
      }
      #framing .fr-top, #framing .fr-label, #framing .fr-ends {
        display: flex;
        justify-content: space-between;
        align-items: center;
        gap: 8px;
      }
      #framing .fr-tabs {
        display: flex;
        flex: 1;
        gap: 2px;
        padding: 4px;
        background: #091e24;
        border-radius: 12px;
      }
      #framing .fr-tab { position: relative; display: block; flex: 1; margin: 0; cursor: pointer; }
      #framing .fr-tab input {
        position: absolute;
        inline-size: 1px;
        block-size: 1px;
        overflow: hidden;
        clip-path: inset(50%);
      }
      #framing .fr-tab span {
        display: block;
        padding: 8px 0;
        text-align: center;
        white-space: nowrap;
        border-radius: 9px;
        font-size: 15px;
        font-weight: 700;
        line-height: 1.5;
        color: var(--fr-quiet);
      }
      #framing .fr-tab:hover span { color: var(--fr-cream); }
      #framing .fr-tab input:checked + span { background: var(--fr-gold); color: var(--fr-ink); }
      #framing .fr-facing { flex: none; }
      #framing .fr-facing .fr-tab input:checked + span { background: var(--fr-mint); }
      #framing .fr-reset {
        display: inline-flex;
        align-items: center;
        gap: 6px;
        padding: 8px 4px;
        min-height: 40px;
        border: 0;
        border-radius: 6px;
        color: var(--fr-quiet);
        background: transparent;
        font: inherit;
        font-size: 14px;
        cursor: pointer;
      }
      #framing .fr-reset:hover { color: var(--fr-gold); }
      #framing .fr-reset svg { display: block; width: 16px; height: 16px; }
      #framing .fr-tab input:focus-visible + span,
      #framing .fr-reset:focus-visible, #framing .fr-slider:focus-visible {
        outline: 3px solid var(--fr-mint);
        outline-offset: 3px;
      }
      #framing .fr-label { color: var(--fr-cream); font-size: 15px; font-weight: 600; }
      #framing .fr-label output { color: var(--fr-gold); font-size: 21px; line-height: 1.2; }
      #framing .fr-slider {
        appearance: none;
        display: block;
        outline-offset: 3px;
        width: 100%;
        height: 32px;
        margin: 0;
        padding: 0;
        background: linear-gradient(to right, var(--fr-gold) var(--value), #355058 var(--value)) center / 100% 5px no-repeat;
        border: 0;
        border-radius: 6px;
        cursor: pointer;
        accent-color: var(--fr-gold);
      }
      #framing .fr-slider::-webkit-slider-thumb {
        appearance: none;
        width: 19px;
        height: 19px;
        border-radius: 50%;
        border: 3px solid var(--fr-ink);
        box-shadow: 0 0 0 1px var(--fr-gold);
        background: var(--fr-gold);
      }
      #framing .fr-slider::-moz-range-track { background: transparent; }
      #framing .fr-slider:disabled { opacity: .44; cursor: not-allowed; }
      #framing .fr-slider::-moz-range-thumb {
        width: 13px;
        height: 13px;
        border-radius: 50%;
        border: 3px solid var(--fr-ink);
        box-shadow: 0 0 0 1px var(--fr-gold);
        background: var(--fr-gold);
      }
      #framing .fr-ends { color: var(--fr-quiet); font-size: 13px; line-height: 1.25; }
      #framing .fr-result {
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: 12px;
        padding-top: 18px;
        border-top: 1px solid var(--fr-hairline);
      }
      #framing .fr-stat { color: var(--fr-quiet); font-size: 14px; min-width: 0; }
      #framing .fr-number {
        display: block;
        color: var(--fr-cream);
        font-size: clamp(28px, 3.5cqw, 40px);
        line-height: 1.2;
        font-weight: 650;
        margin-top: 5px;
      }
      #framing .fr-fit { color: var(--fr-mint); }
      #framing .fr-result[data-cut] .fr-fit { color: var(--fr-red); }
      #framing .fr-tip { grid-column: 1 / -1; min-height: 3em; font-size: 14px; }
      #framing .fr-note { color: var(--fr-quiet); font-size: 13px; line-height: 1.6; }
      @container framing (max-width: 750px) {
        #framing .fr-board { grid-template-columns: minmax(0,1fr); }
        #framing .fr-map { border-right: 0; border-bottom: 1px solid var(--fr-hairline); }
        #framing .fr-plan { max-height: 395px; }
        #framing .fr-controls { gap: 16px; padding: 20px; }
        #framing .fr-tip { min-height: 0; }
      }
      @container framing (max-width: 380px) {
        #framing .fr-controls { padding: 15px; }
        #framing .fr-spec { font-size: 12px; gap: 4px 14px; }
        #framing .fr-tab span { font-size: 14px; }
        #framing .fr-stat { font-size: 13px; }
        #framing .fr-reset svg { display: none; }
        #framing .fr-caption { font-size: 12px; }
      }
      @media print {
        #framing .fr-board {
          grid-template-columns: minmax(0, 1fr) minmax(260px, 46%);
          break-inside: avoid;
          print-color-adjust: exact;
          -webkit-print-color-adjust: exact;
        }
        #framing .fr-controls { gap: 10px; padding: 14px; }
        #framing .fr-tab span, #framing .fr-note, #framing .fr-caption { font-size: 12px; }
        #framing .fr-reset svg { display: none; }
      }
    </style>
    <div class="fr-board" role="group" aria-label="圆桌机位与水平视场角">
      <div class="fr-map">
        <svg class="fr-plan" viewBox="0 0 560 400" role="img" aria-labelledby="framing-title framing-desc">
          <title id="framing-title">圆桌与镜头俯视图</title>
          <desc id="framing-desc"></desc>
          <defs>
            <pattern id="framing-grid" width="20" height="20" patternUnits="userSpaceOnUse">
              <circle cx="10" cy="10" r="1.05" fill="#8ab5b3" fill-opacity=".18"/>
            </pattern>
            <linearGradient id="framing-light" gradientUnits="userSpaceOnUse">
              <stop offset="0" stop-color="#ffbc54" stop-opacity=".035"/>
              <stop offset="1" stop-color="#ffbc54" stop-opacity=".18"/>
            </linearGradient>
            <clipPath id="framing-cone"><path id="framing-clip"/></clipPath>
          </defs>
          <rect width="560" height="400" fill="url(#framing-grid)"/>
          <g transform="translate(${originX} ${originY})">
            <circle id="framing-orbit" fill="none" stroke="#91c4bb" stroke-opacity=".38" stroke-dasharray="3 7"/>
            <circle id="framing-table" fill="#173237" stroke="#718b80" stroke-width="2"/>
            <circle id="framing-rim" fill="none" stroke="#92b0a1" stroke-opacity=".36"/>
          </g>
          <g id="framing-lighting"></g>
          <g transform="translate(${originX} ${originY})" text-anchor="middle">
            <rect x="-52" y="-33" width="104" height="66" rx="15" fill="#173237" fill-opacity=".9"/>
            <text y="-9" font-size="18" fill="#d1ddd2">桌面直径</text>
            <text id="framing-diameter" y="22" font-size="26" font-weight="650" fill="#f6e8cd"></text>
          </g>
          <g id="framing-opponents"></g>
          <g id="framing-owner">
            <circle r="${headRadius * scale}" fill="#152c31" fill-opacity=".65" stroke="#f6e8cd" stroke-width="1.8" stroke-dasharray="5 4"/>
            <path d="M-32 18L-50 36H-60" stroke="#f6e8cd" fill="none" stroke-width="1.5"/>
            <text x="-66" y="43" font-size="20" text-anchor="end" fill="#f6e8cd">自己</text>
          </g>
          <g id="framing-camera" fill="#ffbc54">
            <circle r="13" fill="#10272d" stroke="#ffbc54" stroke-width="2"/>
            <path id="framing-pointer" d="M0-9 8 7 0 4 -8 7Z"/>
            <path d="M14 7 38 14H57" fill="none" stroke="#ffbc54" stroke-width="1.5"/>
            <text x="64" y="21" font-size="20" font-weight="600">镜头</text>
          </g>
        </svg>
        <div class="fr-spec"><span id="framing-radius"></span><span>头像半径 32 cm</span></div>
        <div class="fr-projection">
          <div class="fr-caption"><span>头像在屏幕上的横向范围</span><span class="fr-overlap"></span></div>
          <svg class="fr-strip" viewBox="0 0 560 32" preserveAspectRatio="none" aria-hidden="true">
            <defs>
              <pattern id="framing-hatch" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(35)">
                <rect width="7" height="7" fill="#5c4226"/>
                <rect width="3" height="7" fill="#ffbc54"/>
              </pattern>
            </defs>
            <rect y="4" width="560" height="24" rx="4" fill="#172d32"/>
            <g id="framing-bars"></g>
            <path d="M1 0V32 M559 0V32 M280 0V32" stroke="#f6e8cd" stroke-width="1.8" opacity=".8"/>
          </svg>
        </div>
      </div>
      <div class="fr-controls">
        <div class="fr-top">
          <div class="fr-tabs" role="radiogroup" aria-label="席位数">
            ${Object.keys(radii).map(Number).map(n => `<label class="fr-tab">
              <input type="radio" name="framing-seats" value="${n}" ${n === defaults.seats ? "checked" : ""}>
              <span>${n} 座</span>
            </label>`).join("")}
          </div>
          <button type="button" class="fr-reset" aria-label="重置席位与镜头">
            <svg viewBox="0 0 20 20" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
              <path d="M3 3v5h5M3 8a7 7 0 1 1 .5 5"/>
            </svg>重置
          </button>
        </div>
        <div class="fr-tabs fr-facing" role="radiogroup" aria-label="镜头朝向">
          ${[["left", "看左邻"], ["front", "正对"], ["right", "看右邻"]].map(([key, label]) => `
            <label class="fr-tab">
              <input type="radio" name="framing-view" value="${key}" ${key === "front" ? "checked" : ""}>
              <span>${label}</span>
            </label>`).join("")}
        </div>
        <div>
          <div class="fr-label">
            <label for="framing-angle">水平视场角</label>
            <output for="framing-angle" id="framing-degrees"></output>
          </div>
          <input class="fr-slider" type="range" id="framing-angle" min="70" max="110" step="1" value="${defaults.angle}">
          <div class="fr-ends" aria-hidden="true"><span>70°</span><span>110°</span></div>
        </div>
        <div>
          <div class="fr-label">
            <label for="framing-back">镜头后退</label>
            <output for="framing-back" id="framing-distance"></output>
          </div>
          <input class="fr-slider" type="range" id="framing-back" min="0" max="60" step="1" value="${defaults.back}">
          <div class="fr-ends" aria-hidden="true"><span>0 cm</span><span>60 cm</span></div>
        </div>
        <div class="fr-result" role="status" aria-atomic="true">
          <div class="fr-stat">完整入画的对手<span class="fr-number fr-fit"></span></div>
          <div class="fr-stat"><span class="fr-metric"></span><span class="fr-number fr-min"></span></div>
          <div class="fr-tip"></div>
        </div>
        <div class="fr-note">红色头像有部分或全部在画外。黄斜纹表示前后两人可能互挡。这里只比较水平范围，未模拟实际遮挡和透视变形。</div>
      </div>
    </div>`;

  const get = selector => root.querySelector(selector);
  const angleControl = get("#framing-angle");
  const backControl = get("#framing-back");
  const controls = [angleControl, backControl];

  let savedBack = defaults.back;

  function suggestion(players, angle, required) {
    if (angle + epsilon >= required) {
      return `所有对手完整入画，左右各余 ${((angle - required) / 2).toFixed(1)}°。`;
    }
    const choices = [];
    if (required <= Number(angleControl.max) + epsilon) {
      choices.push(`把视场角调到 ${Math.ceil(required - epsilon)}°`);
    }
    const maxBack = Number(backControl.max);
    for (let b = 0; b <= maxBack; b++) {
      if (angle + epsilon >= allInFrame(players, b)) {
        choices.push(`将镜头后退到 ${b} cm`);
        break;
      }
    }
    if (choices.length) return choices.join("，或") + "。";
    const widest = allInFrame(players, maxBack);
    if (widest > Number(angleControl.max)) {
      return `后退到 ${maxBack} cm 仍需 ${widest.toFixed(1)}° 才能看全。试试转头近看左右邻座。`;
    }
    return `试试后退到 ${maxBack} cm，再将视场角调到 ${Math.ceil(widest)}°。`;
  }

  function drawSeat({ seat, fits, outside, target }) {
    const x = originX + seat.x * scale;
    const y = originY + seat.z * scale;
    const r = headRadius * scale;
    const ink = fits ? "#7ad2bc" : "#ff8268";
    return `
      <circle cx="${x}" cy="${y}" r="${r}" fill="${fits ? "#1c514e" : "#984937"}"/>
      ${fits ? "" : `<circle cx="${x}" cy="${y}" r="${r}" fill="#1c514e" clip-path="url(#framing-cone)"/>`}
      <g transform="translate(${x} ${y})">
        ${target ? `<circle r="${r + 5}" stroke="#ffbc54" stroke-width="3" fill="none"/>` : ""}
        <circle r="${r}" fill="none" stroke="${ink}" stroke-width="2.5" ${fits ? "" : 'stroke-dasharray="7 4"'}/>
        ${fits ? `<g fill="none" stroke="${ink}" stroke-width="3" stroke-linecap="round">
          <path d="M-19 18Q-16 7 0 7Q16 7 19 18"/>
          <circle cy="-8" r="10"/>
        </g>` : `<text y="7" fill="#fff1db" font-size="20" font-weight="650" text-anchor="middle">${outside ? "画外" : "裁切"}</text>`}
      </g>`;
  }

  // Clip each pair of tangent angles before projecting onto the horizontal image plane.
  // The hatched intersections indicate potential overlap, not visibility at a given height.
  function drawProjection(ranges, half) {
    const project = a => 280 * (1 + Math.tan(a / degrees) / Math.tan(half / degrees));
    const bars = ranges.filter(r => !r.outside).map(r => ({
      ...r, x1: project(Math.max(-half, r.left)), x2: project(Math.min(half, r.right))
    }));
    const overlaps = [];
    const shapes = bars.map(({ x1, x2, fits }, i) => {
      for (const previous of bars.slice(0, i)) {
        const left = Math.max(previous.x1, x1);
        const width = Math.min(previous.x2, x2) - left;
        if (width > epsilon) {
          overlaps.push(`<rect x="${left}" y="4" width="${width}" height="24" fill="url(#framing-hatch)"/>`);
        }
      }
      return `<rect x="${x1}" y="4" width="${x2 - x1}" height="24" rx="3" fill="${fits ? "#7ad2bc" : "#ff8268"}"/>
        <path d="M${x1} 4V28 M${x2} 4V28" stroke="#10272d"/>`;
    });
    get("#framing-bars").innerHTML = shapes.join("") + overlaps.join("");
    const message = overlaps.length ? `${overlaps.length} 对头像重叠` : "头像未重叠";
    get(".fr-overlap").textContent = message;
    return message;
  }

  function update() {
    const count = Number(get('input[name="framing-seats"]:checked').value);
    const view = get('input[name="framing-view"]:checked').value;
    const front = view === "front";
    const lookingLeft = view === "left";
    const side = lookingLeft ? "左" : "右";
    const angle = Number(angleControl.value);
    const half = angle / 2;
    if (!backControl.disabled) savedBack = Number(backControl.value);
    backControl.disabled = !front;
    backControl.value = front ? savedBack : 0;
    const back = Number(backControl.value);
    const radius = radii[count];
    const tableRadius = radius - 0.22;
    const players = seats(count);
    const target = front ? null : players[lookingLeft ? players.length - 1 : 0];
    const yaw = target ? span(target, back).bearing : 0;
    const required = allInFrame(players, back);
    const ranges = players.map(seat => {
      const { bearing, tangent } = span(seat, back);
      const offset = bearing - yaw;
      const fits = Math.abs(offset) + tangent <= half + epsilon;
      const outside = Math.abs(offset) - tangent >= half - epsilon;
      return { seat, fits, outside, target: seat === target, left: offset - tangent, right: offset + tangent };
    });
    const visible = ranges.filter(r => r.fits).length;
    const ownerY = originY + radius * scale;
    const camY = ownerY + back * scale / 100;
    const point = (a, d) => [originX + d * Math.sin(a / degrees), camY - d * Math.cos(a / degrees)];
    const ray = a => point(a, 1200).join(" ");
    const cone = `M${ray(yaw - half)}L${originX} ${camY}L${ray(yaw + half)}`;
    const [gx, gy] = point(yaw, 360);
    const gradient = get("#framing-light");
    for (const [key, value] of Object.entries({ x1: gx, y1: gy, x2: originX, y2: camY })) {
      gradient.setAttribute(key, value);
    }
    get("#framing-orbit").setAttribute("r", scale * radius);
    get("#framing-table").setAttribute("r", scale * tableRadius);
    get("#framing-rim").setAttribute("r", scale * tableRadius - 7);
    get("#framing-diameter").textContent = (tableRadius * 2).toFixed(2) + " m";
    get("#framing-radius").textContent = "席位半径 " + radius.toFixed(2) + " m";
    get("#framing-owner").setAttribute("transform", `translate(${originX} ${ownerY})`);
    get("#framing-clip").setAttribute("d", cone + "Z");
    get("#framing-lighting").innerHTML = `
      <path d="${cone}" fill="url(#framing-light)" stroke="#ffbc54" stroke-width="2.2"/>
      <path d="M${originX} ${camY}L${point(yaw, front ? camY - originY - 35 : 215).join(" ")}" fill="none" stroke="#ffcf83" stroke-width="1.5" stroke-dasharray="5 6" opacity=".8"/>`;
    get("#framing-opponents").innerHTML = ranges.map(drawSeat).join("");
    get("#framing-camera").setAttribute("transform", `translate(${originX} ${camY})`);
    get("#framing-pointer").setAttribute("transform", `rotate(${yaw})`);
    const overlap = drawProjection(ranges, half);
    const direction = front ? "桌心" : side + "邻";
    get("#framing-desc").textContent = `${count} 座，镜头朝向${direction}。${visible} 名对手完整入画，${players.length - visible} 名未完整入画。${overlap}。`;
    get("#framing-degrees").value = angle + "°";
    get("#framing-distance").value = back + " cm";
    get('label[for="framing-back"]').textContent = front ? "镜头后退" : "近看邻座时回到眼位";
    angleControl.setAttribute("aria-valuetext", angle + " 度");
    backControl.setAttribute("aria-valuetext", back + " 厘米");
    for (const slider of controls) {
      const fraction = (slider.value - slider.min) / (slider.max - slider.min);
      slider.style.setProperty("--value", 100 * fraction + "%");
    }
    get(".fr-result").toggleAttribute("data-cut", visible < players.length);
    get(".fr-fit").textContent = `${visible} / ${players.length}`;
    get(".fr-metric").textContent = front ? "最小水平视场角" : `镜头向${side}转`;
    get(".fr-min").textContent = (front ? required : Math.abs(yaw)).toFixed(1) + "°";
    get(".fr-tip").textContent = front
      ? suggestion(players, angle, required)
      : `金圈标出${side}邻。选择「正对」可恢复原来的后退距离 ${savedBack} cm。`;
  }

  for (const slider of controls) slider.addEventListener("input", update);
  for (const radio of root.querySelectorAll('input[type="radio"]')) {
    radio.addEventListener("change", update);
  }
  get(".fr-reset").addEventListener("click", () => {
    get(`input[name="framing-seats"][value="${defaults.seats}"]`).checked = true;
    get('input[name="framing-view"][value="front"]').checked = true;
    angleControl.value = defaults.angle;
    savedBack = defaults.back;
    backControl.value = savedBack;
    update();
  });
  update();
})();
