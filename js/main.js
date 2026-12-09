/* ==========================================================================
   PRADIPTA BISWAS — INTERACTIVE CONTROLLER
   1. Intro Video Gate, Synced 12.6s -> 13.7s Dissolve, Replay & Fallback
   2. Scroll-Driven Original Six Avengers Ambient Backdrop + Telemetry
   3. Thor Branched Lightning Canvas
   4. One-Click Email Copy & Toast
   ========================================================================== */

(() => {
  "use strict";

  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ------------------------------------------------------------------------
     1. PHASE 1: INTRO VIDEO OVERLAY
     ------------------------------------------------------------------------ */
  const overlay = document.getElementById("intro-overlay");
  const video = document.getElementById("intro-video");
  const initBtn = document.getElementById("initialize-btn");
  const skipBtn = document.getElementById("skip-intro-btn");
  const replayBtn = document.getElementById("replay-intro-btn");
  const fallbackNote = document.getElementById("intro-fallback-note");

  const FADE_DURATION_MS = 1520;

  let isFadingOut = false;
  let isSequenceRunning = false;
  let videoUnavailable = false;
  let hideTimer = null;
  let sequenceTimers = [];
  let audioCtx = null;
  let bootMasterGain = null;

  function unlockAudioContext() {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) return;
    if (!audioCtx) {
      audioCtx = new AudioContextClass();
    }
    if (audioCtx.state === "suspended") {
      audioCtx.resume().catch(() => {});
    }
  }

  function stopBootAudio() {
    if (!audioCtx || !bootMasterGain) return;
    try {
      const now = audioCtx.currentTime;
      bootMasterGain.gain.cancelScheduledValues(now);
      bootMasterGain.gain.setTargetAtTime(0.0001, now, 0.08);
    } catch (_err) {
      // Ignore cleanup errors
    }
  }

  function playBootAudio() {
    unlockAudioContext();
    if (!audioCtx || audioCtx.state !== "running") return;

    try {
      const now = audioCtx.currentTime;
      const master = audioCtx.createGain();
      master.gain.setValueAtTime(0.0001, now);
      master.gain.exponentialRampToValueAtTime(0.9, now + 0.12);
      master.gain.setValueAtTime(0.9, now + 2.05);
      master.gain.exponentialRampToValueAtTime(0.0001, now + 2.95);
      master.connect(audioCtx.destination);
      bootMasterGain = master;

      // 1. Low obsidian power-on hum swell (58Hz -> 92Hz)
      const humFilter = audioCtx.createBiquadFilter();
      humFilter.type = "lowpass";
      humFilter.frequency.setValueAtTime(220, now);
      humFilter.frequency.exponentialRampToValueAtTime(420, now + 1.6);
      humFilter.connect(master);

      const humOsc = audioCtx.createOscillator();
      const humGain = audioCtx.createGain();
      humOsc.type = "triangle";
      humOsc.frequency.setValueAtTime(58, now);
      humOsc.frequency.exponentialRampToValueAtTime(92, now + 1.5);
      humGain.gain.setValueAtTime(0.0001, now);
      humGain.gain.linearRampToValueAtTime(0.11, now + 0.45);
      humGain.gain.exponentialRampToValueAtTime(0.0001, now + 2.3);
      humOsc.connect(humGain);
      humGain.connect(humFilter);
      humOsc.start(now);
      humOsc.stop(now + 2.4);

      // 2. Letter-synced soft telemetry chimes for B-O-O-T-I-N-G (7 x 145ms)
      const tickFreqs = [880, 987.77, 1046.5, 1174.66, 1318.51, 1479.98, 1567.98];
      tickFreqs.forEach((freq, idx) => {
        const t = now + idx * 0.145;
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(freq, t);
        gain.gain.setValueAtTime(0.0001, t);
        gain.gain.linearRampToValueAtTime(0.032, t + 0.012);
        gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.11);
        osc.connect(gain);
        gain.connect(master);
        osc.start(t);
        osc.stop(t + 0.13);
      });

      // 3. Soft resolving harmonic pad as BOOTING finishes
      const chordStart = now + 1.15;
      const chordFilter = audioCtx.createBiquadFilter();
      chordFilter.type = "lowpass";
      chordFilter.frequency.setValueAtTime(1100, chordStart);
      chordFilter.connect(master);

      [261.63, 392.0, 523.25].forEach((freq) => {
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(freq, chordStart);
        gain.gain.setValueAtTime(0.0001, chordStart);
        gain.gain.linearRampToValueAtTime(0.042, chordStart + 0.25);
        gain.gain.exponentialRampToValueAtTime(0.0001, chordStart + 1.75);
        osc.connect(gain);
        gain.connect(chordFilter);
        osc.start(chordStart);
        osc.stop(chordStart + 1.8);
      });
    } catch (_err) {
      // Gracefully skip audio if browser blocks synthesis
    }
  }

  function clearSequenceTimers() {
    sequenceTimers.forEach((id) => clearTimeout(id));
    sequenceTimers = [];
  }

  function unlockBody() {
    document.body.classList.remove("intro-locked");
  }

  function dissolveIntro() {
    if (!overlay || isFadingOut) return;
    isFadingOut = true;
    isSequenceRunning = false;
    clearSequenceTimers();
    stopBootAudio();

    overlay.classList.add("is-fading");

    clearTimeout(hideTimer);
    hideTimer = setTimeout(() => {
      overlay.classList.add("is-hidden");
      overlay.classList.remove(
        "is-playing",
        "is-video-ended",
        "is-booting",
        "is-boot-fading",
        "is-fading"
      );
      if (video) {
        video.pause();
      }
      unlockBody();
    }, FADE_DURATION_MS);
  }

  function runEndSequence() {
    if (!overlay || isFadingOut || isSequenceRunning) return;
    isSequenceRunning = true;
    clearSequenceTimers();

    // 1. Fade video smoothly to pure black screen (0.85s)
    overlay.classList.add("is-video-ended");

    // 2. On pure black screen, slowly reveal centered "BOOTING" with boot audio
    sequenceTimers.push(
      setTimeout(() => {
        if (video) video.pause();
        overlay.classList.add("is-booting");
        playBootAudio();
      }, 900)
    );

    // 3. Gently soften "BOOTING" back into darkness
    sequenceTimers.push(
      setTimeout(() => {
        overlay.classList.add("is-boot-fading");
      }, 2900)
    );

    // 4. Slowly emerge into the landing page from the dark screen (1.5s)
    sequenceTimers.push(
      setTimeout(() => {
        dissolveIntro();
      }, 3400)
    );
  }

  function handleMissingVideo(fromReplay) {
    videoUnavailable = true;
    if (fromReplay) {
      showToast("Intro reel not found at assets/video/intro.mp4");
      dissolveIntro();
      return;
    }

    if (fallbackNote) {
      fallbackNote.textContent = "INTRO REEL NOT FOUND // ENTERING SITE";
    }
    setTimeout(dissolveIntro, 650);
  }

  async function startIntroPlayback(fromReplay = false) {
    unlockAudioContext();

    if (!overlay || !video) {
      dissolveIntro();
      return;
    }

    if (videoUnavailable && !fromReplay) {
      handleMissingVideo(false);
      return;
    }

    isFadingOut = false;
    isSequenceRunning = false;
    clearSequenceTimers();
    stopBootAudio();
    clearTimeout(hideTimer);
    if (fallbackNote) fallbackNote.textContent = "";

    overlay.classList.remove(
      "is-hidden",
      "is-fading",
      "is-video-ended",
      "is-booting",
      "is-boot-fading"
    );
    document.body.classList.add("intro-locked");

    try {
      if (fromReplay && videoUnavailable) {
        videoUnavailable = false;
        video.load();
      }
      video.currentTime = 0;
      video.muted = false;
      overlay.classList.add("is-playing");
      await video.play();
    } catch (_err) {
      overlay.classList.remove("is-playing");
      handleMissingVideo(fromReplay);
    }
  }

  if (video) {
    video.addEventListener("error", () => {
      videoUnavailable = true;
      if (fallbackNote) {
        fallbackNote.textContent = "VIDEO SOURCE PENDING // CLICK INITIALIZE OR SKIP";
      }
      if (overlay.classList.contains("is-playing")) {
        overlay.classList.remove("is-playing");
        handleMissingVideo(false);
      }
    });

    video.addEventListener("ended", () => {
      runEndSequence();
    });
  }

  if (initBtn) {
    initBtn.addEventListener("click", () => startIntroPlayback(false));
  }

  if (skipBtn) {
    skipBtn.addEventListener("click", () => dissolveIntro());
  }

  if (replayBtn) {
    replayBtn.addEventListener("click", () => startIntroPlayback(true));
  }

  // Allow Escape key to skip intro cleanly
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && overlay && !overlay.classList.contains("is-hidden")) {
      dissolveIntro();
    }
  });

  /* ------------------------------------------------------------------------
     2. PHASE 2: SCROLL-DRIVEN ORIGINAL SIX AVENGERS BACKDROP
     ------------------------------------------------------------------------ */
  const MAX_LAYER_OPACITY = 0.34;

  const THEMES = {
    1: { label: "01 · IRON MAN", color: "#38BDF8" },
    2: { label: "02 · CAPTAIN AMERICA", color: "#94A3B8" },
    3: { label: "03 · THOR", color: "#60A5FA" },
    4: { label: "04 · HULK", color: "#22C55E" },
    5: { label: "05 · BLACK WIDOW", color: "#C8102E" },
    6: { label: "06 · HAWKEYE", color: "#A855F7" },
  };

  const zones = Array.from(document.querySelectorAll("[data-avenger]"));
  const layers = new Map(
    Array.from(document.querySelectorAll(".avenger-layer")).map((el) => [
      Number(el.dataset.layer),
      el,
    ])
  );
  const beaconText = document.getElementById("beacon-text");
  const beaconTelemetry = document.getElementById("beacon-telemetry");
  const navLinks = Array.from(document.querySelectorAll(".nav-links a"));
  const navSections = Array.from(document.querySelectorAll("main > section[id]"));

  let visibleZones = new Set([1]);
  let thorOpacity = 0;
  let rafPending = false;

  // IntersectionObserver tracks active visibility & updates navbar highlight
  if ("IntersectionObserver" in window) {
    const zoneObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          const id = Number(entry.target.dataset.avenger);
          if (entry.isIntersecting) {
            visibleZones.add(id);
          } else {
            visibleZones.delete(id);
          }
        });
        scheduleBackdropUpdate();
      },
      { rootMargin: "20% 0px 20% 0px", threshold: 0.01 }
    );

    zones.forEach((zone) => zoneObserver.observe(zone));

    const navObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const targetId = `#${entry.target.id}`;
          navLinks.forEach((link) => {
            link.classList.toggle("is-active", link.getAttribute("href") === targetId);
          });
        });
      },
      { rootMargin: "-40% 0px -45% 0px" }
    );

    navSections.forEach((sec) => navObserver.observe(sec));
  }

  function clamp(val, min, max) {
    return Math.min(max, Math.max(min, val));
  }

  function updateBackdropFromScroll() {
    rafPending = false;
    if (!zones.length) return;

    const vh = window.innerHeight || 800;
    const viewportMid = vh * 0.5;

    // Compute midpoint & local scroll progress [0..1] for each of the 6 zones
    const zoneMetrics = zones.map((zone) => {
      const rect = zone.getBoundingClientRect();
      const center = rect.top + rect.height * 0.5;
      const progress = clamp((viewportMid - rect.top) / Math.max(rect.height, 1), 0, 1);
      return {
        id: Number(zone.dataset.avenger),
        center,
        height: rect.height,
        progress,
      };
    });

    // Smooth cross-fade weights between consecutive zones based on viewportMid
    const weights = new Map();
    zoneMetrics.forEach((m) => weights.set(m.id, 0));

    if (viewportMid <= zoneMetrics[0].center) {
      weights.set(zoneMetrics[0].id, 1);
    } else if (viewportMid >= zoneMetrics[zoneMetrics.length - 1].center) {
      weights.set(zoneMetrics[zoneMetrics.length - 1].id, 1);
    } else {
      for (let i = 0; i < zoneMetrics.length - 1; i++) {
        const current = zoneMetrics[i];
        const next = zoneMetrics[i + 1];
        if (viewportMid >= current.center && viewportMid <= next.center) {
          const span = Math.max(next.center - current.center, 1);
          const t = clamp((viewportMid - current.center) / span, 0, 1);
          // Smoothstep interpolation for cinematic crossfade
          const eased = t * t * (3 - 2 * t);
          weights.set(current.id, 1 - eased);
          weights.set(next.id, eased);
          break;
        }
      }
    }

    // Apply opacity & scroll-driven transforms per Avenger layer
    let dominantId = 1;
    let maxWeight = -1;

    weights.forEach((w, id) => {
      const layer = layers.get(id);
      if (layer) {
        const opacity = Number((w * MAX_LAYER_OPACITY).toFixed(4));
        layer.style.setProperty("--layer-opacity", String(opacity));
        if (id === 3) {
          thorOpacity = w;
        }
      }
      if (w > maxWeight) {
        maxWeight = w;
        dominantId = id;
      }
    });

    // Scroll-linked micro-animations for Cap, Hulk, and Hawkeye
    const capMetric = zoneMetrics.find((m) => m.id === 2);
    const capLayer = layers.get(2);
    if (capMetric && capLayer) {
      const sheenAngle = -35 + capMetric.progress * 90;
      const shieldRot = -8 + capMetric.progress * 18;
      capLayer.style.setProperty("--sheen-angle", `${sheenAngle.toFixed(1)}deg`);
      capLayer.style.setProperty("--shield-rot", `${shieldRot.toFixed(1)}deg`);
    }

    const hulkMetric = zoneMetrics.find((m) => m.id === 4);
    const hulkLayer = layers.get(4);
    if (hulkMetric && hulkLayer) {
      const gammaScale = 0.86 + hulkMetric.progress * 0.34;
      const fractureScale = 0.9 + hulkMetric.progress * 0.24;
      hulkLayer.style.setProperty("--gamma-scale", gammaScale.toFixed(3));
      hulkLayer.style.setProperty("--fracture-scale", fractureScale.toFixed(3));
    }

    const hawkeyeMetric = zoneMetrics.find((m) => m.id === 6);
    const hawkeyeLayer = layers.get(6);
    if (hawkeyeMetric && hawkeyeLayer) {
      // Slide arrow forward along trajectory (dx: +168, dy: -69) toward target center (625, 165)
      const align = clamp(hawkeyeMetric.progress * 1.35, 0, 1);
      const dx = align * 168;
      const dy = align * -69;
      hawkeyeLayer.style.setProperty("--arrow-x", `${dx.toFixed(1)}px`);
      hawkeyeLayer.style.setProperty("--arrow-y", `${dy.toFixed(1)}px`);
    }

    // Update corner telemetry readout
    const activeTheme = THEMES[dominantId];
    if (activeTheme && beaconText && beaconTelemetry) {
      beaconText.textContent = `ACTIVE BEACON // ${activeTheme.label}`;
      beaconTelemetry.style.setProperty("--beacon-color", activeTheme.color);
    }
  }

  function scheduleBackdropUpdate() {
    if (rafPending) return;
    rafPending = true;
    requestAnimationFrame(updateBackdropFromScroll);
  }

  window.addEventListener("scroll", scheduleBackdropUpdate, { passive: true });
  window.addEventListener("resize", scheduleBackdropUpdate, { passive: true });
  updateBackdropFromScroll();

  /* ------------------------------------------------------------------------
     3. THOR BRANCHED LIGHTNING & THUNDER FLASHES (<canvas>)
     ------------------------------------------------------------------------ */
  const lightningCanvas = document.getElementById("thor-lightning-canvas");

  if (lightningCanvas && !prefersReducedMotion) {
    const ctx = lightningCanvas.getContext("2d");
    let bolts = [];
    let thunderFlashAlpha = 0;
    let nextStrikeAt = performance.now() + 900;

    function resizeLightningCanvas() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      lightningCanvas.width = Math.floor(window.innerWidth * dpr);
      lightningCanvas.height = Math.floor(window.innerHeight * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    resizeLightningCanvas();
    window.addEventListener("resize", resizeLightningCanvas, { passive: true });

    function buildBoltSegments(x1, y1, x2, y2, displace, depth, out) {
      if (displace < 4 || depth > 5) {
        out.push({ x1, y1, x2, y2, depth });
        return;
      }
      const midX = (x1 + x2) * 0.5 + (Math.random() - 0.5) * displace;
      const midY = (y1 + y2) * 0.5 + (Math.random() - 0.5) * displace * 0.65;
      buildBoltSegments(x1, y1, midX, midY, displace * 0.55, depth + 1, out);
      buildBoltSegments(midX, midY, x2, y2, displace * 0.55, depth + 1, out);

      // Intermittent secondary branches
      if (depth >= 1 && depth <= 3 && Math.random() < 0.36) {
        const branchAngle = (Math.random() - 0.5) * 1.1;
        const len = Math.hypot(x2 - x1, y2 - y1) * 0.65;
        const bx = midX + Math.sin(branchAngle) * len;
        const by = midY + Math.cos(branchAngle) * len * 0.85;
        buildBoltSegments(midX, midY, bx, by, displace * 0.45, depth + 2, out);
      }
    }

    function spawnBolt() {
      const w = window.innerWidth;
      const h = window.innerHeight;
      const startX = w * (0.18 + Math.random() * 0.64);
      const startY = -10;
      const endX = startX + (Math.random() - 0.5) * (w * 0.32);
      const endY = h * (0.45 + Math.random() * 0.45);
      const segments = [];
      buildBoltSegments(startX, startY, endX, endY, 110, 0, segments);
      bolts.push({
        segments,
        alpha: 0.9,
        decay: 0.022 + Math.random() * 0.015,
      });
      thunderFlashAlpha = 0.28;
    }

    function renderLightning(now) {
      requestAnimationFrame(renderLightning);

      // Only draw when Thor backdrop is actually contributing
      if (thorOpacity <= 0.03 && !visibleZones.has(3)) {
        if (bolts.length || thunderFlashAlpha > 0) {
          bolts = [];
          thunderFlashAlpha = 0;
          ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
        }
        return;
      }

      ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);

      if (now >= nextStrikeAt) {
        spawnBolt();
        nextStrikeAt = now + 2200 + Math.random() * 2800;
      }

      if (thunderFlashAlpha > 0.004) {
        ctx.fillStyle = `rgba(96, 165, 250, ${thunderFlashAlpha.toFixed(3)})`;
        ctx.fillRect(0, 0, window.innerWidth, window.innerHeight);
        thunderFlashAlpha *= 0.88;
      }

      for (let i = bolts.length - 1; i >= 0; i--) {
        const bolt = bolts[i];
        ctx.save();
        ctx.lineCap = "round";

        // Outer storm-blue glow pass
        ctx.strokeStyle = `rgba(56, 189, 248, ${(bolt.alpha * 0.65).toFixed(3)})`;
        ctx.lineWidth = 4.5;
        ctx.beginPath();
        bolt.segments.forEach((seg) => {
          ctx.moveTo(seg.x1, seg.y1);
          ctx.lineTo(seg.x2, seg.y2);
        });
        ctx.stroke();

        // Crisp electric core pass
        ctx.strokeStyle = `rgba(224, 242, 254, ${Math.min(1, bolt.alpha).toFixed(3)})`;
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        bolt.segments.forEach((seg) => {
          ctx.moveTo(seg.x1, seg.y1);
          ctx.lineTo(seg.x2, seg.y2);
        });
        ctx.stroke();
        ctx.restore();

        bolt.alpha -= bolt.decay;
        if (bolt.alpha <= 0.02) {
          bolts.splice(i, 1);
        }
      }
    }

    requestAnimationFrame(renderLightning);
  }

  /* ------------------------------------------------------------------------
     4. ONE-CLICK EMAIL COPY & TOAST NOTIFICATION
     ------------------------------------------------------------------------ */
  const toastEl = document.getElementById("toast");
  const copyEmailBtn = document.getElementById("copy-email-btn");
  let toastTimer = null;

  function showToast(message) {
    if (!toastEl) return;
    toastEl.textContent = message;
    toastEl.classList.add("is-visible");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toastEl.classList.remove("is-visible");
    }, 2400);
  }

  async function copyText(text) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      await navigator.clipboard.writeText(text);
      return;
    }
    const helper = document.createElement("textarea");
    helper.value = text;
    helper.setAttribute("readonly", "");
    helper.style.position = "absolute";
    helper.style.left = "-9999px";
    document.body.appendChild(helper);
    helper.select();
    document.execCommand("copy");
    document.body.removeChild(helper);
  }

  if (copyEmailBtn) {
    copyEmailBtn.addEventListener("click", async () => {
      const email = copyEmailBtn.dataset.email || "pradipta27b@gmail.com";
      const badge = copyEmailBtn.querySelector(".social-arrow");
      try {
        await copyText(email);
        showToast(`Copied — ${email}`);
        if (badge) {
          badge.textContent = "COPIED";
          setTimeout(() => {
            badge.textContent = "COPY";
          }, 2000);
        }
      } catch (_err) {
        showToast(`Email: ${email}`);
      }
    });
  }

  // Support any optional uncommented copy-handle placeholder buttons
  document.querySelectorAll("[data-copy-handle]").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const handle = btn.dataset.copyHandle;
      if (!handle) return;
      try {
        await copyText(handle);
        showToast(`Copied — ${handle}`);
      } catch (_err) {
        showToast(handle);
      }
    });
  });
})();
