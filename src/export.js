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
  function settings() {
    if (busy) return;
    const p = app.getProject();
    app.openModal(
      "영상 내보내기",
      '<canvas class="modal-poster" id="exportArt"></canvas><div class="export-facts"><span>MP4 · H.264</span><span>15초</span><span>30 FPS</span></div><label class="modal-label" for="quality">영상 해상도</label><div class="field-select"><select id="quality"></select><i data-icon="chevron"></i></div><p class="privacy-note">이 기기에서 영상을 생성합니다. 편집한 문구와 선택한 배경 음악이 함께 반영됩니다.</p><div class="modal-footer"><button class="secondary" id="cancelSettings">취소</button><button class="primary" id="makeVideo"><i data-icon="export"></i>MP4 저장</button></div>',
    );
    const c = $("#exportArt"),
      [w, h] = dimensions(p.ratio, 720);
    c.width = w / 2;
    c.height = h / 2;
    const stillTime = app.getTime();
    art.draw(c, p, stillTime);
    const png = document.createElement("button");
    png.textContent = "현재 화면 PNG";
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
    [720, 1080].forEach((v) => {
      const [w, h] = dimensions(p.ratio, v);
      $("#quality").add(new Option((v === 720 ? "HD" : "Full HD") + " · " + w + " × " + h, v));
    });
    $("#quality").value = quality;
    $("#cancelSettings").onclick = app.closeModal;
    $("#makeVideo").onclick = () => {
      quality = $("#quality").value;
      run(p);
    };
  }
  async function run(p) {
    busy = true;
    let cancel = false,
      encoder = null;
    const [w, h] = dimensions(p.ratio, quality),
      fps = 30,
      frames = 15 * fps;
    app.openModal(
      "영상 생성 중",
      '<p class="modal-note">15초 영상을 MP4로 변환하고 있습니다.</p><div class="progress" role="progressbar" aria-label="영상 생성" aria-valuemin="0" aria-valuemax="100"><b></b></div><p id="progressLabel" class="modal-note" role="status">인코더 준비 중…</p><div class="modal-footer"><button id="cancelExport" class="secondary">생성 취소</button></div>',
    );
    app.lockExport(true);
    $("#cancelExport").onclick = () => {
      cancel = true;
      $("#cancelExport").disabled = true;
    };
    try {
      if (!window.HME) await loadScript("assets/encoder.js");
      if (p.track !== "none" && !window.LoopcutMux) await loadScript("assets/mux.js");
      await document.fonts.ready;
      await Promise.all(art.imagesOf(p).map((url) => art.picture(url).decode()));
      encoder = await window.HME.createH264MP4Encoder();
      encoder.width = w;
      encoder.height = h;
      encoder.frameRate = fps;
      encoder.kbps = quality === "1080" ? 8500 : 4800;
      encoder.speed = 6;
      encoder.groupOfPictures = 30;
      encoder.initialize();
      const canvas = document.createElement("canvas");
      canvas.width = w;
      canvas.height = h;
      const ctx = canvas.getContext("2d", { alpha: false, willReadFrequently: true });
      let lastPaint = 0;
      for (let i = 0; i < frames; i++) {
        if (cancel) throw new DOMException("cancel", "AbortError");
        art.draw(canvas, p, i / fps);
        encoder.addFrameRgba(ctx.getImageData(0, 0, w, h).data);
        if (performance.now() - lastPaint > 80 || i === frames - 1) {
          const percent = Math.floor(((i + 1) * 98) / frames);
          $(".progress").setAttribute("aria-valuenow", percent);
          $(".progress b").style.width = percent + "%";
          $("#progressLabel").textContent = percent + "% · " + (i + 1) + " / " + frames + " 프레임";
          await wait();
          lastPaint = performance.now();
        }
      }
      if (cancel) throw new DOMException("cancel", "AbortError");
      $("#progressLabel").textContent = "파일 마무리 중…";
      encoder.finalize();
      let bytes = encoder.FS.readFile(encoder.outputFilename);
      encoder.FS.unlink(encoder.outputFilename);
      encoder.delete();
      encoder = null;
      if (p.track !== "none")
        bytes = await window.LoopcutMux(
          bytes,
          p.track === "custom" ? p.customAudio : window.LoopcutTracks[p.track],
        );
      if (cancel) throw new DOMException("cancel", "AbortError");
      const blob = new Blob([bytes], { type: "video/mp4" }),
        name = app.safeName(p.name) + ".mp4";
      app.lockExport(false);
      app.openModal(
        "내보내기 완료",
        '<div class="export-result"><i data-icon="check"></i>15초 영상이 완성되었습니다.</div><p id="videoInfo" class="modal-note"></p><div class="modal-footer"><button id="finishExport" class="secondary">닫기</button><button class="primary" id="downloadVideo"><i data-icon="download"></i>다시 저장</button></div>',
      );
      $("#videoInfo").textContent =
        name + " · " + w + " × " + h + " · " + (blob.size / 1000000).toFixed(1) + " MB";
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
        $("#retryExport").onclick = settings;
      }
    } finally {
      if (encoder) {
        try {
          encoder.delete();
        } catch {}
      }
      busy = false;
      app.lockExport(false);
    }
  }
  $("#export").onclick = settings;
})();
