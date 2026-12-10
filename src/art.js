/* All poster artwork is drawn from geometry so it can be recolored and reframed. */
window.StudioArt = (() => {
  const TAU = 2 * Math.PI;
  const templates = [
    {
      id: "kinetic",
      name: "키네틱 폼",
      en: "Kinetic Form",
      category: "추상",
      tag: "3D 오브젝트",
      bg: "#141615",
      ink: "#f5f5ed",
      accent: "#ceff54",
      titles: ["KINETIC\nFORM.", "SHAPE\nSHIFT.", "IN\nMOTION."],
      captions: ["형태가 움직이는 순간", "시선이 머무는 새로운 형태", "나만의 움직임을 시작하세요"],
    },
    {
      id: "wave",
      name: "웨이브 타입",
      en: "Wave Type",
      category: "타이포",
      tag: "키네틱 타이포",
      bg: "#b2a0f9",
      ink: "#222033",
      accent: "#6b47d9",
      titles: ["WAVE\nTYPE", "MAKE\nWAVES", "RIDE\nTHE WAVE"],
      captions: ["물결을 타는 타이포그래피", "글자에 리듬을 더해요", "우리의 리듬으로"],
    },
    {
      id: "orbit",
      name: "오비탈 블루",
      en: "Orbital Blue",
      category: "추상",
      tag: "오비탈 모션",
      bg: "#1848c8",
      ink: "#f1f5ff",
      accent: "#9be6ff",
      titles: ["ORBITAL\nBLUE", "INTO\nORBIT", "FULL\nCIRCLE"],
      captions: ["푸른 궤도를 따라서", "하나의 궤도, 새로운 시점", "다시 만나는 순간"],
    },
    {
      id: "pulse",
      name: "펄스 포스터",
      en: "Pulse Poster",
      category: "포스터",
      tag: "그래픽 포스터",
      bg: "#fc663b",
      ink: "#260f12",
      accent: "#5d2022",
      titles: ["PULSE\nMODE", "FEEL\nTHE BEAT", "PLAY\nIT LOUD"],
      captions: ["도시를 깨우는 박동", "더 크게 느끼는 리듬", "지금 함께하세요"],
    },
    {
      id: "bloom",
      name: "소프트 블룸",
      en: "Soft Bloom",
      category: "추상",
      tag: "그라데이션",
      bg: "#f1bfd2",
      ink: "#471b38",
      accent: "#c25794",
      titles: ["Soft\nBloom", "In full\nbloom", "Stay\nsoft"],
      captions: ["천천히 피어나는 색", "부드럽게 번지는 순간", "오늘도 당신답게"],
    },
    {
      id: "grid",
      name: "그리드 플레이",
      en: "Grid Play",
      category: "포스터",
      tag: "기하학 패턴",
      bg: "#c1e190",
      ink: "#112d25",
      accent: "#33724d",
      titles: ["GRID\nPLAY", "MIX\n& MATCH", "PLAY\nAGAIN"],
      captions: ["패턴에서 시작하는 놀이", "다르게 만나는 조각들", "당신의 차례예요"],
    },
  ];
  const fonts = {
    display: '"Poster", Impact, "Malgun Gothic", sans-serif',
    sans: 'Arial, "Malgun Gothic", sans-serif',
    serif: 'Georgia, "Batang", serif',
  };
  const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
  function rgb(hex) {
    return [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
  }
  function mix(a, b, f) {
    const x = rgb(a),
      y = rgb(b);
    return "rgb(" + x.map((c, i) => Math.round(c + (y[i] - c) * f)).join(",") + ")";
  }
  function norm(v) {
    const l = Math.hypot(...v) || 1;
    return v.map((n) => n / l);
  }
  function cross(a, b) {
    return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  }
  function path(u) {
    const r = 1.03 + 0.4 * Math.cos(3 * u);
    return [r * Math.cos(2 * u), r * Math.sin(2 * u), 0.7 * Math.sin(3 * u)];
  }
  function makeMesh() {
    const rings = 176,
      sides = 40,
      vals = [],
      idx = [];
    for (let i = 0; i < rings; i++) {
      const u = (i / rings) * TAU,
        c = path(u),
        p = path(u + 0.001),
        tangent = norm(p.map((n, k) => n - c[k]));
      const side = norm(cross(tangent, [0, 0, 1])),
        up = cross(tangent, side);
      for (let j = 0; j < sides; j++) {
        const v = (j / sides) * TAU,
          n = side.map((s, k) => s * Math.cos(v) + up[k] * Math.sin(v));
        const thick = 0.355 + 0.055 * Math.sin(u * 3 + 0.9);
        vals.push(...c.map((x, k) => x + n[k] * thick), ...n);
        const a = i * sides + j,
          b = ((i + 1) % rings) * sides + j,
          d = i * sides + ((j + 1) % sides),
          e = ((i + 1) % rings) * sides + ((j + 1) % sides);
        idx.push(a, b, d, b, e, d);
      }
    }
    return { v: new Float32Array(vals), i: new Uint16Array(idx) };
  }
  const mesh = makeMesh();
  const metalMaps = new Map(),
    objects = new Map();
  function metalMap(accent) {
    if (metalMaps.has(accent)) return metalMaps.get(accent);
    const n = 256,
      arr = new Uint32Array(n * n),
      tint = rgb(accent);
    for (let y = 0; y < n; y++)
      for (let x = 0; x < n; x++) {
        const a = (x / 255) * 2 - 1,
          b = (y / 255) * 2 - 1,
          c = Math.sqrt(Math.max(0, 1 - a * a - b * b));
        const rx = 2 * a * c,
          ry = 2 * b * c,
          rz = 2 * c * c - 1;
        const softbox = (d, w, s) => 1 / (1 + Math.exp(clamp((Math.abs(d) - w) * s, -50, 50)));
        const strip1 = softbox(ry + 0.2 * rx - 0.48, 0.24, 22) * (0.83 + 0.17 * rz);
        const strip2 = softbox(rx + 0.32 * ry + 0.66, 0.145, 26);
        const strip3 = softbox(ry - 0.23 * rx + 0.62, 0.065, 42);
        const dark = softbox(ry + 0.23 * rx - 0.04, 0.13, 25);
        const rim = Math.pow(1 - c, 3);
        let base = clamp(
          0.29 +
            0.12 * ry +
            0.09 * rz +
            0.66 * strip1 +
            0.46 * strip2 +
            0.69 * strip3 -
            0.27 * dark +
            0.19 * rim,
          0,
          1,
        );
        const colorBounce = clamp((0.1 - ry) * 0.72 + (0.18 - rx) * 0.18, 0, 0.58) * (1 - 0.7 * strip3);
        const color = [0, 1, 2].map((k) =>
          clamp(
            Math.round(
              255 * base * (1 - colorBounce) +
                tint[k] * colorBounce * (0.4 + 0.6 * base) +
                [6, 7, 10][k] * (1 - base),
            ),
            0,
            255,
          ),
        );
        arr[y * n + x] = (255 << 24) | (color[2] << 16) | (color[1] << 8) | color[0];
      }
    if (metalMaps.size > 10) metalMaps.clear();
    metalMaps.set(accent, arr);
    return arr;
  }
  function chrome(size, angle, accent) {
    size = Math.min(1050, Math.max(64, Math.ceil(size / 8) * 8));
    let o = objects.get(size);
    if (!o) {
      const canvas = document.createElement("canvas");
      canvas.width = canvas.height = size;
      const ctx = canvas.getContext("2d"),
        img = ctx.createImageData(size, size);
      o = {
        canvas,
        ctx,
        img,
        pixels: new Uint32Array(img.data.buffer),
        depth: new Float32Array(size * size),
        points: new Float32Array(mesh.v.length),
        key: "",
      };
      if (objects.size > 12) objects.clear();
      objects.set(size, o);
    }
    const key = angle.toFixed(4) + accent;
    if (o.key === key) return o.canvas;
    o.key = key;
    o.pixels.fill(0);
    o.depth.fill(-1e6);
    const m = metalMap(accent),
      v = mesh.v,
      p = o.points,
      ca = Math.cos(angle),
      sa = Math.sin(angle);
    const tilt = 0.58 + 0.14 * Math.sin(angle),
      ct = Math.cos(tilt),
      st = Math.sin(tilt),
      roll = -0.42,
      cr = Math.cos(roll),
      sr = Math.sin(roll);
    for (let k = 0; k < v.length; k += 3) {
      const x = v[k] * ca + v[k + 2] * sa,
        z = -v[k] * sa + v[k + 2] * ca;
      const y = v[k + 1] * ct - z * st,
        zz = v[k + 1] * st + z * ct,
        xx = x * cr - y * sr,
        yy = x * sr + y * cr;
      if (k % 6 === 0) {
        p[k] = size * (0.5 + xx * 0.267);
        p[k + 1] = size * (0.5 - yy * 0.267);
        p[k + 2] = zz;
      } else {
        p[k] = (xx * 0.5 + 0.5) * 255;
        p[k + 1] = (yy * 0.5 + 0.5) * 255;
        p[k + 2] = zz;
      }
    }
    const ix = mesh.i,
      dep = o.depth,
      pix = o.pixels;
    for (let k = 0; k < ix.length; k += 3) {
      const a = ix[k] * 6,
        b = ix[k + 1] * 6,
        c = ix[k + 2] * 6;
      if (p[a + 5] + p[b + 5] + p[c + 5] < -0.16) continue;
      const ax = p[a],
        ay = p[a + 1],
        bx = p[b],
        by = p[b + 1],
        cx = p[c],
        cy = p[c + 1];
      const den = (by - cy) * (ax - cx) + (cx - bx) * (ay - cy);
      if (Math.abs(den) < 0.001) continue;
      const x0 = Math.max(0, Math.floor(Math.min(ax, bx, cx))),
        x1 = Math.min(size - 1, Math.ceil(Math.max(ax, bx, cx)));
      const y0 = Math.max(0, Math.floor(Math.min(ay, by, cy))),
        y1 = Math.min(size - 1, Math.ceil(Math.max(ay, by, cy)));
      const sx = (by - cy) / den,
        sy = (cx - bx) / den,
        tx = (cy - ay) / den,
        ty = (ax - cx) / den;
      for (let y = y0; y <= y1; y++) {
        let u = sx * (x0 + 0.5 - cx) + sy * (y + 0.5 - cy),
          w = tx * (x0 + 0.5 - cx) + ty * (y + 0.5 - cy);
        for (let x = x0; x <= x1; x++, u += sx, w += tx) {
          const f = 1 - u - w;
          if (u < -0.001 || w < -0.001 || f < -0.001) continue;
          const j = y * size + x,
            z = u * p[a + 2] + w * p[b + 2] + f * p[c + 2];
          if (z <= dep[j]) continue;
          dep[j] = z;
          const nx = clamp((u * p[a + 3] + w * p[b + 3] + f * p[c + 3]) | 0, 0, 255);
          const ny = clamp((u * p[a + 4] + w * p[b + 4] + f * p[c + 4]) | 0, 0, 255);
          pix[j] = m[ny * 256 + nx];
        }
      }
    }
    o.ctx.putImageData(o.img, 0, 0);
    return o.canvas;
  }
  function type(ctx, txt, x, y, size, color, font = fonts.sans, weight = 700) {
    ctx.fillStyle = color;
    ctx.font = weight + " " + size + "px " + font;
    ctx.fillText(txt, x, y);
  }
  function art(ctx, t, x, y, s, phase, accent, res) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(s, s);
    if (t.id === "kinetic") {
      ctx.drawImage(chrome(res, phase + 0.34, accent), -0.56, -0.56, 1.12, 1.12);
    } else if (t.id === "wave") {
      ctx.rotate(-0.33);
      ctx.lineWidth = 0.01;
      for (let i = 0; i < 33; i++) {
        ctx.beginPath();
        for (let j = 0; j <= 84; j++) {
          const x = (j / 84 - 0.5) * 1.12,
            y = (i - 16) * 0.025 + Math.sin((j / 84) * 7.6 + i * 0.071 + phase) * 0.19;
          if (j === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.strokeStyle = i % 7 === 0 ? "#f9f0ff" : mix(t.ink, accent, i / 40);
        ctx.stroke();
      }
    } else if (t.id === "orbit") {
      ctx.rotate(-0.42 + 0.12 * Math.sin(phase));
      ctx.lineWidth = 0.002;
      for (let i = 0; i < 8; i++) {
        ctx.strokeStyle = "rgba(210,241,255,.62)";
        ctx.beginPath();
        ctx.ellipse(0, 0, 0.47 - i * 0.031, 0.17 + i * 0.009, i * 0.21, 0, TAU);
        ctx.stroke();
      }
      const balls = [
        [0.03, 0.01, 0.246],
        [-0.31, -0.23, 0.098],
        [0.32, 0.19, 0.121],
        [-0.25, 0.28, 0.059],
        [0.27, -0.31, 0.048],
      ];
      for (const [bx, by, r] of balls) {
        const x = bx + 0.035 * Math.sin(phase + bx * 9),
          y = by + 0.045 * Math.cos(phase + by * 9);
        const g = ctx.createRadialGradient(x - r * 0.42, y - r * 0.55, r * 0.02, x, y, r);
        g.addColorStop(0, "#ffffff");
        g.addColorStop(0.2, accent);
        g.addColorStop(0.5, "#76a6e9");
        g.addColorStop(0.72, "#1b4280");
        g.addColorStop(0.86, "#293a76");
        g.addColorStop(1, "#9fcfff");
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(x, y, r, 0, TAU);
        ctx.fill();
      }
    } else if (t.id === "pulse") {
      ctx.rotate(phase * 0.4);
      for (let i = 0; i < 46; i++) {
        ctx.rotate(TAU / 46);
        ctx.fillStyle = i % 4 === 0 ? accent : t.ink;
        ctx.beginPath();
        ctx.moveTo(0.09, 0);
        ctx.quadraticCurveTo(0.29, -0.15, 0.49, -0.08);
        ctx.lineTo(0.47, -0.045);
        ctx.quadraticCurveTo(0.27, -0.1, 0.09, 0.012);
        ctx.fill();
      }
    } else if (t.id === "bloom") {
      ctx.rotate(phase * 0.35);
      for (let i = 0; i < 8; i++) {
        ctx.save();
        ctx.rotate((TAU * i) / 8);
        const g = ctx.createRadialGradient(-0.08, -0.22, 0.018, 0, -0.21, 0.255);
        g.addColorStop(0, "#fff9e9");
        g.addColorStop(0.35, "#f8d6dd");
        g.addColorStop(0.72, accent);
        g.addColorStop(1, "#753456");
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.ellipse(0, -0.22, 0.155, 0.256, 0, 0, TAU);
        ctx.fill();
        ctx.restore();
      }
    } else {
      ctx.rotate(0.08 * Math.sin(phase));
      const cell = 0.23;
      for (let i = 0; i < 4; i++)
        for (let j = 0; j < 4; j++) {
          ctx.save();
          ctx.translate((i - 1.5) * cell, (j - 1.5) * cell);
          ctx.rotate(((i + j) * Math.PI) / 2 + phase * 0.24);
          ctx.fillStyle = (i + j) % 3 === 0 ? accent : t.ink;
          ctx.beginPath();
          if ((i + j) % 2 === 0) {
            ctx.arc(0, 0, cell * 0.48, 0, TAU);
          } else {
            ctx.moveTo(-cell * 0.48, -cell * 0.48);
            ctx.arc(-cell * 0.48, -cell * 0.48, cell * 0.96, 0, Math.PI / 2);
            ctx.closePath();
          }
          ctx.fill();
          ctx.restore();
        }
    }
    ctx.restore();
  }
  function wrap(ctx, raw, maxWidth) {
    const lines = [];
    for (const line of raw.split("\n")) {
      let part = "";
      for (const ch of Array.from(line)) {
        if (part && ctx.measureText(part + ch).width > maxWidth) {
          lines.push(part.trimEnd());
          part = "";
        }
        part += ch;
      }
      lines.push(part.trimEnd());
    }
    return lines;
  }
  function layoutTitle(ctx, text, maxWidth, maxHeight, preferred, font, weight) {
    const paragraphs = text.split("\n");
    let size = preferred,
      lines = [],
      step = 0;
    ctx.font = weight + " " + size + "px " + font;
    const widest = Math.max(1, ...paragraphs.map((line) => ctx.measureText(line).width));
    if (widest > maxWidth && widest < maxWidth * 1.45) size *= maxWidth / widest;
    function layout() {
      const result = [];
      for (const paragraph of paragraphs) {
        const words = paragraph.trim().split(/\s+/);
        let line = "";
        for (const word of words) {
          if (line && ctx.measureText(line + " " + word).width > maxWidth) {
            result.push(line);
            line = "";
          }
          const chunks = wrap(ctx, word, maxWidth);
          if (chunks.length > 1) {
            if (line) {
              result.push(line);
              line = "";
            }
            result.push(...chunks.slice(0, -1));
            line = chunks.at(-1);
          } else line = line ? line + " " + word : word;
        }
        result.push(line);
      }
      return result;
    }
    while (size >= 8) {
      ctx.font = weight + " " + size + "px " + font;
      lines = layout();
      step = size * (font === fonts.display ? 1.02 : 1.06);
      if (lines.length * step <= maxHeight) break;
      size *= 0.94;
    }
    return {
      lines,
      size,
      step,
      height: size + step * (lines.length - 1),
      width: Math.max(1, ...lines.map((line) => ctx.measureText(line).width)),
    };
  }
  const pictureCache = new Map();
  function picture(url) {
    if (!url) return null;
    if (!pictureCache.has(url)) {
      if (pictureCache.size >= 20) pictureCache.delete(pictureCache.keys().next().value);
      const img = new Image();
      img.src = url;
      pictureCache.set(url, img);
    }
    return pictureCache.get(url);
  }
  function sceneAt(project, time) {
    let start = 0;
    for (let i = 0; i < project.scenes.length; i++) {
      const end = start + project.scenes[i].duration;
      if (time < end || i === project.scenes.length - 1) return { index: i, start, local: time - start };
      start = end;
    }
  }
  function drawShot(canvas, project, time, { mini = false } = {}, shot = sceneAt(project, time)) {
    const ctx = canvas.getContext("2d", { alpha: false }),
      W = 1000,
      H = (W * canvas.height) / canvas.width,
      scale = canvas.width / W;
    const t = templates.find((v) => v.id === project.template) || templates[0],
      { index, local } = shot,
      scene = project.scenes[index];
    const accent = project.accent || t.accent,
      portrait = H > W * 1.15,
      square = !portrait && H > W * 0.8;
    ctx.save();
    ctx.setTransform(scale, 0, 0, scale, 0, 0);
    ctx.fillStyle = t.bg;
    ctx.fillRect(0, 0, W, H);
    if (t.id === "kinetic") {
      const g = ctx.createRadialGradient(W * 0.68, H * 0.48, 0, W * 0.68, H * 0.48, W * 0.65);
      g.addColorStop(0, "#343933");
      g.addColorStop(0.6, "#1a1d1a");
      g.addColorStop(1, "#101210");
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = "rgba(212,231,208,.15)";
      for (let x = 20; x < W; x += 24) for (let y = 20; y < H; y += 24) ctx.fillRect(x, y, 1.35, 1.35);
    }
    const featured = Boolean(scene.photo);
    const img = picture(scene.photo || project.image);
    if (img?.complete && img.naturalWidth) {
      const progress = clamp(local / scene.duration, 0, 1);
      const zoom = !featured
        ? 1
        : scene.camera === "in"
          ? 1 + 0.15 * progress
          : scene.camera === "out"
            ? 1.15 - 0.15 * progress
            : 1;
      const z = Math.max(W / img.width, H / img.height) * zoom;
      const focus = { left: [0, 0.5], right: [1, 0.5], top: [0.5, 0], bottom: [0.5, 1] }[scene.focus] || [
        0.5, 0.5,
      ];
      ctx.globalAlpha = featured ? 1 : 0.4;
      ctx.drawImage(
        img,
        (W - img.width * z) * focus[0],
        (H - img.height * z) * focus[1],
        img.width * z,
        img.height * z,
      );
      ctx.globalAlpha = 1;
      ctx.fillStyle = featured
        ? "rgba(0,0,0," + (scene.tint ?? 32) / 100 + ")"
        : t.id === "kinetic"
          ? "rgba(0,0,0,.28)"
          : "rgba(255,255,255,.21)";
      ctx.fillRect(0, 0, W, H);
    }
    const intensity = project.strength / 100,
      phase = (time / 15) * TAU * (project.motion === "fast" ? 2 : 1) * intensity;
    let s = portrait ? W * 0.89 : square ? W * 0.69 : W * 0.49;
    const breathe =
      project.motion === "pulse" ? 1 + 0.065 * Math.sin(phase * 3) : 1 + 0.022 * Math.sin(phase * 2);
    const x = portrait ? W * 0.51 : square ? W * 0.68 : W * 0.728,
      y = portrait ? H * 0.32 : square ? H * 0.45 : H * 0.5;
    if (project.motion === "float") ctx.translate(0, Math.sin(phase) * H * 0.034);
    if (!featured || scene.graphic) art(ctx, t, x, y, s * breathe, phase, accent, Math.ceil(s * scale));
    if (project.motion === "float") ctx.translate(0, -Math.sin(phase) * H * 0.034);
    const margin = mini ? W * 0.06 : W * 0.06,
      headerY = portrait ? H * 0.067 : H * 0.1;
    const ink = scene.ink || (featured ? "#ffffff" : t.ink),
      faint = mix(t.bg, t.ink, 0.52);
    if (!mini && project.showFrame !== false) {
      ctx.fillStyle = t.id === "kinetic" ? accent : ink;
      ctx.fillRect(margin, headerY - 10, 10, 10);
      type(
        ctx,
        (project.brand ?? "FORM STUDIES") + "   /   " + String(index + 1).padStart(2, "0"),
        margin + 20,
        headerY,
        11.2,
        ink,
        'Consolas, "Malgun Gothic", monospace',
        500,
      );
      ctx.textAlign = "right";
      type(ctx, "MOTION SERIES", W - margin, headerY, 10.8, faint, "Consolas, monospace", 500);
      ctx.textAlign = "left";
    }
    let font = fonts[project.font] || fonts.display,
      weight = project.font === "display" ? 400 : 800;
    if (t.id === "bloom" && project.font === "display") {
      font = fonts.serif;
      weight = 500;
    }
    if (/[가-힣]/.test(scene.title) && project.font === "display") {
      font = '"Malgun Gothic", "Apple SD Gothic Neo", sans-serif';
      weight = 800;
    }
    const prevTransition = project.scenes[index - 1]?.transition || "cut";
    const shift = index > 0 && prevTransition === "cut" ? Math.max(0, 1 - local / 0.42) ** 3 : 0;
    const textBottom = portrait ? H * 0.78 : square ? H * 0.75 : H * 0.7;
    const maxWidth = featured ? W * 0.88 : portrait ? W * 0.87 : square ? W * 0.6 : W * 0.5;
    const title = layoutTitle(
      ctx,
      scene.title,
      maxWidth,
      portrait ? H * 0.24 : square ? H * 0.46 : H * 0.56,
      ((portrait ? W * 0.165 : square ? W * 0.145 : H * 0.245) * project.typeSize) / 100,
      font,
      weight,
    );
    const capSize = portrait ? 24 : 15,
      capGap = portrait ? 48 : 33,
      capStep = portrait ? 28 : 18;
    ctx.font = "500 " + capSize + "px " + fonts.sans;
    const caps = !mini && scene.caption ? wrap(ctx, scene.caption, W * 0.85).slice(0, 3) : [];
    const blockWidth = Math.max(title.width, ...caps.map((line) => ctx.measureText(line).width));
    const blockHeight =
      title.height +
      (caps.length ? capGap + (caps.length - 1) * capStep + capSize * 0.28 : title.size * 0.15);
    const padX = W * 0.025,
      padY = H * 0.025,
      travelX = Math.max(0, W - 2 * padX - blockWidth),
      travelY = Math.max(0, H - 2 * padY - blockHeight);
    const left = scene.placement ? padX + scene.placement.x * travelX : margin;
    const top = scene.placement ? padY + scene.placement.y * travelY : textBottom - title.height;
    const baseline = top + title.height;
    ctx.save();
    const enter = mini ? 1 : clamp(local / 0.75, 0, 1),
      eased = 1 - (1 - enter) ** 3,
      effect = scene.entrance || "default";
    if (effect === "default") {
      ctx.translate(0, shift * H * 0.035);
      ctx.globalAlpha = 1 - shift * 0.65;
    } else if (effect === "rise") {
      ctx.translate(0, (1 - eased) * H * 0.09);
      ctx.globalAlpha = eased;
    } else if (effect === "pop") {
      const zoom = 1 - 0.38 * (1 - eased) + 0.1 * Math.sin(Math.PI * enter);
      ctx.translate(left, baseline);
      ctx.scale(zoom, zoom);
      ctx.translate(-left, -baseline);
      ctx.globalAlpha = eased;
    }
    let remainingChars = Math.ceil(enter * title.lines.reduce((n, line) => n + Array.from(line).length, 0));
    title.lines.forEach((line, i) => {
      if (effect === "type" && enter < 1) {
        const chars = Array.from(line);
        line = chars.slice(0, Math.max(0, remainingChars)).join("");
        remainingChars -= chars.length;
      }
      if (effect === "count" && enter < 1) {
        line = line.replace(/\d[\d,]*(?:\.\d+)?/g, (value) => {
          const decimals = (value.split(".")[1] || "").length;
          if (decimals > 10 || value.length > 16) return value;
          return (Number(value.replaceAll(",", "")) * eased).toLocaleString("en-US", {
            useGrouping: value.includes(","),
            minimumFractionDigits: decimals,
            maximumFractionDigits: decimals,
          });
        });
      }
      const dot = line.endsWith("."),
        main = dot ? line.slice(0, -1) : line;
      const y = top + title.size + i * title.step;
      type(ctx, main, left, y, title.size, ink, font, weight);
      if (dot) type(ctx, ".", left + ctx.measureText(main).width, y, title.size, accent, font, weight);
    });
    ctx.restore();
    if (!mini) {
      caps
        .slice(0, 3)
        .forEach((l, j) =>
          type(ctx, l, left, baseline + capGap + j * capStep, portrait ? 24 : 15, ink, fonts.sans, 500),
        );
      if (project.showFrame !== false) {
        const fy = H * 0.92;
        ctx.fillStyle = t.id === "kinetic" ? accent : ink;
        for (let i = 0; i < 14; i++) ctx.fillRect(margin + i * 3.7, fy - 9, 1 + ((i * 7) % 3), 11);
        type(
          ctx,
          project.name.toUpperCase().slice(0, 35),
          margin + 66,
          fy,
          10.3,
          faint,
          'Consolas, "Malgun Gothic", monospace',
          500,
        );
        ctx.textAlign = "right";
        type(ctx, "15 SEC    /    30 FPS", W - margin, fy, 10.3, faint, "Consolas, monospace", 500);
        ctx.textAlign = "left";
      }
    }
    ctx.restore();
    return {
      left: left / W,
      top: top / H,
      width: blockWidth / W,
      height: blockHeight / H,
      travelX: travelX / W,
      travelY: travelY / H,
      x: travelX ? (left - padX) / travelX : 0,
      y: travelY ? (top - padY) / travelY : 0,
    };
  }
  const incoming = document.createElement("canvas");
  const transitionSeconds = 0.55;
  function composite(canvas, project, time, options) {
    const shot = sceneAt(project, time),
      s = project.scenes[shot.index];
    const box = drawShot(canvas, project, time, options, shot);
    const remaining = s.duration - shot.local;
    if (
      options.mini ||
      !s.transition ||
      s.transition === "cut" ||
      shot.index === project.scenes.length - 1 ||
      remaining >= transitionSeconds
    )
      return box;
    const w = canvas.width,
      h = canvas.height;
    if (incoming.width !== w || incoming.height !== h) {
      incoming.width = w;
      incoming.height = h;
    }
    drawShot(incoming, project, time, options, { index: shot.index + 1, local: 0 });
    const q = clamp(1 - remaining / transitionSeconds, 0, 1),
      eased = q * q * (3 - 2 * q);
    const ctx = canvas.getContext("2d");
    ctx.save();
    if (s.transition === "fade") ctx.globalAlpha = eased;
    if (s.transition === "wipe") {
      ctx.beginPath();
      ctx.rect(0, 0, w * eased, h);
      ctx.clip();
    }
    ctx.drawImage(incoming, s.transition === "slide" ? w * (1 - eased) : 0, 0);
    ctx.restore();
    return null;
  }
  function draw(canvas, project, time, options = {}) {
    const box = composite(canvas, project, time, options);
    const logo = picture(project.logo);
    if (logo?.complete && logo.naturalWidth) {
      const w = canvas.width,
        h = canvas.height,
        short = Math.min(w, h);
      const size = (project.logoSize ?? 17) / 100;
      const scale = Math.min((short * size * 1.55) / logo.width, (short * size * 0.66) / logo.height);
      const lw = logo.width * scale,
        lh = logo.height * scale,
        corner = project.logoCorner || "tr";
      const x = corner.endsWith("r") ? w - w * 0.06 - lw : w * 0.06;
      const marginY = h * (project.showFrame === false ? 0.055 : 0.13);
      const y = corner.startsWith("b") ? h - marginY - lh : marginY;
      canvas.getContext("2d").drawImage(logo, x, y, lw, lh);
    }
    return box;
  }
  function imagesOf(p) {
    return [...new Set([p.image, p.logo, ...p.scenes.map((s) => s.photo)].filter(Boolean))];
  }
  function fresh(id = "kinetic") {
    const t = templates.find((x) => x.id === id) || templates[0];
    return {
      version: 1,
      name: t.en,
      brand: "FORM STUDIES",
      showFrame: true,
      template: t.id,
      ratio: "16:9",
      accent: t.accent,
      font: "display",
      typeSize: 100,
      motion: "turn",
      strength: 100,
      track: "none",
      image: "",
      scenes: t.titles.map((title, i) => ({ title, caption: t.captions[i], duration: 5 })),
    };
  }
  return { templates, frames: 450, draw, sceneAt, fresh, picture, imagesOf, transitionSeconds };
})();
