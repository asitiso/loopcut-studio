/* Project documents and their small gallery previews are committed together. */
window.StudioStorage = (() => {
  const sessionKey = "loopcut.active-project";
  let db;
  const uid = () =>
    Array.from(crypto.getRandomValues(new Uint8Array(16)), (b) => b.toString(16).padStart(2, "0")).join("");
  const request = (req) =>
    new Promise((resolve, reject) => {
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    });
  async function transaction(names, mode, work) {
    const tx = db.transaction(names, mode);
    const done = new Promise((resolve, reject) => {
      tx.oncomplete = resolve;
      tx.onabort = () => reject(tx.error || Error("저장을 완료할 수 없습니다."));
    });
    const stores = Object.fromEntries(names.map((name) => [name, tx.objectStore(name)]));
    let result;
    try {
      result = await work(stores);
    } catch (err) {
      try {
        tx.abort();
      } catch {}
      await done.catch(() => {});
      throw err;
    }
    await done;
    return result;
  }
  function preview(project) {
    const c = document.createElement("canvas");
    const [a, b] = project.ratio.split(":").map(Number);
    c.width = Math.round(220 * Math.min(1, a / b));
    c.height = Math.round(220 * Math.min(1, b / a));
    StudioArt.draw(c, project, Math.min(0.8, project.scenes[0].duration * 0.65), { mini: true });
    return c.toDataURL("image/webp", 0.76);
  }
  function put(stores, project, id, rev, token) {
    const record = { id, rev, token, project };
    stores.projects.put(record);
    stores.cards.put({
      id,
      rev,
      name: project.name,
      ratio: project.ratio,
      count: project.scenes.length,
      updated: Date.now(),
      cover: preview(project),
    });
    return record;
  }
  function remember(id) {
    try {
      sessionStorage.setItem(sessionKey, id);
    } catch {}
  }
  async function init(initial, recovery) {
    const opening = indexedDB.open("loopcut-workspace", 1);
    opening.onupgradeneeded = () => {
      for (const name of ["projects", "cards", "kits", "meta"])
        opening.result.createObjectStore(name, { keyPath: "id" });
    };
    db = await request(opening);
    db.onversionchange = () => db.close();
    let tabId;
    try {
      tabId = sessionStorage.getItem(sessionKey);
    } catch {}
    const result = await transaction(["projects", "cards", "meta"], "readwrite", async (s) => {
      const last = await request(s.meta.get("last"));
      let preferred = tabId || last?.value;
      if (recovery?.id && typeof recovery.token === "string") {
        const r = await request(s.projects.get(recovery.id));
        if (r?.token !== recovery.token) {
          const id = r && r.rev === recovery.rev ? r.id : uid();
          put(s, initial, id, id === r?.id ? r.rev + 1 : 1, recovery.token);
          if (!preferred || preferred === recovery.id) preferred = id;
        }
      }
      let current = preferred && (await request(s.projects.get(preferred)));
      if (!current && last) current = await request(s.projects.get(last.value));
      if (!current) current = put(s, initial, uid(), 1, uid());
      s.meta.put({ id: "last", value: current.id });
      return current;
    });
    remember(result.id);
    return result;
  }
  async function write(active, project, token) {
    const r = await transaction(["projects", "cards", "meta"], "readwrite", async (s) => {
      const previous = await request(s.projects.get(active.id));
      if (previous?.token === token) return previous;
      // An older tab must not overwrite newer work or resurrect a deleted project.
      const fork = previous?.rev !== active.rev;
      const next = put(s, project, fork ? uid() : active.id, fork ? 1 : active.rev + 1, token);
      if (fork) s.meta.put({ id: "last", value: next.id });
      return next;
    });
    remember(r.id);
    return r;
  }
  async function activate({ id, project }) {
    const r = await transaction(["projects", "cards", "meta"], "readwrite", async (s) => {
      const record = project ? put(s, project, uid(), 1, uid()) : await request(s.projects.get(id));
      if (!record) throw Error("다른 창에서 삭제된 프로젝트입니다.");
      s.meta.put({ id: "last", value: record.id });
      return record;
    });
    remember(r.id);
    return r;
  }
  const list = (name) => transaction([name], "readonly", (s) => request(s[name].getAll()));
  const getProject = (id) => transaction(["projects"], "readonly", (s) => request(s.projects.get(id)));
  function remove(id, rev) {
    return transaction(["projects", "cards"], "readwrite", async (s) => {
      const r = await request(s.projects.get(id));
      if (r && r.rev !== rev) throw Error("다른 창에서 수정되었습니다. 목록을 다시 열어 주세요.");
      s.projects.delete(id);
      s.cards.delete(id);
    });
  }
  function storeKit(kit, expected) {
    return transaction(["kits"], "readwrite", async (s) => {
      const previous = await request(s.kits.get(kit.id));
      if (previous?.rev !== expected) throw Error("다른 창에서 키트가 변경되었습니다. 다시 열어 주세요.");
      s.kits.put({ ...kit, rev: (expected || 0) + 1 });
    });
  }
  function removeKit(id, rev) {
    return transaction(["kits"], "readwrite", async (s) => {
      const r = await request(s.kits.get(id));
      if (r && r.rev !== rev) throw Error("다른 창에서 키트가 변경되었습니다. 다시 열어 주세요.");
      s.kits.delete(id);
    });
  }
  return { init, write, activate, list, getProject, remove, storeKit, removeKit, uid };
})();
