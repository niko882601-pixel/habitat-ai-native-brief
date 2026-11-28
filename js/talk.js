/* Talk engine: camera, input, autoplay, overlays, audio, document prologue. */
(function () {
  const beats = CONTENT.beats;
  const TOTAL = beats[beats.length - 1].start + beats[beats.length - 1].dur;

  const $ = (s, r) => (r || document).querySelector(s);
  const docLayer = $("#doc-layer");
  const docWindow = $("#doc-window");
  const pageFit = $("#page-fit");
  const page = $("#page");
  const overlay = $("#overlay");
  const slip = $("#desk-slip");
  const outline = $("#outline");
  const bar = $("#bar");
  const hudBeat = $("#hud-beat");
  const btnAuto = $("#btn-auto");
  const btnMute = $("#btn-mute");
  const hud = $("#hud");

  outline.innerHTML = CONTENT.outlineHTML;

  let time = 0;
  let auto = false;
  let started = false;
  let lastTs = 0;
  let camTween = null;
  let webglOk = true;
  let habitat = null;
  let renderer, scene, camera;
  let muted = true;
  let audio = null;
  let currentBeatIndex = 0;
  let overlayToken = -1;
  let lastOverlayKey = "";

  function beatAt(t) {
    let i = 0;
    for (let b = 0; b < beats.length; b++) {
      if (t >= beats[b].start) i = b;
    }
    return i;
  }
  function clampTime(t) { return Math.max(0, Math.min(TOTAL - 0.01, t)); }
  function smooth(t) { t = Math.max(0, Math.min(1, t)); return t * t * (3 - 2 * t); }
  function lerp(a, b, t) { return a + (b - a) * t; }
  function lerpVec(out, a, b, t) {
    out[0] = lerp(a[0], b[0], t);
    out[1] = lerp(a[1], b[1], t);
    out[2] = lerp(a[2], b[2], t);
    return out;
  }

  /* ---------- fit the ordinary document into the reserved stage ---------- */
  function fitPage() {
    if (!pageFit || !page || !docWindow) return;
    pageFit.style.transform = "none";
    const stage = $("#doc-stage");
    if (!stage) return;
    const sw = stage.clientWidth - 4;
    const sh = stage.clientHeight - 4;
    const pw = page.offsetWidth;
    const ph = page.offsetHeight;
    if (pw < 4 || ph < 4 || sw < 4 || sh < 4) return;
    const s = Math.min(1, sw / pw, sh / ph);
    pageFit.style.transform = "scale(" + s + ")";
  }

  /* ---------- document prologue ---------- */
  const caret = $("#cursor-caret");
  const editFrame = $("#edit-frame");
  const headcount = $("#doc-headcount");
  const plan = $("#doc-plan");
  const sub = $("#doc-sub");
  const vacancies = ["#v1", "#v2", "#v3", "#v4"].map((s) => $(s));

  function placeCaretOn(el, atEnd) {
    const pr = page.getBoundingClientRect();
    const r = el.getBoundingClientRect();
    const scale = pr.width / page.offsetWidth || 1;
    caret.style.display = "block";
    const px = (atEnd ? r.right : r.left) - pr.left;
    const py = r.top - pr.top;
    caret.style.left = (px / scale) + "px";
    caret.style.top = (py / scale + 2) + "px";
    caret.style.height = Math.max(14, (r.height / scale) - 4) + "px";
  }
  function frameEl(el) {
    const pr = page.getBoundingClientRect();
    const r = el.getBoundingClientRect();
    const scale = pr.width / page.offsetWidth || 1;
    editFrame.classList.add("on");
    editFrame.style.left = ((r.left - pr.left) / scale - 6) + "px";
    editFrame.style.top = ((r.top - pr.top) / scale - 6) + "px";
    editFrame.style.width = (r.width / scale + 12) + "px";
    editFrame.style.height = (r.height / scale + 12) + "px";
  }

  const endingHTML = {
    h1: "三问",
    sub: "先和 Davis 确认这三件事，再落成方案。",
    plan: [
      "当前为第一笔海外收入最关键的 3 到 5 个重复流程是哪些？",
      "每个流程里，哪些决定必须由他本人做？",
      "这些流程共同指向的那份可共享事实来源，现在在哪里、缺什么？"
    ],
    headcount: "这三问分别对应条目 5 与 3、条目 1、条目 1/3/5，而不是额外发挥。",
    org: false
  };

  let docPhase = "idle";
  function setDocPhase(p) {
    if (docPhase === p) return;
    docPhase = p;
    const org = $("#orgchart");
    if (p === "idle") {
      vacancies.forEach((v) => { v.classList.remove("rewritten"); v.textContent = "待招聘"; });
      headcount.innerHTML = "创始人 1 人，待招聘 12 人。空缺未补齐前，不扩大业务范围。";
      sub.textContent = "本季度目标：完成招聘，搭好部门，明确汇报关系。";
      plan.children[0].innerHTML = "启动招聘，补齐市场、交付、支持、工程四个方向的空缺。";
      plan.children[1].innerHTML = "设立部门，指定汇报线，按周召开全员会。";
      plan.children[2].innerHTML = "待编制到位后再讨论工具与流程。";
      $("#doc-h1").textContent = "一人公司组织说明";
      org.style.display = "";
      document.querySelectorAll("#page h2")[0].style.display = "";
      document.querySelectorAll("#page h2")[1].textContent = "二、本季度工作计划";
      document.querySelectorAll("#page h2")[2].textContent = "三、编制";
      editFrame.classList.remove("on");
      caret.style.display = "none";
      docLayer.classList.remove("bursting", "away");
      docLayer.style.transform = "";
    }
    if (p === "edit") {
      headcount.innerHTML = "创始人 1 人，<span class=\"strike\">待招聘 12 人</span>。编制写在技能说明里。";
      vacancies.forEach((v) => { v.classList.add("rewritten"); v.textContent = "技能岗位"; });
      sub.textContent = "人负责定目标、做判断并承担后果；agent 在边界内执行。";
      plan.children[0].innerHTML = "先写清哪些事可以自己做完，哪些事必须请示。";
      plan.children[1].innerHTML = "做一份共享的栖息地，而不是各开各的聊天窗口。";
      plan.children[2].innerHTML = "先把 AI 用到主路径上，再考虑加人。";
    }
    if (p === "ending") {
      $("#doc-h1").textContent = endingHTML.h1;
      sub.textContent = endingHTML.sub;
      org.style.display = "none";
      document.querySelectorAll("#page h2")[0].style.display = "none";
      document.querySelectorAll("#page h2")[1].textContent = "请先确认";
      document.querySelectorAll("#page h2")[2].textContent = "来源";
      plan.children[0].innerHTML = endingHTML.plan[0];
      plan.children[1].innerHTML = endingHTML.plan[1];
      plan.children[2].innerHTML = endingHTML.plan[2];
      headcount.innerHTML = endingHTML.headcount;
      editFrame.classList.remove("on");
      caret.style.display = "none";
    }
  }

  const slipDefault = {
    kicker: "栖息地",
    title: "AI 原生公司构建情报 · 第一期",
    meta: "覆盖窗口：约 2026-10 月中旬至 2026-11-27（美东时间）",
    go: true
  };
  let lastSlipKey = "";
  function setSlip(mode, beat) {
    const key = mode + ":" + (beat && beat.id);
    if (key === lastSlipKey) return;
    lastSlipKey = key;
    const k = slip.querySelector(".slip-kicker");
    const t = slip.querySelector(".slip-title");
    const m = slip.querySelector(".slip-meta");
    if (mode === "hint") {
      slip.classList.remove("away", "captioning");
      k.textContent = slipDefault.kicker;
      t.textContent = slipDefault.title;
      m.textContent = slipDefault.meta;
    } else if (mode === "caption") {
      slip.classList.remove("away");
      slip.classList.add("captioning");
      k.textContent = beat.kicker || "";
      t.textContent = beat.body || "";
      m.textContent = beat.source || "";
    } else {
      slip.classList.add("away");
    }
  }

  function hideDocImmediate() {
    docLayer.classList.add("away");
    docLayer.classList.remove("bursting");
    docLayer.style.transition = "none";
    docLayer.style.opacity = "0";
    docLayer.style.visibility = "hidden";
    docLayer.style.transform = "";
    void docLayer.offsetWidth;
    docLayer.style.transition = "";
  }
  function showDoc(opacity) {
    docLayer.classList.remove("away");
    docLayer.style.transition = "none";
    docLayer.style.visibility = "visible";
    docLayer.style.opacity = String(opacity == null ? 1 : opacity);
    void docLayer.offsetWidth;
    docLayer.style.transition = "";
  }
  function updateDoc(t, beat) {
    const id = beat.id;
    if (id === "ordinary") {
      setDocPhase("idle");
      docLayer.classList.remove("bursting");
      docLayer.style.transform = "";
      showDoc(1);
      setSlip(started ? "away" : "hint", beat);
      if (started && t > 8) {
        caret.style.display = "block";
        placeCaretOn(vacancies[0], false);
      }
      if (started && t > 12) frameEl($("#orgchart"));
    } else if (id === "rewrite") {
      const u = (t - beat.start) / beat.dur;
      setDocPhase(u > 0.12 ? "edit" : "idle");
      showDoc(1);
      setSlip("caption", beat);
      if (u > 0.2) frameEl($("#orgchart"));
      if (u > 0.55) docLayer.classList.add("bursting");
      else docLayer.classList.remove("bursting");
      if (u > 0.15) placeCaretOn(headcount, true);
    } else if (id === "rise") {
      const u = (t - beat.start) / beat.dur;
      setSlip("away", beat);
      const fadeU = smooth((u - 0.12) / 0.38);
      if (fadeU >= 1) {
        hideDocImmediate();
      } else {
        docLayer.classList.add("bursting");
        docLayer.classList.remove("away");
        docLayer.style.visibility = "visible";
        const tilt = smooth(Math.min(1, u / 0.45));
        docLayer.style.transform = "perspective(1400px) rotateX(" + (tilt * 62) + "deg) translateY(" + (tilt * 18) + "vh) scale(" + (1 - tilt * 0.35) + ")";
        docLayer.style.opacity = String(1 - fadeU);
      }
    } else if (id === "ending") {
      const u = (t - beat.start) / beat.dur;
      setSlip("away", beat);
      if (u > 0.55) {
        setDocPhase("ending");
        docLayer.classList.remove("bursting");
        docLayer.style.transform = "";
        showDoc(smooth((u - 0.55) / 0.25));
      } else {
        hideDocImmediate();
      }
    } else {
      setSlip("away", beat);
      hideDocImmediate();
    }
  }

  /* ---------- overlay (3D beats only; never on the ordinary document) ---------- */
  function fillOverlay(beat, local) {
    overlay.className = "";
    const docish = beat.id === "ordinary" || beat.id === "rewrite" || (beat.id === "ending" && local > 0.55);
    if (docish) overlay.classList.add("plain");
    if (beat.id === "ending" && local <= 0.55) overlay.classList.add("end");
    if (beat.figs && beat.figs.length) overlay.classList.add("has-figs");
    if (beat.id === "tempo") overlay.classList.add("clocks");
    if (beat.id === "rules") overlay.classList.add("rules");
    if (beat.id === "hiring") overlay.classList.add("hiring");

    const card = overlay.querySelector(".date-card");
    const kicker = overlay.querySelector(".kicker");
    const title = overlay.querySelector(".title");
    const subEl = overlay.querySelector(".sub");
    const body = overlay.querySelector(".body");
    const quote = overlay.querySelector(".quote");
    const figs = overlay.querySelector(".figs");
    const qs = overlay.querySelector(".qs");
    const note = overlay.querySelector(".note");
    const source = overlay.querySelector(".source");

    if (beat.dateCard) { card.hidden = false; card.textContent = beat.dateCard; }
    else { card.hidden = true; card.textContent = ""; }

    kicker.textContent = beat.kicker || "";
    title.textContent = beat.title || "";
    subEl.textContent = beat.sub || "";
    body.textContent = beat.body || "";

    if (beat.quote) { quote.hidden = false; quote.textContent = beat.quote; }
    else { quote.hidden = true; quote.textContent = ""; }

    if (beat.figs && beat.figs.length) {
      figs.hidden = false;
      figs.innerHTML = beat.figs.map((f) => "<div><b>" + f.n + "</b><span>" + f.l + "</span></div>").join("");
    } else { figs.hidden = true; figs.innerHTML = ""; }

    if (beat.questions && !(beat.id === "ending" && local > 0.55)) {
      qs.hidden = false;
      qs.innerHTML = beat.questions.map((q) => "<li>" + q + "</li>").join("");
    } else { qs.hidden = true; qs.innerHTML = ""; }

    if (beat.rules) {
      const n = Math.min(beat.rules.length, 1 + Math.floor(local * beat.rules.length));
      body.textContent = beat.body || "";
      quote.hidden = false;
      quote.textContent = beat.rules[Math.max(0, n - 1)];
      note.textContent = (beat.note || "") + "（" + n + " / " + beat.rules.length + "）";
    } else {
      note.textContent = beat.note || "";
    }
    source.textContent = beat.source || "";

    subEl.style.display = beat.sub ? "" : "none";
    body.style.display = beat.body ? "" : "none";
    kicker.style.display = beat.kicker ? "" : "none";
    title.style.display = beat.title ? "" : "none";
    note.style.display = (note.textContent) ? "" : "none";
    source.style.display = beat.source ? "" : "none";

    overlayToken++;
    overlay.classList.remove("show");
    const tok = overlayToken;
    requestAnimationFrame(() => {
      if (tok === overlayToken) overlay.classList.add("show");
    });
  }

  function updateOverlay(t, beat, idx) {
    const local = (t - beat.start) / Math.max(0.001, beat.dur);
    let key = beat.id;
    if (beat.rules) key += ":" + Math.min(beat.rules.length, 1 + Math.floor(local * beat.rules.length));
    if (beat.id === "ending") key += local > 0.55 ? ":doc" : ":pull";
    if (key !== lastOverlayKey) {
      lastOverlayKey = key;
      fillOverlay(beat, local);
    }
    hudBeat.textContent = (idx + 1) + " / " + beats.length;
    bar.style.width = (t / TOTAL * 100) + "%";
  }

  /* ---------- camera ---------- */
  const tmpP = [0, 0, 0], tmpL = [0, 0, 0];
  const look = new THREE.Vector3();

  function isNarrow() {
    return camera && camera.aspect > 0 && camera.aspect < 0.72;
  }
  function resolveCam(beat, which) {
    const narrow = isNarrow();
    if (which === "end") {
      if (narrow && beat.camPhoneEnd) return beat.camPhoneEnd;
      if (narrow && beat.camPhone) return beat.camPhone;
      return beat.camEnd || beat.cam;
    }
    if (narrow && beat.camPhone) return beat.camPhone;
    return beat.cam;
  }
  function applyCam(pos, lookAt, fov) {
    if (!camera) return;
    camera.position.set(pos[0], pos[1], pos[2]);
    look.set(lookAt[0], lookAt[1], lookAt[2]);
    camera.lookAt(look);
    if (Math.abs(camera.fov - fov) > 0.01) {
      camera.fov = fov;
      camera.updateProjectionMatrix();
    }
  }
  function lerpCam(a, b, u) {
    lerpVec(tmpP, a.pos, b.pos, u);
    lerpVec(tmpL, a.look, b.look, u);
    applyCam(tmpP, tmpL, lerp(a.fov, b.fov, u));
  }
  function updateCamera(t, idx, dt) {
    if (!camera) return;
    if (camTween) {
      camTween.age += dt;
      let u = smooth(camTween.age / camTween.dur);
      if (camTween.mid) {
        if (u < 0.5) lerpCam(camTween.from, camTween.mid, smooth(u / 0.5));
        else lerpCam(camTween.mid, camTween.to, smooth((u - 0.5) / 0.5));
      } else {
        lerpCam(camTween.from, camTween.to, u);
      }
      if (camTween.age / camTween.dur >= 1) camTween = null;
      return;
    }
    const beat = beats[idx];
    const prev = idx > 0 ? beats[idx - 1] : null;
    const startCam = resolveCam(beat, "start");
    const endCam = resolveCam(beat, "end");
    const prevCam = prev ? resolveCam(prev, "end") : startCam;
    const portal = prev && prev.via ? prev.via : null;
    const tIn = t - beat.start;
    const trans = Math.min(5.4, beat.dur * 0.4);
    if (idx > 0 && tIn < trans) {
      const u = smooth(tIn / trans);
      if (portal) {
        if (u < 0.5) lerpCam(prevCam, portal, smooth(u / 0.5));
        else lerpCam(portal, startCam, smooth((u - 0.5) / 0.5));
      } else {
        lerpCam(prevCam, startCam, u);
      }
      return;
    }
    const u2 = beat.camEnd ? smooth((tIn - trans) / Math.max(0.05, beat.dur - trans)) : 1;
    lerpCam(startCam, endCam, u2);
  }
  function tweenToBeat(i, dur) {
    const b = beats[i];
    const prev = i > 0 ? beats[i - 1] : null;
    camTween = {
      age: 0,
      dur: dur || 1.45,
      from: { pos: [camera.position.x, camera.position.y, camera.position.z], look: [look.x, look.y, look.z], fov: camera.fov },
      mid: prev && prev.via ? prev.via : null,
      to: (function () { const c = resolveCam(b, "start"); return { pos: c.pos.slice(), look: c.look.slice(), fov: c.fov }; })()
    };
  }

  /* ---------- audio ---------- */
  function makeAudio() {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return null;
    const ctx = new Ctx();
    const master = ctx.createGain();
    master.gain.value = 0;
    master.connect(ctx.destination);
    [110, 164.81].forEach((freq, i) => {
      const o = ctx.createOscillator();
      o.type = "sine";
      o.frequency.value = freq;
      const g = ctx.createGain();
      g.gain.value = i === 0 ? 0.05 : 0.03;
      const f = ctx.createBiquadFilter();
      f.type = "lowpass";
      f.frequency.value = 400;
      o.connect(f); f.connect(g); g.connect(master);
      o.start();
    });
    const scale = [146.83, 174.61, 196.00, 220.00, 261.63, 293.66];
    let nextNote = 0;
    function tickNotes() {
      if (ctx.state !== "running" || muted) return;
      const now = ctx.currentTime;
      if (now < nextNote) return;
      nextNote = now + 2.4 + Math.random() * 2.8;
      const freq = scale[(Math.random() * scale.length) | 0];
      const o = ctx.createOscillator();
      o.type = "sine";
      o.frequency.value = freq;
      const o2 = ctx.createOscillator();
      o2.type = "sine";
      o2.frequency.value = freq * 2.003;
      const g = ctx.createGain();
      g.gain.setValueAtTime(0, now);
      g.gain.linearRampToValueAtTime(0.045, now + 0.04);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 2.4);
      const f = ctx.createBiquadFilter();
      f.type = "lowpass";
      f.frequency.value = 1200;
      o.connect(f); o2.connect(f); f.connect(g); g.connect(master);
      o.start(now); o2.start(now);
      o.stop(now + 2.5); o2.stop(now + 2.5);
    }
    return {
      ctx, master, tickNotes,
      setLevel(v) {
        const t = ctx.currentTime;
        master.gain.cancelScheduledValues(t);
        master.gain.linearRampToValueAtTime(v, t + 0.3);
      }
    };
  }
  function ensureAudio() {
    if (!audio) audio = makeAudio();
    if (audio && audio.ctx.state === "suspended") audio.ctx.resume();
  }
  function setMuted(v) {
    muted = v;
    if (!muted) ensureAudio();
    if (audio) audio.setLevel(muted ? 0 : 0.9);
    btnMute.classList.toggle("on", !muted);
    btnMute.textContent = muted ? "M 声音" : "M 静音";
  }

  /* ---------- navigation ---------- */
  function goTo(i, opts) {
    i = Math.max(0, Math.min(beats.length - 1, i));
    currentBeatIndex = i;
    time = beats[i].start + (opts && opts.offset || 0.01);
    lastOverlayKey = "";
    lastSlipKey = "";
    if (started && webglOk && camera && !(opts && opts.hard)) tweenToBeat(i, opts && opts.dur);
  }
  function next() {
    if (!started) { begin(); return; }
    goTo(Math.min(beats.length - 1, beatAt(time) + 1));
  }
  function prev() {
    if (!started) { begin(); return; }
    goTo(Math.max(0, beatAt(time) - 1));
  }
  function setAuto(v) {
    auto = v;
    btnAuto.classList.toggle("on", auto);
    btnAuto.textContent = auto ? "A 暂停" : "A 自动播放";
    if (auto) {
      started = true;
      setSlip("away", beats[beatAt(time)]);
      if (time >= TOTAL - 0.05) time = 0;
    }
  }
  function begin() {
    if (started) return;
    started = true;
    setSlip("away", beats[0]);
    hideHudSoon(0);
  }
  function toggleOutline(force) {
    const open = force == null ? !outline.classList.contains("open") : force;
    outline.classList.toggle("open", open);
  }
  function toggleFull() {
    if (!document.fullscreenElement) document.documentElement.requestFullscreen().catch(() => {});
    else document.exitFullscreen().catch(() => {});
  }

  /* ---------- renderer ---------- */
  function initGL() {
    const canvas = $("#c");
    try {
      renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: "high-performance", alpha: false });
    } catch (e) {
      webglOk = false;
      return;
    }
    if (!renderer.getContext()) { webglOk = false; return; }
    const narrow = window.innerWidth < 800;
    renderer.setPixelRatio(Math.min(narrow ? 1.4 : 1.75, window.devicePixelRatio || 1));
    renderer.setSize(window.innerWidth, window.innerHeight);
    if (THREE.ACESFilmicToneMapping) {
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.18;
    }
    if (renderer.outputColorSpace !== undefined && THREE.SRGBColorSpace) {
      renderer.outputColorSpace = THREE.SRGBColorSpace;
    } else if (THREE.sRGBEncoding) {
      renderer.outputEncoding = THREE.sRGBEncoding;
    }
    if (renderer.shadowMap) {
      renderer.shadowMap.enabled = true;
      renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    }
    scene = new THREE.Scene();
    camera = new THREE.PerspectiveCamera(42, window.innerWidth / window.innerHeight, 0.12, 2000);
    camera.position.set(0.6, 1.42, 3.15);
    habitat = buildHabitat(scene, renderer);
    look.set(0, 1.08, 0.1);
    camera.lookAt(look);
  }

  function viewportSize() {
    const vv = window.visualViewport;
    if (vv && vv.width && vv.height) return { w: Math.round(vv.width), h: Math.round(vv.height) };
    return { w: window.innerWidth, h: window.innerHeight };
  }
  function onResize() {
    fitPage();
    if (!renderer || !camera) return;
    const { w, h } = viewportSize();
    const narrow = w < 800;
    renderer.setPixelRatio(Math.min(narrow ? 1.4 : 1.75, window.devicePixelRatio || 1));
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  }

  function showFallback() {
    const fb = $("#fallback");
    fb.classList.add("show");
    const box = $("#fallback-copy");
    box.innerHTML = beats.map((b) => {
      let h = "<section style='margin:36px 0'>";
      if (b.dateCard) h += "<p>" + b.dateCard + "</p>";
      if (b.kicker) h += "<p style='color:#c4a36a'>" + b.kicker + "</p>";
      if (b.title) h += "<h2 style='font-family:\"Noto Serif SC\",serif'>" + b.title.replace(/\n/g, " ") + "</h2>";
      if (b.sub) h += "<p><i>" + b.sub + "</i></p>";
      if (b.body) h += "<p>" + b.body + "</p>";
      if (b.quote) h += "<blockquote>" + b.quote + "</blockquote>";
      if (b.figs) h += b.figs.map((f) => "<p><b>" + f.n + "</b> — " + f.l + "</p>").join("");
      if (b.rules) h += "<ol>" + b.rules.map((r) => "<li>" + r + "</li>").join("") + "</ol>";
      if (b.questions) h += "<ol>" + b.questions.map((r) => "<li>" + r + "</li>").join("") + "</ol>";
      if (b.note) h += "<p>" + b.note + "</p>";
      if (b.source) h += "<p style='color:#b3a896'>" + b.source + "</p>";
      return h + "</section>";
    }).join("");
  }

  /* ---------- loop ---------- */
  function frame(ts) {
    requestAnimationFrame(frame);
    const dt = lastTs ? Math.min(0.066, (ts - lastTs) / 1000) : 0.016;
    lastTs = ts;
    if (auto && started) {
      time += dt;
      if (time >= TOTAL) { time = TOTAL - 0.01; setAuto(false); }
    }
    const idx = beatAt(time);
    currentBeatIndex = idx;
    const beat = beats[idx];
    updateDoc(time, beat);
    updateOverlay(time, beat, idx);
    if (webglOk && renderer) {
      updateCamera(time, idx, dt);
      if (habitat) {
        habitat.update(time, beat);
        if (habitat.exposure && Math.abs(renderer.toneMappingExposure - habitat.exposure) > 0.01) {
          renderer.toneMappingExposure = habitat.exposure;
        }
      }
      renderer.render(scene, camera);
    }
    if (audio && !muted) audio.tickNotes();
  }

  /* ---------- HUD ---------- */
  let hudTimer = 0;
  function showHud(ms) {
    if (!started) return;
    hud.classList.add("show");
    clearTimeout(hudTimer);
    hudTimer = setTimeout(() => hud.classList.remove("show"), ms == null ? 2200 : ms);
  }
  function showHudEvenAuto(ms) {
    showHud(ms == null ? 2800 : ms);
  }
  function hideHudSoon(ms) {
    clearTimeout(hudTimer);
    hudTimer = setTimeout(() => hud.classList.remove("show"), ms || 0);
  }

  /* ---------- input ---------- */
  function onKey(e) {
    const tag = (e.target && e.target.tagName) || "";
    if (tag === "INPUT" || tag === "TEXTAREA") return;
    if (e.key === "ArrowRight" || e.key === "PageDown" || e.key === " ") {
      e.preventDefault(); begin(); if (auto) setAuto(false); next();
    } else if (e.key === "ArrowLeft" || e.key === "PageUp") {
      e.preventDefault(); begin(); if (auto) setAuto(false); prev();
    } else if (e.key === "a" || e.key === "A") {
      begin(); setAuto(!auto); showHudEvenAuto(2800);
    } else if (e.key === "f" || e.key === "F") {
      toggleFull(); showHudEvenAuto(2800);
    } else if (e.key === "m" || e.key === "M") {
      setMuted(!muted); showHudEvenAuto(2800);
    } else if (e.key === "o" || e.key === "O") {
      toggleOutline(); showHudEvenAuto(2800);
    } else if (e.key === "Escape") {
      if (outline.classList.contains("open")) toggleOutline(false);
      else if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
      showHudEvenAuto(2800);
    } else if (e.key === "Home") {
      begin(); goTo(0);
    } else if (e.key === "End") {
      begin(); goTo(beats.length - 1);
    }
  }

  document.addEventListener("keydown", onKey);
  document.addEventListener("click", (e) => {
    if (e.target.closest("#outline") || e.target.closest("#hud") || e.target.closest("#desk-slip")) return;
    if (outline.classList.contains("open")) return;
    if (!started) { begin(); return; }
    if (auto) setAuto(false);
    next();
  });
  slip.addEventListener("click", (e) => {
    e.stopPropagation();
    if (!started) { begin(); return; }
    if (slip.classList.contains("captioning")) {
      if (auto) setAuto(false);
      next();
    }
  });
  hud.addEventListener("click", (e) => {
    const btn = e.target.closest("button");
    if (!btn) return;
    const act = btn.getAttribute("data-act");
    if (act === "prev") { begin(); if (auto) setAuto(false); prev(); }
    if (act === "next") { begin(); if (auto) setAuto(false); next(); }
    if (act === "auto") { begin(); setAuto(!auto); }
    if (act === "full") toggleFull();
    if (act === "mute") setMuted(!muted);
    if (act === "outline") toggleOutline();
  });
  outline.addEventListener("click", (e) => {
    if (e.target.hasAttribute("data-close-outline") || e.target === outline) toggleOutline(false);
  });

  window.addEventListener("mousemove", () => { if (started) showHud(); });
  /* bottom edge tap shows HUD on touch without advancing */
  document.addEventListener("touchstart", (e) => {
    if (!started) return;
    const y = e.touches[0] ? e.touches[0].clientY : 0;
    if (y > window.innerHeight - 56) {
      e.preventDefault();
      showHudEvenAuto(3200);
    }
  }, { passive: false });

  window.addEventListener("resize", onResize);
  if (window.visualViewport) window.visualViewport.addEventListener("resize", onResize);

  /* ---------- boot ---------- */
  function boot() {
    if (typeof THREE === "undefined") {
      webglOk = false;
      showFallback();
    } else {
      initGL();
      if (!webglOk) showFallback();
    }
    fitPage();
    updateDoc(0, beats[0]);
    updateOverlay(0, beats[0], 0);
    requestAnimationFrame(frame);
    requestAnimationFrame(fitPage);
    setTimeout(fitPage, 80);
  }

  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(boot);
  } else {
    boot();
  }

  window.TALK = {
    seek(t) {
      begin();
      auto = false;
      setAuto(false);
      time = clampTime(t);
      lastOverlayKey = "";
      lastSlipKey = "";
      camTween = null;
      const i = beatAt(time);
      currentBeatIndex = i;
      updateDoc(time, beats[i]);
      updateOverlay(time, beats[i], i);
    },
    goTo, next, prev, setAuto, beats, total: TOTAL,
    get time() { return time; },
    get beat() { return beats[beatAt(time)]; },
    get index() { return beatAt(time); },
    fitPage
  };
})();
