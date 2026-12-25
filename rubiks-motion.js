// Adapted with permission from Jyndr/Portfolio-'s RubiksMotionSystem.
export function initRubiksMotionSystem() {
  const DOM_CUBIE_SIZE = 92;
  const BASE_FRONT_SHADOW =
    "inset 0 0 0 1px rgba(255,255,255,0.7), inset 0 2px 4px rgba(0,0,0,0.05)";
  const RUBIK_COLORS = {
    white: [255, 255, 255],
    yellow: [255, 213, 0],
    red: [196, 30, 58],
    orange: [255, 88, 0],
    blue: [0, 81, 186],
    green: [0, 158, 96]
  };
  const SURVIVOR_INDICES = [2, 6, 10, 12, 16, 20, 24];
  const SURVIVOR_SET = new Set(SURVIVOR_INDICES);
  const STORY_CUBIE_CARD_INDEX = new Map([[2, 0], [20, 1], [16, 2]]);
  const CARD_PHASE_WINDOWS = [
    { travelStart: 0.3, arriveEnd: 0.48, morphStart: 0.52, morphEnd: 0.67, releaseStart: 0.72, releaseEnd: 0.89 },
    { travelStart: 0.32, arriveEnd: 0.5, morphStart: 0.56, morphEnd: 0.71, releaseStart: 0.75, releaseEnd: 0.91 },
    { travelStart: 0.34, arriveEnd: 0.52, morphStart: 0.6, morphEnd: 0.75, releaseStart: 0.78, releaseEnd: 0.94 }
  ];

  const _qCluster = new Float64Array(4);
  const _qFlat = new Float64Array(4);
  const _qFloat = new Float64Array(4);
  const _qBlended = new Float64Array(4);
  const _qMove1 = new Float64Array(4);
  const _qMove2 = new Float64Array(4);
  const _qSlice = new Float64Array(4);
  const _qPreFloat = new Float64Array(4);
  const _targetLocal = new Float64Array(3);
  const _halfDegToRad = Math.PI / 360;

  function clamp01(value) {
    return value <= 0 ? 0 : value >= 1 ? 1 : value;
  }

  function lerp(a, b, t) {
    return a + (b - a) * t;
  }

  function smootherstep(edge0, edge1, value) {
    const span = Math.abs(edge1 - edge0) < 1e-6 ? 1e-6 : edge1 - edge0;
    const t = clamp01((value - edge0) / span);
    return t * t * t * (t * (t * 6 - 15) + 10);
  }

  function quatFromEulerXYZ(out, rxDeg, ryDeg, rzDeg) {
    const x = rxDeg * _halfDegToRad;
    const y = ryDeg * _halfDegToRad;
    const z = rzDeg * _halfDegToRad;
    const cx = Math.cos(x), sx = Math.sin(x);
    const cy = Math.cos(y), sy = Math.sin(y);
    const cz = Math.cos(z), sz = Math.sin(z);
    out[0] = sx * cy * cz + cx * sy * sz;
    out[1] = cx * sy * cz - sx * cy * sz;
    out[2] = cx * cy * sz + sx * sy * cz;
    out[3] = cx * cy * cz - sx * sy * sz;
    return out;
  }

  function quatConj(out, q) {
    out[0] = -q[0];
    out[1] = -q[1];
    out[2] = -q[2];
    out[3] = q[3];
    return out;
  }

  function quatFromAxisAngle(out, ax, ay, az, degrees) {
    const half = degrees * _halfDegToRad;
    const sine = Math.sin(half);
    out[0] = ax * sine;
    out[1] = ay * sine;
    out[2] = az * sine;
    out[3] = Math.cos(half);
    return out;
  }

  function quatMul(out, a, b) {
    const ax = a[0], ay = a[1], az = a[2], aw = a[3];
    const bx = b[0], by = b[1], bz = b[2], bw = b[3];
    out[0] = aw * bx + ax * bw + ay * bz - az * by;
    out[1] = aw * by - ax * bz + ay * bw + az * bx;
    out[2] = aw * bz + ax * by - ay * bx + az * bw;
    out[3] = aw * bw - ax * bx - ay * by - az * bz;
    return out;
  }

  function quatSlerp(out, a, b, t) {
    let bx = b[0], by = b[1], bz = b[2], bw = b[3];
    let cosine = a[0] * bx + a[1] * by + a[2] * bz + a[3] * bw;
    if (cosine < 0) {
      cosine = -cosine;
      bx = -bx;
      by = -by;
      bz = -bz;
      bw = -bw;
    }
    if (cosine > 0.9995) {
      const nx = a[0] + (bx - a[0]) * t;
      const ny = a[1] + (by - a[1]) * t;
      const nz = a[2] + (bz - a[2]) * t;
      const nw = a[3] + (bw - a[3]) * t;
      const inverse = 1 / (Math.hypot(nx, ny, nz, nw) || 1);
      out[0] = nx * inverse;
      out[1] = ny * inverse;
      out[2] = nz * inverse;
      out[3] = nw * inverse;
      return out;
    }
    const theta0 = Math.acos(cosine);
    const sine0 = Math.sin(theta0);
    const s0 = Math.sin((1 - t) * theta0) / sine0;
    const s1 = Math.sin(t * theta0) / sine0;
    out[0] = a[0] * s0 + bx * s1;
    out[1] = a[1] * s0 + by * s1;
    out[2] = a[2] * s0 + bz * s1;
    out[3] = a[3] * s0 + bw * s1;
    return out;
  }

  function screenToClusterLocalInto(out, sx, sy, targetWz, stageX, stageY, bobY,
    pushBackZ, qCluster, winW, winH, perspective = 1100) {
    const inverseScale = (perspective - targetWz) / perspective;
    const wx = winW * 0.5 + (sx - winW * 0.5) * inverseScale;
    const wy = winH * 0.5 + (sy - winH * 0.5) * inverseScale;
    const dx = wx - stageX;
    const dy = wy - (stageY + bobY);
    const dz = targetWz - pushBackZ;
    const qx = -qCluster[0], qy = -qCluster[1], qz = -qCluster[2], qw = qCluster[3];
    const ix = qw * dx + qy * dz - qz * dy;
    const iy = qw * dy + qz * dx - qx * dz;
    const iz = qw * dz + qx * dy - qy * dx;
    const iw = -qx * dx - qy * dy - qz * dz;
    out[0] = ix * qw + iw * -qx + iy * -qz - iz * -qy;
    out[1] = iy * qw + iw * -qy + iz * -qx - ix * -qz;
    out[2] = iz * qw + iw * -qz + ix * -qy - iy * -qx;
    return out;
  }

  function composeMatrix3d(tx, ty, tz, q, scale) {
    const x = q[0], y = q[1], z = q[2], w = q[3];
    const x2 = x + x, y2 = y + y, z2 = z + z;
    const xx = x * x2, xy = x * y2, xz = x * z2;
    const yy = y * y2, yz = y * z2, zz = z * z2;
    const wx = w * x2, wy = w * y2, wz = w * z2;
    const m0 = ((1 - (yy + zz)) * scale).toFixed(5);
    const m1 = ((xy + wz) * scale).toFixed(5);
    const m2 = ((xz - wy) * scale).toFixed(5);
    const m4 = ((xy - wz) * scale).toFixed(5);
    const m5 = ((1 - (xx + zz)) * scale).toFixed(5);
    const m6 = ((yz + wx) * scale).toFixed(5);
    const m8 = ((xz + wy) * scale).toFixed(5);
    const m9 = ((yz - wx) * scale).toFixed(5);
    const m10 = ((1 - (xx + yy)) * scale).toFixed(5);
    return `matrix3d(${m0},${m1},${m2},0,${m4},${m5},${m6},0,${m8},${m9},${m10},0,${tx.toFixed(2)},${ty.toFixed(2)},${tz.toFixed(2)},1)`;
  }

  function createCubies() {
    const cubies = [];
    let id = 0;
    for (let x = -1; x <= 1; x++) {
      for (let y = -1; y <= 1; y++) {
        for (let z = -1; z <= 1; z++) {
          cubies.push({
            id,
            x,
            y,
            z,
            scatterX: Math.sin(id * 3.7 + 1.2) * 75,
            scatterY: Math.cos(id * 2.3 + 0.8) * 80,
            scatterZ: Math.sin(id * 5.1 + 2.1) * 75,
            spinX: (0.7 + (id % 4) * 0.3) * (id % 2 === 0 ? 1 : -1),
            spinY: (0.8 + ((id * 3) % 5) * 0.25) * (id % 3 === 0 ? 1 : -1),
            spinZ: (0.6 + ((id * 7) % 4) * 0.2) * (id % 2 !== 0 ? 1 : -1),
            faces: {
              top: y === -1 ? "yellow" : null,
              front: z === 1 ? "green" : null,
              right: x === 1 ? "red" : null,
              left: x === -1 ? "orange" : null,
              bottom: y === 1 ? "white" : null,
              back: z === -1 ? "blue" : null
            }
          });
          id++;
        }
      }
    }
    return cubies;
  }

  function assignScrambledColors(cubies) {
    const stickers = [];
    cubies.forEach(cubie => {
      cubie.scrambledFaces = { ...cubie.faces };
      if (Math.abs(cubie.x) + Math.abs(cubie.y) + Math.abs(cubie.z) === 1) return;
      Object.keys(cubie.faces).forEach(face => {
        if (cubie.faces[face]) stickers.push({ cubie, face, color: cubie.faces[face] });
      });
    });

    const shuffledColors = stickers.map(sticker => sticker.color);
    let seed = 0xA341316C;
    for (let index = shuffledColors.length - 1; index > 0; index--) {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      const swapIndex = seed % (index + 1);
      [shuffledColors[index], shuffledColors[swapIndex]] =
        [shuffledColors[swapIndex], shuffledColors[index]];
    }

    stickers.forEach((sticker, index) => {
      sticker.cubie.scrambledFaces[sticker.face] = shuffledColors[index];
    });
  }

  function mixColor(from, to, progress) {
    const channels = from.map((channel, index) =>
      Math.round(lerp(channel, to[index], progress)));
    return `rgb(${channels[0]}, ${channels[1]}, ${channels[2]})`;
  }

  function computeCardMission(out, progress, cardIndex, rect, scrollY, winW, winH) {
    const config = CARD_PHASE_WINDOWS[cardIndex];
    const cubeSize = winW < 768 ? 36 : 48;
    const arrive = smootherstep(config.travelStart, config.arriveEnd, progress);
    const align = smootherstep(config.travelStart + 0.06, config.arriveEnd + 0.02, progress);
    const expand = smootherstep(config.morphStart, config.morphEnd, progress);
    const textIn = smootherstep(config.morphStart + 0.08, config.morphEnd + 0.03, progress);
    const release = smootherstep(config.releaseStart, config.releaseEnd, progress);
    const handoffOut = smootherstep(0.22, 0.56, expand);
    const releaseIn = smootherstep(0.08, 0.36, release);
    const opacity = expand < 0.005 ? 1 : release > 0.01 ? releaseIn : 1 - handoffOut;
    const glow = smootherstep(config.travelStart, config.travelStart + 0.08, progress) *
      (1 - smootherstep(config.morphStart + 0.14, config.releaseStart + 0.1, progress));
    const baseX = rect ? rect.left + cubeSize * 0.5 : winW * 0.62;
    const baseY = rect ? rect.top - scrollY + rect.height * 0.5 : winH * (0.36 + cardIndex * 0.16);
    const driftOffsetX = winW >= 1024 ? -28 : -10;
    const driftOffsetY = (cardIndex - 1) * 14;
    const peel = smootherstep(config.releaseStart - 0.04, config.releaseStart + 0.18, progress);
    const rawX = lerp(baseX, baseX + driftOffsetX, peel);
    const rawY = lerp(baseY, baseY + driftOffsetY, peel);
    const pad = cubeSize * 0.5 + 8;
    out.weight = arrive * (1 - release);
    out.align = align * (1 - release);
    out.glow = glow;
    out.opacity = opacity;
    out.expand = expand;
    out.textIn = textIn;
    out.targetSx = Math.min(winW - pad, Math.max(pad, rawX));
    out.targetSy = Math.min(winH - pad, Math.max(64, rawY));
    out.targetWz = lerp(0, -110, release);
    out.targetSize = cubeSize;
  }

  const overlay = document.querySelector("#rubiksMotionSystem");
  const hitbox = document.querySelector("#rubiksHitbox");
  const stage = document.querySelector("#rubiksMotionStage");
  const cluster = document.querySelector("#rubiksMotionCluster");
  const anchor = document.querySelector("#hero-cube-anchor");
  const about = document.querySelector("#about");
  const cubies = createCubies();
  assignScrambledColors(cubies);
  const cubieElements = new Array(cubies.length);
  const stickerElements = [];
  const faceNames = ["front", "back", "right", "left", "top", "bottom"];
  const faceTransforms = {
    front: `translateZ(${DOM_CUBIE_SIZE / 2}px)`,
    back: `rotateY(180deg) translateZ(${DOM_CUBIE_SIZE / 2}px)`,
    right: `rotateY(90deg) translateZ(${DOM_CUBIE_SIZE / 2}px)`,
    left: `rotateY(-90deg) translateZ(${DOM_CUBIE_SIZE / 2}px)`,
    top: `rotateX(90deg) translateZ(${DOM_CUBIE_SIZE / 2}px)`,
    bottom: `rotateX(-90deg) translateZ(${DOM_CUBIE_SIZE / 2}px)`
  };
  const slots = [0, 1, 2].map(index => document.querySelector(`[data-about-card-slot="${index}"]`));
  const cards = [0, 1, 2].map(index => document.querySelector(`[data-about-card="${index}"]`));
  const blooms = [0, 1, 2].map(index => document.querySelector(`[data-about-card-bloom="${index}"]`));
  const contents = [0, 1, 2].map(index => document.querySelector(`[data-about-card-content="${index}"]`));
  const slotRects = [[0, 0, 0, 0], [0, 0, 0, 0], [0, 0, 0, 0]];
  const missions = [0, 1, 2].map(() => ({
    weight: 0, align: 0, glow: 0, opacity: 1, expand: 0, textIn: 0,
    targetSx: 0, targetSy: 0, targetWz: 0, targetSize: 48
  }));
  const prevDisplayBlock = new Uint8Array(cubies.length).fill(1);
  const prevVisible = new Uint8Array(cubies.length).fill(1);
  const prevOpacity = new Float32Array(cubies.length).fill(-1);
  const prevGlowActive = new Uint8Array(cubies.length);
  const currentPos = { x: 0, y: 0 };

  cubies.forEach((cubie, index) => {
    const element = document.createElement("div");
    element.className = "motion-cubelet";
    element.style.width = `${DOM_CUBIE_SIZE}px`;
    element.style.height = `${DOM_CUBIE_SIZE}px`;
    element.style.left = `${-DOM_CUBIE_SIZE / 2}px`;
    element.style.top = `${-DOM_CUBIE_SIZE / 2}px`;
    faceNames.forEach(faceName => {
      const face = document.createElement("div");
      face.className = `motion-cubelet-face motion-cubelet-${faceName}`;
      face.style.backgroundColor = "#17191c";
      face.style.transform = faceTransforms[faceName];
      const colorName = cubie.faces[faceName];
      if (colorName) {
        const sticker = document.createElement("div");
        sticker.className = "motion-cubelet-sticker";
        sticker.style.backgroundColor = mixColor(
          RUBIK_COLORS[colorName],
          RUBIK_COLORS[cubie.scrambledFaces[faceName]],
          0
        );
        face.appendChild(sticker);
        stickerElements.push({
          element: sticker,
          baseColor: RUBIK_COLORS[colorName],
          scrambledColor: RUBIK_COLORS[cubie.scrambledFaces[faceName]]
        });
      }
      element.appendChild(face);
    });
    cluster.appendChild(element);
    cubieElements[index] = element;
  });

  const sphere = document.createElement("div");
  sphere.className = "motion-cube-moon";
  cluster.appendChild(sphere);

  function updateCardMission(index, mission, rect) {
    const card = cards[index];
    const bloom = blooms[index];
    const content = contents[index];
    if (!card) return;

    const expand = mission.expand;
    const textIn = mission.textIn;
    const boxSize = mission.targetSize;

    if (expand <= 0.002) {
      card.style.opacity = "0";
      card.style.pointerEvents = "none";
      card.style.clipPath = "";
      if (bloom) bloom.style.display = "none";
      if (content) {
        content.style.opacity = "0";
        content.style.transform = "translate3d(0,4px,0)";
      }
      return;
    }

    if (expand >= 0.998 || !rect) {
      card.style.opacity = expand >= 0.998 ? "1" : expand.toFixed(3);
      card.style.backgroundColor = "";
      card.style.borderColor = "";
      card.style.boxShadow = "";
      card.style.clipPath = "";
      card.style.pointerEvents = expand > 0.4 ? "auto" : "none";
      if (bloom) bloom.style.display = "none";
      if (content) {
        content.style.opacity = expand >= 0.998 ? "1" : textIn.toFixed(3);
        content.style.transform = "";
      }
      return;
    }

    const currentWidth = lerp(boxSize, rect.width, expand);
    const currentHeight = lerp(boxSize, rect.height, expand);
    const insetRight = clamp01(1 - currentWidth / Math.max(rect.width, 1)) * 100;
    const insetVertical = clamp01((1 - currentHeight / Math.max(rect.height, 1)) * 0.5) * 100;
    const radius = lerp(12, 16, expand);
    const handoffAlpha = smootherstep(0, 0.16, expand);
    const mintMix = 1 - smootherstep(0.55, 0.96, expand);

    card.style.opacity = "1";
    card.style.backgroundColor = "transparent";
    card.style.borderColor = "transparent";
    card.style.boxShadow = "none";
    card.style.clipPath = `inset(${insetVertical.toFixed(2)}% ${insetRight.toFixed(2)}% ${insetVertical.toFixed(2)}% 0% round ${radius.toFixed(1)}px)`;
    card.style.pointerEvents = expand > 0.5 ? "auto" : "none";

    if (bloom) {
      bloom.style.display = "block";
      bloom.style.opacity = handoffAlpha.toFixed(3);
      bloom.style.width = `${currentWidth.toFixed(1)}px`;
      bloom.style.height = `${currentHeight.toFixed(1)}px`;
      bloom.style.borderRadius = `${radius.toFixed(1)}px`;
      bloom.style.borderWidth = `${lerp(2, 1, expand).toFixed(2)}px`;
      bloom.style.backgroundColor = "#FFFFFF";
      bloom.style.borderColor = mintMix > 0.08
        ? `rgba(16, 185, 129, ${(0.28 + 0.52 * mintMix).toFixed(3)})`
        : "#E6E6E6";
      bloom.style.boxShadow = mintMix > 0.08
        ? `0 12px 32px rgba(16, 185, 129, ${(0.14 * mintMix).toFixed(3)})`
        : "none";
    }
    if (content) {
      content.style.opacity = textIn.toFixed(3);
      content.style.transform = `translate3d(${lerp(-8, 0, textIn).toFixed(1)}px,0,0)`;
    }
  }

  let rotX = -24;
  let rotY = 32;
  let targetRotX = -24;
  let targetRotY = 32;
  let velX = 0;
  let velY = 0;
  let isDragging = false;
  let lastPointerX = 0;
  let lastPointerY = 0;
  let lastPointerTime = 0;
  let smoothBreak = 0;
  let heroX = window.innerWidth * 0.8;
  let heroDocY = window.innerHeight * 0.65;
  let anchorSize = Number.POSITIVE_INFINITY;
  let aboutDocTop = window.innerHeight;
  let lastSlotDocBottom = window.innerHeight * 1.7;
  let layoutDirty = true;
  let reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  let lastNow = performance.now();
  let time = 0;
  let lastScrambleProgress = -1;
  let smoothScrollY = window.scrollY || document.documentElement.scrollTop || 0;
  let lastHitboxX = Number.NaN;
  let lastHitboxY = Number.NaN;
  let wasHero = true;
  let lastSphereVisible = -1;
  let animationFrame = 0;
  const eventController = new AbortController();
  const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");

  function measureLayout() {
    const scrollY = window.scrollY || document.documentElement.scrollTop || 0;
    const winW = window.innerWidth;
    const winH = window.innerHeight;
    const anchorRect = anchor.getBoundingClientRect();
    anchorSize = Math.min(anchorRect.width, anchorRect.height);
    heroX = anchorRect.left + anchorRect.width * 0.5;
    heroDocY = anchorRect.top + scrollY + anchorRect.height * 0.5;

    const aboutRect = about.getBoundingClientRect();
    aboutDocTop = aboutRect.top + scrollY;
    for (let index = 0; index < 3; index++) {
      const rect = slots[index].getBoundingClientRect();
      slotRects[index][0] = rect.left;
      slotRects[index][1] = rect.top + scrollY;
      slotRects[index][2] = rect.width;
      slotRects[index][3] = rect.height;
    }
    const lastRect = slots[2].getBoundingClientRect();
    lastSlotDocBottom = lastRect.bottom + scrollY;
    layoutDirty = false;
    return { winW, winH };
  }

  const resizeObserver = new ResizeObserver(() => {
    layoutDirty = true;
  });
  resizeObserver.observe(document.documentElement);
  resizeObserver.observe(anchor);
  resizeObserver.observe(about);
  slots.forEach(slot => resizeObserver.observe(slot));
  window.addEventListener("resize", () => { layoutDirty = true; }, { passive: true, signal: eventController.signal });
  window.addEventListener("scroll", () => { layoutDirty = true; }, { passive: true, signal: eventController.signal });
  motionQuery.addEventListener("change", event => {
    reducedMotion = event.matches;
  }, { signal: eventController.signal });
  const heroContent = document.querySelector(".hero-copy");
  const aboutHeader = document.querySelector("[data-about-header]");
  const statements = [0, 1, 2].map(index => document.querySelector(`[data-story-statement="${index}"]`));
  const aboutBio = document.querySelector("[data-about-bio]");

  function handlePointerDown(event) {
    if (!wasHero || event.button !== 0) return;
    isDragging = true;
    lastPointerX = event.clientX;
    lastPointerY = event.clientY;
    lastPointerTime = performance.now();
    velX = 0;
    velY = 0;
    hitbox.setPointerCapture?.(event.pointerId);
  }

  function handlePointerMove(event) {
    if (!isDragging || !wasHero) return;
    const now = performance.now();
    const dx = event.clientX - lastPointerX;
    const dy = event.clientY - lastPointerY;
    const frameScale = 16.67 / Math.max(6, Math.min(48, now - lastPointerTime));
    lastPointerX = event.clientX;
    lastPointerY = event.clientY;
    lastPointerTime = now;
    targetRotY += dx * 0.55;
    targetRotX -= dy * 0.55;
    velY = velY * 0.35 + dx * 0.35 * frameScale * 0.65;
    velX = velX * 0.35 - dy * 0.35 * frameScale * 0.65;
  }

  function handlePointerUp(event) {
    isDragging = false;
    if (hitbox.hasPointerCapture?.(event.pointerId)) {
      hitbox.releasePointerCapture(event.pointerId);
    }
  }

  hitbox.addEventListener("pointerdown", handlePointerDown, { signal: eventController.signal });
  hitbox.addEventListener("pointermove", handlePointerMove, { signal: eventController.signal });
  hitbox.addEventListener("pointerup", handlePointerUp, { signal: eventController.signal });
  hitbox.addEventListener("pointercancel", handlePointerUp, { signal: eventController.signal });

  function tick(now) {
    const dt = Math.min(0.05, Math.max(0.001, (now - lastNow) * 0.001));
    lastNow = now;
    time += dt;
    const rawScrollY = window.scrollY || document.documentElement.scrollTop || 0;
    const scrollDiff = rawScrollY - smoothScrollY;
    smoothScrollY = Math.abs(scrollDiff) < 0.15
      ? rawScrollY
      : smoothScrollY + scrollDiff * (1 - Math.exp(-28 * dt));

    const winW = window.innerWidth;
    const winH = window.innerHeight;
    if (layoutDirty) measureLayout();
    const docH = Math.max(document.documentElement.scrollHeight - winH, 1);
    const scrollFraction = clamp01(smoothScrollY / docH);
    const isMobile = winW < 768;

    const viewportFitScale = isMobile
      ? Math.max(54, Math.min(72, Math.min(winW, winH) * 0.145)) / DOM_CUBIE_SIZE
      : Math.min(1, Math.max(0.56, Math.min(winH / 760, winW / 1220)));
    const heroFitScale = Math.min(viewportFitScale, anchorSize / (DOM_CUBIE_SIZE * 3.8));
    const cubieSize = DOM_CUBIE_SIZE * heroFitScale;
    const baseStep = cubieSize + (heroFitScale < 0.85 ? 3 : 4);

    const headerEnd = Math.max(420, aboutDocTop - Math.round(winH * 0.04));
    const cardsEnd = Math.max(headerEnd, lastSlotDocBottom - Math.round(winH * 0.8));
    const headerProgress = clamp01(smoothScrollY / headerEnd);
    const cardsProgress = clamp01(smoothScrollY / cardsEnd);
    const heroOut = smootherstep(0.16, 0.34, headerProgress);
    const aboutHeaderIn = smootherstep(0.24, 0.39, headerProgress);
    const statementIn = [
      smootherstep(0.38, 0.5, headerProgress),
      smootherstep(0.5, 0.63, headerProgress),
      smootherstep(0.62, 0.75, headerProgress)
    ];
    const bioIn = smootherstep(0.65, 0.81, headerProgress);
    if (heroContent) {
      heroContent.style.opacity = (1 - heroOut).toFixed(3);
      heroContent.style.transform = `translate3d(0,${(-22 * heroOut).toFixed(1)}px,0)`;
      heroContent.style.pointerEvents = heroOut < 0.7 ? "auto" : "none";
    }
    if (aboutHeader) {
      aboutHeader.style.opacity = aboutHeaderIn.toFixed(3);
      aboutHeader.style.transform = `translate3d(0,${(12.6 * (1 - aboutHeaderIn)).toFixed(1)}px,0)`;
    }
    statements.forEach((element, index) => {
      if (!element) return;
      const progress = statementIn[index];
      element.style.opacity = progress.toFixed(3);
      element.style.transform = `translate3d(0,${(18 * (1 - progress)).toFixed(1)}px,0)`;
    });
    if (aboutBio) {
      aboutBio.style.opacity = bioIn.toFixed(3);
      aboutBio.style.transform = `translate3d(0,${(14.4 * (1 - bioIn)).toFixed(1)}px,0)`;
      aboutBio.style.pointerEvents = bioIn > 0.15 ? "auto" : "none";
    }
    for (let index = 0; index < 3; index++) {
      const [left, top, width, height] = slotRects[index];
      const rect = width > 0 && height > 0 ? { left, top, width, height } : null;
      computeCardMission(missions[index], cardsProgress, index, rect, rawScrollY, winW, winH);
    }

    const move1T = smootherstep(10, 140, smoothScrollY);
    const move2T = smootherstep(140, 270, smoothScrollY);
    const deg1 = move1T * 90;
    const deg2 = move2T * 90;
    const rad1 = deg1 * Math.PI / 180;
    const rad2 = deg2 * Math.PI / 180;
    const cos1 = Math.cos(rad1), sin1 = Math.sin(rad1);
    const cos2 = Math.cos(rad2), sin2 = Math.sin(rad2);

    const rawBreak = clamp01((smoothScrollY - 270) / 420);
    const targetBreak = smootherstep(0, 1, rawBreak);
    smoothBreak += (targetBreak - smoothBreak) * (1 - Math.exp(-16 * dt));
    const breakProgress = smoothBreak;
    const scrambleProgress = smootherstep(0.04, 0.95, breakProgress);
    if (Math.abs(scrambleProgress - lastScrambleProgress) > 0.002) {
      stickerElements.forEach(sticker => {
        sticker.element.style.backgroundColor = mixColor(
          sticker.baseColor,
          sticker.scrambledColor,
          scrambleProgress
        );
      });
      lastScrambleProgress = scrambleProgress;
    }
    const isHero = breakProgress < 0.15;
    if (isHero !== wasHero) {
      wasHero = isHero;
      overlay.style.zIndex = isHero ? "20" : "0";
      hitbox.style.display = isHero ? "block" : "none";
      hitbox.style.pointerEvents = isHero ? "auto" : "none";
    }

    if (isDragging) {
      const dragFollow = 1 - Math.exp(-28 * dt);
      rotX += (targetRotX - rotX) * dragFollow;
      rotY += (targetRotY - rotY) * dragFollow;
    } else if (Math.abs(velX) > 0.01 || Math.abs(velY) > 0.01) {
      const step60 = dt * 60;
      rotX += velX * step60;
      rotY += velY * step60;
      const decay = Math.exp(-5 * dt);
      velX *= decay;
      velY *= decay;
      targetRotX = rotX;
      targetRotY = rotY;
    } else {
      rotY += 6 * dt;
      targetRotY = rotY;
    }
    rotX = Math.max(-65, Math.min(65, rotX));

    const heroY = heroDocY - rawScrollY;
    if (isHero) {
      const hX = Math.round(heroX);
      const hY = Math.round(heroY);
      if (hX !== lastHitboxX || hY !== lastHitboxY) {
        lastHitboxX = hX;
        lastHitboxY = hY;
        hitbox.style.transform = `translate3d(${hX}px,${hY}px,0) translate(-50%,-50%)`;
      }
    } else {
      lastHitboxX = Number.NaN;
      lastHitboxY = Number.NaN;
    }

    const sunX = winW * 0.5;
    const sunY = winH * 0.5;
    const rx = isMobile ? winW * 0.4 : winW * 0.44;
    const ry = isMobile ? winH * 0.38 : winH * 0.42;
    const heroAngle = Math.atan2(heroY - sunY, heroX - sunX);
    const scrollOrbit = scrollFraction * (Math.PI * 2 * 0.45);
    const currentOrbitAngle = heroAngle + (scrollOrbit + time * 0.1) * breakProgress;
    let targetX = heroX;
    let targetY = heroY;
    if (breakProgress > 0.01) {
      const orbitX = sunX + Math.cos(currentOrbitAngle) * rx;
      const orbitY = sunY + Math.sin(currentOrbitAngle) * ry;
      targetX = heroX + (orbitX - heroX) * breakProgress;
      targetY = heroY + (orbitY - heroY) * breakProgress;
    }
    if (currentPos.x === 0 && currentPos.y === 0) {
      currentPos.x = heroX;
      currentPos.y = heroY;
    } else {
      const posRate = breakProgress > 0.08 ? 7 : 22;
      const posFollow = 1 - Math.exp(-posRate * dt);
      currentPos.x += (targetX - currentPos.x) * posFollow;
      currentPos.y += (targetY - currentPos.y) * posFollow;
    }
    stage.style.transform = `translate3d(${currentPos.x.toFixed(2)}px,${currentPos.y.toFixed(2)}px,0)`;

    const clusterPitch = rotX + Math.sin(smoothScrollY * 0.0007 + time * 0.22) * 12 * breakProgress;
    const clusterYaw = rotY + (smoothScrollY * 0.05 + time * 4.5) * breakProgress;
    const clusterRoll = (smoothScrollY * 0.02 + Math.cos(time * 0.18) * 7) * breakProgress;
    const bobY = Math.sin(time * 1.1) * (breakProgress > 0.5 ? 8 : 5);
    const orbitalZ = Math.sin(currentOrbitAngle) * 50;
    const pushBackZ = (-170 + orbitalZ) * breakProgress;
    quatFromEulerXYZ(_qCluster, clusterPitch, clusterYaw, clusterRoll);
    cluster.style.transform = composeMatrix3d(0, bobY, pushBackZ, _qCluster, 1);

    const maxExplosion = (isMobile ? 65 : 100) * 0.8;
    const currentExplosion = breakProgress * maxExplosion;
    const tangentAngle = currentOrbitAngle + Math.PI / 2;
    const tumbleMix = smootherstep(0, 0.55, breakProgress);
    const cubieScale = heroFitScale * (1 - breakProgress * 0.5);

    for (let index = 0; index < cubies.length; index++) {
      const cubie = cubies[index];
      const element = cubieElements[index];
      const isSurvivor = SURVIVOR_SET.has(index);
      let opacity = 1;
      let currentScale = cubieScale;
      if (!isSurvivor && breakProgress > 0.1) {
        const fade = Math.max(0, 1 - (breakProgress - 0.1) / 0.45);
        opacity = fade;
        currentScale = cubieScale * fade;
        if (fade <= 0.001) {
          if (prevDisplayBlock[index] !== 0) {
            element.style.display = "none";
            prevDisplayBlock[index] = 0;
          }
          continue;
        }
      }
      if (prevDisplayBlock[index] !== 1) {
        element.style.display = "block";
        prevDisplayBlock[index] = 1;
      }

      let gx = cubie.x, gy = cubie.y, gz = cubie.z, rotYDeg = 0;
      if (cubie.y === -1 && move1T > 0.0005) {
        gx = cubie.x * cos1 + cubie.z * sin1;
        gz = -cubie.x * sin1 + cubie.z * cos1;
        rotYDeg = deg1;
      }
      const gx1 = cubie.y === -1 ? cubie.z : cubie.x;
      let rotXDeg = 0;
      if (gx1 === 1 && move2T > 0.0005) {
        const yRot = gy * cos2 - gz * sin2;
        const zRot = gy * sin2 + gz * cos2;
        gy = yRot;
        gz = zRot;
        rotXDeg = deg2;
      }

      const step = baseStep + currentExplosion;
      const bx = gx * step, by = gy * step, bz = gz * step;
      let arcX = 0, arcY = 0;
      if (isSurvivor) {
        const order = SURVIVOR_INDICES.indexOf(index);
        const spread = (order - 3) * (isMobile ? 55 : 85) * breakProgress;
        arcX = Math.cos(tangentAngle) * spread;
        arcY = Math.sin(tangentAngle) * spread;
      } else {
        const offset = ((index - 13) / 27) * 40 * breakProgress;
        arcX = Math.cos(tangentAngle) * offset;
        arcY = Math.sin(tangentAngle) * offset;
      }
      const posX = bx + cubie.scatterX * breakProgress + arcX;
      const posY = by + cubie.scatterY * breakProgress + arcY;
      const posZ = bz + cubie.scatterZ * breakProgress;
      quatFromAxisAngle(_qMove1, 0, 1, 0, rotYDeg);
      quatFromAxisAngle(_qMove2, 1, 0, 0, rotXDeg);
      quatMul(_qSlice, _qMove2, _qMove1);
      const floatRx = cubie.spinX * (smoothScrollY * 0.06 + time * 6) * breakProgress;
      const floatRy = cubie.spinY * (smoothScrollY * 0.08 + time * 8) * breakProgress;
      const floatRz = cubie.spinZ * (smoothScrollY * 0.05 + time * 5) * breakProgress;
      let finalX = posX, finalY = posY, finalZ = posZ, finalScale = currentScale;
      let glow = 0, storyOpacity = 1;
      quatFromEulerXYZ(_qFloat, floatRx, floatRy, floatRz);
      quatSlerp(_qPreFloat, _qSlice, _qFloat, tumbleMix);
      let activeQuat = _qPreFloat;

      const cardIndex = STORY_CUBIE_CARD_INDEX.get(index);
      if (cardIndex !== undefined) {
        const mission = missions[cardIndex];
        glow = reducedMotion ? 0 : mission.glow;
        storyOpacity = mission.opacity;
        if (mission.weight > 0.0005) {
          screenToClusterLocalInto(
            _targetLocal,
            mission.targetSx,
            mission.targetSy,
            mission.targetWz,
            currentPos.x,
            currentPos.y,
            bobY,
            pushBackZ,
            _qCluster,
            winW,
            winH,
            1100
          );
          finalX = lerp(posX, _targetLocal[0], mission.weight);
          finalY = lerp(posY, _targetLocal[1], mission.weight);
          finalZ = lerp(posZ, _targetLocal[2], mission.weight);
          finalScale = lerp(currentScale, mission.targetSize / DOM_CUBIE_SIZE, mission.weight);
          if (mission.align > 0.001) {
            quatConj(_qFlat, _qCluster);
            activeQuat = quatSlerp(_qBlended, _qPreFloat, _qFlat, mission.align);
          }
        }
      }

      const effectiveOpacity = Math.round(opacity * storyOpacity * 1000) / 1000;
      if (effectiveOpacity !== prevOpacity[index]) {
        element.style.opacity = `${effectiveOpacity}`;
        prevOpacity[index] = effectiveOpacity;
      }
      const isVisible = effectiveOpacity > 0.002;
      if (Number(isVisible) !== prevVisible[index]) {
        element.style.visibility = isVisible ? "visible" : "hidden";
        prevVisible[index] = Number(isVisible);
      }
      const frontFace = element.firstElementChild;
      if (frontFace) {
        if (glow > 0.02) {
          frontFace.style.borderColor = `rgba(16,185,129,${(0.35 + 0.6 * glow).toFixed(3)})`;
          frontFace.style.boxShadow = `0 0 ${Math.round(22 * glow)}px rgba(16,185,129,${(0.65 * glow).toFixed(3)}), inset 0 0 0 1px rgba(167,243,208,${(0.75 * glow).toFixed(3)})`;
          prevGlowActive[index] = 1;
        } else if (prevGlowActive[index] === 1) {
          frontFace.style.borderColor = "";
          frontFace.style.boxShadow = BASE_FRONT_SHADOW;
          prevGlowActive[index] = 0;
        }
      }
      element.style.transform = composeMatrix3d(finalX, finalY, finalZ, activeQuat, finalScale);
    }

    missions.forEach((mission, index) => updateCardMission(index, mission, slotRects[index]
      ? { width: slotRects[index][2], height: slotRects[index][3] }
      : null));

    if (breakProgress < 0.05) {
      if (lastSphereVisible !== 0) {
        sphere.style.opacity = "0";
        lastSphereVisible = 0;
      }
    } else {
      const sphereOpacity = Math.min(1, (breakProgress - 0.05) * 4);
      if (Math.abs(sphereOpacity - lastSphereVisible) > 0.002) {
        sphere.style.opacity = `${sphereOpacity.toFixed(3)}`;
        lastSphereVisible = sphereOpacity;
      }
      const angle = time * 0.75 + smoothScrollY * 0.002;
      const radius = 85 + breakProgress * 55;
      const sphereX = Math.cos(angle) * radius;
      const sphereY = Math.sin(angle * 0.7) * (radius * 0.6) - 30;
      const sphereZ = Math.sin(angle) * (radius * 0.8);
      sphere.style.transform = `translate3d(${sphereX.toFixed(2)}px,${sphereY.toFixed(2)}px,${sphereZ.toFixed(2)}px)`;
    }

    animationFrame = requestAnimationFrame(tick);
  }

  measureLayout();
  animationFrame = requestAnimationFrame(tick);
  return () => {
    cancelAnimationFrame(animationFrame);
    eventController.abort();
    resizeObserver.disconnect();
  };
}
