(() => {
  const app = window.Loopcut,
    shelf = window.StudioStorage;
  const $ = (s) => document.querySelector(s);
  $("#brandKits").onclick = async () => {
    const project = app.getProject(),
      time = app.getTime();
    const fromProject = {
      brand: project.brand || "",
      accent: project.accent,
      font: project.font,
      logo: project.logo || "",
      logoCorner: project.logoCorner || "tr",
      logoSize: project.logoSize || 17,
    };
    app.openModal(
      "브랜드 키트",
      '<div id="kitEditor"><label class="modal-label" for="kitList">저장한 키트</label><div class="field-select"><select id="kitList"><option value="">현재 프로젝트 설정</option></select></div><canvas id="kitPreview" class="modal-poster"></canvas><div class="kit-fields"><label>브랜드 이름<input id="kitBrand" maxlength="30" class="modal-input"></label><label>포인트 컬러<input id="kitColor" type="color"></label><label>서체<select id="kitFont"><option value="display">디스플레이</option><option value="sans">산세리프</option><option value="serif">세리프</option></select></label><label>로고 위치<select id="kitCorner"><option value="tr">오른쪽 위</option><option value="tl">왼쪽 위</option><option value="br">오른쪽 아래</option><option value="bl">왼쪽 아래</option></select></label></div><div class="logo-tools"><button class="secondary" id="chooseLogo">로고 이미지 선택</button><button class="subtle" id="clearLogo">로고 제거</button><input id="kitFile" type="file" accept="image/png,image/webp,image/jpeg" hidden></div><label class="modal-label">로고 크기 <input id="kitScale" type="range" min="8" max="28"></label><div class="modal-footer"><button class="subtle" id="deleteKit" hidden>키트 삭제</button><button class="secondary" id="keepKit">키트 저장 · 적용</button><button id="applyKit" class="primary">프로젝트에 적용</button></div></div>',
    );
    const root = $("#kitEditor"),
      canvas = $("#kitPreview"),
      sel = $("#kitList");
    const connected = () => root.isConnected && $("#modal").open;
    let kits = [],
      draft,
      confirmDelete = false,
      uploadSeq = 0;
    const [a, b] = project.ratio.split(":").map(Number);
    canvas.width = Math.round(650 * Math.min(1, a / b));
    canvas.height = Math.round(650 * Math.min(1, b / a));
    function render() {
      const logo = StudioArt.picture(draft.logo);
      if (logo && !logo.complete)
        logo.addEventListener(
          "load",
          () => {
            if (connected()) render();
          },
          { once: true },
        );
      StudioArt.draw(canvas, { ...project, ...draft }, time);
      $("#clearLogo").disabled = $("#kitCorner").disabled = $("#kitScale").disabled = !draft.logo;
    }
    function load() {
      ++uploadSeq;
      confirmDelete = false;
      const kit = kits.find((k) => k.id === sel.value);
      draft = { ...(kit?.values ?? fromProject) };
      for (const [key, id] of Object.entries({
        brand: "kitBrand",
        accent: "kitColor",
        font: "kitFont",
        logoCorner: "kitCorner",
        logoSize: "kitScale",
      }))
        $("#" + id).value = draft[key];
      $("#deleteKit").hidden = !kit;
      $("#deleteKit").textContent = "키트 삭제";
      $("#keepKit").disabled = !app.canStore();
      $("#chooseLogo").disabled = $("#applyKit").disabled = false;
      render();
    }
    sel.onchange = load;
    load();
    root.oninput = (e) => {
      const field = {
        kitBrand: "brand",
        kitColor: "accent",
        kitFont: "font",
        kitCorner: "logoCorner",
        kitScale: "logoSize",
      }[e.target.id];
      if (field) {
        draft[field] = field === "logoSize" ? Number(e.target.value) : e.target.value;
        render();
      }
    };
    $("#chooseLogo").onclick = () => $("#kitFile").click();
    $("#kitFile").onchange = async (e) => {
      const f = e.target.files[0];
      e.target.value = "";
      if (!f) return;
      const seq = ++uploadSeq;
      $("#chooseLogo").disabled = $("#applyKit").disabled = $("#keepKit").disabled = true;
      try {
        const data = await app.readPhoto(f, 175000);
        if (connected() && seq === uploadSeq) {
          draft.logo = data;
          render();
        }
      } catch (err) {
        if (connected()) app.toast(err.message);
      } finally {
        if (connected() && seq === uploadSeq) {
          $("#chooseLogo").disabled = $("#applyKit").disabled = false;
          $("#keepKit").disabled = !app.canStore();
        }
      }
    };
    $("#clearLogo").onclick = () => {
      draft.logo = "";
      render();
    };
    function apply() {
      app.applyBrand({ ...draft });
      app.closeModal();
      app.toast("브랜드 설정을 모든 장면에 적용했습니다.");
    }
    $("#applyKit").onclick = apply;
    $("#keepKit").onclick = async () => {
      const name = draft.brand.trim();
      if (!name) {
        app.toast("키트를 구분할 브랜드 이름을 입력하세요.");
        $("#kitBrand").focus();
        return;
      }
      const kit = kits.find((k) => k.id === sel.value);
      root.inert = true;
      try {
        await shelf.storeKit({ id: kit?.id || shelf.uid(), name, values: { ...draft } }, kit?.rev);
        if (connected()) apply();
      } catch (err) {
        app.toast(err.message);
      } finally {
        root.inert = false;
      }
    };
    $("#deleteKit").onclick = async () => {
      const kit = kits.find((k) => k.id === sel.value);
      if (!kit) return;
      if (!confirmDelete) {
        confirmDelete = true;
        $("#deleteKit").textContent = "삭제 확정";
        return;
      }
      try {
        await shelf.removeKit(kit.id, kit.rev);
        if (!connected()) return;
        sel.selectedOptions[0].remove();
        sel.value = "";
        kits = kits.filter((k) => k.id !== kit.id);
        load();
      } catch (err) {
        app.toast(err.message);
      }
    };
    if (app.canStore()) {
      try {
        kits = await shelf.list("kits");
        if (connected()) for (const kit of kits) sel.add(new Option(kit.name, kit.id));
      } catch {
        if (connected()) app.toast("저장된 키트를 불러올 수 없습니다.");
      }
    }
  };
})();
