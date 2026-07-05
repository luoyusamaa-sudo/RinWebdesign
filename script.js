const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const introDuration = prefersReducedMotion ? 250 : 2300;
let ambientAutoplaySucceeded = false;
const loaderTelemetry = document.getElementById("loaderTelemetry");
const loaderPercent = document.getElementById("loaderPercent");

window.addEventListener("load", () => {
  document.body.classList.add("is-loaded");
  runBootTelemetry();
  startAmbientMusic();
  window.setTimeout(() => {
    document.body.classList.add("intro-done");
    document.body.classList.remove("is-intro");
    startAmbientMusic();
  }, introDuration);
});

const progressBar = document.querySelector(".scroll-progress span");
const backTop = document.querySelector(".back-top");

function syncScrollUi() {
  const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
  const progress = maxScroll > 0 ? (window.scrollY / maxScroll) * 100 : 0;
  progressBar.style.width = `${progress}%`;
  backTop.classList.toggle("is-visible", window.scrollY > window.innerHeight * 0.75);
}

window.addEventListener("scroll", syncScrollUi, { passive: true });
window.addEventListener("resize", syncScrollUi);
syncScrollUi();

backTop.addEventListener("click", () => {
  window.scrollTo({ top: 0, behavior: "smooth" });
});

const previewCanvas = document.getElementById("previewCanvas");
const previewCursor = document.getElementById("previewCursor");
const previewKicker = document.getElementById("previewKicker");
const previewTitle = document.getElementById("previewTitle");
const readoutSize = document.getElementById("readoutSize");
const readoutGrid = document.getElementById("readoutGrid");
const readoutHue = document.getElementById("readoutHue");
const cssOutput = document.getElementById("cssOutput");
const jsOutput = document.getElementById("jsOutput");
const copyCss = document.getElementById("copyCss");
const copyJs = document.getElementById("copyJs");
const resetGenerator = document.getElementById("resetGenerator");
const randomizeGenerator = document.getElementById("randomizeGenerator");
const saveSnapshotA = document.getElementById("saveSnapshotA");
const saveSnapshotB = document.getElementById("saveSnapshotB");
const compareSnapshots = document.getElementById("compareSnapshots");
const snapshotAStatus = document.getElementById("snapshotAStatus");
const snapshotBStatus = document.getElementById("snapshotBStatus");
const cssStats = document.getElementById("cssStats");
const jsStats = document.getElementById("jsStats");
const presetStats = document.getElementById("presetStats");
const audio = document.getElementById("audio");
const player = document.querySelector(".music-player");
const playToggle = document.querySelector(".play-toggle");
const progressRange = document.getElementById("progressRange");
const volumeRange = document.getElementById("volumeRange");
const currentTimeLabel = document.getElementById("currentTime");
const durationLabel = document.getElementById("duration");

const controls = {
  cursorSize: document.getElementById("cursorSize"),
  cursorGlow: document.getElementById("cursorGlow"),
  gridSize: document.getElementById("gridSize"),
  noiseAmount: document.getElementById("noiseAmount"),
  accentHue: document.getElementById("accentHue"),
  motionSpeed: document.getElementById("motionSpeed")
};

const state = {
  cursorStyle: "halo",
  motionStyle: "soft",
  cursorSize: 28,
  cursorGlow: 62,
  gridSize: 56,
  noiseAmount: 34,
  accentHue: 82,
  motionSpeed: 900
};

const snapshots = {
  a: null,
  b: null
};

let compareTarget = "a";
let currentPresetName = "Studio Grid";

function runBootTelemetry() {
  if ((!loaderTelemetry && !loaderPercent) || prefersReducedMotion) {
    return;
  }

  let frame = 0;
  const timer = window.setInterval(() => {
    frame += 1;
    if (loaderTelemetry) {
      loaderTelemetry.textContent = `X: ${(Math.random() * 0.9 + 0.05).toFixed(2)} / Y: ${(Math.random() * 0.74 + 0.12).toFixed(2)} / FPS: ${58 + (frame % 3)}`;
    }
    if (loaderPercent) {
      loaderPercent.textContent = `${String(Math.min(99, frame * 7)).padStart(2, "0")}%`;
    }

    if (frame > 18) {
      window.clearInterval(timer);
      if (loaderTelemetry) {
        loaderTelemetry.textContent = "X: 01.00 / Y: 00.00 / READY";
      }
      if (loaderPercent) {
        loaderPercent.textContent = "100%";
      }
    }
  }, 80);
}

function formatTime(seconds) {
  if (!Number.isFinite(seconds)) {
    return "0:00";
  }

  const minutes = Math.floor(seconds / 60);
  const rest = Math.floor(seconds % 60).toString().padStart(2, "0");
  return `${minutes}:${rest}`;
}

function syncDuration() {
  durationLabel.textContent = formatTime(audio.duration);
}

function syncProgress() {
  const percent = audio.duration ? (audio.currentTime / audio.duration) * 100 : 0;
  progressRange.value = percent;
  currentTimeLabel.textContent = formatTime(audio.currentTime);
}

if (audio) {
  audio.volume = Number(volumeRange.value);
  audio.addEventListener("loadedmetadata", syncDuration);
  audio.addEventListener("timeupdate", syncProgress);

  playToggle.addEventListener("click", async () => {
    if (audio.paused) {
      player.classList.add("is-playing");
      playToggle.setAttribute("aria-label", "Pause ambient music");
      try {
        await audio.play();
      } catch (error) {
        player.classList.remove("is-playing");
        playToggle.setAttribute("aria-label", "Play ambient music");
      }
    } else {
      audio.pause();
      player.classList.remove("is-playing");
      playToggle.setAttribute("aria-label", "Play ambient music");
    }
  });

  progressRange.addEventListener("input", () => {
    if (audio.duration) {
      audio.currentTime = (Number(progressRange.value) / 100) * audio.duration;
    }
  });

  volumeRange.addEventListener("input", () => {
    audio.volume = Number(volumeRange.value);
  });
}

async function startAmbientMusic() {
  if (!audio || ambientAutoplaySucceeded || !audio.paused) {
    return;
  }

  try {
    await audio.play();
    ambientAutoplaySucceeded = true;
    player.classList.add("is-playing");
    playToggle.setAttribute("aria-label", "Pause ambient music");
  } catch (error) {
    player.classList.remove("is-playing");
    playToggle.setAttribute("aria-label", "Play ambient music");
  }
}

function startAmbientMusicFromGesture() {
  if (!ambientAutoplaySucceeded && audio && audio.paused) {
    startAmbientMusic();
  }
}

window.addEventListener("pointerdown", startAmbientMusicFromGesture, { once: true });
window.addEventListener("keydown", startAmbientMusicFromGesture, { once: true });

function accentColor() {
  return `hsl(${state.accentHue} 100% 74%)`;
}

function updateSegmentedButtons(attribute, value) {
  document.querySelectorAll(`[${attribute}]`).forEach((button) => {
    button.classList.toggle("is-active", button.dataset[attribute.replace("data-", "").replace(/-([a-z])/g, (_, letter) => letter.toUpperCase())] === value);
  });
}

function generatedCss() {
  return `:root {
  --signal-accent: ${accentColor()};
  --signal-grid: ${state.gridSize}px;
  --signal-noise: ${state.noiseAmount / 100};
  --signal-cursor-size: ${state.cursorSize}px;
  --signal-cursor-glow: ${state.cursorGlow / 100};
}

.signal-surface {
  position: relative;
  overflow: hidden;
  background:
    linear-gradient(rgba(255,255,255,0.08) 1px, transparent 1px),
    linear-gradient(90deg, rgba(255,255,255,0.08) 1px, transparent 1px),
    radial-gradient(circle at 70% 24%, color-mix(in srgb, var(--signal-accent) 18%, transparent), transparent 28%),
    #050505;
  background-size: var(--signal-grid) var(--signal-grid), var(--signal-grid) var(--signal-grid), auto, auto;
  color: #f5f5f5;
}

.signal-surface::after {
  content: "";
  position: absolute;
  inset: 0;
  pointer-events: none;
  opacity: var(--signal-noise);
  background-image:
    radial-gradient(circle, rgba(255,255,255,0.32) 0 1px, transparent 1px);
  background-size: 4px 4px;
  mix-blend-mode: soft-light;
}

.signal-cursor {
  position: fixed;
  z-index: 999;
  width: var(--signal-cursor-size);
  height: var(--signal-cursor-size);
  border: 1px solid var(--signal-accent);
  border-radius: 50%;
  pointer-events: none;
  transform: translate(-50%, -50%);
  box-shadow: 0 0 calc(var(--signal-cursor-size) * 1.6) color-mix(in srgb, var(--signal-accent) calc(var(--signal-cursor-glow) * 60%), transparent);
  transition: width 180ms ease, height 180ms ease, border-color 180ms ease;
}`;
}

function generatedJs() {
  return `const cursor = document.querySelector(".signal-cursor");
let targetX = innerWidth / 2;
let targetY = innerHeight / 2;
let currentX = targetX;
let currentY = targetY;

window.addEventListener("pointermove", (event) => {
  targetX = event.clientX;
  targetY = event.clientY;
});

function renderCursor() {
  currentX += (targetX - currentX) * 0.18;
  currentY += (targetY - currentY) * 0.18;
  cursor.style.left = currentX + "px";
  cursor.style.top = currentY + "px";
  requestAnimationFrame(renderCursor);
}

renderCursor();`;
}

function applyGeneratorState() {
  const accent = accentColor();
  previewCanvas.style.setProperty("--preview-accent", accent);
  previewCanvas.style.setProperty("--preview-grid", `${state.gridSize}px`);
  previewCanvas.style.setProperty("--preview-noise", state.noiseAmount / 100);
  previewCanvas.style.setProperty("--preview-speed", `${state.motionSpeed}ms`);
  previewCursor.style.width = `${state.cursorSize}px`;
  previewCursor.style.height = `${state.cursorSize}px`;
  previewCursor.style.borderColor = accent;
  previewCursor.style.boxShadow = `0 0 ${state.cursorSize * 1.8}px color-mix(in srgb, ${accent} ${state.cursorGlow}%, transparent)`;
  previewCursor.dataset.style = state.cursorStyle;
  previewCanvas.dataset.motion = state.motionStyle;
  previewKicker.textContent = `CURSOR / ${state.cursorStyle.toUpperCase()}`;
  previewTitle.textContent = state.motionStyle === "glitch" ? "Glitch Signal" : state.motionStyle === "pulse" ? "Pulse Surface" : "Signal Card";
  readoutSize.textContent = state.cursorSize;
  readoutGrid.textContent = state.gridSize;
  readoutHue.textContent = state.accentHue;
  cssOutput.value = generatedCss();
  jsOutput.value = generatedJs();
  cssStats.textContent = `${cssOutput.value.split("\n").length} lines`;
  jsStats.textContent = `${jsOutput.value.split("\n").length} lines`;
  presetStats.textContent = currentPresetName;
}

Object.entries(controls).forEach(([key, input]) => {
  input.addEventListener("input", () => {
    state[key] = Number(input.value);
    applyGeneratorState();
  });
});

document.querySelectorAll("[data-cursor-style]").forEach((button) => {
  button.addEventListener("click", () => {
    state.cursorStyle = button.dataset.cursorStyle;
    document.querySelectorAll("[data-cursor-style]").forEach((item) => item.classList.toggle("is-active", item === button));
    applyGeneratorState();
  });
});

document.querySelectorAll("[data-motion-style]").forEach((button) => {
  button.addEventListener("click", () => {
    state.motionStyle = button.dataset.motionStyle;
    document.querySelectorAll("[data-motion-style]").forEach((item) => item.classList.toggle("is-active", item === button));
    applyGeneratorState();
  });
});

const presets = {
  minimal: { cursorStyle: "ring", motionStyle: "soft", cursorSize: 18, cursorGlow: 24, gridSize: 88, noiseAmount: 8, accentHue: 82, motionSpeed: 1200 },
  studio: { cursorStyle: "halo", motionStyle: "soft", cursorSize: 30, cursorGlow: 54, gridSize: 48, noiseAmount: 22, accentHue: 92, motionSpeed: 900 },
  glow: { cursorStyle: "halo", motionStyle: "pulse", cursorSize: 42, cursorGlow: 88, gridSize: 60, noiseAmount: 18, accentHue: 140, motionSpeed: 650 },
  noisy: { cursorStyle: "trail", motionStyle: "glitch", cursorSize: 34, cursorGlow: 72, gridSize: 36, noiseAmount: 76, accentHue: 68, motionSpeed: 300 }
};

function applyPreset(name) {
  Object.assign(state, presets[name]);
  currentPresetName = {
    minimal: "Minimal UI",
    studio: "Studio Grid",
    glow: "Glow Motion",
    noisy: "Noisy Signal"
  }[name] || "Custom";
  Object.entries(controls).forEach(([key, input]) => {
    input.value = state[key];
  });
  document.querySelectorAll("[data-cursor-style]").forEach((button) => {
    button.classList.toggle("is-active", button.dataset.cursorStyle === state.cursorStyle);
  });
  document.querySelectorAll("[data-motion-style]").forEach((button) => {
    button.classList.toggle("is-active", button.dataset.motionStyle === state.motionStyle);
  });
  applyGeneratorState();
}

document.querySelectorAll("[data-generator-preset]").forEach((button) => {
  button.addEventListener("click", () => applyPreset(button.dataset.generatorPreset));
});

resetGenerator.addEventListener("click", () => applyPreset("studio"));

function applyStateObject(nextState, label = "Custom") {
  Object.assign(state, nextState);
  currentPresetName = label;
  Object.entries(controls).forEach(([key, input]) => {
    input.value = state[key];
  });
  document.querySelectorAll("[data-cursor-style]").forEach((button) => {
    button.classList.toggle("is-active", button.dataset.cursorStyle === state.cursorStyle);
  });
  document.querySelectorAll("[data-motion-style]").forEach((button) => {
    button.classList.toggle("is-active", button.dataset.motionStyle === state.motionStyle);
  });
  applyGeneratorState();
}

function randomChoice(items) {
  return items[Math.floor(Math.random() * items.length)];
}

randomizeGenerator.addEventListener("click", () => {
  applyStateObject({
    cursorStyle: randomChoice(["halo", "ring", "trail"]),
    motionStyle: randomChoice(["soft", "pulse", "glitch"]),
    cursorSize: Math.round(12 + Math.random() * 40),
    cursorGlow: Math.round(12 + Math.random() * 88),
    gridSize: 28 + Math.round(Math.random() * 17) * 4,
    noiseAmount: Math.round(Math.random() * 86),
    accentHue: Math.round(60 + Math.random() * 130),
    motionSpeed: 200 + Math.round(Math.random() * 16) * 100
  }, "Random Seed");
});

function saveSnapshot(slot) {
  snapshots[slot] = { ...state };
  const label = `${state.cursorStyle}/${state.motionStyle}`;
  if (slot === "a") {
    snapshotAStatus.textContent = label;
  } else {
    snapshotBStatus.textContent = label;
  }
}

saveSnapshotA.addEventListener("click", () => saveSnapshot("a"));
saveSnapshotB.addEventListener("click", () => saveSnapshot("b"));

compareSnapshots.addEventListener("click", () => {
  if (!snapshots.a || !snapshots.b) {
    return;
  }

  compareTarget = compareTarget === "a" ? "b" : "a";
  applyStateObject(snapshots[compareTarget], `Snapshot ${compareTarget.toUpperCase()}`);
});

previewCanvas.addEventListener("pointermove", (event) => {
  const rect = previewCanvas.getBoundingClientRect();
  previewCursor.style.left = `${event.clientX - rect.left}px`;
  previewCursor.style.top = `${event.clientY - rect.top}px`;
});

async function copyOutput(textarea, button) {
  await navigator.clipboard.writeText(textarea.value);
  const original = button.textContent;
  button.textContent = "Copied";
  window.setTimeout(() => {
    button.textContent = original;
  }, 1200);
}

copyCss.addEventListener("click", () => copyOutput(cssOutput, copyCss));
copyJs.addEventListener("click", () => copyOutput(jsOutput, copyJs));

if (!prefersReducedMotion) {
  applyPreset("studio");
} else {
  applyPreset("minimal");
}
