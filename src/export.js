(() => {
  "use strict";
  const app = window.Loopcut,
    art = window.StudioArt;
  const $ = (s) => document.querySelector(s);
  const wait = () => new Promise((resolve) => setTimeout(resolve, 0));
  const scripts = new Map();
  function loadScript(path) {
    if (!scripts.has(path))
      scripts.set(
        path,
        new Promise((resolve, reject) => {
          const tag = document.createElement("script");
          tag.src = path;
          tag.onload = resolve;
          tag.onerror = () => {
            scripts.delete(path);
            tag.remove();
            reject(Error("인코더를 열 수 없습니다. 프로그램 파일을 확인해 주세요."));
          };
          document.head.append(tag);
        }),
      );
    return scripts.get(path);
  }
  function dimensions(ratio, quality) {
    const short = Number(quality),
      long = short === 1080 ? 1920 : 1280;
    if (ratio === "9:16") return [short, long];
    if (ratio === "1:1") return [short, short];
    return [long, short];
  }
  let quality = "720",
    busy = false;
  const formats = [
    ["9:16", "세로"],
    ["16:9", "가로"],
    ["1:1", "정사각"],
  ];
  function settings(initialSelection) {
    if (busy) return;
    const p = app.getProject();
    app.openModal(
      "영상 내보내기",
      '<fieldset class="format-picker"><legend>저장할 화면 비율</legend><div id="formatOptions"></div></fieldset><div class="export-facts"><span>MP4 · H.264</span><span>15초</span><span>30 FPS</span></div><label class="modal-label" for="quality">영상 해상도</label><div class="field-select"><select id="quality"><option value="720">HD · 720p</option><option value="1080">Full HD · 1080p</option></select><i data-icon="chevron"></i></div><p class="privacy-note">여러 비율을 고르면 각각의 MP4를 ZIP 파일 하나로 저장합니다.</p><div class="modal-footer"><button class="secondary" id="cancelSettings">취소</button><button class="primary" id="makeVideo"><i data-icon="export"></i><span></span></button></div>',
    );
    const stillTime = app.getTime();
    const options = $("#formatOptions");
    const selected = () => Array.from(options.querySelectorAll("input:checked"), (el) => el.value);
    $("#quality").value = quality;
    function update() {
      const n = selected().length,
        button = $("#makeVideo");
      button.disabled = n === 0;
      button.querySelector("span").textContent = n > 1 ? n + "종 ZIP 저장" : "MP4 저장";
      for (const tile of options.children) {
        tile.querySelector("small").textContent = dimensions(
          tile.querySelector("input").value,
          $("#quality").value,
        ).join(" × ");
      }
    }
    for (const [ratio, label] of formats) {
      const tile = document.createElement("label");
      tile.innerHTML =
        '<div class="format-art"><canvas></canvas></div><span><input type="checkbox"><strong></strong></span><small></small>';
      const input = tile.querySelector("input"),
        canvas = tile.querySelector("canvas");
      input.value = ratio;
      input.checked = Array.isArray(initialSelection) ? initialSelection.includes(ratio) : ratio === p.ratio;
      tile.querySelector("strong").textContent = label + " " + ratio;
      const [w, h] = dimensions(ratio, 720);
      canvas.width = Math.round(w / 4);
      canvas.height = Math.round(h / 4);
      if (ratio === p.ratio) canvas.id = "exportArt";
      art.draw(canvas, { ...p, ratio }, stillTime);
      options.append(tile);
    }
    options.onchange = update;
    $("#quality").onchange = update;
    update();
    const png = document.createElement("button");
    png.textContent = "현재 화면 PNG";
    png.title = "캔버스 비율 " + p.ratio + "의 현재 프레임 저장";
    png.className = "secondary png-action";
    png.id = "savePng";
    $("#cancelSettings").before(png);
    png.onclick = async () => {
      png.disabled = true;
      try {
        await document.fonts.ready;
        await Promise.all(art.imagesOf(p).map((url) => art.picture(url).decode()));
        const [w, h] = dimensions(p.ratio, $("#quality").value),
          frame = document.createElement("canvas");
        frame.width = w;
        frame.height = h;
        art.draw(frame, p, stillTime);
        const blob = await new Promise((resolve) => frame.toBlob(resolve, "image/png"));
        if (!blob) throw Error();
        app.download(blob, app.safeName(p.name) + "-" + stillTime.toFixed(1) + "s.png");
      } catch {
        app.toast("현재 화면을 저장할 수 없습니다.");
      } finally {
        png.disabled = false;
      }
    };
    $("#cancelSettings").onclick = app.closeModal;
    $("#makeVideo").onclick = () => {
      quality = $("#quality").value;
      run(p, selected());
    };
  }
  async function encode(p, checkCancel, report) {
    const [w, h] = dimensions(p.ratio, quality),
      fps = 30,
      frames = 15 * fps;
    const encoder = await window.HME.createH264MP4Encoder();
    let bytes,
      initialized = false,
      finalized = false;
    try {
      checkCancel();
      encoder.width = w;
      encoder.height = h;
      encoder.frameRate = fps;
      encoder.kbps = quality === "1080" ? 8500 : 4800;
      encoder.speed = 6;
      encoder.groupOfPictures = 30;
      encoder.initialize();
      initialized = true;
      const canvas = document.createElement("canvas");
      canvas.width = w;
      canvas.height = h;
      const ctx = canvas.getContext("2d", { alpha: false, willReadFrequently: true });
      let lastPaint = 0;
      for (let i = 0; i < frames; i++) {
        checkCancel();
        art.draw(canvas, p, i / fps);
        encoder.addFrameRgba(ctx.getImageData(0, 0, w, h).data);
        if (performance.now() - lastPaint > 80 || i === frames - 1) {
          report((i + 1) / frames);
          await wait();
          lastPaint = performance.now();
        }
      }
      checkCancel();
      encoder.finalize();
      finalized = true;
      bytes = encoder.FS.readFile(encoder.outputFilename);
    } finally {
      try {
        if (initialized && !finalized) encoder.finalize();
        if (initialized) encoder.FS.unlink(encoder.outputFilename);
      } finally {
        encoder.delete();
      }
    }
    if (p.track === "none") return bytes;
    return window.LoopcutMux(bytes, p.track === "custom" ? p.customAudio : window.LoopcutTracks[p.track]);
  }
  async function run(p, ratios) {
    if (busy || !ratios.length) return;
    busy = true;
    let cancelled = false;
    const checkCancel = () => {
      if (cancelled) throw new DOMException("cancel", "AbortError");
    };
    const batch = ratios.length > 1;
    app.openModal(
      "영상 생성 중",
      '<p class="modal-note" id="currentFormat"></p><div class="progress" role="progressbar" aria-label="영상 생성" aria-valuemin="0" aria-valuemax="100"><b></b></div><p id="progressLabel" class="modal-note" role="status">인코더 준비 중…</p><div class="modal-footer"><button id="cancelExport" class="secondary">생성 취소</button></div>',
    );
    app.lockExport(true);
    $("#cancelExport").onclick = () => {
      cancelled = true;
      $("#cancelExport").disabled = true;
    };
    try {
      if (!window.HME) await loadScript("assets/encoder.js");
      if (p.track !== "none" && !window.LoopcutMux) await loadScript("assets/mux.js");
      if (batch && !window.LoopcutZip) await loadScript("assets/archive.js");
      await document.fonts.ready;
      await Promise.all(art.imagesOf(p).map((url) => art.picture(url).decode()));
      const files = {},
        base = app.safeName(p.name);
      for (const [i, ratio] of ratios.entries()) {
        checkCancel();
        $("#currentFormat").textContent =
          i + 1 + " / " + ratios.length + " · " + ratio + " · " + dimensions(ratio, quality).join(" × ");
        const filename = batch ? base + "-" + ratio.replace(":", "x") + ".mp4" : base + ".mp4";
        files[filename] = await encode({ ...p, ratio }, checkCancel, (fraction) => {
          const percent = Math.floor((98 * (i + fraction)) / ratios.length);
          $(".progress").setAttribute("aria-valuenow", percent);
          $(".progress b").style.width = percent + "%";
          $("#progressLabel").textContent = percent + "% · " + Math.round(fraction * 450) + " / 450 프레임";
        });
      }
      checkCancel();
      const name = base + (batch ? ".zip" : ".mp4");
      const blob = batch
        ? new Blob([window.LoopcutZip(files)], { type: "application/zip" })
        : new Blob([files[name]], { type: "video/mp4" });
      app.lockExport(false);
      app.openModal(
        "내보내기 완료",
        '<div class="export-result"><i data-icon="check"></i>' +
          (batch ? ratios.length + "개 비율의 영상이 완성되었습니다." : "15초 영상이 완성되었습니다.") +
          '</div><p id="videoInfo" class="modal-note"></p><div class="modal-footer"><button id="finishExport" class="secondary">닫기</button><button class="primary" id="downloadVideo"><i data-icon="download"></i>다시 저장</button></div>',
      );
      $("#videoInfo").textContent =
        name +
        " · " +
        (batch ? ratios.join(", ") : dimensions(ratios[0], quality).join(" × ")) +
        " · " +
        (blob.size / 1000000).toFixed(1) +
        " MB";
      $("#downloadVideo").onclick = () => app.download(blob, name);
      $("#finishExport").onclick = app.closeModal;
      app.download(blob, name);
    } catch (err) {
      app.lockExport(false);
      if (err.name === "AbortError") {
        app.closeModal();
        app.toast("영상 생성을 취소했습니다.");
      } else {
        console.error("MP4 export:", err);
        app.openModal(
          "내보내기를 완료하지 못했습니다.",
          '<p class="modal-note">다른 탭을 닫고 HD 해상도로 다시 시도해 주세요. 편집한 작업은 자동 저장됩니다.</p><div class="modal-footer"><button class="primary" id="retryExport">설정 다시 열기</button></div>',
        );
        $("#retryExport").onclick = () => settings(ratios);
      }
    } finally {
      busy = false;
      app.lockExport(false);
    }
  }
  $("#export").onclick = settings;
})();
