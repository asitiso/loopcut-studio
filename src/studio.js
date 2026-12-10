(() => {
  "use strict";
  const $ = (s) => document.querySelector(s),
    $$ = (s) => Array.from(document.querySelectorAll(s));
  const A = StudioArt,
    key = "loopcut.studio.project.v1",
    maxScenes = 6;
  const iconPaths = {
    library: '<rect x="3" y="4" width="5" height="16" rx="1"/><path d="M11 4v16m3-15 4-1 3 15-4 1z"/>',
    grid: '<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>',
    photo:
      '<rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="9" cy="9" r="1.4"/><path d="m4 17 5-4 3 2 4-5 5 6"/>',
    music:
      '<path d="M9 18V6l11-2v12M9 9l11-2"/><ellipse cx="6" cy="18" rx="3" ry="2"/><ellipse cx="17" cy="16" rx="3" ry="2"/>',
    cloud: '<path d="M6 18a4.5 4.5 0 0 1-.5-9A6 6 0 0 1 17 8a5 5 0 0 1 1 10"/><path d="m9 15 2 2 4-4"/>',
    undo: '<path d="M9 5 4 10l5 5m-5-5h10a6 6 0 0 1 6 6v2"/>',
    redo: '<path d="m15 5 5 5-5 5m5-5H10a6 6 0 0 0-6 6v2"/>',
    export: '<path d="M12 15V3m-4 4 4-4 4 4M4 14v5a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-5"/>',
    chevron: '<path d="m6 9 6 6 6-6"/>',
    chevronRight: '<path d="m9 5 7 7-7 7"/>',
    arrowUpRight: '<path d="M6 18 18 6M8 6h10v10"/>',
    spark:
      '<path d="m12 3 2.2 6.8L21 12l-6.8 2.2L12 21l-2.2-6.8L3 12l6.8-2.2z"/><path d="m19 2 .8 2.2L22 5l-2.2.8L19 8l-.8-2.2L16 5l2.2-.8z" fill="currentColor" stroke="none"/>',
    folder: '<path d="M3 7V5h6l3 3h9v11a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1z"/>',
    canvas:
      '<path d="M8 3H4v4m12-4h4v4M4 17v4h4m12-4v4h-4"/><rect x="7" y="7" width="10" height="10" rx="1"/>',
    ratio: '<rect x="2.5" y="5.5" width="19" height="13" rx="1.5"/>',
    expand: '<path d="M4 9V4h5m6 0h5v5m0 6v5h-5M4 15v5h5"/>',
    prev: '<path d="M5 5v14m13-14L8 12l10 7z" fill="currentColor"/>',
    next: '<path d="M19 5v14M6 5l10 7-10 7z" fill="currentColor"/>',
    play: '<path d="M6 3.7 20 12 6 20.3z" fill="currentColor" stroke="none"/>',
    pause: '<path d="M7 4v16m10-16v16" stroke-width="4"/>',
    loop: '<path d="m16 3 4 4-4 4M4 12V9a2 2 0 0 1 2-2h14M8 21l-4-4 4-4m12-1v3a2 2 0 0 1-2 2H4"/>',
    volume: '<path d="m4 9 4 0 5-4v14l-5-4H4zM16 9a5 5 0 0 1 0 6m2-9a9 9 0 0 1 0 12"/>',
    mute: '<path d="m4 9 4 0 5-4v14l-5-4H4zm12 0 5 6m0-6-5 6"/>',
    timeline:
      '<rect x="3" y="5" width="10" height="5" rx="1"/><rect x="8" y="14" width="13" height="5" rx="1"/><path d="M3 14v5"/>',
    time: '<circle cx="12" cy="12" r="9"/><path d="M12 6v6l4 2"/>',
    film: '<rect x="2.5" y="5" width="19" height="14" rx="2"/><path d="M7 5v14M17 5v14M3 10h4m-4 4h4m10-4h4m-4 4h4"/>',
    sliders:
      '<path d="M4 6h9m4 0h3M4 12h3m4 0h9M4 18h10m4 0h2"/><circle cx="15" cy="6" r="2"/><circle cx="9" cy="12" r="2"/><circle cx="16" cy="18" r="2"/>',
    type: '<path d="M3 7V4h14v3M10 4v15m-4 0h8m2-7h6m-3 0v8"/>',
    palette:
      '<path d="M20 13c-2 0-4-1-5 1s2 3 1 5c-1 2-4 2-6 1A9 9 0 1 1 21 9c1 2 0 4-1 4z"/><circle cx="7" cy="10" r=".8"/><circle cx="10" cy="6.5" r=".8"/><circle cx="15" cy="6.5" r=".8"/>',
    motion: '<path d="M2 8h6m-7 5h5m-3 5h5m2-13 10 7-10 7z"/>',
    layers: '<path d="m3 8 9-5 9 5-9 5zm0 4 9 5 9-5m-18 5 9 5 9-5"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    check: '<path d="m5 12 4.5 4.5L19 7"/>',
    keyboard:
      '<rect x="2" y="5" width="20" height="14" rx="2"/><path d="M6 9h1m3 0h1m3 0h1m3 0h1M6 12h1m3 0h1m3 0h1m3 0h1M8 15h8"/>',
    close: '<path d="m6 6 12 12m0-12L6 18"/>',
    no: '<circle cx="12" cy="12" r="9"/><path d="M6 18 18 6"/>',
    download: '<path d="M12 3v12m-5-5 5 5 5-5M4 17v3h16v-3"/>',
  };
  function icons(root = document) {
    root.querySelectorAll("i[data-icon]").forEach((el) => {
      el.innerHTML =
        '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" aria-hidden="true" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round">' +
        (iconPaths[el.dataset.icon] || "") +
        "</svg>";
    });
  }
  const icon = (name) => '<i data-icon="' + name + '"></i>';
  function iconButton(el, name, label) {
    el.innerHTML = icon(name);
    el.setAttribute("aria-label", label);
    el.title = label;
    icons(el);
  }
  const tracks = [
    ["none", "오디오 없음", "무음 영상"],
    ["current", "Electric Current", "120 BPM · 일렉트로닉"],
    ["drift", "Slow Drift", "80 BPM · 앰비언트"],
    ["steps", "Soft Steps", "96 BPM · 미니멀 비트"],
  ];
  let p = A.fresh(),
    time = 0,
    index = 0,
    playing = false,
    looping = true,
    muted = false,
    tab = "templates",
    filter = "전체",
    raf = 0,
    origin = 0;
  let past = [],
    future = [],
    lastGroup = "",
    editAt = 0,
    saveTimer = 0,
    clipTimer = 0,
    audio = null,
    audioId = "",
    toastTimer = 0,
    exporting = false;
  function valid(v) {
    if (
      !v ||
      v.version !== 1 ||
      !A.templates.some((t) => t.id === v.template) ||
      !Array.isArray(v.scenes) ||
      v.scenes.length < 1 ||
      v.scenes.length > maxScenes
    )
      throw Error("Loopcut 프로젝트 형식을 확인해 주세요.");
    const q = A.fresh(v.template);
    if (v.customAudio) {
      if (
        typeof v.customAudio !== "string" ||
        v.customAudio.length > 540000 ||
        !/^data:audio\/mp4;base64,[a-zA-Z0-9+/=]+$/.test(v.customAudio)
      )
        throw Error("내 오디오 데이터가 올바르지 않습니다.");
      q.customAudio = v.customAudio;
      q.audioName = String(v.audioName || "내 오디오").slice(0, 100);
      if (v.track === "custom") q.track = "custom";
    }
    for (const [k, opts] of Object.entries({
      ratio: ["16:9", "9:16", "1:1"],
      font: ["display", "sans", "serif"],
      motion: ["turn", "float", "pulse", "fast"],
      track: tracks.map((t) => t[0]),
    })) {
      if (opts.includes(v[k])) q[k] = v[k];
    }
    if (typeof v.name === "string") q.name = v.name.trim().slice(0, 50) || q.name;
    if (typeof v.brand === "string") q.brand = v.brand.slice(0, 30);
    if (typeof v.showFrame === "boolean") q.showFrame = v.showFrame;
    if (v.logo === "") q.logo = "";
    if (v.logo) {
      if (
        typeof v.logo !== "string" ||
        v.logo.length > 190000 ||
        !/^data:image\/(png|webp|jpeg);base64,[A-Za-z0-9+/=]+$/.test(v.logo)
      )
        throw Error("브랜드 로고 데이터가 올바르지 않습니다.");
      q.logo = v.logo;
    }
    if (["tl", "tr", "bl", "br"].includes(v.logoCorner)) q.logoCorner = v.logoCorner;
    if (Number.isFinite(v.logoSize)) q.logoSize = Math.min(28, Math.max(8, v.logoSize));
    if (/^#[0-9a-f]{6}$/i.test(v.accent)) q.accent = v.accent;
    if (Number.isFinite(v.strength)) q.strength = Math.max(0, Math.min(150, v.strength));
    if (Number.isFinite(v.typeSize)) q.typeSize = Math.max(65, Math.min(135, v.typeSize));
    if (
      typeof v.image === "string" &&
      v.image.length < 2400000 &&
      /^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/.test(v.image)
    )
      q.image = v.image;
    q.scenes = v.scenes.map((s) => {
      if (
        !s ||
        !Number.isInteger(s.duration) ||
        s.duration < 1 ||
        typeof s.title !== "string" ||
        typeof s.caption !== "string"
      )
        throw Error("장면 정보가 올바르지 않습니다.");
      const scene = { duration: s.duration, title: s.title.slice(0, 100), caption: s.caption.slice(0, 65) };
      if (s.photo) {
        if (
          typeof s.photo !== "string" ||
          s.photo.length > 320000 ||
          !/^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/.test(s.photo)
        )
          throw Error("장면 사진 파일이 올바르지 않습니다.");
        scene.photo = s.photo;
      }
      for (const [k, allowed] of Object.entries({
        transition: ["cut", "fade", "slide", "wipe"],
        entrance: ["default", "rise", "pop", "type", "count"],
        focus: ["center", "left", "right", "top", "bottom"],
        camera: ["still", "in", "out"],
        ink: ["", "#ffffff", "#171819"],
      })) {
        if (allowed.includes(s[k])) scene[k] = s[k];
      }
      if (typeof s.graphic === "boolean") scene.graphic = s.graphic;
      if (Number.isFinite(s.tint)) scene.tint = Math.max(0, Math.min(85, s.tint));
      if (Number.isFinite(s.placement?.x) && Number.isFinite(s.placement?.y))
        scene.placement = {
          x: Math.max(0, Math.min(1, s.placement.x)),
          y: Math.max(0, Math.min(1, s.placement.y)),
        };
      return scene;
    });
    if (q.scenes.reduce((n, s) => n + s.duration, 0) !== 15) throw Error("장면 길이의 합은 15초여야 합니다.");
    return q;
  }
  let loadNotice = "",
    cachedDraft = "",
    recovery;
  let active = null,
    initialized = false,
    dirty = "",
    queued = "",
    pending = Promise.resolve(true),
    switching = false,
    journalRaw = "";
  const shelf = window.StudioStorage;
  try {
    cachedDraft = localStorage.getItem(key) || "";
    if (cachedDraft) {
      const file = JSON.parse(cachedDraft);
      p = valid(file);
      recovery = file._recovery;
    }
  } catch {
    loadNotice = "저장한 작업을 불러올 수 없어 기본 템플릿을 열었습니다.";
  }
  const startAt = (i) => p.scenes.slice(0, i).reduce((n, s) => n + s.duration, 0);
  const format = (n) =>
    "00:" + Math.floor(n).toString().padStart(2, "0") + "." + Math.floor((n % 1) * 10 + 0.0001);
  function toast(text) {
    const notice = $("#toast"),
      modal = $("#modal");
    (modal.open ? modal : document.body).append(notice);
    notice.textContent = text;
    notice.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => $("#toast").classList.remove("show"), 2800);
  }
  function saved(text) {
    $("#saved span").textContent = text;
    $("#saved").title = text;
  }
  function save() {
    clearTimeout(saveTimer);
    if (!initialized || !dirty || queued === dirty) return pending;
    if (!active) {
      try {
        localStorage.setItem(key, JSON.stringify(p));
        dirty = "";
        saved("저장됨");
        return Promise.resolve(true);
      } catch {
        saved("파일 저장 필요");
        return Promise.resolve(false);
      }
    }
    const token = dirty,
      project = snapshot();
    queued = token;
    pending = pending.then(async () => {
      try {
        const r = await shelf.write(active, project, token);
        if (r.id !== active.id) toast("다른 창의 변경을 보존하고 이 작업을 새 사본으로 저장했습니다.");
        active = { id: r.id, rev: r.rev };
        if (dirty === token) {
          dirty = "";
          saved("저장됨");
          if (journalRaw) {
            try {
              if (localStorage.getItem(key) === journalRaw) localStorage.removeItem(key);
            } catch {}
            journalRaw = "";
          }
        }
        return true;
      } catch {
        if (queued === token) queued = "";
        saved("파일 저장 필요");
        toast("브라우저 저장 공간을 확인하거나 프로젝트 파일을 저장해 주세요.");
        return false;
      }
    });
    return pending;
  }
  function laterSave() {
    dirty = shelf.uid();
    saved("저장 중");
    clearTimeout(saveTimer);
    saveTimer = setTimeout(save, 320);
  }
  function history() {
    $("#undo").disabled = !past.length;
    $("#redo").disabled = !future.length;
  }
  // Scene edits replace placement objects. Snapshots can share the immutable image strings.
  function snapshot() {
    return { ...p, scenes: p.scenes.map((s) => ({ ...s })) };
  }
  function equalFields(a, b, keys) {
    return keys.every((k) => Object.is(a[k], b[k]));
  }
  function change(fn, { group = "", full = false } = {}) {
    const before = snapshot();
    fn();
    if (
      equalFields(
        before,
        p,
        [...new Set([...Object.keys(before), ...Object.keys(p)])].filter((k) => k !== "scenes"),
      ) &&
      before.scenes.length === p.scenes.length &&
      p.scenes.every((s, i) =>
        equalFields(s, before.scenes[i], [...new Set([...Object.keys(s), ...Object.keys(before.scenes[i])])]),
      )
    ) {
      if (full) refresh();
      return;
    }
    if (!group || group !== lastGroup || Date.now() - editAt > 950) {
      past.push(before);
      if (past.length > 35) past.shift();
    }
    lastGroup = group;
    editAt = Date.now();
    future = [];
    history();
    laterSave();
    if (full) refresh();
    else {
      render();
      clearTimeout(clipTimer);
      clipTimer = setTimeout(drawClips, 170);
    }
  }
  function restore(from, to) {
    if (!from.length) return;
    stop();
    to.push(snapshot());
    p = from.pop();
    lastGroup = "";
    index = A.sceneAt(p, time).index;
    refresh();
    laterSave();
  }
  function render() {
    if ($("#preview").width > 0) {
      const previewProject = drag?.position
        ? { ...p, scenes: p.scenes.map((s, i) => (i === index ? { ...s, placement: drag.position } : s)) }
        : p;
      titleBox = A.draw($("#preview"), previewProject, time);
      drawHandle();
    }
    $("#position").textContent = format(time);
    $("#cursor").style.left = (time / 15) * 100 + "%";
    $("#ruler").setAttribute("aria-valuenow", time.toFixed(1));
  }
  function fit() {
    const stage = $("#stage");
    if (!stage.clientWidth) return;
    const css = getComputedStyle(stage),
      w = stage.clientWidth - 2 * parseFloat(css.paddingLeft),
      h = stage.clientHeight - 2 * parseFloat(css.paddingTop);
    const [a, b] = p.ratio.split(":").map(Number),
      r = a / b,
      cw = Math.max(1, Math.min(w, h * r)),
      ch = cw / r;
    $("#artBox").style.width = cw + "px";
    $("#artBox").style.height = ch + "px";
    const px = Math.min(window.devicePixelRatio || 1, 1.7, 1250 / Math.max(cw, ch));
    $("#preview").width = Math.max(2, Math.round(cw * px));
    $("#preview").height = Math.max(2, Math.round(ch * px));
    render();
  }
  function previewImage(imgUrl) {
    const img = A.picture(imgUrl);
    if (img && !img.complete)
      img.addEventListener(
        "load",
        () => {
          render();
          drawClips();
        },
        { once: true },
      );
  }
  function selectTime(sec) {
    time = Math.max(0, Math.min(15, sec));
    const next = A.sceneAt(p, time).index;
    if (next !== index) {
      index = next;
      inspector();
      markClips();
    }
    render();
  }
  function seek(sec) {
    stop();
    selectTime(sec);
  }
  function go(i) {
    seek(startAt(Math.max(0, Math.min(p.scenes.length - 1, i))));
  }
  function syncAudio() {
    const uri = p.track === "custom" ? p.customAudio : window.LoopcutTracks?.[p.track];
    if (audioId !== uri) {
      if (audio) audio.pause();
      audioId = uri;
      audio = uri ? new Audio(uri) : null;
    }
    if (!audio) return;
    audio.muted = muted;
    if (playing) {
      audio.currentTime = Math.min(14.999, time);
      audio.play().catch(() => {});
    } else audio.pause();
  }
  function stop() {
    previewUntil = null;
    playing = false;
    cancelAnimationFrame(raf);
    if (audio) audio.pause();
    iconButton($("#play"), "play", "재생 (Space)");
    drawHandle();
  }
  function frame(now) {
    if (!playing) return;
    let t = (now - origin) / 1000;
    if (previewUntil !== null && t >= previewUntil) {
      selectTime(previewUntil);
      stop();
      render();
      return;
    }
    if (t >= 15) {
      if (!looping) {
        selectTime(15);
        stop();
        return;
      }
      t %= 15;
      origin = now - t * 1000;
      time = t;
      syncAudio();
    }
    selectTime(t);
    raf = requestAnimationFrame(frame);
  }
  function play() {
    if (playing) {
      stop();
      return;
    }
    if (time >= 15) selectTime(0);
    playing = true;
    origin = performance.now() - 1000 * time;
    syncAudio();
    iconButton($("#play"), "pause", "일시 정지 (Space)");
    raf = requestAnimationFrame(frame);
  }
  function markClips() {
    $$(".clip").forEach((c, i) => {
      c.classList.toggle("active", i === index);
      c.setAttribute("aria-pressed", String(i === index));
    });
  }
  function drawClips() {
    const root = $("#clips");
    root.replaceChildren();
    let at = 0;
    p.scenes.forEach((s, i) => {
      const b = document.createElement("button"),
        canvas = document.createElement("canvas");
      b.className = "clip";
      b.style.flex = s.duration + " 1 0%";
      b.title = i + 1 + "번 장면 · " + s.duration + "초 · " + s.title.replace(/\n/g, " ");
      b.setAttribute("aria-label", b.title);
      canvas.width = 300;
      canvas.height = 95;
      A.draw(canvas, p, at + 0.5, { mini: true });
      b.append(canvas);
      const label = document.createElement("span");
      label.innerHTML = '<b class="clip-number">' + String(i + 1).padStart(2, "0") + "</b>";
      const clipName = document.createElement("strong");
      clipName.textContent = s.title.replace(/\s+/g, " ").trim() || "빈 장면";
      label.append(clipName, document.createTextNode(s.duration + "초"));
      b.append(label);
      b.onclick = () => go(i);
      root.append(b);
      at += s.duration;
    });
    markClips();
    $("#sceneCount").textContent = p.scenes.length + "개 장면";
    $("#addScene").disabled = p.scenes.length >= maxScenes;
  }
  function audioRow() {
    const el = $("#audioTrack"),
      t = tracks.find((t) => t[0] === p.track);
    el.classList.toggle("has-track", p.track !== "none");
    el.innerHTML =
      p.track === "none"
        ? icon("plus") + "배경 음악 추가"
        : '<div class="waveform">' +
          Array.from(
            { length: 80 },
            (_, i) =>
              '<b style="height:' + (15 + Math.abs(Math.sin(i * 0.7) * Math.cos(i * 0.11)) * 85) + '%"></b>',
          ).join("") +
          "</div><span></span>";
    if (p.track !== "none") el.querySelector("span").textContent = "♫  " + (t?.[1] || p.audioName);
    icons(el);
  }
  function swatches() {
    const t = A.templates.find((t) => t.id === p.template),
      colors = [...new Set([t.accent, "#b298ff", "#ff9579", "#9edcff", "#f4c9e2", p.accent])];
    const root = $("#swatches");
    root.innerHTML = "";
    colors.forEach((color) => {
      const b = document.createElement("button");
      b.className = "swatch" + (color === p.accent ? " active" : "");
      b.style.setProperty("--swatch", color);
      b.title = color;
      b.setAttribute("aria-label", "포인트 컬러 " + color);
      b.setAttribute("aria-pressed", String(color === p.accent));
      b.innerHTML = color === p.accent ? icon("check") : "";
      b.onclick = () => {
        stop();
        change(() => (p.accent = color));
        swatches();
      };
      root.append(b);
    });
    const add = document.createElement("span");
    add.className = "custom-swatch";
    add.innerHTML = icon("plus") + '<input type="color" aria-label="사용자 지정 포인트 컬러">';
    add.querySelector("input").value = p.accent;
    add.querySelector("input").onchange = (e) => {
      stop();
      change(() => (p.accent = e.target.value));
      swatches();
    };
    root.append(add);
    icons(root);
  }
  function ranges() {
    for (const k of ["strength", "typeSize"]) {
      const el = $("#" + k);
      el.value = p[k];
      el.style.setProperty("--fill", (100 * (p[k] - el.min)) / (el.max - el.min) + "%");
      $("#" + k + "Out").textContent = p[k] + "%";
    }
  }
  function inspector() {
    $("#brandLine").value = p.brand;
    $("#showFrame").checked = p.showFrame;
    $("#brandLine").disabled = !p.showFrame;
    const s = p.scenes[index];
    updateSceneTools(s);
    $("#scenePill").textContent = "SCENE " + String(index + 1).padStart(2, "0");
    $("#headline").value = s.title;
    $("#caption").value = s.caption;
    $("#font").value = p.font;
    $("#motion").value = p.motion;
    ranges();
    swatches();
    const sel = $("#duration");
    sel.innerHTML = "";
    for (let i = 1; i <= 16 - p.scenes.length; i++) {
      if (p.scenes.length === 1 && i !== 15) continue;
      sel.add(new Option(i + "초", i));
    }
    sel.value = s.duration;
    $("#removeScene").disabled = p.scenes.length <= 1;
    $("#moveLeft").disabled = index === 0;
    $("#moveRight").disabled = index === p.scenes.length - 1;
  }
  function setPane(name) {
    $(".studio").dataset.pane = name;
    $$(".mobile-nav [data-pane]").forEach((b) => b.classList.toggle("active", b.dataset.pane === name));
    requestAnimationFrame(fit);
  }
  function templatePick(id) {
    if (p.template === id) return;
    stop();
    const old = A.fresh(p.template),
      fresh = A.fresh(id);
    change(
      () => {
        p.scenes.forEach((s, i) => {
          const oi = old.scenes.findIndex((item) => item.title === s.title);
          if (oi >= 0) s.title = fresh.scenes[oi].title;
          const ci = old.scenes.findIndex((item) => item.caption === s.caption);
          if (ci >= 0) s.caption = fresh.scenes[ci].caption;
        });
        if (p.name === old.name) p.name = fresh.name;
        p.template = id;
        p.accent = fresh.accent;
      },
      { full: true },
    );
    setPane("stage");
  }
  function library() {
    const root = $("#libContent");
    root.replaceChildren();
    $$("#libraryTabs button").forEach((b) => {
      b.classList.toggle("active", b.dataset.tab === tab);
      b.setAttribute("aria-pressed", String(b.dataset.tab === tab));
    });
    if (tab === "templates") {
      const filters = document.createElement("div");
      filters.className = "filter-row";
      ["전체", "추상", "타이포", "포스터"].forEach((f) => {
        const b = document.createElement("button");
        b.textContent = f;
        b.classList.toggle("active", filter === f);
        b.setAttribute("aria-pressed", String(f === filter));
        b.onclick = () => {
          filter = f;
          library();
        };
        filters.append(b);
      });
      root.append(filters);
      const list = document.createElement("div");
      list.className = "template-list";
      A.templates
        .filter((t) => filter === "전체" || t.category === filter)
        .forEach((t) => {
          const b = document.createElement("button");
          b.className = "template-card" + (p.template === t.id ? " selected" : "");
          b.title = t.name + " 적용";
          b.setAttribute("aria-pressed", String(p.template === t.id));
          b.innerHTML =
            '<span class="card-art"><canvas width="260" height="190"></canvas><span class="card-check">' +
            icon("check") +
            '</span></span><span class="card-name">' +
            t.name +
            '</span><span class="card-type">' +
            t.tag +
            "</span>";
          A.draw(b.querySelector("canvas"), A.fresh(t.id), 0.3, { mini: true });
          b.onclick = () => templatePick(t.id);
          list.append(b);
        });
      root.append(list);
    } else if (tab === "media") {
      root.innerHTML =
        '<h3 class="lib-heading">배경 이미지</h3><p class="lib-note">개별 사진이 없는 장면에 공통 배경을 적용합니다.</p><button class="media-drop">' +
        icon("photo") +
        "이미지 선택<small>JPG · PNG · WebP</small></button>";
      root.querySelector(".media-drop").onclick = () => $("#uploadImage").click();
      if (p.image) {
        const im = document.createElement("img");
        im.className = "uploaded";
        im.alt = "사용 중인 배경 이미지";
        im.src = p.image;
        root.append(im);
        const b = document.createElement("button");
        b.className = "link-action";
        b.textContent = "배경 이미지 제거";
        b.onclick = () => change(() => (p.image = ""), { full: true });
        root.append(b);
      }
    } else {
      root.innerHTML =
        '<h3 class="lib-heading">배경 음악</h3><p class="lib-note">트랙을 선택하고 재생해 보세요. 선택한 음악은 영상에도 함께 저장됩니다.</p>';
      const audioUpload = document.createElement("button");
      audioUpload.className = "media-drop audio-import";
      audioUpload.innerHTML = icon("music") + "내 오디오 가져오기";
      audioUpload.onclick = () => {
        stop();
        $("#audioFile").click();
      };
      root.append(audioUpload);
      const choices = p.customAudio ? [...tracks, ["custom", p.audioName, "선택한 15초 구간"]] : tracks;
      choices.forEach(([id, name, desc]) => {
        const b = document.createElement("button");
        b.className = "audio-choice" + (p.track === id ? " active" : "");
        b.innerHTML =
          '<span class="cover">' +
          icon(id === "none" ? "no" : "music") +
          "</span><span><strong></strong><small>" +
          desc +
          "</small></span>" +
          (p.track === id ? icon("check") : "");
        b.querySelector("strong").textContent = name;
        b.onclick = () => {
          change(() => (p.track = id));
          audioRow();
          syncAudio();
          library();
        };
        root.append(b);
      });
      if (innerWidth <= 850) {
        const b = document.createElement("button");
        b.className = "link-action";
        b.textContent = "캔버스에서 재생";
        b.onclick = () => {
          setPane("stage");
          if (!playing) play();
        };
        root.append(b);
      }
    }
    icons(root);
  }
  function refresh() {
    index = A.sceneAt(p, time).index;
    $("#projectName").textContent = p.name;
    $("#ratio").value = p.ratio;
    $("#spec").textContent = p.ratio + "   /   15 SEC   /   30 FPS";
    library();
    inspector();
    drawClips();
    audioRow();
    history();
    syncAudio();
    A.imagesOf(p).forEach(previewImage);
    fit();
  }
  function openModal(title, html) {
    stop();
    const m = $("#modal");
    $("#modalTitle").textContent = title;
    $("#modalBody").innerHTML = html;
    icons(m);
    if (!m.open) m.showModal();
  }
  function closeModal() {
    if (!exporting && !switching) $("#modal").close();
  }
  function download(blob, filename) {
    const url = URL.createObjectURL(blob),
      a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.append(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 60000);
  }
  const safeName = (name) => name.replace(/[<>:"/\\|?*\x00-\x1f]/g, "_").trim() || "Loopcut";
  async function openWork(target) {
    if (switching) return;
    switching = true;
    const modal = $("#modal");
    modal.inert = true;
    try {
      stop();
      if (!(await save())) throw Error("현재 프로젝트를 먼저 파일로 저장해 주세요.");
      let next = target.project;
      if (!next) {
        const r = await shelf.getProject(target.id);
        if (!r) throw Error("프로젝트를 찾을 수 없습니다.");
        next = valid(r.project);
      }
      await Promise.all(A.imagesOf(next).map((src) => A.picture(src).decode()));
      if (active) {
        const r = await shelf.activate(target);
        active = { id: r.id, rev: r.rev };
        next = valid(r.project);
      } else if (!target.project) throw Error("이 브라우저에서는 보관함을 열 수 없습니다.");
      p = next;
      time = 0;
      index = 0;
      past = [];
      future = [];
      lastGroup = "";
      dirty = "";
      queued = "";
      saved("저장됨");
      refresh();
      modal.close();
      setPane("stage");
      if (!active) {
        laterSave();
        await save();
      }
      return true;
    } catch (err) {
      toast(err.message);
      return false;
    } finally {
      switching = false;
      modal.inert = false;
    }
  }
  async function displayProjects(root) {
    await save();
    if (!root.isConnected) return;
    const cards = await shelf.list("cards");
    if (!root.isConnected) return;
    root.replaceChildren();
    for (const card of cards.sort((a, b) => b.updated - a.updated)) {
      const current = card.id === active.id,
        row = document.createElement("article");
      row.className = "work-card" + (current ? " current" : "");
      row.dataset.work = card.id;
      row.innerHTML =
        '<button class="work-open"><img alt=""><span><strong></strong><small></small></span></button><div class="work-actions"><button data-copy>복제</button></div>';
      const main = row.querySelector(".work-open");
      main.querySelector("img").src = card.cover;
      main.querySelector("strong").textContent = card.name;
      main.querySelector("small").textContent = [current ? "편집 중" : "", card.ratio, card.count + "개 장면"]
        .filter(Boolean)
        .join(" · ");
      main.onclick = () => (current ? closeModal() : openWork({ id: card.id }));
      row.querySelector("[data-copy]").onclick = async () => {
        try {
          const r = await shelf.getProject(card.id);
          if (!r) throw Error("복제할 프로젝트가 없습니다.");
          const copy = valid(r.project);
          copy.name = copy.name.slice(0, 44) + " 사본";
          await openWork({ project: copy });
        } catch (err) {
          toast(err.message);
        }
      };
      if (!current) {
        const remove = document.createElement("button");
        remove.textContent = "삭제";
        remove.onclick = () => {
          const actions = row.querySelector(".work-actions");
          actions.replaceChildren();
          const yes = document.createElement("button"),
            no = document.createElement("button");
          yes.textContent = "삭제 확정";
          no.textContent = "취소";
          yes.onclick = async () => {
            try {
              await shelf.remove(card.id, card.rev);
              row.remove();
            } catch (err) {
              toast(err.message);
            }
          };
          no.onclick = () => displayProjects(root).catch((err) => toast(err.message));
          actions.append(yes, no);
        };
        row.querySelector(".work-actions").append(remove);
      }
      root.append(row);
    }
  }
  function fileMenu() {
    openModal(
      "내 프로젝트",
      (active
        ? '<div class="shelf-head"><span>이 브라우저에 자동 저장</span><button class="primary" id="newWork">새 프로젝트</button></div><div id="workList" class="work-list" aria-live="polite"></div>'
        : '<p class="modal-note">이 브라우저에서는 파일로 작업을 보관할 수 있습니다.</p>') +
        '<button class="file-action" id="saveFile">' +
        icon("download") +
        '<span><strong>프로젝트 파일 저장</strong><small>문구, 이미지, 음악 및 장면 설정 포함</small></span></button><button class="file-action" id="loadFile">' +
        icon("folder") +
        "<span><strong>프로젝트 열기</strong><small>.loopcut 파일 불러오기</small></span></button>",
    );
    $("#saveFile").onclick = () => {
      download(new Blob([JSON.stringify(p)], { type: "application/json" }), safeName(p.name) + ".loopcut");
      closeModal();
    };
    $("#loadFile").onclick = () => $("#uploadProject").click();
    if (active) {
      $("#newWork").onclick = () => {
        const next = A.fresh();
        next.name = "새 프로젝트";
        openWork({ project: next });
      };
      displayProjects($("#workList")).catch(() => toast("프로젝트 목록을 읽을 수 없습니다."));
    }
  }
  $("#topProjects").onclick = fileMenu;
  function rename() {
    openModal(
      "프로젝트 이름",
      '<label class="modal-label" for="newName">프로젝트 이름</label><input class="modal-input" id="newName" maxlength="50"><div class="modal-footer"><button class="primary" id="renameOk">저장</button></div>',
    );
    const el = $("#newName");
    el.value = p.name;
    el.focus();
    el.select();
    $("#renameOk").onclick = () => {
      if (!el.value.trim()) {
        el.focus();
        return;
      }
      change(() => (p.name = el.value.trim()), { full: true });
      closeModal();
    };
    el.onkeydown = (e) => {
      if (e.key === "Enter" && !e.isComposing) $("#renameOk").click();
    };
  }
  const copyPacks = {
    product: [
      ["새롭게 만나요", "이번 주에 선보이는 신제품입니다"],
      ["이런 점이 달라요", "가장 마음에 드는 특징을 한 줄로 소개하세요"],
      ["지금 만나보세요", "프로필 링크에서 자세히 확인하세요"],
    ],
    event: [
      ["함께하는 하루", "우리의 특별한 행사에 초대합니다"],
      ["날짜를 기억하세요", "행사 날짜와 장소를 입력하세요"],
      ["참여 신청", "프로필 링크에서 신청할 수 있어요"],
    ],
    tips: [
      ["오늘의 팁", "바로 따라 할 수 있는 방법 하나"],
      ["이렇게 해보세요", "첫 번째 실천 방법을 적어 보세요"],
      ["다음에 또 봐요", "필요할 때 다시 보도록 저장해 두세요"],
    ],
  };
  function bulkCopy() {
    openModal(
      "문구 한 번에 편집",
      '<label class="modal-label" for="copyPreset">시작할 문구</label><div class="field-select"><select id="copyPreset"><option value="">현재 문구</option><option value="product">신제품 소개 · 3장면</option><option value="event">행사 안내 · 3장면</option><option value="tips">짧은 팁 · 3장면</option></select>' +
        icon("chevron") +
        '</div><div id="copyFields"></div><p class="privacy-note" id="copyNote"></p><div class="modal-footer"><button class="secondary" id="copyCancel">취소</button><button class="primary" id="copyApply">영상에 적용</button></div>',
    );
    const build = () => {
      const preset = $("#copyPreset").value,
        items = preset ? copyPacks[preset] : p.scenes.map((s) => [s.title, s.caption]);
      const root = $("#copyFields");
      root.replaceChildren();
      items.forEach(([title, caption], i) => {
        const group = document.createElement("fieldset");
        group.className = "copy-scene";
        const l = document.createElement("legend");
        l.textContent = "장면 " + (i + 1);
        group.append(l);
        const titleEl = document.createElement("textarea"),
          cap = document.createElement("input");
        for (const [el, value, limit, label] of [
          [titleEl, title, 100, "메인 타이틀"],
          [cap, caption, 65, "서브 타이틀"],
        ]) {
          el.className = "modal-input";
          el.value = value;
          el.maxLength = limit;
          el.setAttribute("aria-label", i + 1 + "번 장면 " + label);
          group.append(el);
        }
        titleEl.rows = 2;
        root.append(group);
      });
      $("#copyNote").textContent =
        preset && p.scenes.length !== 3
          ? "적용하면 각각 5초인 세 장면으로 바뀝니다. 실행 취소로 되돌릴 수 있습니다."
          : "현재 장면 길이를 유지하면서 문구를 적용합니다.";
    };
    build();
    $("#copyPreset").onchange = build;
    $("#copyCancel").onclick = closeModal;
    $("#copyApply").onclick = () => {
      const groups = $$(".copy-scene");
      change(
        () => {
          p.scenes = groups.map((g, i) => ({
            ...(p.scenes[i] || {}),
            title: g.querySelector("textarea").value,
            caption: g.querySelector("input").value,
            duration: groups.length === p.scenes.length ? p.scenes[i].duration : 5,
          }));
        },
        { full: true },
      );
      closeModal();
      setPane("stage");
    };
  }
  $("#bulkCopy").onclick = bulkCopy;
  $("#showFrame").onchange = (e) => {
    stop();
    change(() => (p.showFrame = e.target.checked));
    $("#brandLine").disabled = !p.showFrame;
  };
  $("#brandLine").onfocus = stop;
  $("#brandLine").oninput = (e) => change(() => (p.brand = e.target.value), { group: "brand" });
  function resizeDuration(value) {
    const s = p.scenes[index],
      diff = value - s.duration;
    if (!diff) return;
    let left = Math.abs(diff);
    const others = p.scenes.filter((_, i) => i !== index);
    while (left) {
      const target = others.reduce(
        (best, item) =>
          !best || (diff > 0 ? item.duration > best.duration : item.duration < best.duration) ? item : best,
        null,
      );
      target.duration += diff > 0 ? -1 : 1;
      left--;
    }
    s.duration = value;
    time = startAt(index);
  }
  function move(offset) {
    const next = index + offset;
    if (next < 0 || next >= p.scenes.length) return;
    stop();
    change(
      () => {
        [p.scenes[index], p.scenes[next]] = [p.scenes[next], p.scenes[index]];
        index = next;
        time = startAt(next);
      },
      { full: true },
    );
  }
  function insertScene(duplicate) {
    if (p.scenes.length >= maxScenes) return;
    stop();
    change(
      () => {
        let donor = p.scenes.indexOf(p.scenes[index]);
        if (p.scenes[donor].duration < 2)
          donor = p.scenes.indexOf(p.scenes.reduce((a, b) => (a.duration >= b.duration ? a : b)));
        const d = Math.floor(p.scenes[donor].duration / 2);
        p.scenes[donor].duration -= d;
        const content = duplicate
          ? { ...p.scenes[index] }
          : { title: "새로운 장면", caption: "여기에 문구를 입력하세요" };
        index++;
        p.scenes.splice(index, 0, { ...content, duration: d });
        time = startAt(index);
      },
      { full: true },
    );
    toast(duplicate ? "장면을 복제했습니다." : "새 장면을 추가했습니다. 전체 길이는 15초입니다.");
  }
  $("#addScene").onclick = () => insertScene(false);
  $("#duplicate").onclick = () => insertScene(true);
  $("#removeScene").onclick = () => {
    if (p.scenes.length < 2) return;
    stop();
    change(
      () => {
        const [s] = p.scenes.splice(index, 1);
        index = Math.min(index, p.scenes.length - 1);
        p.scenes[index].duration += s.duration;
        time = startAt(index);
      },
      { full: true },
    );
  };
  $("#duration").onchange = (e) => {
    stop();
    change(() => resizeDuration(Number(e.target.value)), { full: true });
  };
  $("#moveLeft").onclick = () => move(-1);
  $("#moveRight").onclick = () => move(1);
  ["headline", "caption"].forEach((id, i) => {
    const el = $("#" + id);
    el.onfocus = stop;
    el.oninput = () =>
      change(() => (p.scenes[index][i ? "caption" : "title"] = el.value), { group: id + index });
  });
  for (const k of ["font", "motion"])
    $("#" + k).onchange = (e) => {
      stop();
      change(() => (p[k] = e.target.value));
    };
  for (const k of ["typeSize", "strength"])
    $("#" + k).oninput = (e) => {
      stop();
      change(() => (p[k] = Number(e.target.value)), { group: k });
      ranges();
    };
  $("#ratio").onchange = (e) => {
    stop();
    change(() => (p.ratio = e.target.value), { full: true });
  };
  $("#play").onclick = play;
  $("#back").onclick = () => go(time - startAt(index) > 0.4 ? index : index - 1);
  $("#forward").onclick = () => (index === p.scenes.length - 1 ? seek(15) : go(index + 1));
  $("#loop").onclick = () => {
    looping = !looping;
    $("#loop").classList.toggle("active", looping);
    $("#loop").setAttribute("aria-pressed", String(looping));
  };
  $("#sound").onclick = () => {
    muted = !muted;
    if (audio) audio.muted = muted;
    iconButton($("#sound"), muted ? "mute" : "volume", muted ? "미리듣기 음소거 해제" : "미리듣기 음소거");
    $("#sound").setAttribute("aria-pressed", String(muted));
  };
  $("#full").onclick = async () => {
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else await $("#stage").requestFullscreen();
    } catch {
      $("#stage").classList.toggle("fullscreen");
    }
    fit();
  };
  $("#stage").ondblclick = () => {
    if (document.fullscreenElement || $("#stage").classList.contains("fullscreen")) $("#full").click();
  };
  $("#exitFull").onclick = () => $("#full").click();
  const ruler = $("#ruler");
  function scrub(e) {
    const box = ruler.getBoundingClientRect();
    seek(((e.clientX - box.left) / box.width) * 15);
  }
  ruler.onpointerdown = (e) => {
    ruler.setPointerCapture(e.pointerId);
    scrub(e);
  };
  ruler.onpointermove = (e) => {
    if (ruler.hasPointerCapture(e.pointerId)) scrub(e);
  };
  ruler.onpointerup = (e) => {
    if (ruler.hasPointerCapture(e.pointerId)) ruler.releasePointerCapture(e.pointerId);
  };
  $("#undo").onclick = () => restore(past, future);
  $("#redo").onclick = () => restore(future, past);
  $("#rename").onclick = rename;
  $("#projectFiles").onclick = fileMenu;
  $$("#libraryTabs button").forEach(
    (b) =>
      (b.onclick = () => {
        tab = b.dataset.tab;
        library();
      }),
  );
  $$(".mobile-nav button").forEach((b) => (b.onclick = () => setPane(b.dataset.pane)));
  $("#audioTrack").onclick = () => {
    tab = "audio";
    library();
    setPane("library");
    $("#libContent").querySelector(".audio-choice.active")?.focus();
  };
  $("#closeModal").onclick = closeModal;
  $("#modal").addEventListener("cancel", (e) => {
    if (exporting || switching) e.preventDefault();
  });
  $("#modal").onclick = (e) => {
    if (e.target === $("#modal")) {
      const r = e.target.getBoundingClientRect();
      if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom)
        closeModal();
    }
  };
  $("#shortcuts").onclick = () =>
    openModal(
      "편집 단축키",
      '<div class="shortcut-list"><span>재생 · 일시 정지</span><kbd>Space</kbd><span>0.1초 이동</span><kbd>← / →</kbd><span>이전 · 다음 장면</span><kbd>Shift + ← / →</kbd><span>실행 취소</span><kbd>Ctrl / ⌘ + Z</kbd><span>다시 실행</span><kbd>Ctrl / ⌘ + Shift + Z</kbd></div>',
    );
  $("#insights").onclick = () =>
    openModal(
      "15초 모션 인사이트",
      '<div class="research"><p>공개 반응이 확인되는 15초 작품에서 템플릿의 설계 원리를 골랐습니다.</p><article><h3>하나의 상황에 집중하기</h3><p>MTV의 Anxious는 낯선 전화를 받기 직전의 불안을 다뤘습니다. 첫 장면의 큰 타이틀로 한 가지 메시지를 먼저 보여 주세요.</p><a target="_blank" rel="noopener" href="https://www.behance.net/gallery/61381731/MTV-Anxious">Anxious · 약 2.9만 조회 ↗</a></article><article><h3>색으로 분위기 이어가기</h3><p>Happy는 행복이라는 주제와 지정 팔레트로 제작됐습니다. 포인트 컬러를 한 번 바꾸면 모든 장면에 적용됩니다.</p><a target="_blank" rel="noopener" href="https://www.behance.net/gallery/60668811/MTV-Artist-Ident-Happy">Happy · 약 1.6만 조회 ↗</a></article><article><h3>장면 사이에 시각적 연결 만들기</h3><p>바이에른 뮌헨 협업 영상은 공의 이동으로 장소를 연결했습니다. 이 템플릿에서는 문구가 바뀌어도 오브젝트의 움직임이 이어집니다.</p><a target="_blank" rel="noopener" href="https://www.behance.net/gallery/230989091/Betano-X-Bayern-Munich">Betano × Bayern Munich · 약 2.8천 조회 ↗</a></article><p>조회수는 Behance 작품 페이지의 공개 집계입니다. 시청 유지율과 개별 기법의 효과는 공개 자료로 판별하기 어렵습니다.</p></div>',
    );
  $("#uploadProject").onchange = async (e) => {
    const f = e.target.files[0];
    e.target.value = "";
    if (!f) return;
    try {
      if (f.size > 5800000) throw Error("프로젝트 파일이 너무 큽니다.");
      const loaded = valid(JSON.parse(await f.text()));
      if (await openWork({ project: loaded })) toast("프로젝트를 열었습니다.");
    } catch (err) {
      toast(err instanceof SyntaxError ? "올바른 프로젝트 파일을 선택하세요." : err.message);
    }
  };
  async function readPhoto(f, limit = 310000) {
    if (f.size > 30000000 || !["image/jpeg", "image/png", "image/webp"].includes(f.type))
      throw Error("30MB 이하의 JPG, PNG 또는 WebP 파일을 선택하세요.");
    const url = URL.createObjectURL(f);
    try {
      const im = new Image();
      im.src = url;
      await im.decode();
      const c = document.createElement("canvas");
      for (let edge = 1600; edge >= 200; edge = Math.floor(edge * 0.76)) {
        const z = Math.min(1, edge / Math.max(im.width, im.height));
        c.width = Math.max(1, Math.round(im.width * z));
        c.height = Math.max(1, Math.round(im.height * z));
        c.getContext("2d").drawImage(im, 0, 0, c.width, c.height);
        const data = c.toDataURL("image/webp", 0.84);
        if (data.length <= limit) {
          await A.picture(data).decode();
          return data;
        }
      }
      throw Error("선택한 이미지를 압축할 수 없습니다.");
    } finally {
      URL.revokeObjectURL(url);
    }
  }
  let titleBox = null,
    drag = null,
    previewUntil = null;
  const handle = document.createElement("button");
  handle.className = "title-handle";
  handle.setAttribute("aria-label", "문구 위치 이동. 화살표 키로 조정");
  handle.innerHTML = "<span>끌어서 이동</span>";
  $("#artBox").append(handle);
  function drawHandle() {
    handle.hidden = playing || !titleBox || !(p.scenes[index].title || p.scenes[index].caption);
    if (handle.hidden) return;
    for (const k of ["left", "top", "width", "height"]) handle.style[k] = 100 * titleBox[k] + "%";
  }
  const unit = (n) => Math.max(0, Math.min(1, n));
  function place(value) {
    stop();
    change(() => (p.scenes[index].placement = value));
    positionState();
  }
  handle.onpointerdown = (e) => {
    if (!titleBox || e.button !== 0) return;
    stop();
    const rect = $("#preview").getBoundingClientRect();
    drag = {
      id: e.pointerId,
      left: e.clientX,
      top: e.clientY,
      box: titleBox,
      w: rect.width,
      h: rect.height,
      scene: p.scenes[index],
    };
    handle.setPointerCapture(e.pointerId);
    handle.classList.add("dragging");
    e.preventDefault();
  };
  handle.onpointermove = (e) => {
    if (!drag || drag.id !== e.pointerId) return;
    const d = drag,
      b = d.box;
    d.position = {
      x: unit(b.x + (b.travelX ? (e.clientX - d.left) / d.w / b.travelX : 0)),
      y: unit(b.y + (b.travelY ? (e.clientY - d.top) / d.h / b.travelY : 0)),
    };
    render();
  };
  function endDrag(e) {
    if (!drag || drag.id !== e.pointerId) return;
    const last = drag;
    drag = null;
    handle.classList.remove("dragging");
    if (e.type === "pointerup" && last.scene === p.scenes[index] && last.position) place(last.position);
    else render();
  }
  handle.onpointerup = endDrag;
  handle.onlostpointercapture = endDrag;
  handle.onpointercancel = endDrag;
  handle.onkeydown = (e) => {
    if (!titleBox || !e.key.startsWith("Arrow")) return;
    e.preventDefault();
    e.stopPropagation();
    const step = e.shiftKey ? 0.1 : 0.015;
    place({
      x: unit(titleBox.x + (e.key === "ArrowLeft" ? -step : e.key === "ArrowRight" ? step : 0)),
      y: unit(titleBox.y + (e.key === "ArrowUp" ? -step : e.key === "ArrowDown" ? step : 0)),
    });
  };
  const directions = [
    "왼쪽 위",
    "가운데 위",
    "오른쪽 위",
    "왼쪽 중앙",
    "정중앙",
    "오른쪽 중앙",
    "왼쪽 아래",
    "가운데 아래",
    "오른쪽 아래",
  ];
  ["↖", "↑", "↗", "←", "•", "→", "↙", "↓", "↘"].forEach((glyph, i) => {
    const b = document.createElement("button");
    b.textContent = glyph;
    b.title = directions[i];
    b.setAttribute("aria-label", directions[i]);
    b.onclick = () => place({ x: (i % 3) / 2, y: Math.floor(i / 3) / 2 });
    $("#positions").append(b);
  });
  function positionState() {
    const point = p.scenes[index].placement;
    $$("#positions button").forEach((b, i) =>
      b.setAttribute("aria-pressed", String(point?.x === (i % 3) / 2 && point?.y === Math.floor(i / 3) / 2)),
    );
    $("#resetPlace").disabled = !point;
  }
  $("#resetPlace").onclick = () => {
    stop();
    change(() => delete p.scenes[index].placement);
    positionState();
  };
  function editTab(name) {
    $$("[data-section]").forEach((el) => (el.hidden = el.dataset.section !== name));
    $$("[data-edit]").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.edit === name)));
  }
  $$("[data-edit]").forEach((b) => (b.onclick = () => editTab(b.dataset.edit)));
  editTab("content");
  for (const [id, name] of Object.entries({ cut: "컷", fade: "디졸브", slide: "슬라이드", wipe: "와이프" })) {
    const b = document.createElement("button");
    b.dataset.transition = id;
    b.textContent = name;
    b.onclick = () => {
      stop();
      change(() => (p.scenes[index].transition = id));
      updateSceneTools(p.scenes[index]);
    };
    $("#transitions").append(b);
  }
  function updateSceneTools(s) {
    positionState();
    const last = index === p.scenes.length - 1;
    $("#duplicate").disabled = p.scenes.length >= maxScenes;
    $$("#transitions button").forEach((b) => {
      b.disabled = last;
      b.setAttribute("aria-pressed", String((s.transition || "cut") === b.dataset.transition));
    });
    $("#transitionNote").textContent = last
      ? "마지막 장면입니다. 다음 장면을 추가하면 전환을 설정할 수 있어요."
      : "현재 장면의 끝과 다음 장면의 시작을 연결합니다.";
    $("#previewTransition").disabled = last;
    $("#entrance").value = s.entrance || "default";
    $("#entranceHint").textContent =
      s.entrance === "count"
        ? "‘최대 50% 할인’처럼 제목에 쓴 숫자가 0에서 목표값까지 올라갑니다."
        : "이 장면의 시작 부분에 적용됩니다.";
    $("#camera").disabled = !s.photo;
    $("#camera").value = s.camera || "still";
    $("#focus").value = s.focus || "center";
    $("#sceneInk").value = s.ink || "";
    $("#photoOptions").hidden = !s.photo;
    $("#photoGraphic").checked = Boolean(s.graphic);
    $("#photoTint").value = s.tint ?? 32;
    photoTintLabel();
    const picker = $("#scenePhoto");
    picker.querySelector("img")?.remove();
    if (s.photo) {
      const image = document.createElement("img");
      image.alt = "";
      image.src = s.photo;
      picker.prepend(image);
    }
    picker.querySelector("span").textContent = s.photo ? "장면 사진 교체" : "장면 사진 추가";
  }
  $("#previewTransition").onclick = () => {
    const boundary = startAt(index + 1);
    seek(Math.max(startAt(index), boundary - 0.85));
    previewUntil = Math.min(15, boundary + 0.85);
    play();
  };
  function previewTitle() {
    const start = startAt(index);
    seek(start);
    previewUntil = start + Math.min(p.scenes[index].duration - 0.01, 1.15);
    play();
  }
  $("#previewTitle").onclick = previewTitle;
  $("#entrance").onchange = (e) => {
    stop();
    change(() => (p.scenes[index].entrance = e.target.value));
    updateSceneTools(p.scenes[index]);
    previewTitle();
  };
  function photoTintLabel() {
    const el = $("#photoTint");
    $("#photoTintOut").textContent = el.value + "%";
    el.style.setProperty("--fill", (el.value / 85) * 100 + "%");
  }
  $("#photoTint").oninput = (e) => {
    stop();
    change(() => (p.scenes[index].tint = +e.target.value), { group: "photo-tint" + index });
    photoTintLabel();
  };
  for (const [id, k] of [
    ["camera", "camera"],
    ["focus", "focus"],
    ["sceneInk", "ink"],
  ]) {
    $("#" + id).onchange = (e) => {
      stop();
      change(() => (p.scenes[index][k] = e.target.value));
    };
  }
  $("#photoGraphic").onchange = (e) => {
    stop();
    change(() => (p.scenes[index].graphic = e.target.checked));
  };
  $("#scenePhoto").onclick = () => {
    stop();
    $("#sceneFile").click();
  };
  $("#removePhoto").onclick = () => {
    stop();
    change(() => delete p.scenes[index].photo, { full: true });
  };
  $("#photoStory").onclick = () => {
    openModal(
      "사진으로 스토리 만들기",
      '<p class="modal-note">사진 1~6장을 파일 선택기에 표시된 순서로 배치하고 전체 길이를 15초로 맞춥니다. 현재 장면 목록을 교체하며 실행 취소로 되돌릴 수 있습니다.</p><div class="modal-footer"><button class="primary" id="chooseStory">사진 선택</button></div>',
    );
    $("#chooseStory").onclick = () => $("#storyFiles").click();
  };
  async function importPhotos(input, mode) {
    const files = Array.from(input.files);
    input.value = "";
    if (!files.length) return;
    if (files.length > maxScenes) {
      toast("한 번에 최대 6장까지 선택할 수 있습니다.");
      return;
    }
    const destination = p.scenes[index];
    openModal("사진 불러오는 중", '<p id="photoProgress" class="modal-note" role="status"></p>');
    const progress = $("#photoProgress"),
      active = () => $("#modal").open && progress.isConnected;
    try {
      const photos = [];
      for (const [i, file] of files.entries()) {
        if (!active()) return;
        progress.textContent = i + 1 + " / " + files.length + " · " + file.name;
        photos.push(await readPhoto(file, mode === "global" ? 950000 : 310000));
      }
      if (!active()) return;
      change(
        () => {
          if (mode === "global") p.image = photos[0];
          else if (mode === "scene") destination.photo = photos[0];
          else {
            p.scenes = photos.map((photo, i) => ({
              photo,
              title: files[i].name.replace(/\.[^.]+$/, "").slice(0, 100),
              caption: "",
              duration: Math.floor(15 / photos.length) + (i < 15 % photos.length ? 1 : 0),
              camera: "in",
              transition: "fade",
            }));
            index = 0;
            time = 0;
          }
        },
        { full: true },
      );
      closeModal();
      if (mode !== "global") {
        editTab("content");
        setPane("stage");
      }
      toast(
        mode === "story"
          ? photos.length + "장의 사진으로 15초 스토리를 만들었습니다."
          : "사진을 적용했습니다.",
      );
    } catch (err) {
      if (active()) {
        closeModal();
        toast(err.message || "사진을 열 수 없습니다.");
      }
    }
  }
  [
    ["#storyFiles", "story"],
    ["#sceneFile", "scene"],
    ["#uploadImage", "global"],
  ].forEach(([id, mode]) => ($(id).onchange = (e) => importPhotos(e.target, mode)));
  document.addEventListener("keydown", (e) => {
    if (e.isComposing || $("#modal").open) return;
    if (e.key === "Escape" && $("#stage").classList.contains("fullscreen")) {
      $("#stage").classList.remove("fullscreen");
      fit();
      return;
    }
    if (/INPUT|TEXTAREA|SELECT/.test(e.target.tagName)) return;
    if ((e.ctrlKey || e.metaKey) && ["z", "y"].includes(e.key.toLowerCase())) {
      e.preventDefault();
      (e.shiftKey || e.key.toLowerCase() === "y" ? $("#redo") : $("#undo")).click();
    } else if (e.code === "Space" && !["BUTTON", "A", "SUMMARY"].includes(e.target.tagName)) {
      e.preventDefault();
      play();
    } else if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
      e.preventDefault();
      const d = e.key === "ArrowLeft" ? -1 : 1;
      e.shiftKey ? go(index + d) : seek(time + d * 0.1);
    }
  });
  function checkpoint() {
    if (!initialized || !dirty) return;
    if (active) {
      try {
        journalRaw = JSON.stringify({ ...p, _recovery: { ...active, token: dirty } });
        localStorage.setItem(key, journalRaw);
      } catch {}
    }
    save();
  }
  window.addEventListener("pagehide", checkpoint);
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) {
      stop();
      checkpoint();
    }
  });
  new ResizeObserver(fit).observe($("#stage"));
  icons();
  document.body.inert = true;
  async function initialize() {
    try {
      if (cachedDraft) await Promise.allSettled(A.imagesOf(p).map((src) => A.picture(src).decode()));
      const r = await shelf.init(p, recovery);
      p = valid(r.project);
      active = { id: r.id, rev: r.rev };
      if (cachedDraft && localStorage.getItem(key) === cachedDraft) localStorage.removeItem(key);
    } catch {
      loadNotice = "이 브라우저에서는 프로젝트 파일로 작업을 보관할 수 있습니다.";
    } finally {
      initialized = true;
      document.body.inert = false;
      refresh();
      if (loadNotice) toast(loadNotice);
    }
  }
  initialize();
  document.fonts.load("24px Poster").then(() => {
    library();
    drawClips();
    fit();
  });
  window.Loopcut = {
    getProject: () => structuredClone(p),
    getTime: () => time,
    canStore: () => Boolean(active),
    readPhoto,
    applyBrand(brand) {
      change(() => Object.assign(p, brand), { full: true });
    },
    setAudio(data, name) {
      change(
        () => {
          p.customAudio = data;
          p.audioName = name.slice(0, 100);
          p.track = "custom";
        },
        { full: true },
      );
    },
    openModal,
    closeModal,
    download,
    safeName,
    icons,
    toast,
    lockExport(value) {
      exporting = value;
      $("#closeModal").disabled = value;
    },
  };
})();
