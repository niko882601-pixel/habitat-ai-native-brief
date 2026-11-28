/* Habitat world — original architecture for this brief. */
(function () {
  const Z = {
    rise: 28, extremes: 62, steer: 104, doors: 148,
    workshop: 208, clocks: 246, library: 282, path: 328,
    table: 378, ladder: 428, outer: 478, script: 530, colonnade: 590
  };

  function buildHabitat(scene, renderer) {
    const root = new THREE.Group();
    root.name = "habitat";
    scene.add(root);

    /* ---------- procedural materials ---------- */
    function canvasTex(w, h, draw, repeatX, repeatY) {
      const c = document.createElement("canvas");
      c.width = w; c.height = h;
      draw(c.getContext("2d"), w, h);
      const tex = new THREE.CanvasTexture(c);
      if (THREE.SRGBColorSpace) tex.colorSpace = THREE.SRGBColorSpace;
      tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
      tex.repeat.set(repeatX || 1, repeatY || 1);
      tex.anisotropy = 4;
      tex.needsUpdate = true;
      return tex;
    }
    function cloneMap(tex, rx, ry) {
      const t = tex.clone();
      t.repeat = t.repeat.clone();
      t.repeat.set(rx, ry);
      t.needsUpdate = true;
      return t;
    }
    const mapPlaster = canvasTex(256, 256, (g, w, h) => {
      g.fillStyle = "#d8cbb8"; g.fillRect(0, 0, w, h);
      for (let i = 0; i < 2400; i++) {
        g.fillStyle = "rgba(80,60,40," + (Math.random() * 0.07) + ")";
        g.fillRect(Math.random() * w, Math.random() * h, 1 + Math.random() * 2, 1);
      }
    }, 2, 2);
    const mapStone = canvasTex(256, 256, (g, w, h) => {
      g.fillStyle = "#5a5348"; g.fillRect(0, 0, w, h);
      for (let y = 0; y < h; y += 28) {
        g.strokeStyle = "rgba(20,16,12,0.28)";
        g.beginPath(); g.moveTo(0, y + 2); g.lineTo(w, y + 2); g.stroke();
        const off = (y / 28) % 2 === 0 ? 0 : 40;
        for (let x = off; x < w; x += 80) {
          g.strokeStyle = "rgba(20,16,12,0.22)";
          g.strokeRect(x, y, 80, 28);
        }
      }
    }, 3, 3);
    const mapOak = canvasTex(256, 256, (g, w, h) => {
      g.fillStyle = "#5c3d24"; g.fillRect(0, 0, w, h);
      for (let y = 0; y < h; y++) {
        const n = Math.sin(y * 0.11) * 10 + Math.sin(y * 0.031) * 20;
        g.fillStyle = "rgba(20,10,4," + (0.08 + (Math.sin(y * 0.2) * 0.04 + 0.04)) + ")";
        g.fillRect(0, y, w, 1);
        g.fillStyle = "rgba(120,80,40,0.06)";
        g.fillRect(n, y, w * 0.65, 1);
      }
    }, 1, 2);
    const mapPaper = canvasTex(256, 256, (g, w, h) => {
      g.fillStyle = "#eadfcb"; g.fillRect(0, 0, w, h);
      for (let i = 0; i < 1800; i++) {
        g.fillStyle = "rgba(80,60,30," + (Math.random() * 0.06) + ")";
        g.fillRect(Math.random() * w, Math.random() * h, 1, 1);
      }
    }, 1, 1);
    const mapInk = canvasTex(256, 256, (g, w, h) => {
      g.fillStyle = "#2c2722"; g.fillRect(0, 0, w, h);
      for (let i = 0; i < 800; i++) {
        g.fillStyle = "rgba(0,0,0," + (Math.random() * 0.15) + ")";
        g.fillRect(Math.random() * w, Math.random() * h, 2, 2);
      }
    }, 1, 1);

    function std(color, opts) {
      opts = opts || {};
      const m = new THREE.MeshStandardMaterial({
        color: color,
        roughness: opts.roughness == null ? 0.8 : opts.roughness,
        metalness: opts.metalness || 0,
        map: opts.map || null,
        emissive: opts.emissive || 0x000000,
        emissiveIntensity: opts.emissiveIntensity || 0,
        transparent: !!opts.transparent,
        opacity: opts.opacity == null ? 1 : opts.opacity,
        side: opts.side || THREE.FrontSide,
        envMapIntensity: opts.env == null ? 0.55 : opts.env
      });
      return m;
    }

    const mats = {
      plaster: std(0xe6daca, { roughness: 0.9, map: mapPlaster, env: 0.25 }),
      ink: std(0x2e2924, { roughness: 0.9, map: mapInk, env: 0.2 }),
      stone: std(0x6a6358, { roughness: 0.92, map: mapStone, metalness: 0.04, env: 0.3 }),
      floor: std(0x4e473c, { roughness: 0.7, map: mapStone, metalness: 0.06, env: 0.35 }),
      oak: std(0x6a4528, { roughness: 0.55, map: mapOak, metalness: 0.04, env: 0.4 }),
      oakDark: std(0x3c2616, { roughness: 0.62, map: mapOak, env: 0.35 }),
      brass: std(0xb08950, { roughness: 0.32, metalness: 0.85, env: 1.1 }),
      paper: std(0xeadfcb, { roughness: 0.88, map: mapPaper, env: 0.2 }),
      seal: std(0x9c2b1a, { roughness: 0.42, metalness: 0.15, env: 0.5 }),
      copper: std(0x9a552c, { roughness: 0.38, metalness: 0.75, env: 0.9 }),
      cage: std(0x9aa0a6, { roughness: 0.28, metalness: 0.82, env: 1.0 }),
      ceiling: std(0xcbbba6, { roughness: 0.95, env: 0.15 }),
      slate: std(0x1a1e22, { roughness: 0.45, metalness: 0.15, emissive: 0x1c2428, emissiveIntensity: 0.18, env: 0.4 }),
      leather: std(0x3a2214, { roughness: 0.7, env: 0.3 }),
      night: std(0xc5d6ea, { roughness: 0.18, emissive: 0x7ea8c6, emissiveIntensity: 0.95, transparent: true, opacity: 0.88, env: 0.2 }),
      nightWarm: std(0xf0d8b0, { roughness: 0.2, emissive: 0xe0b070, emissiveIntensity: 0.7, transparent: true, opacity: 0.8, env: 0.2 }),
      glowWarm: std(0xffe3b0, { roughness: 0.4, emissive: 0xffc37a, emissiveIntensity: 2.0, env: 0 }),
      glowCool: std(0xc5d4e0, { roughness: 0.45, emissive: 0x8fb0c8, emissiveIntensity: 1.2, env: 0 }),
      pathOff: std(0x5a3218, { roughness: 0.45, metalness: 0.55, emissive: 0xc46a30, emissiveIntensity: 0.12, env: 0.7 }),
      roof: std(0x4a3a2c, { roughness: 0.85, map: mapInk, env: 0.25 }),
      roofTile: std(0x5a4030, { roughness: 0.8, env: 0.3 }),
      soil: std(0x141210, { roughness: 1, env: 0.1 })
    };

    const box = new THREE.BoxGeometry(1, 1, 1);
    const cyl = new THREE.CylinderGeometry(1, 1, 1, 28);
    const cyl8 = new THREE.CylinderGeometry(1, 1, 1, 10);
    const plane = new THREE.PlaneGeometry(1, 1);
    const sphere = new THREE.SphereGeometry(1, 20, 16);
    const disc = new THREE.CircleGeometry(1, 40);

    function m(geo, mat, x, y, z, sx, sy, sz, rx, ry, rz, shadow) {
      const mesh = new THREE.Mesh(geo, mat);
      mesh.position.set(x || 0, y || 0, z || 0);
      mesh.scale.set(sx == null ? 1 : sx, sy == null ? 1 : sy, sz == null ? 1 : sz);
      if (rx) mesh.rotation.x = rx;
      if (ry) mesh.rotation.y = ry;
      if (rz) mesh.rotation.z = rz;
      const sh = shadow !== false;
      mesh.castShadow = sh && (sy == null ? 1 : sy) > 0.12;
      mesh.receiveShadow = sh;
      return mesh;
    }

    /* glow sprite */
    const glowC = document.createElement("canvas");
    glowC.width = glowC.height = 128;
    (function (g) {
      const grd = g.createRadialGradient(64, 64, 0, 64, 64, 64);
      grd.addColorStop(0, "rgba(255,236,200,1)");
      grd.addColorStop(0.25, "rgba(255,200,120,0.45)");
      grd.addColorStop(1, "rgba(255,160,60,0)");
      g.fillStyle = grd; g.fillRect(0, 0, 128, 128);
    })(glowC.getContext("2d"));
    const glowTex = new THREE.CanvasTexture(glowC);
    function glow(scale, color, intensity) {
      const mat = new THREE.SpriteMaterial({
        map: glowTex, color: color || 0xffe0b0, blending: THREE.AdditiveBlending,
        depthWrite: false, transparent: true, opacity: intensity == null ? 0.85 : intensity
      });
      const s = new THREE.Sprite(mat);
      s.scale.set(scale, scale, 1);
      s.castShadow = false;
      s.receiveShadow = false;
      return s;
    }

    function plate(text, pw, ph, opts) {
      opts = opts || {};
      const W = opts.cw || 1024, H = opts.ch || 256;
      const c = document.createElement("canvas");
      c.width = W; c.height = H;
      const g = c.getContext("2d");
      if (opts.bg) { g.fillStyle = opts.bg; g.fillRect(0, 0, W, H); }
      g.fillStyle = opts.color || "#f3eadc";
      g.textAlign = opts.align || "center";
      g.textBaseline = "middle";
      const family = opts.serif !== false ? '"Noto Serif SC","Habitat Serif",serif' : '"Noto Sans SC","Habitat Sans",sans-serif';
      const size = opts.size || 64;
      g.font = (opts.weight || "600") + " " + size + "px " + family;
      const lines = String(text).split("\n");
      const lh = size * 1.25;
      const y0 = H / 2 - ((lines.length - 1) * lh) / 2;
      const x = opts.align === "left" ? 48 : W / 2;
      lines.forEach((ln, i) => g.fillText(ln, x, y0 + i * lh));
      const tex = new THREE.CanvasTexture(c);
      if (THREE.SRGBColorSpace) tex.colorSpace = THREE.SRGBColorSpace;
      tex.needsUpdate = true;
      const mat = new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false, opacity: opts.opacity == null ? 1 : opts.opacity });
      const mesh = new THREE.Mesh(plane, mat);
      mesh.scale.set(pw, ph, 1);
      if (!opts.flat) mesh.rotation.y = Math.PI;
      mesh.castShadow = false;
      return mesh;
    }

    function contact(x, y, z, r) {
      const mat = new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.28, depthWrite: false });
      const d = new THREE.Mesh(disc, mat);
      d.rotation.x = -Math.PI / 2;
      d.position.set(x, y + 0.015, z);
      d.scale.set(r, r, 1);
      d.castShadow = false;
      root.add(d);
      return d;
    }

    function chair(x, y, z, mat, rotY) {
      const g = new THREE.Group();
      g.position.set(x, y, z);
      if (rotY) g.rotation.y = rotY;
      g.add(m(box, mat, 0, 0.48, 0, 0.72, 0.08, 0.72));
      g.add(m(box, mat, 0, 0.98, -0.32, 0.72, 0.92, 0.08));
      [[-0.28, -0.28], [0.28, -0.28], [-0.28, 0.28], [0.28, 0.28]].forEach(([sx, sz]) => {
        g.add(m(cyl, mat, sx, 0.24, sz, 0.04, 0.48, 0.04));
      });
      root.add(g);
      return g;
    }

    function lamp(x, y, z, tall) {
      const g = new THREE.Group();
      g.position.set(x, y, z);
      const h = tall || 1.5;
      g.add(m(cyl, mats.brass, 0, h * 0.45, 0, 0.025, h, 0.025));
      g.add(m(cyl, mats.glowWarm, 0, h + 0.12, 0, 0.18, 0.14, 0.18));
      const gl = glow(1.6, 0xffd9a0, 0.7);
      gl.position.set(0, h + 0.12, 0);
      g.add(gl);
      root.add(g);
      return g;
    }

    /* ---------- ground + plinth (so the aerial reads as a real estate) ---------- */
    root.add(m(box, mats.soil, 0, -1.6, 310, 90, 1.6, 720, 0, 0, 0, false));
    const plinth = m(box, mats.stone, 0, -0.55, 310, 40, 1.1, 656);
    root.add(plinth);
    // plinth edge / step
    root.add(m(box, mats.ink, 0, 0.02, 310, 38, 0.06, 652, 0, 0, 0, false));
    const floor = m(box, mats.floor, 0, 0.0, 310, 34, 0.12, 648);
    root.add(floor);

    function gableRoof(z, w, l, eavesY, riseH, mat) {
      const g = new THREE.Group();
      g.position.z = z;
      const ang = Math.atan2(riseH, w / 2);
      const slen = Math.sqrt(riseH * riseH + (w / 2) * (w / 2));
      g.add(m(box, mat || mats.roof, -w / 4, eavesY + riseH / 2, 0, slen + 0.3, 0.1, l + 0.5, 0, 0, ang, false));
      g.add(m(box, mat || mats.roof, w / 4, eavesY + riseH / 2, 0, slen + 0.3, 0.1, l + 0.5, 0, 0, -ang, false));
      g.add(m(box, mats.brass, 0, eavesY + riseH + 0.04, 0, 0.14, 0.08, l + 0.55, 0, 0, 0, false));
      // gable ends
      g.add(m(box, mats.plaster, 0, eavesY + riseH / 2, -l / 2, w - 0.2, riseH, 0.12, 0, 0, 0, false));
      g.add(m(box, mats.plaster, 0, eavesY + riseH / 2, l / 2, w - 0.2, riseH, 0.12, 0, 0, 0, false));
      root.add(g);
      return g;
    }
    function flatRoofAt(x, z, w, l, y, parapet) {
      root.add(m(box, mats.roof, x, y, z, w + 0.6, 0.16, l + 0.6, 0, 0, 0, false));
      if (parapet) {
        const p = parapet;
        root.add(m(box, mats.stone, x, y + p / 2, z - l / 2, w + 0.7, p, 0.16, 0, 0, 0, false));
        root.add(m(box, mats.stone, x, y + p / 2, z + l / 2, w + 0.7, p, 0.16, 0, 0, 0, false));
        root.add(m(box, mats.stone, x - w / 2, y + p / 2, z, 0.16, p, l + 0.7, 0, 0, 0, false));
        root.add(m(box, mats.stone, x + w / 2, y + p / 2, z, 0.16, p, l + 0.7, 0, 0, 0, false));
      }
    }
    function flatRoof(z, w, l, y, parapet) { flatRoofAt(0, z, w, l, y, parapet); }

    function roomShell(z, len, width, height, openFront, openBack, opts) {
      opts = opts || {};
      const g = new THREE.Group();
      g.position.z = z;
      const w = width, h = height, l = len;
      const fl = opts.floor || mats.floor;
      const wall = opts.wall || mats.plaster;
      const ceil = opts.ceil || mats.ceiling;
      g.add(m(box, fl, 0, 0.03, 0, w - 0.3, 0.06, l - 0.3));
      g.add(m(box, wall, -w / 2, h / 2, 0, 0.3, h, l));
      g.add(m(box, wall, w / 2, h / 2, 0, 0.3, h, l));
      g.add(m(box, ceil, 0, h, 0, w, 0.2, l, 0, 0, 0, false));
      if (!openBack) g.add(m(box, wall, 0, h / 2, l / 2, w, h, 0.3));
      if (!openFront) g.add(m(box, wall, 0, h / 2, -l / 2, w, h, 0.3));
      if (opts.wainscot) {
        g.add(m(box, mats.oakDark, -w / 2 + 0.16, 1.0, 0, 0.08, 2.0, l - 0.2));
        g.add(m(box, mats.oakDark, w / 2 - 0.16, 1.0, 0, 0.08, 2.0, l - 0.2));
      }
      // cornice
      g.add(m(box, mats.brass, 0, h - 0.12, 0, w - 0.15, 0.04, l - 0.15, 0, 0, 0, false));
      root.add(g);
      if (opts.roof === "gable") gableRoof(z, w + 0.8, l + 0.6, h, opts.roofH || 2.2, mats.roof);
      else if (opts.roof !== "none") flatRoof(z, w, l, h + 0.08, opts.parapet == null ? 0.55 : opts.parapet);
      return g;
    }

    function connector(z0, z1, width, height) {
      const mid = (z0 + z1) / 2, len = Math.abs(z1 - z0);
      const w = width || 6.5, h = height || 3.6;
      root.add(m(box, mats.stone, 0, 0.04, mid, w, 0.08, len));
      root.add(m(box, mats.plaster, -w / 2, h / 2, mid, 0.18, h, len));
      root.add(m(box, mats.plaster, w / 2, h / 2, mid, 0.18, h, len));
      root.add(m(box, mats.ceiling, 0, h, mid, w, 0.14, len, 0, 0, 0, false));
      flatRoof(mid, w, len, h + 0.08, 0.35);
    }

    /* ---------- 0/1 paper plane at origin ---------- */
    const paperMat = mats.paper.clone();
    paperMat.transparent = true;
    paperMat.opacity = 1;
    const paper = m(box, paperMat, 0, 1.2, 0, 8.2, 0.04, 10.6);
    paper.name = "paper";
    root.add(paper);

    /* ---------- 2 rise: org boxes become rooms ---------- */
    const rise = new THREE.Group();
    rise.position.set(0, 0, Z.rise);
    const riseBoxes = [];
    const layout = [
      { x: 0, z: -6, w: 3.6, d: 2.8, h: 5.2 },
      { x: -6.8, z: 4.2, w: 3.8, d: 3.6, h: 3.8 },
      { x: -2.25, z: 4.2, w: 3.8, d: 3.6, h: 3.4 },
      { x: 2.25, z: 4.2, w: 3.8, d: 3.6, h: 4.0 },
      { x: 6.8, z: 4.2, w: 3.8, d: 3.6, h: 3.6 }
    ];
    layout.forEach((b, i) => {
      const g = new THREE.Group();
      g.add(m(box, i === 0 ? mats.oakDark : mats.plaster, 0, 0, 0, b.w, b.h, b.d));
      g.add(m(box, mats.brass, 0, b.h / 2 + 0.05, 0, b.w + 0.12, 0.07, b.d + 0.12, 0, 0, 0, false));
      // small roof cap so aerial has mass
      g.add(m(box, mats.roof, 0, b.h / 2 + 0.18, 0, b.w + 0.3, 0.16, b.d + 0.3, 0, 0, 0, false));
      g.position.set(b.x, 0, b.z);
      g.userData = { h: b.h };
      rise.add(g);
      riseBoxes.push(g);
    });
    rise.add(m(box, mats.stone, 0, 0.08, -1, 0.4, 0.16, 8.4));
    rise.add(m(box, mats.stone, 0, 0.08, 2.4, 14.4, 0.16, 0.4));
    root.add(rise);

    connector(Z.rise + 8, Z.extremes - 16, 8, 3.2);

    /* ---------- 3 two extremes: metal cage vs open scatter court ---------- */
    const extremes = new THREE.Group();
    extremes.position.z = Z.extremes;
    // left-on-screen = +X after yaw; we place the cage at +X (screen left, under typography sometimes — wait we flipped so cage is screen left = +X)
    const cage = new THREE.Group();
    cage.position.set(8.6, 0, 1.0);
    cage.add(m(box, mats.ink, 0, 0.06, 0, 7.0, 0.1, 8.0));
    cage.add(m(box, mats.plaster, 0, 2.4, 3.95, 7.2, 4.8, 0.22));
    cage.add(m(box, mats.plaster, 3.55, 2.4, 0, 0.22, 4.8, 8.2)); // outer
    cage.add(m(box, mats.ink, 0, 4.85, 0, 7.2, 0.14, 8.2));
    flatRoofAt(8.6, Z.extremes + 1.0, 7.4, 8.4, 5.05, 0.3);
    // bars face camera (-Z) and aisle (-X, toward center from +X cage)
    for (let i = 0; i < 9; i++) {
      const x = -3.0 + i * 0.75;
      cage.add(m(cyl, mats.cage, x, 2.3, -3.95, 0.05, 4.6, 0.05));
    }
    for (let i = 0; i < 8; i++) {
      const z = -3.2 + i * 0.95;
      cage.add(m(cyl, mats.cage, -3.5, 2.3, z, 0.05, 4.6, 0.05));
    }
    cage.add(m(box, mats.oak, 0, 0.7, 0.3, 1.7, 0.1, 1.0));
    const cageLamp = m(sphere, mats.glowCool, 0, 3.7, 0, 0.16, 0.16, 0.16, 0, 0, 0, false);
    cage.add(cageLamp);
    const cg = glow(2.2, 0xb0d0e8, 0.55);
    cg.position.set(0, 3.7, 0);
    cage.add(cg);
    extremes.add(cage);

    const voidG = new THREE.Group();
    voidG.position.set(-8.8, 0, 1.0);
    voidG.add(m(box, mats.ink, 0, 0.04, 0, 9.2, 0.08, 11));
    const keys = [];
    for (let i = 0; i < 18; i++) {
      const kx = (i % 6 - 2.5) * 1.15 + (i * 0.03);
      const kz = Math.floor(i / 6) * 1.8 - 2.4 + (i % 4) * 0.18;
      const key = m(box, mats.brass, kx, 0.15, kz, 0.78, 0.07, 0.3);
      key.rotation.y = i * 0.37;
      voidG.add(key);
      keys.push(key);
      const sheet = mats.paper.clone();
      const pg = m(box, sheet, kx * 0.7, 0.035, kz + 0.45, 0.9, 0.012, 0.62);
      pg.rotation.y = i * 0.22;
      voidG.add(pg);
    }
    const voidGlow = m(sphere, mats.glowWarm, 0, 2.2, 0, 0.2, 0.2, 0.2, 0, 0, 0, false);
    voidG.add(voidGlow);
    const vg = glow(3.4, 0xffc070, 0.5);
    vg.position.set(0, 2.2, 0);
    voidG.add(vg);
    extremes.add(voidG);

    const gate = new THREE.Group();
    const jambL = m(box, mats.brass, -1.85, 2.4, 4.4, 0.22, 4.8, 0.22);
    const jambR = m(box, mats.brass, 1.85, 2.4, 4.4, 0.22, 4.8, 0.22);
    const lintel = m(box, mats.brass, 0, 4.85, 4.4, 4.0, 0.22, 0.28);
    gate.add(jambL, jambR, lintel);
    const doorL = m(box, mats.oak, 0, 0, 0, 1.7, 4.4, 0.1);
    const doorR = m(box, mats.oak, 0, 0, 0, 1.7, 4.4, 0.1);
    const dL = new THREE.Group(); dL.position.set(-1.8, 0, 4.4); doorL.position.set(0.85, 2.2, 0); dL.add(doorL);
    const dR = new THREE.Group(); dR.position.set(1.8, 0, 4.4); doorR.position.set(-0.85, 2.2, 0); dR.add(doorR);
    gate.add(dL, dR);
    extremes.add(gate);
    root.add(extremes);
    contact(8.6, 0, Z.extremes + 1, 4.2);
    contact(-8.8, 0, Z.extremes + 1, 5);

    connector(Z.extremes + 10, Z.steer - 12, 8, 4.2);

    /* ---------- 4 steering hall: intimate council chamber ---------- */
    roomShell(Z.steer, 20, 16, 6.4, true, true, { floor: mats.oak, wainscot: true, roof: "flat", parapet: 0.7 });
    // tall windows — warm on one side, cool on the other
    for (let i = 0; i < 4; i++) {
      const zz = Z.steer - 7 + i * 4.4;
      root.add(m(plane, mats.nightWarm, 7.82, 3.3, zz, 2.6, 3.4, 1, 0, -Math.PI / 2, 0, false));
      root.add(m(plane, mats.night, -7.82, 3.3, zz, 2.6, 3.4, 1, 0, Math.PI / 2, 0, false));
    }
    const table = m(box, mats.oak, 0, 0.78, Z.steer, 3.4, 0.11, 10.2);
    root.add(table);
    [[-1.35, -4.4], [1.35, -4.4], [-1.35, 4.4], [1.35, 4.4]].forEach(([x, z]) => {
      root.add(m(cyl, mats.oakDark, x, 0.39, Z.steer + z, 0.08, 0.78, 0.08));
    });
    // blotter + papers on the table
    root.add(m(box, mats.leather, 0, 0.85, Z.steer - 1.4, 1.6, 0.02, 2.2));
    root.add(m(box, mats.paper, 0.3, 0.88, Z.steer + 0.6, 0.7, 0.01, 0.95));
    root.add(m(box, mats.paper, -0.35, 0.89, Z.steer + 0.9, 0.65, 0.01, 0.85, 0, 0.2, 0));
    const lampPole = m(cyl, mats.brass, 0, 1.7, Z.steer + 1.2, 0.03, 1.55, 0.03);
    const lampShade = m(cyl, mats.glowWarm, 0, 2.55, Z.steer + 1.2, 0.38, 0.22, 0.38, 0, 0, 0, false);
    root.add(lampPole, lampShade);
    const tglow = glow(2.8, 0xffd090, 0.8);
    tglow.position.set(0, 2.55, Z.steer + 1.2);
    root.add(tglow);
    chair(0, 0, Z.steer - 5.5, mats.oakDark, 0);
    // side bays: desks, paper, brass lamps — no blue screens
    for (let s = -1; s <= 1; s += 2) {
      for (let k = 0; k < 3; k++) {
        const zz = Z.steer - 6 + k * 5;
        root.add(m(box, mats.oak, s * 5.5, 0.74, zz, 1.7, 0.08, 1.15));
        root.add(m(box, mats.paper, s * 5.5, 0.8, zz + 0.1, 0.55, 0.01, 0.7));
        root.add(m(box, mats.oakDark, s * 5.5, 1.15, zz - 0.42, 1.3, 0.7, 0.06)); // typographic board, wood
        lamp(s * 5.5 + s * -0.55, 0.8, zz + 0.35, 0.85);
        chair(s * 5.5, 0, zz + 0.85, mats.oakDark, s > 0 ? -0.2 : 0.2);
      }
    }
    contact(0, 0, Z.steer, 2.2);

    connector(Z.steer + 11, Z.doors - 12, 6.2, 4.0);

    /* ---------- 5 approval corridor ---------- */
    roomShell(Z.doors, 30, 8.4, 6.2, true, true, { floor: mats.stone, wall: mats.plaster, roof: "flat", parapet: 0.45 });
    const doorUnits = [];
    const doorMeta = [
      { open: true }, { open: false }, { open: true },
      { open: false }, { open: false }, { open: true }
    ];
    doorMeta.forEach((d, i) => {
      const side = i % 2 === 0 ? -1 : 1;
      const zz = Z.doors - 11 + i * 4.2;
      const wrap = new THREE.Group();
      wrap.position.set(side * 2.95, 0, zz);
      wrap.add(m(box, mats.oakDark, 0, 1.85, 0, 0.16, 3.7, 1.55));
      const leafW = new THREE.Group();
      leafW.position.set(0, 0, 0.6);
      leafW.add(m(box, mats.oak, 0, 1.7, 0, 0.08, 3.4, 1.2));
      leafW.add(m(box, mats.brass, 0.04 * side, 1.7, 0.4, 0.04, 0.16, 0.04));
      if (!d.open) {
        leafW.add(m(cyl, mats.seal, 0, 1.7, 0.12, 0.24, 0.05, 0.24, Math.PI / 2, 0, 0));
      }
      wrap.add(leafW);
      wrap.userData = { open: d.open, leaf: leafW, side };
      root.add(wrap);
      doorUnits.push(wrap);
    });
    // pool lights along the soffit
    for (let i = 0; i < 5; i++) {
      const zz = Z.doors - 10 + i * 5;
      root.add(m(sphere, mats.glowWarm, 0, 5.7, zz, 0.1, 0.06, 0.1, 0, 0, 0, false));
      const gl = glow(2.0, 0xffd4a0, 0.35);
      gl.position.set(0, 5.7, zz);
      root.add(gl);
    }

    connector(Z.doors + 16, Z.workshop - 20, 9, 5.5);

    /* ---------- 6 workshop / bottleneck — monumental ---------- */
    roomShell(Z.workshop, 42, 24, 10, true, true, { floor: mats.stone, roof: "gable", roofH: 3.2, wall: mats.plaster });
    const inst = new THREE.InstancedMesh(
      box,
      new THREE.MeshStandardMaterial({ color: 0xd4c8b6, roughness: 0.62, metalness: 0.05, envMapIntensity: 0.35 }),
      14 * 12 * 4
    );
    inst.castShadow = true;
    inst.receiveShadow = true;
    let n = 0;
    const dummy = new THREE.Object3D();
    for (let i = 0; i < 14; i++) {
      for (let j = 0; j < 12; j++) {
        const stacks = 1 + ((i * 3 + j) % 4);
        for (let k = 0; k < stacks; k++) {
          dummy.position.set(-9.6 + i * 1.48, 0.2 + k * 0.38, Z.workshop - 14 + j * 1.85);
          dummy.scale.set(0.72, 0.34, 0.72);
          dummy.rotation.set(0, (i + j) * 0.015, 0);
          dummy.updateMatrix();
          inst.setMatrixAt(n++, dummy.matrix);
        }
      }
    }
    inst.count = n;
    root.add(inst);
    // empty chair at far end under a shaft
    const empty = new THREE.Group();
    empty.position.set(0, 0, Z.workshop + 16);
    empty.add(m(box, mats.oakDark, 0, 0.48, 0, 0.85, 0.08, 0.85));
    empty.add(m(box, mats.oakDark, 0, 1.05, -0.38, 0.85, 1.15, 0.08));
    empty.add(m(cyl, mats.oakDark, 0.3, 0.24, 0.3, 0.045, 0.48, 0.045));
    empty.add(m(cyl, mats.oakDark, -0.3, 0.24, 0.3, 0.045, 0.48, 0.045));
    empty.add(m(cyl, mats.oakDark, 0.3, 0.24, -0.3, 0.045, 0.48, 0.045));
    empty.add(m(cyl, mats.oakDark, -0.3, 0.24, -0.3, 0.045, 0.48, 0.045));
    root.add(empty);
    // light shaft over the chair
    const shaft = m(box, new THREE.MeshBasicMaterial({
      color: 0xffe6b8, transparent: true, opacity: 0.07, depthWrite: false, side: THREE.DoubleSide
    }), 0, 5.5, Z.workshop + 16, 2.4, 9, 2.4, 0, 0, 0, false);
    root.add(shaft);
    const chairGlow = glow(5.5, 0xffe0a8, 0.65);
    chairGlow.position.set(0, 7.2, Z.workshop + 16);
    root.add(chairGlow);
    root.add(m(sphere, mats.glowWarm, 0, 9.2, Z.workshop + 16, 0.22, 0.1, 0.22, 0, 0, 0, false));

    connector(Z.workshop + 22, Z.clocks - 9, 8, 4.2);

    /* ---------- 7 clocks — a horology hall, three standing clocks ---------- */
    roomShell(Z.clocks, 18, 16, 8.2, true, true, { floor: mats.oak, wainscot: true, roof: "flat", parapet: 0.6 });
    function makeClock(x, z, radius, caseH, label, speed) {
      const g = new THREE.Group();
      g.position.set(x, 0, Z.clocks + z);
      // pedestal
      g.add(m(box, mats.oakDark, 0, 0.2, 0, radius * 1.1, 0.4, radius * 0.7));
      g.add(m(box, mats.oak, 0, caseH / 2 + 0.2, 0.05, radius * 0.9, caseH, radius * 0.32));
      // face
      const tex = (function () {
        const S = 768;
        const c = document.createElement("canvas");
        c.width = c.height = S;
        const ctx = c.getContext("2d");
        ctx.fillStyle = "#efe4d0";
        ctx.beginPath(); ctx.arc(S / 2, S / 2, S * 0.48, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = "#3a2c1c";
        ctx.lineWidth = 10;
        ctx.beginPath(); ctx.arc(S / 2, S / 2, S * 0.46, 0, Math.PI * 2); ctx.stroke();
        for (let i = 0; i < 60; i++) {
          const a = (i / 60) * Math.PI * 2 - Math.PI / 2;
          const inner = i % 5 === 0 ? 0.36 : 0.41;
          ctx.lineWidth = i % 5 === 0 ? 6 : 2;
          ctx.beginPath();
          ctx.moveTo(S / 2 + Math.cos(a) * S * inner, S / 2 + Math.sin(a) * S * inner);
          ctx.lineTo(S / 2 + Math.cos(a) * S * 0.44, S / 2 + Math.sin(a) * S * 0.44);
          ctx.stroke();
        }
        ctx.fillStyle = "#2a2118";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.font = "600 70px \"Noto Serif SC\", serif";
        const lines = label.split("\n");
        lines.forEach((ln, i) => ctx.fillText(ln, S / 2, S / 2 + S * 0.22 + i * 78));
        const tx = new THREE.CanvasTexture(c);
        if (THREE.SRGBColorSpace) tx.colorSpace = THREE.SRGBColorSpace;
        tx.needsUpdate = true;
        return tx;
      })();
      const face = new THREE.Mesh(new THREE.CircleGeometry(radius * 0.7, 48), new THREE.MeshBasicMaterial({
        map: tex, color: 0xffffff
      }));
      face.position.set(0, caseH * 0.62, -radius * 0.26);
      face.rotation.y = Math.PI; // textured side faces the approaching camera (-Z)
      face.castShadow = false;
      g.add(face);
      // brass bezel
      const bezel = new THREE.Mesh(new THREE.TorusGeometry(radius * 0.7, 0.045, 8, 40), mats.brass);
      bezel.position.copy(face.position);
      g.add(bezel);
      // hands
      const handG = new THREE.Group();
      handG.position.copy(face.position);
      handG.add(m(box, mats.ink, 0, radius * 0.22, 0.02, 0.04, radius * 0.5, 0.02));
      handG.add(m(box, mats.brass, 0, radius * 0.14, 0.03, 0.03, radius * 0.32, 0.015));
      g.add(handG);
      const gl = glow(radius * 2.4, 0xffe2b0, 0.4);
      gl.position.copy(face.position);
      g.add(gl);
      g.userData = { hand: handG, speed: speed };
      root.add(g);
      contact(x, 0, Z.clocks + z, radius * 0.8);
      return g;
    }
    // looking +Z, -X is screen-right. Place 20-min nearest on the right (x negative).
    const clock20 = makeClock(-3.4, -3.2, 1.15, 2.6, "20 分钟", 1.4);
    const clock2d = makeClock(0.3, 0.6, 1.7, 3.6, "两天  ·  100 人", 0.28);
    const clock1w = makeClock(3.6, 4.2, 2.35, 5.0, "一周  ·  1,000 人", 0.08);
    const rings = [clock20, clock2d, clock1w]; // reused name for update
    // monumental ring in the back wall — a threshold into the library
    const portalRing = new THREE.Mesh(new THREE.TorusGeometry(2.1, 0.08, 10, 48), mats.brass);
    portalRing.position.set(0, 2.6, Z.clocks + 8.6);
    root.add(portalRing);

    connector(Z.clocks + 10, Z.library - 9, 7.5, 5.0);

    /* ---------- 8 library — tall nave, cool light ---------- */
    roomShell(Z.library, 22, 15, 11, true, true, { floor: mats.oakDark, roof: "gable", roofH: 2.8, wall: mats.plaster });
    const lib = new THREE.Group();
    lib.position.z = Z.library;
    const spineColors = [0x8a5340, 0x3d5368, 0x7a6d58, 0x556344, 0x6a3d48, 0xc4b395, 0x4a3a2c, 0x2a3a4a];
    for (let row = 0; row < 2; row++) {
      const side = row === 0 ? -1 : 1;
      const x = side * 4.6;
      for (let s = 0; s < 7; s++) {
        const z = -8 + s * 2.35;
        lib.add(m(box, mats.oak, x + side * 0.85, 3.4, z, 0.18, 6.8, 2.15));
        for (let shelf = 0; shelf < 7; shelf++) {
          const sy = 0.3 + shelf * 0.95;
          lib.add(m(box, mats.oak, x, sy, z, 1.4, 0.06, 2.15));
          for (let b = 0; b < 9; b++) {
            const bz = z - 0.9 + b * 0.22;
            const hgt = 0.58 + ((b * 3 + s + shelf) % 5) * 0.07;
            const bm = new THREE.MeshStandardMaterial({ color: spineColors[(b + s + shelf) % spineColors.length], roughness: 0.72, envMapIntensity: 0.3 });
            lib.add(m(box, bm, x - side * 0.15, sy + 0.08 + hgt / 2, bz, 0.8, hgt, 0.16));
          }
        }
      }
    }
    root.add(lib);
    // clerestory shaft down the aisle
    const libShaft = m(box, new THREE.MeshBasicMaterial({
      color: 0xdde8f2, transparent: true, opacity: 0.055, depthWrite: false, side: THREE.DoubleSide
    }), 0, 6.5, Z.library, 2.2, 8, 16, 0, 0, 0, false);
    root.add(libShaft);
    // banker's lamps at aisle ends
    lamp(0, 0, Z.library - 6, 1.1);
    lamp(0, 0, Z.library + 6, 1.1);

    connector(Z.library + 12, Z.path - 12, 8, 4.0);

    /* ---------- 9 hiring office + copper main path ---------- */
    const pathG = new THREE.Group();
    pathG.position.z = Z.path;
    const office = new THREE.Group();
    office.position.set(-8.2, 0, -1);
    office.add(m(box, mats.oakDark, 0, 0.04, 0, 7.2, 0.08, 9.0));
    office.add(m(box, mats.plaster, 0, 2.1, -4.5, 7.2, 4.2, 0.2));
    office.add(m(box, mats.plaster, 0, 2.1, 4.5, 7.2, 4.2, 0.2));
    office.add(m(box, mats.plaster, -3.55, 2.1, 0, 0.2, 4.2, 9.2));
    office.add(m(box, mats.ceiling, 0, 4.25, 0, 7.2, 0.16, 9.2, 0, 0, 0, false));
    flatRoofAt(-8.2, Z.path - 1, 7.6, 9.4, 4.4, 0.4);
    office.add(m(box, mats.oak, -0.6, 0.72, -1.6, 3.2, 0.1, 1.3));
    office.add(m(box, mats.oak, 0.4, 0.72, 1.8, 3.2, 0.1, 1.3));
    office.add(m(box, mats.paper, -0.4, 0.79, -1.5, 0.7, 0.01, 0.9));
    const officeLamps = [];
    [-1.6, 1.8].forEach((zz) => {
      const lampM = m(sphere, mats.glowWarm, 0, 3.0, zz, 0.12, 0.12, 0.12, 0, 0, 0, false);
      office.add(lampM);
      officeLamps.push(lampM);
      const gl = glow(1.8, 0xffd0a0, 0.5);
      gl.position.set(0, 3.0, zz);
      office.add(gl);
    });
    pathG.add(office);
    chair(-8.2, 0, Z.path - 2.8, mats.oakDark, 0.2);
    // long copper path — continues toward the table
    const mainPath = m(box, mats.pathOff, 2.6, 0.07, Z.path + 4, 3.4, 0.1, 28);
    root.add(mainPath);
    // path continues as an inlay toward the table room
    root.add(m(box, mats.pathOff, 2.0, 0.07, (Z.path + 18 + Z.table - 12) / 2, 2.6, 0.08, Math.abs((Z.table - 12) - (Z.path + 18))));
    pathG.add(m(box, mats.stone, 2.6, 0.02, 4, 4.2, 0.04, 28));
    root.add(pathG);

    connector(Z.path + 16, Z.table - 12, 10, 4.2);

    /* ---------- 10 shared table ---------- */
    roomShell(Z.table, 24, 20, 7.2, true, true, { floor: mats.oak, wainscot: true, roof: "flat", parapet: 0.65 });
    const longTable = m(box, mats.oak, 0, 0.78, Z.table, 15.2, 0.12, 3.6);
    root.add(longTable);
    [[-6.8, -1.4], [6.8, -1.4], [-6.8, 1.4], [6.8, 1.4], [0, -1.4], [0, 1.4]].forEach(([x, z]) => {
      root.add(m(cyl, mats.oakDark, x, 0.39, Z.table + z, 0.09, 0.78, 0.09));
    });
    for (let i = 0; i < 8; i++) {
      root.add(m(box, mats.copper, -7 + i * 2, 0.1, Z.table + 2.2, 0.14, 0.06, 2.0));
    }
    // document "windows" with ruled paper, not blank cards
    function docTex() {
      const c = document.createElement("canvas");
      c.width = 512; c.height = 360;
      const g = c.getContext("2d");
      g.fillStyle = "#f3eee4"; g.fillRect(0, 0, 512, 360);
      g.fillStyle = "#e4ddd0"; g.fillRect(0, 0, 512, 36);
      g.fillStyle = "#c4a36a"; g.fillRect(0, 36, 512, 2);
      g.fillStyle = "#d7d0c4";
      for (let y = 64; y < 330; y += 18) g.fillRect(28, y, 200 + (y * 7) % 220, 3);
      for (let i = 0; i < 400; i++) {
        g.fillStyle = "rgba(80,60,30,0.05)";
        g.fillRect(Math.random() * 512, Math.random() * 360, 1, 1);
      }
      const tx = new THREE.CanvasTexture(c);
      if (THREE.SRGBColorSpace) tx.colorSpace = THREE.SRGBColorSpace;
      tx.needsUpdate = true;
      return tx;
    }
    const chats = [];
    for (let i = 0; i < 12; i++) {
      const tex = docTex();
      const mat = new THREE.MeshStandardMaterial({
        map: tex, roughness: 0.7, metalness: 0, emissive: 0x3a3428, emissiveIntensity: 0.12
      });
      const ch = m(box, mat, -6.5 + (i % 6) * 2.5, 3.5 + (i % 3) * 0.45, Z.table - 4.2 + Math.floor(i / 6) * 8.4, 1.55, 1.05, 0.03);
      // thin brass frame
      // (frame baked as slightly larger would need a second mesh; skip for count)
      ch.userData = {
        home: ch.position.clone(),
        dest: new THREE.Vector3(-6.5 + (i % 6) * 2.5, 0.86, Z.table - 0.75 + Math.floor(i / 6) * 1.5)
      };
      root.add(ch);
      chats.push(ch);
    }
    lamp(0, 0.8, Z.table, 1.6);
    contact(0, 0, Z.table, 8);

    connector(Z.table + 13, Z.ladder - 12, 8, 4.0);

    /* ---------- 11 bot wing + real stone staircase ---------- */
    const ladderG = new THREE.Group();
    ladderG.position.z = Z.ladder;
    const rooms = [];
    for (let i = 0; i < 4; i++) {
      const g = new THREE.Group();
      g.position.set(6.6, 0, -7 + i * 4.4);
      g.add(m(box, mats.stone, 0, 0.04, 0, 4.6, 0.08, 4.0));
      g.add(m(box, mats.plaster, 0, 1.7, 2.0, 4.6, 3.4, 0.16));
      g.add(m(box, mats.plaster, 0, 1.7, -2.0, 4.6, 3.4, 0.16));
      g.add(m(box, mats.plaster, 2.25, 1.7, 0, 0.16, 3.4, 4.0));
      g.add(m(box, mats.ceiling, 0, 3.45, 0, 4.6, 0.14, 4.0, 0, 0, 0, false));
      g.add(m(box, mats.oak, 0, 0.72, 0.15, 1.9, 0.08, 1.1));
      g.add(m(box, mats.slate, 0, 1.25, 0.85, 1.35, 0.82, 0.05)); // dark glass, not blue
      g.add(m(box, mats.paper, -0.3, 0.78, 0.1, 0.5, 0.01, 0.7));
      const gl = glow(1.4, 0xffd4a0, 0.55);
      gl.position.set(0, 2.7, 0);
      g.add(gl);
      g.add(m(sphere, mats.glowWarm, 0, 2.7, 0, 0.1, 0.08, 0.1, 0, 0, 0, false));
      ladderG.add(g);
      rooms.push(g);
      chair(6.6, 0, Z.ladder - 7 + i * 4.4 + 1.1, mats.oakDark, Math.PI);
    }
    flatRoofAt(6.6, Z.ladder, 5.2, 18, 3.6, 0.35);
    // four monumental landings with a real stair between them
    const steps = [];
    for (let i = 0; i < 4; i++) {
      const g = new THREE.Group();
      const y = i * 1.05;
      const z = -6.5 + i * 3.6;
      g.position.set(-6.2, 0, z);
      g.add(m(box, mats.stone, 0, y + 0.16, 0, 4.2, 0.32, 2.6));
      // risers from previous
      if (i > 0) {
        const prevY = (i - 1) * 1.05;
        const stepsN = 4;
        for (let s = 0; s < stepsN; s++) {
          const t = (s + 1) / stepsN;
          g.add(m(box, mats.stone, 0, prevY + t * 1.05, -1.5 + t * 1.3, 3.2, 0.14, 0.55));
        }
      }
      const keyMat = mats.brass.clone();
      keyMat.emissive = new THREE.Color(0xb08d57);
      keyMat.emissiveIntensity = 0.2;
      const key = m(box, keyMat, 0, y + 0.4, 0, 0.7, 0.1, 0.26);
      g.add(key);
      const kg = glow(1.1, 0xffd090, 0.35);
      kg.position.set(0, y + 0.55, 0);
      g.add(kg);
      g.userData = { key: key, glow: kg };
      ladderG.add(g);
      steps.push(g);
    }
    root.add(ladderG);

    connector(Z.ladder + 12, Z.outer - 11, 8, 4.2);

    /* ---------- 12 outer circle — stone courtyard, open to the night ---------- */
    const outer = new THREE.Group();
    outer.position.z = Z.outer;
    // paved inner court
    const court = new THREE.Mesh(new THREE.CylinderGeometry(5.4, 5.4, 0.1, 64), mats.stone);
    court.position.y = 0.05;
    court.receiveShadow = true;
    outer.add(court);
    // ring walk — high-segment torus-like wall built from a cylinder shell
    const walk = new THREE.Mesh(new THREE.CylinderGeometry(7.6, 7.6, 0.16, 64), mats.stone);
    walk.position.y = 0.1;
    walk.receiveShadow = true;
    outer.add(walk);
    // parapet as a lathed ring of boxes would be heavy; use a tube
    const parapet = new THREE.Mesh(new THREE.TorusGeometry(7.2, 0.38, 12, 72), mats.stone);
    parapet.rotation.x = Math.PI / 2;
    parapet.position.y = 0.55;
    parapet.castShadow = true;
    outer.add(parapet);
    const cope = new THREE.Mesh(new THREE.TorusGeometry(7.2, 0.12, 8, 72), mats.brass);
    cope.rotation.x = Math.PI / 2;
    cope.position.y = 0.92;
    outer.add(cope);
    // deep arch toward the scriptorium
    outer.add(m(box, mats.stone, -2.6, 2.3, 8.4, 0.5, 4.6, 1.4));
    outer.add(m(box, mats.stone, 2.6, 2.3, 8.4, 0.5, 4.6, 1.4));
    outer.add(m(box, mats.stone, 0, 4.7, 8.4, 5.8, 0.5, 1.5));
    outer.add(m(box, mats.brass, 0, 4.95, 8.4, 5.9, 0.08, 1.55, 0, 0, 0, false));
    // night sky "open" — no roof; a slightly lifted dark well
    const papers = [];
    const paperSheet = mats.paper.clone();
    paperSheet.transparent = true;
    for (let i = 0; i < 12; i++) {
      const texC = document.createElement("canvas");
      texC.width = 256; texC.height = 180;
      const gg = texC.getContext("2d");
      gg.fillStyle = "#efe6d4"; gg.fillRect(0, 0, 256, 180);
      gg.strokeStyle = "#d4cbb8";
      for (let y = 24; y < 170; y += 14) { gg.beginPath(); gg.moveTo(16, y); gg.lineTo(240, y); gg.stroke(); }
      const tx = new THREE.CanvasTexture(texC);
      if (THREE.SRGBColorSpace) tx.colorSpace = THREE.SRGBColorSpace;
      const matP = new THREE.MeshStandardMaterial({ map: tx, roughness: 0.88, transparent: true, side: THREE.DoubleSide });
      const p = m(box, matP, Math.sin(i * 0.9) * 2.6, 0.55 + (i % 4) * 0.28, Math.cos(i * 1.15) * 2.6, 1.05, 0.015, 0.74);
      p.rotation.y = i;
      p.rotation.x = 0.12;
      p.userData.home = p.position.clone();
      p.userData.dest = new THREE.Vector3((i % 5 - 2) * 0.28, 1.35 + (i % 3) * 0.22, 9.2);
      outer.add(p);
      papers.push(p);
    }
    root.add(outer);

    connector(Z.outer + 14, Z.script - 11, 8, 4.4);

    /* ---------- 13 scriptorium ---------- */
    roomShell(Z.script, 22, 14, 7.6, true, true, { floor: mats.oak, wainscot: true, roof: "flat", parapet: 0.7 });
    const script = new THREE.Group();
    script.position.z = Z.script;
    const niches = [];
    for (let r = 0; r < 3; r++) {
      for (let c = 0; c < 6; c++) {
        const x = -5.5 + c * 2.2;
        const y = 1.35 + r * 1.7;
        const z = 9.4;
        script.add(m(box, mats.ink, x, y + 0.6, z, 1.55, 0.08, 0.3));
        script.add(m(box, mats.ink, x, y - 0.6, z, 1.55, 0.08, 0.3));
        script.add(m(box, mats.ink, x - 0.76, y, z, 0.08, 1.28, 0.3));
        script.add(m(box, mats.ink, x + 0.76, y, z, 0.08, 1.28, 0.3));
        script.add(m(box, mats.oakDark, x, y, z + 0.14, 1.45, 1.14, 0.06));
        const glowM = new THREE.MeshStandardMaterial({
          color: 0xe8dcc8, emissive: 0xe8c98a, emissiveIntensity: 0.2, roughness: 0.6, map: mapPaper
        });
        const page = m(box, glowM, x, y, z - 0.06, 0.92, 0.98, 0.03);
        page.userData.mat = glowM;
        script.add(page);
        niches.push(page);
      }
    }
    const desk = m(box, mats.oak, 0, 0.75, -1.2, 3.0, 0.12, 1.5);
    script.add(desk);
    const pageOnDesk = m(box, mats.paper, 0, 0.86, -1.2, 1.15, 0.02, 0.82);
    pageOnDesk.userData.home = new THREE.Vector3(0, 0.86, -1.2);
    // fly into a mid niche
    pageOnDesk.userData.dest = new THREE.Vector3(0, 3.05, 9.2);
    script.add(pageOnDesk);
    lamp(0.9, 0.8, -1.2, 0.9);
    chair(0, 0, Z.script - 2.4, mats.oakDark, 0);
    root.add(script);

    connector(Z.script + 12, Z.colonnade - 13, 8, 4.6);

    /* ---------- 14 night colonnade ---------- */
    const colG = new THREE.Group();
    colG.position.z = Z.colonnade;
    const lamps = [];
    for (let i = 0; i < 8; i++) {
      const z = -13 + i * 3.7;
      // columns with bases and caps
      root.add(m(cyl, mats.plaster, -3.5, 2.7, Z.colonnade + z, 0.22, 5.4, 0.22));
      root.add(m(cyl, mats.plaster, 3.5, 2.7, Z.colonnade + z, 0.22, 5.4, 0.22));
      root.add(m(box, mats.stone, -3.5, 0.16, Z.colonnade + z, 0.7, 0.32, 0.7));
      root.add(m(box, mats.stone, 3.5, 0.16, Z.colonnade + z, 0.7, 0.32, 0.7));
      root.add(m(box, mats.brass, -3.5, 5.42, Z.colonnade + z, 0.6, 0.08, 0.6, 0, 0, 0, false));
      root.add(m(box, mats.brass, 3.5, 5.42, Z.colonnade + z, 0.6, 0.08, 0.6, 0, 0, 0, false));
      const lampM = m(sphere, new THREE.MeshStandardMaterial({
        color: 0xffd9a0, emissive: 0xffc37a, emissiveIntensity: 0.08, roughness: 0.4
      }), 0, 4.5, Z.colonnade + z, 0.18, 0.18, 0.18, 0, 0, 0, false);
      lamps.push(lampM);
      root.add(lampM);
      const gl = glow(2.2, 0xffd4a0, 0.15);
      gl.position.set(0, 4.5, Z.colonnade + z);
      root.add(gl);
      lampM.userData.glow = gl;
    }
    root.add(m(box, mats.oakDark, 0, 0.04, Z.colonnade, 8.6, 0.08, 32));
    root.add(m(box, mats.ink, 0, 5.65, Z.colonnade, 9.0, 0.22, 32, 0, 0, 0, false));
    flatRoof(Z.colonnade, 9.0, 32, 5.8, 0.5);
    root.add(m(box, mats.stone, 0, 2.4, Z.colonnade + 18, 16, 5.0, 0.5));

    /* ---------- lights ---------- */
    const hemi = new THREE.HemisphereLight(0xf2e6d0, 0x2a241c, 0.7);
    scene.add(hemi);
    const keyLights = [];
    function addPoint(x, y, z, color, intensity, distance) {
      const l = new THREE.PointLight(color, intensity, distance || 28, 2);
      l.position.set(x, y, z);
      scene.add(l);
      keyLights.push(l);
      return l;
    }
    addPoint(0, 5.5, Z.rise, 0xffe0b0, 2.0, 36);
    addPoint(8.4, 4.2, Z.extremes, 0xa8c4d8, 2.0, 22);
    addPoint(-8.6, 3.0, Z.extremes, 0xffc090, 1.8, 22);
    const steerLight = addPoint(0, 3.0, Z.steer + 1.2, 0xffd4a0, 3.6, 28);
    addPoint(0, 5.2, Z.doors, 0xffe0b8, 2.2, 26);
    const workSpot = addPoint(0, 8.5, Z.workshop + 16, 0xfff2d0, 5.5, 26);
    addPoint(0, 7, Z.workshop - 6, 0xe8d8c0, 2.0, 34);
    addPoint(-3.4, 3.2, Z.clocks - 3.2, 0xffe0b0, 1.6, 14);
    addPoint(0.3, 4.0, Z.clocks + 0.6, 0xffe0b0, 1.8, 16);
    addPoint(3.6, 5.2, Z.clocks + 4.2, 0xffe0b0, 2.2, 18);
    addPoint(0, 8, Z.library, 0xd4e2f0, 3.2, 30);
    const officeLight = addPoint(-8.2, 3.0, Z.path - 1, 0xffe0b0, 2.0, 14);
    const pathLight = addPoint(2.6, 1.1, Z.path + 6, 0xffa060, 1.8, 22);
    addPoint(0, 3.4, Z.table, 0xffe6c0, 3.2, 28);
    addPoint(6.6, 2.5, Z.ladder, 0xe8d4b0, 2.0, 22);
    addPoint(-6.2, 3.5, Z.ladder, 0xffe0b0, 1.6, 18);
    addPoint(0, 3.2, Z.outer, 0xc8d0e0, 2.0, 22);
    addPoint(0, 2.6, Z.script - 1.2, 0xffe2b0, 2.4, 22);
    const colonLights = [];
    for (let i = 0; i < 8; i++) {
      colonLights.push(addPoint(0, 4.5, Z.colonnade - 13 + i * 3.7, 0xffd9a0, 0.08, 9));
    }

    const amb = new THREE.AmbientLight(0x8a7c6a, 0.42);
    scene.add(amb);
    const dir = new THREE.DirectionalLight(0xfff3dc, 1.05);
    dir.position.set(-16, 34, 40);
    scene.add(dir);
    const fill = new THREE.DirectionalLight(0x9aafc2, 0.38);
    fill.position.set(22, 14, -8);
    scene.add(fill);
    const rim = new THREE.DirectionalLight(0xffd9a8, 0.32);
    rim.position.set(0, 24, 820);
    scene.add(rim);

    // moving local shadow caster
    const shadowDir = new THREE.DirectionalLight(0xffe6c8, 0.85);
    shadowDir.castShadow = true;
    shadowDir.shadow.mapSize.set(1024, 1024);
    shadowDir.shadow.camera.near = 2;
    shadowDir.shadow.camera.far = 70;
    shadowDir.shadow.camera.left = -20;
    shadowDir.shadow.camera.right = 20;
    shadowDir.shadow.camera.top = 20;
    shadowDir.shadow.camera.bottom = -20;
    shadowDir.shadow.bias = -0.0009;
    shadowDir.position.set(-10, 22, 20);
    scene.add(shadowDir);
    scene.add(shadowDir.target);

    const fogColor = new THREE.Color(0x1c1914);
    scene.fog = new THREE.Fog(fogColor, 18, 70);
    scene.background = fogColor.clone();

    function lerp(a, b, t) { return a + (b - a) * t; }
    function clamp01(t) { return Math.max(0, Math.min(1, t)); }
    function smooth(t) { t = clamp01(t); return t * t * (3 - 2 * t); }

    const api = { exposure: 1.22 };

    function update(t, beat) {
      const id = beat ? beat.id : "ordinary";
      const local = beat ? (t - beat.start) / Math.max(0.001, beat.dur) : 0;
      const u = clamp01(local);

      paper.visible = id === "ordinary" || id === "rewrite" || id === "rise";
      paper.rotation.x = id === "rise" ? -smooth(Math.min(1, u * 1.4)) * 1.15 : 0;
      paper.position.y = id === "rise" ? 1.2 + u * 0.8 : 1.2;
      paper.material.transparent = id === "rise";
      paper.material.opacity = id === "rise" ? 1 - smooth(u) : 1;

      riseBoxes.forEach((g, i) => {
        const delay = i * 0.08;
        let s = 0.04;
        if (id === "rise") s = lerp(0.04, 1, smooth((u - delay) / 0.55));
        else if (id === "ordinary" || id === "rewrite") s = 0.04;
        else s = 1;
        s = Math.max(0.04, s);
        const h = g.userData.h;
        g.scale.y = s;
        g.position.y = (h * s) / 2;
      });

      const openT = id === "extremes" ? smooth((u - 0.25) / 0.4) : (["ordinary", "rewrite", "rise"].indexOf(id) >= 0 ? 0 : 1);
      dL.rotation.y = openT * 1.2;
      dR.rotation.y = -openT * 1.2;
      keys.forEach((k, i) => { k.position.y = 0.15 + Math.sin(t * 0.8 + i) * 0.025; });

      doorUnits.forEach((du, i) => {
        const want = du.userData.open ? (id === "doors" ? smooth((u - 0.12 - i * 0.08) / 0.32) : (t >= 142 ? 1 : 0)) : 0;
        du.userData.leaf.rotation.y = du.userData.side * want * 1.25;
      });

      rings.forEach((r) => {
        if (r.userData.hand) r.userData.hand.rotation.z = -t * r.userData.speed;
      });

      let pathGlow = 0.08, offInt = 0.9;
      if (id === "hiring") {
        offInt = lerp(0.9, 0.05, smooth(u * 1.15));
        pathGlow = lerp(0.08, 2.0, smooth((u - 0.2) / 0.5));
      } else if (t > 255 + 40) { offInt = 0.05; pathGlow = 1.4; }
      else if (t < 255) { offInt = 0.9; pathGlow = 0.08; }
      officeLight.intensity = offInt;
      officeLamps.forEach((l) => { l.material.emissiveIntensity = offInt * 1.6; });
      pathLight.intensity = 0.25 + pathGlow;
      mats.pathOff.emissiveIntensity = 0.08 + pathGlow * 0.9;

      let chT = 0;
      if (id === "table") chT = smooth((u - 0.08) / 0.55);
      else if (t > 295 + 27) chT = 1;
      chats.forEach((ch) => {
        ch.position.lerpVectors(ch.userData.home, ch.userData.dest, chT);
        ch.rotation.x = lerp(0.18, -Math.PI / 2, chT);
        ch.rotation.y = lerp(0.18, 0, chT);
      });

      steps.forEach((s, i) => {
        let on = 0;
        if (id === "ladder") on = smooth((u - 0.12 - i * 0.16) / 0.2);
        else if (t > 322 + 36) on = 1;
        s.userData.key.material.emissiveIntensity = 0.2 + on * 1.8;
        if (s.userData.glow) s.userData.glow.material.opacity = 0.2 + on * 0.7;
      });

      papers.forEach((p, i) => {
        const fly = id === "outer" ? clamp01((u - 0.12) * 1.25) : (t > 358 + 24 ? 1 : 0);
        p.position.lerpVectors(p.userData.home, p.userData.dest, fly);
        p.rotation.z = i + t * 0.12;
        p.visible = true;
      });

      niches.forEach((p, i) => {
        let on = 0;
        if (id === "own") on = smooth((u - i * 0.04) / 0.2);
        else if (t > 382 + 43) on = 1;
        p.userData.mat.emissiveIntensity = 0.2 + on * 1.5;
      });
      // skill page flies from the desk into a niche
      if (pageOnDesk) {
        const fly = id === "own" ? smooth((u - 0.25) / 0.45) : (t > 382 + 43 ? 1 : 0);
        pageOnDesk.position.lerpVectors(pageOnDesk.userData.home, pageOnDesk.userData.dest, fly);
        pageOnDesk.rotation.x = lerp(0, 0.15, fly);
      }

      lamps.forEach((lp, i) => {
        let on = 0.08;
        if (id === "rules") on = 0.08 + 1.6 * smooth((u - i * 0.1) / 0.18);
        else if (t > 425 + 45) on = 1.3;
        lp.material.emissiveIntensity = on;
        colonLights[i].intensity = on * 0.75;
        if (lp.userData.glow) lp.userData.glow.material.opacity = 0.12 + on * 0.55;
      });

      const moods = {
        ordinary: [0x221e18, 50, 200, 1.15],
        rewrite: [0x221e18, 40, 180, 1.15],
        rise: [0x1f1b16, 26, 120, 1.22],
        extremes: [0x14141a, 22, 90, 1.18],
        steer: [0x2a1d12, 10, 42, 1.08],
        doors: [0x1a1410, 8, 36, 1.05],
        workshop: [0x1a1916, 18, 80, 1.15],
        tempo: [0x12100e, 8, 32, 1.0],
        data: [0x141816, 10, 38, 1.12],
        hiring: [0x1a1410, 12, 48, 1.1],
        table: [0x1c1712, 12, 46, 1.12],
        ladder: [0x14151a, 10, 40, 1.1],
        outer: [0x101018, 14, 55, 1.08],
        own: [0x1a120c, 8, 32, 1.05],
        rules: [0x0c0b09, 8, 34, 0.98],
        ending: [0x14120e, 70, 900, 1.35]
      };
      const md = moods[id] || moods.steer;
      fogColor.setHex(md[0]);
      scene.fog.color.copy(fogColor);
      scene.background.copy(fogColor);
      scene.fog.near = md[1];
      scene.fog.far = md[2];
      api.exposure = md[3];

      // follow the current hall with the shadow light
      const zc = (Z[id] != null) ? Z[id] : (beat && Z[beat.world]) || 200;
      const zMap = {
        ordinary: 28, rewrite: 28, rise: 28, extremes: 62, steer: 104, doors: 148,
        bottleneck: 208, tempo: 246, data: 282, hiring: 328, table: 378,
        ladder: 428, outer: 478, own: 530, rules: 590, ending: 360
      };
      const zt = zMap[id] != null ? zMap[id] : 200;
      shadowDir.position.set(-12, 24, zt - 8);
      shadowDir.target.position.set(0, 0, zt);
      shadowDir.target.updateMatrixWorld();

      if (id === "ending") {
        dir.intensity = 2.0;
        hemi.intensity = 1.35;
        amb.intensity = 0.85;
        fill.intensity = 0.85;
        rim.intensity = 1.1;
        shadowDir.intensity = 0.4;
      } else if (id === "workshop") {
        dir.intensity = 0.7; hemi.intensity = 0.55; amb.intensity = 0.35;
        fill.intensity = 0.3; rim.intensity = 0.5; shadowDir.intensity = 1.0;
      } else if (id === "tempo" || id === "own" || id === "rules" || id === "doors") {
        dir.intensity = 0.45; hemi.intensity = 0.4; amb.intensity = 0.28;
        fill.intensity = 0.22; rim.intensity = 0.35; shadowDir.intensity = 0.9;
      } else {
        dir.intensity = 0.95;
        hemi.intensity = 0.72;
        amb.intensity = 0.42;
        fill.intensity = 0.4;
        rim.intensity = 0.35;
        shadowDir.intensity = 0.85;
      }
    }

    api.root = root;
    api.update = update;
    api.Z = Z;
    api.riseBoxes = riseBoxes;
    api.paper = paper;
    return api;
  }

  window.buildHabitat = buildHabitat;
})();
