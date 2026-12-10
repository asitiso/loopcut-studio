(() => {
  "use strict";
  const app = window.Loopcut,
    $ = (s) => document.querySelector(s);
  let loading;
  function loadEncoder() {
    if (window.encodeLoopcutAudio) return Promise.resolve();
    if (!loading)
      loading = new Promise((resolve, reject) => {
        const script = document.createElement("script");
        script.src = "assets/mux.js";
        script.onload = resolve;
        script.onerror = () => {
          loading = null;
          script.remove();
          reject(Error("오디오 인코더를 불러올 수 없습니다."));
        };
        document.head.append(script);
      });
    return loading;
  }
  function dataUrl(bytes) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result);
      reader.onerror = reject;
      reader.readAsDataURL(new Blob([bytes], { type: "audio/mp4" }));
    });
  }
  function playSegment(ctx, buffer, offset, volume, fade) {
    const source = ctx.createBufferSource(),
      gain = ctx.createGain(),
      start = ctx.currentTime;
    const duration = Math.min(15, buffer.duration - offset);
    source.buffer = buffer;
    source.connect(gain);
    gain.connect(ctx.destination);
    const ramp = Math.min(fade ? 0.55 : 0.015, duration / 2);
    gain.gain.setValueAtTime(0, start);
    gain.gain.linearRampToValueAtTime(volume, start + ramp);
    gain.gain.setValueAtTime(volume, start + duration - ramp);
    gain.gain.linearRampToValueAtTime(0, start + duration);
    source.start(start, offset, duration);
    return source;
  }
  $("#audioFile").onchange = async (event) => {
    const file = event.target.files[0];
    event.target.value = "";
    if (!file) return;
    if (file.size > 40_000_000) {
      app.toast("40MB 이하의 오디오 파일을 선택하세요.");
      return;
    }
    app.openModal(
      "내 오디오 편집",
      '<div id="soundEditor"><p class="modal-note">오디오 파일을 읽고 있습니다…</p></div>',
    );
    const root = $("#soundEditor"),
      modal = $("#modal"),
      url = URL.createObjectURL(file),
      meta = new Audio();
    let ctx, source;
    const active = () => modal.open && root.isConnected;
    function stop() {
      if (source) {
        source.onended = null;
        source.stop();
        source = null;
      }
      const btn = $("#audition");
      if (btn) btn.textContent = "선택 구간 듣기";
    }
    modal.addEventListener(
      "close",
      () => {
        stop();
        if (ctx && ctx.state !== "closed") ctx.close().catch(() => {});
        meta.removeAttribute("src");
        meta.load();
        URL.revokeObjectURL(url);
      },
      { once: true },
    );
    try {
      const duration = await new Promise((resolve, reject) => {
        meta.preload = "metadata";
        meta.onloadedmetadata = () => resolve(meta.duration);
        meta.onerror = () => reject(Error("이 브라우저에서 열 수 있는 MP3, WAV 또는 M4A 파일을 선택하세요."));
        meta.src = url;
      });
      if (!active()) return;
      if (!Number.isFinite(duration) || duration <= 0 || duration > 600)
        throw Error("길이가 10분 이하인 오디오를 선택하세요.");
      ctx = new AudioContext({ sampleRate: 32000 });
      const buffer = await ctx.decodeAudioData(await file.arrayBuffer());
      if (!active()) return;
      root.innerHTML =
        '<strong id="soundName"></strong><p class="modal-note" id="soundLength"></p><fieldset id="mixOptions"><label for="cue">시작 지점 <output id="cueOut"></output></label><input id="cue" type="range" min="0" step="0.1" value="0"><label for="mixGain">음량 <output id="gainOut">85%</output></label><input id="mixGain" type="range" min="0" max="100" value="85"><label><input type="checkbox" id="audioFade" checked> 시작과 끝을 부드럽게</label></fieldset><div class="modal-actions"><button class="secondary" id="audition">선택 구간 듣기</button><button class="primary" id="applyAudio">영상에 적용</button></div>';
      $("#soundName").textContent = file.name;
      $("#soundLength").textContent =
        buffer.duration.toFixed(1) +
        "초 원본 · " +
        (buffer.duration < 15 ? "남은 구간은 무음으로 채웁니다." : "시작 지점부터 15초를 사용합니다.");
      const cue = $("#cue"),
        gain = $("#mixGain");
      cue.max = Math.max(0, Math.floor((buffer.duration - 15) * 10) / 10);
      cue.disabled = +cue.max === 0;
      function labels() {
        stop();
        $("#cueOut").textContent = Number(cue.value).toFixed(1) + "초";
        $("#gainOut").textContent = gain.value + "%";
      }
      labels();
      cue.oninput = gain.oninput = $("#audioFade").onchange = labels;
      $("#audition").onclick = async () => {
        if (source) {
          stop();
          return;
        }
        await ctx.resume();
        if (!active()) return;
        source = playSegment(ctx, buffer, +cue.value, gain.value / 100, $("#audioFade").checked);
        source.onended = () => {
          source = null;
          if (active()) $("#audition").textContent = "선택 구간 듣기";
        };
        $("#audition").textContent = "미리듣기 중지";
      };
      $("#applyAudio").onclick = async () => {
        stop();
        const apply = $("#applyAudio");
        apply.disabled = true;
        $("#audition").disabled = true;
        $("#mixOptions").disabled = true;
        apply.textContent = "준비 중…";
        try {
          const offline = new OfflineAudioContext(Math.min(2, buffer.numberOfChannels), 48000 * 15, 48000);
          playSegment(offline, buffer, +cue.value, gain.value / 100, $("#audioFade").checked);
          const [clip] = await Promise.all([offline.startRendering(), loadEncoder()]);
          if (!active()) return;
          const data = await dataUrl(await window.encodeLoopcutAudio(clip));
          if (!active()) return;
          if (data.length > 540000) throw Error("선택한 구간을 저장할 수 없습니다.");
          app.setAudio(data, file.name);
          app.closeModal();
          app.toast("선택한 구간을 영상의 배경음으로 적용했습니다.");
        } catch (err) {
          if (active()) {
            apply.disabled = false;
            $("#audition").disabled = false;
            $("#mixOptions").disabled = false;
            apply.textContent = "영상에 적용";
            app.toast("오디오 변환에 실패했습니다. 다른 파일로 시도해 주세요.");
          }
          console.error(err);
        }
      };
    } catch (err) {
      if (active()) {
        app.closeModal();
        app.toast(err.message || "오디오 파일을 읽을 수 없습니다.");
      }
    }
  };
})();
