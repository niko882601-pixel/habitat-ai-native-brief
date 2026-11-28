/* Habitat worlds — original architecture for this brief. Distinct islands, not one corridor. */
function buildHabitat(scene, renderer) {
  const root = new THREE.Group();
  scene.add(root);

  const maxAniso = (renderer.capabilities && renderer.capabilities.getMaxAnisotropy) ? renderer.capabilities.getMaxAnisotropy() : 4;

  function canvasTex(w, h, draw, rx, ry) {
    const c = document.createElement("canvas");
    c.width = w; c.height = h;
    draw(c.getContext("2d"), w, h);
    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.anisotropy = maxAniso;
    if (THREE.SRGBColorSpace) tex.colorSpace = THREE.SRGBColorSpace;
    if (rx && ry) tex.repeat.set(rx, ry);
    tex.needsUpdate = true;
    return tex;
  }

  function noiseFill(g, w, h, a) {
    const img = g.getImageData(0, 0, w, h);
    const d = img.data;
    for (let i = 0; i < d.length; i += 4) {
      const n = (Math.random() - 0.5) * a;
      d[i] = Math.max(0, Math.min(255, d[i] + n));
      d[i + 1] = Math.max(0, Math.min(255, d[i + 1] + n));
      d[i + 2] = Math.max(0, Math.min(255, d[i + 2] + n));
    }
    g.putImageData(img, 0, 0);
  }

  const mapPlaster = canvasTex(512, 512, (g, w, h) => {
    g.fillStyle = "#d8cfc3";
    g.fillRect(0, 0, w, h);
    for (let i = 0; i < 180; i++) {
      g.fillStyle = "rgba(120,100,80," + (0.015 + Math.random() * 0.04) + ")";
      g.beginPath();
      g.ellipse(Math.random() * w, Math.random() * h, 8 + Math.random() * 40, 4 + Math.random() * 18, Math.random() * 3, 0, 6.28);
      g.fill();
    }
    noiseFill(g, w, h, 14);
  }, 3, 3);

  const mapOak = canvasTex(512, 512, (g, w, h) => {
    for (let y = 0; y < h; y++) {
      const n = Math.sin(y * 0.09) * 10 + Math.sin(y * 0.027) * 16 + Math.sin(y * 0.37) * 3;
      const c = 118 + n + (y % 7 === 0 ? -8 : 0);
      g.fillStyle = "rgb(" + (c + 28) + "," + (c + 8) + "," + (c - 22) + ")";
      g.fillRect(0, y, w, 1);
    }
    g.globalAlpha = 0.12;
    for (let i = 0; i < 18; i++) {
      g.strokeStyle = "#4a2e14";
      g.beginPath();
      const x = Math.random() * w;
      g.moveTo(x, 0);
      g.quadraticCurveTo(x + 20, h * 0.5, x - 8, h);
      g.stroke();
    }
    g.globalAlpha = 1;
    noiseFill(g, w, h, 10);
  }, 2, 2);

  const mapStone = canvasTex(512, 512, (g, w, h) => {
    g.fillStyle = "#8a837a";
    g.fillRect(0, 0, w, h);
    const bw = 64, bh = 32;
    for (let y = 0; y < h; y += bh) {
      const off = (y / bh) % 2 === 0 ? 0 : bw / 2;
      for (let x = -bw; x < w; x += bw) {
        const v = 110 + Math.random() * 28;
        g.fillStyle = "rgb(" + (v + 8) + "," + (v + 4) + "," + (v - 6) + ")";
        g.fillRect(x + off + 1, y + 1, bw - 2, bh - 2);
      }
    }
    noiseFill(g, w, h, 12);
  }, 4, 4);

  const mapPaper = canvasTex(256, 256, (g, w, h) => {
    g.fillStyle = "#f3eadc";
    g.fillRect(0, 0, w, h);
    noiseFill(g, w, h, 16);
  }, 1, 1);

  const mapSlate = canvasTex(512, 512, (g, w, h) => {
    g.fillStyle = "#3a3f45";
    g.fillRect(0, 0, w, h);
    for (let i = 0; i < 40; i++) {
      g.strokeStyle = "rgba(0,0,0," + (0.04 + Math.random() * 0.06) + ")";
      g.beginPath();
      g.moveTo(0, Math.random() * h);
      g.lineTo(w, Math.random() * h);
      g.stroke();
    }
    noiseFill(g, w, h, 18);
  }, 3, 3);

  const mapIron = canvasTex(256, 256, (g, w, h) => {
    g.fillStyle = "#2a2c2e";
    g.fillRect(0, 0, w, h);
    noiseFill(g, w, h, 22);
  }, 2, 2);

  const mapTerracotta = canvasTex(512, 512, (g, w, h) => {
    g.fillStyle = "#b56a4a";
    g.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y += 28) {
      g.fillStyle = "rgba(80,30,16,0.15)";
      g.fillRect(0, y, w, 2);
    }
    noiseFill(g, w, h, 16);
  }, 2, 2);

  const mapLime = canvasTex(512, 512, (g, w, h) => {
    g.fillStyle = "#e6ddcc";
    g.fillRect(0, 0, w, h);
    for (let i = 0; i < 80; i++) {
      g.fillStyle = "rgba(255,255,255," + (Math.random() * 0.08) + ")";
      g.fillRect(Math.random() * w, Math.random() * h, 20, 8);
    }
    noiseFill(g, w, h, 8);
  }, 2, 2);

  const mapLimeStone = canvasTex(512, 512, (g, w, h) => {
    g.fillStyle = "#c8c0b4";
    g.fillRect(0, 0, w, h);
    const bw = 160, bh = 96;
    for (let y = 0; y < h; y += bh) {
      const off = ((y / bh) | 0) % 2 === 0 ? 0 : bw * 0.35;
      for (let x = -bw; x < w + bw; x += bw) {
        const v = 196 + Math.random() * 10;
        g.fillStyle = "rgb(" + (v + 4) + "," + (v - 1) + "," + (v - 10) + ")";
        g.fillRect(x + off + 2, y + 2, bw - 4, bh - 4);
      }
    }
  }, 2, 2);

  const mapFlag = canvasTex(512, 512, (g, w, h) => {
    g.fillStyle = "#b9b1a5";
    g.fillRect(0, 0, w, h);
    const bw = 170, bh = 110;
    for (let y = 0; y < h; y += bh) {
      const off = ((y / bh) | 0) % 2 === 0 ? 0 : bw * 0.42;
      for (let x = -bw; x < w + bw; x += bw) {
        const v = 190 + Math.random() * 12;
        g.fillStyle = "rgb(" + (v + 6) + "," + v + "," + (v - 8) + ")";
        const j = 3;
        g.fillRect(x + off + j, y + j, bw - j * 2, bh - j * 2);
      }
    }
  }, 3, 3);

  function std(color, opts) {
    opts = opts || {};
    return new THREE.MeshStandardMaterial({
      color: color,
      roughness: opts.roughness != null ? opts.roughness : 0.72,
      metalness: opts.metalness != null ? opts.metalness : 0,
      map: opts.map || null,
      bumpMap: opts.bumpMap || opts.map || null,
      bumpScale: opts.bumpScale != null ? opts.bumpScale : (opts.map ? 0.035 : 0),
      envMapIntensity: opts.env != null ? opts.env : 0.9,
      side: opts.side || THREE.FrontSide,
      transparent: !!opts.transparent,
      opacity: opts.opacity != null ? opts.opacity : 1,
      emissive: opts.emissive || 0x000000,
      emissiveIntensity: opts.emissiveIntensity || 0,
      depthWrite: opts.depthWrite != null ? opts.depthWrite : true
    });
  }

  function phys(color, opts) {
    opts = opts || {};
    return new THREE.MeshPhysicalMaterial({
      color: color,
      roughness: opts.roughness != null ? opts.roughness : 0.35,
      metalness: opts.metalness != null ? opts.metalness : 0.05,
      map: opts.map || null,
      clearcoat: opts.clearcoat != null ? opts.clearcoat : 0.2,
      clearcoatRoughness: opts.ccr != null ? opts.ccr : 0.4,
      envMapIntensity: opts.env != null ? opts.env : 1.0,
      emissive: opts.emissive || 0x000000,
      emissiveIntensity: opts.emissiveIntensity || 0,
      transmission: opts.transmission || 0,
      thickness: opts.thickness || 0,
      ior: opts.ior || 1.5,
      transparent: !!opts.transparent || (opts.transmission > 0),
      opacity: opts.opacity != null ? opts.opacity : 1,
      side: opts.side || THREE.FrontSide
    });
  }

  const mats = {
    plaster: std(0xddd4c6, { map: mapPlaster, roughness: 0.82, bumpScale: 0.04, env: 0.7 }),
    plasterDark: std(0x6a5e52, { map: mapPlaster, roughness: 0.84, env: 0.55 }),
    lime: std(0xe8e0d0, { map: mapLime, roughness: 0.86, bumpScale: 0.05, env: 0.55 }),
    oak: std(0x8a5a32, { map: mapOak, roughness: 0.55, bumpScale: 0.06, env: 0.8 }),
    oakDark: std(0x5a3820, { map: mapOak, roughness: 0.5, bumpScale: 0.05, env: 0.7 }),
    oakGloss: phys(0x7a4e2a, { map: mapOak, roughness: 0.32, clearcoat: 0.45, ccr: 0.3, env: 1.05 }),
    stone: std(0x8d867c, { map: mapStone, roughness: 0.9, bumpScale: 0.08, env: 0.5 }),
    paleStone: std(0xcfc7bb, { map: mapLimeStone, roughness: 0.86, bumpScale: 0.02, env: 0.55 }),
    limestone: std(0xd4cdc0, { map: mapLimeStone, roughness: 0.84, bumpScale: 0.015, env: 0.55 }),
    flagstone: std(0xc2bbb0, { map: mapFlag, roughness: 0.88, bumpScale: 0.03, env: 0.45 }),
    slate: std(0x3c4248, { map: mapSlate, roughness: 0.78, bumpScale: 0.05, env: 0.6 }),
    iron: std(0x2c2e32, { map: mapIron, roughness: 0.45, metalness: 0.7, env: 1.1 }),
    ironDull: std(0x3a3c40, { map: mapIron, roughness: 0.65, metalness: 0.45, env: 0.8 }),
    ironLite: std(0x6a7078, { map: mapIron, roughness: 0.42, metalness: 0.72, env: 1.15 }),
    brass: phys(0xc4a36a, { roughness: 0.28, metalness: 0.85, clearcoat: 0.35, ccr: 0.25, env: 1.3 }),
    brassDull: std(0x9a7a48, { roughness: 0.5, metalness: 0.7, env: 1.0 }),
    paper: std(0xf3eadc, { map: mapPaper, roughness: 0.78, env: 0.45 }),
    paperWhite: std(0xfbf8f1, { map: mapPaper, roughness: 0.8, env: 0.4 }),
    terracotta: std(0xb56a4a, { map: mapTerracotta, roughness: 0.8, bumpScale: 0.05, env: 0.6 }),
    vermillion: std(0x8c2418, { roughness: 0.55, env: 0.7 }),
    sealRed: std(0x9c2b1a, { roughness: 0.42, metalness: 0.08, env: 0.8 }),
    linen: std(0xe8dfd0, { roughness: 0.9, env: 0.35 }),
    leaf: std(0x4a5a38, { roughness: 0.9, env: 0.3 }),
    wool: std(0x3a241c, { roughness: 0.92, env: 0.25 }),
    copper: phys(0xb8733c, { roughness: 0.3, metalness: 0.85, env: 1.2 }),
    nightWall: std(0x1a1d28, { roughness: 0.9, env: 0.3 }),
    ink: std(0x161410, { roughness: 0.7, env: 0.4 }),
    glowWarm: new THREE.MeshBasicMaterial({ color: 0xffd9a8, transparent: true, opacity: 0.85, side: THREE.DoubleSide }),
    glowCool: new THREE.MeshBasicMaterial({ color: 0xc8d8ee, transparent: true, opacity: 0.7, side: THREE.DoubleSide }),
    glowMoon: new THREE.MeshBasicMaterial({ color: 0xa8b8d0, transparent: true, opacity: 0.55, side: THREE.DoubleSide }),
    screen: std(0xe8dcc4, { roughness: 0.35, emissive: 0xc8b890, emissiveIntensity: 0.35, env: 0.3 })
  };

  const geo = {
    box: new THREE.BoxGeometry(1, 1, 1),
    cyl: new THREE.CylinderGeometry(1, 1, 1, 32),
    plane: new THREE.PlaneGeometry(1, 1),
    sphere: new THREE.SphereGeometry(1, 24, 18),
    disc: new THREE.CircleGeometry(1, 40),
    cone: new THREE.ConeGeometry(1, 1, 16),
    torus: new THREE.TorusGeometry(1, 0.12, 12, 28)
  };

  function mesh(g, mat, x, y, z, sx, sy, sz, rx, ry, rz, shadow) {
    const m = new THREE.Mesh(g, mat);
    m.position.set(x, y, z);
    m.scale.set(sx == null ? 1 : sx, sy == null ? 1 : sy, sz == null ? 1 : sz);
    if (rx) m.rotation.x = rx;
    if (ry) m.rotation.y = ry;
    if (rz) m.rotation.z = rz;
    const sh = shadow !== false;
    m.castShadow = sh;
    m.receiveShadow = sh;
    return m;
  }

  function add(parent, g, mat, x, y, z, sx, sy, sz, rx, ry, rz, shadow) {
    const m = mesh(g, mat, x, y, z, sx, sy, sz, rx, ry, rz, shadow);
    parent.add(m);
    return m;
  }

  const glowC = document.createElement("canvas");
  glowC.width = glowC.height = 128;
  (function (g) {
    const grd = g.createRadialGradient(64, 64, 0, 64, 64, 64);
    grd.addColorStop(0, "rgba(255,230,180,1)");
    grd.addColorStop(0.4, "rgba(255,200,120,0.45)");
    grd.addColorStop(1, "rgba(255,180,80,0)");
    g.fillStyle = grd;
    g.fillRect(0, 0, 128, 128);
  })(glowC.getContext("2d"));
  const glowTex = new THREE.CanvasTexture(glowC);

  function glowSprite(scale, color, intensity) {
    const mat = new THREE.SpriteMaterial({
      map: glowTex, color: color || 0xffd9a0, transparent: true,
      depthWrite: false, opacity: intensity == null ? 0.7 : intensity, blending: THREE.AdditiveBlending
    });
    const s = new THREE.Sprite(mat);
    s.scale.set(scale, scale, 1);
    return s;
  }

  function plate(text, pw, ph, opts) {
    opts = opts || {};
    const W = opts.cw || 1024, H = opts.ch || 256;
    const c = document.createElement("canvas");
    c.width = W; c.height = H;
    const g = c.getContext("2d");
    if (opts.bg) { g.fillStyle = opts.bg; g.fillRect(0, 0, W, H); }
    g.fillStyle = opts.fill || "#efe6d6";
    const family = opts.serif === false ? '"Noto Sans SC","Habitat Sans",sans-serif' : '"Noto Serif SC","Habitat Serif",serif';
    const size = opts.size || 64;
    g.font = (opts.weight || "400") + " " + size + "px " + family;
    g.textAlign = opts.align || "center";
    g.textBaseline = "middle";
    const lines = String(text).split("\n");
    const lh = size * 1.3;
    const y0 = H / 2 - ((lines.length - 1) * lh) / 2;
    const x = opts.align === "left" ? 48 : W / 2;
    lines.forEach((ln, i) => g.fillText(ln, x, y0 + i * lh));
    const tex = new THREE.CanvasTexture(c);
    if (THREE.SRGBColorSpace) tex.colorSpace = THREE.SRGBColorSpace;
    tex.needsUpdate = true;
    const mat = new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false, opacity: opts.opacity == null ? 1 : opts.opacity });
    const m = new THREE.Mesh(geo.plane, mat);
    m.scale.set(pw, ph, 1);
    m.castShadow = false;
    m.receiveShadow = false;
    return m;
  }

  function contact(parent, x, y, z, r, opacity) {
    const mat = new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: opacity == null ? 0.28 : opacity, depthWrite: false });
    const d = new THREE.Mesh(geo.disc, mat);
    d.rotation.x = -Math.PI / 2;
    d.position.set(x, y + 0.012, z);
    d.scale.set(r, r, 1);
    d.castShadow = false;
    d.receiveShadow = false;
    parent.add(d);
    return d;
  }

  function chair(parent, x, y, z, mat, rotY) {
    const g = new THREE.Group();
    add(g, geo.box, mat, 0, 0.48, 0, 0.48, 0.05, 0.48);
    add(g, geo.box, mat, 0, 0.82, -0.21, 0.48, 0.7, 0.05);
    [[-0.2, 0.24, -0.2], [0.2, 0.24, -0.2], [-0.2, 0.24, 0.2], [0.2, 0.24, 0.2]].forEach((p) => {
      add(g, geo.box, mat, p[0], p[1], p[2], 0.05, 0.48, 0.05);
    });
    g.position.set(x, y, z);
    if (rotY) g.rotation.y = rotY;
    parent.add(g);
    contact(parent, x, y, z, 0.4, 0.22);
    return g;
  }

  function tableLamp(parent, x, y, z) {
    const g = new THREE.Group();
    add(g, geo.cyl, mats.brassDull, 0, 0.08, 0, 0.12, 0.04, 0.12, 0, 0, 0, false);
    add(g, geo.cyl, mats.ironDull, 0, 0.22, 0, 0.02, 0.28, 0.02, 0, 0, 0, false);
    add(g, geo.cone, mats.linen, 0, 0.42, 0, 0.16, 0.16, 0.16, 0, 0, 0, false);
    const gl = glowSprite(0.9, 0xffd4a0, 0.7);
    gl.position.set(0, 0.42, 0);
    g.add(gl);
    const pl = new THREE.PointLight(0xffc888, 0.7, 4.5, 2);
    pl.position.set(0, 0.45, 0);
    g.add(pl);
    g.position.set(x, y, z);
    parent.add(g);
    return { group: g, light: pl, glow: gl };
  }

  function computer(parent, x, y, z, rotY) {
    const g = new THREE.Group();
    add(g, geo.box, mats.oakDark, 0, 0.02, 0.08, 0.42, 0.03, 0.26);
    add(g, geo.box, mats.ironDull, 0, 0.18, 0, 0.38, 0.28, 0.04);
    add(g, geo.box, mats.screen, 0, 0.18, 0.022, 0.34, 0.24, 0.01, 0, 0, 0, false);
    add(g, geo.box, mats.ironDull, 0, 0.05, 0, 0.06, 0.1, 0.04);
    g.position.set(x, y, z);
    if (rotY) g.rotation.y = rotY;
    parent.add(g);
    return g;
  }

  function hipRoof(parent, w, d, roofH, eave, mat) {
    const ev = eave == null ? 0.18 : eave;
    const plate = add(parent, geo.box, mats.oakDark, 0, 0.035, 0, w + ev * 2, 0.07, d + ev * 2);
    add(parent, geo.box, mats.oak, 0, 0.07, 0, w + ev * 1.4, 0.03, d + ev * 1.4, 0, 0, 0, false);
    const rad = Math.hypot(w / 2 + ev * 0.85, d / 2 + ev * 0.85);
    const cone = new THREE.Mesh(new THREE.ConeGeometry(rad, roofH, 4), mat || mats.oakDark);
    cone.rotation.y = Math.PI / 4;
    cone.position.set(0, 0.07 + roofH / 2, 0);
    cone.castShadow = true;
    cone.receiveShadow = true;
    parent.add(cone);
    return parent;
  }

  function gableRoof(parent, w, d, roofH, eave, mat) {
    const ev = eave == null ? 0.16 : eave;
    const M = mat || mats.oakDark;
    add(parent, geo.box, mats.oakDark, 0, 0.03, 0, w + ev * 2, 0.06, d + ev * 2);
    const hd = d / 2 + ev;
    const len = Math.sqrt(hd * hd + roofH * roofH);
    const ang = Math.atan2(roofH, hd);
    add(parent, geo.box, M, 0, roofH / 2 + 0.02, -hd / 2, w + ev * 2, 0.045, len, ang, 0, 0);
    add(parent, geo.box, M, 0, roofH / 2 + 0.02, hd / 2, w + ev * 2, 0.045, len, -ang, 0, 0);
    add(parent, geo.box, mats.oak, 0, roofH + 0.03, 0, w + ev * 2 + 0.02, 0.03, 0.05, 0, 0, 0, false);
    /* bargeboards on the gable ends */
    const hyp = len;
    add(parent, geo.box, mats.oak, -w / 2 - ev + 0.02, roofH / 2 + 0.02, 0, 0.04, 0.04, d + ev * 2);
    add(parent, geo.box, mats.oak, w / 2 + ev - 0.02, roofH / 2 + 0.02, 0, 0.04, 0.04, d + ev * 2);
    return parent;
  }

  const curlGeos = [0.16, 0.24, 0.34].map((amt) => {
    const g = new THREE.PlaneGeometry(0.7, 0.48, 10, 4);
    const pos = g.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const t = (x / 0.35) * amt;
      pos.setZ(i, (1 - Math.cos(t)) * 0.07);
    }
    pos.needsUpdate = true;
    g.computeVertexNormals();
    return g;
  });

  function curledPaper(parent, x, y, z, mat, rnd, grounded) {
    const geom = curlGeos[(rnd() * curlGeos.length) | 0];
    const m = new THREE.Mesh(geom, mat);
    const sx = 0.85 + rnd() * 0.45;
    const sz = 0.85 + rnd() * 0.4;
    m.scale.set(sx, sz, 1);
    m.rotation.x = -Math.PI / 2 + (grounded ? (rnd() * 0.12 - 0.06) : (rnd() * 0.5 - 0.25));
    m.rotation.z = rnd() * Math.PI * 2;
    m.position.set(x, y, z);
    m.castShadow = false;
    m.receiveShadow = false;
    parent.add(m);
    return m;
  }

  const archCache = {};
  function archBayGeom(span, height, thick, radius) {
    const key = [span, height, thick, radius].join(",");
    if (archCache[key]) return archCache[key];
    const shape = new THREE.Shape();
    const hw = span / 2;
    shape.moveTo(-hw, 0);
    shape.lineTo(hw, 0);
    shape.lineTo(hw, height);
    shape.lineTo(-hw, height);
    shape.closePath();
    const hole = new THREE.Path();
    const spring = Math.min(radius, hw - 0.1, height - 0.4);
    const springY = Math.max(0.35, height * 0.4);
    hole.moveTo(-spring, 0.02);
    hole.lineTo(-spring, springY);
    hole.absarc(0, springY, spring, Math.PI, 0, true);
    hole.lineTo(spring, 0.02);
    hole.closePath();
    shape.holes.push(hole);
    const geom = new THREE.ExtrudeGeometry(shape, { depth: thick, bevelEnabled: false, steps: 1, curveSegments: 18 });
    geom.translate(0, 0, -thick / 2);
    archCache[key] = geom;
    return geom;
  }

  function stairFlight(parent, x, y, z, rotY, width, steps, rise, run, mat) {
    const g = new THREE.Group();
    const M = mat || mats.stone;
    for (let s = 0; s < steps; s++) {
      add(g, geo.box, M, 0, (s + 0.5) * rise, -(s + 0.5) * run, width, rise, run);
      add(g, geo.box, mats.limestone, 0, (s + 1) * rise + 0.015, -(s + 0.5) * run, width + 0.02, 0.03, run + 0.01, 0, 0, 0, false);
    }
    const totH = steps * rise;
    const totD = steps * run;
    [[-width / 2 - 0.04, 1], [width / 2 + 0.04, 1]].forEach((side) => {
      add(g, geo.box, mats.limestone, side[0], totH * 0.45, -totD * 0.5, 0.08, totH * 0.9, totD);
      add(g, geo.box, mats.oakDark, side[0], totH + 0.12, -totD * 0.5, 0.05, 0.05, totD + 0.1, 0, 0, 0, false);
      for (let p = 0; p <= steps; p += 2) {
        add(g, geo.cyl, mats.oakDark, side[0], p * rise + 0.42, -p * run, 0.025, 0.7, 0.025, 0, 0, 0, false);
      }
    });
    g.position.set(x, y, z);
    if (rotY) g.rotation.y = rotY;
    parent.add(g);
    return g;
  }

  function lanternPost(parent, x, y, z, h) {
    const hh = h || 1.15;
    add(parent, geo.cyl, mats.limestone, x, y + 0.06, z, 0.12, 0.12, 0.12);
    add(parent, geo.cyl, mats.brassDull, x, y + hh * 0.45, z, 0.035, hh * 0.9, 0.035, 0, 0, 0, false);
    add(parent, geo.box, mats.brassDull, x, y + hh, z, 0.16, 0.06, 0.16, 0, 0, 0, false);
    add(parent, geo.box, mats.glowWarm, x, y + hh - 0.08, z, 0.1, 0.12, 0.1, 0, 0, 0, false);
    const gl = glowSprite(0.55, 0xffd4a0, 0.55);
    gl.position.set(x, y + hh - 0.02, z);
    parent.add(gl);
    const pl = new THREE.PointLight(0xffc888, 0.55, 4.2, 2);
    pl.position.set(x, y + hh, z);
    parent.add(pl);
    return pl;
  }

  function seed(n) {
    let a = n >>> 0;
    return function () {
      a = (a + 0x6D2B79F5) >>> 0;
      let t = a;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function keyLight(parent, color, intensity, pos, span, mapSize) {
    const l = new THREE.DirectionalLight(color, intensity);
    l.position.set(pos[0], pos[1], pos[2]);
    l.castShadow = true;
    const s = span || 16;
    l.shadow.mapSize.set(mapSize || 1024, mapSize || 1024);
    l.shadow.camera.near = 0.4;
    l.shadow.camera.far = 80;
    l.shadow.camera.left = -s;
    l.shadow.camera.right = s;
    l.shadow.camera.top = s;
    l.shadow.camera.bottom = -s;
    l.shadow.bias = -0.00025;
    l.shadow.normalBias = 0.02;
    parent.add(l);
    parent.add(l.target);
    return l;
  }

  function hemi(parent, sky, ground, intensity) {
    const h = new THREE.HemisphereLight(sky, ground, intensity);
    parent.add(h);
    return h;
  }

  const envs = {};
  if (THREE.PMREMGenerator) {
    try {
      const pmrem = new THREE.PMREMGenerator(renderer);
      function bake(top, bot, sunCol, sunInt, sunPos, bg) {
        const env = new THREE.Scene();
        env.add(new THREE.HemisphereLight(top, bot, 1.0));
        const sun = new THREE.DirectionalLight(sunCol, sunInt);
        sun.position.set(sunPos[0], sunPos[1], sunPos[2]);
        env.add(sun);
        env.background = new THREE.Color(bg);
        return pmrem.fromScene(env, 0.05).texture;
      }
      envs.day = bake(0xf0e2c8, 0x3a3228, 0xffe4c0, 1.15, [4, 6, 2], 0x8a7358);
      envs.warm = bake(0xffe6c0, 0x2a1c10, 0xffcc88, 1.0, [2, 5, 1], 0x4a3424);
      envs.cool = bake(0xd8e4f0, 0x2a3038, 0xe8f0ff, 0.9, [1, 8, -2], 0x6a7888);
      envs.night = bake(0x8aa0c0, 0x0a0c14, 0xc8d8f0, 0.55, [-2, 6, 2], 0x10141c);
      envs.split = bake(0xc8e0d8, 0x1a1010, 0xa8d0c8, 0.7, [-4, 4, 2], 0x1a1a1c);
      pmrem.dispose();
    } catch (err) { /* optional */ }
  }

  const looks = {
    desk: { bg: 0x6a5a48, fog: 0x6a5a48, fogN: 8, fogF: 28, exposure: 1.18, env: "day" },
    atrium: { bg: 0xc4a078, fog: 0xb8946c, fogN: 22, fogF: 70, exposure: 1.3, env: "day" },
    extremes: { bg: 0x2a3238, fog: 0x2a3238, fogN: 26, fogF: 70, exposure: 1.3, env: "split" },
    steer: { bg: 0x14100c, fog: 0x16120e, fogN: 8, fogF: 24, exposure: 1.08, env: "warm" },
    doors: { bg: 0x2a2622, fog: 0x2a2622, fogN: 10, fogF: 34, exposure: 1.1, env: "warm" },
    workshop: { bg: 0x6a5c48, fog: 0x6a5c48, fogN: 20, fogF: 55, exposure: 1.22, env: "day" },
    clocks: { bg: 0x1c2430, fog: 0x1c2430, fogN: 18, fogF: 50, exposure: 1.2, env: "night" },
    library: { bg: 0x2a3338, fog: 0x3a444c, fogN: 22, fogF: 70, exposure: 1.2, env: "cool" },
    path: { bg: 0x3a342c, fog: 0x3a342c, fogN: 14, fogF: 48, exposure: 1.16, env: "day" },
    table: { bg: 0x161210, fog: 0x161210, fogN: 14, fogF: 40, exposure: 1.12, env: "warm" },
    ladder: { bg: 0x3a2a20, fog: 0x3a2a20, fogN: 14, fogF: 40, exposure: 1.16, env: "warm" },
    outer: { bg: 0x1a2432, fog: 0x1a2432, fogN: 16, fogF: 55, exposure: 1.14, env: "night" },
    scriptorium: { bg: 0x16100a, fog: 0x16100a, fogN: 7, fogF: 22, exposure: 1.05, env: "warm" },
    rules: { bg: 0x1c1814, fog: 0x1c1814, fogN: 10, fogF: 32, exposure: 1.16, env: "warm" }
  };

  const groups = {};
  const rigs = {};
  function world(name, x, y, z) {
    const g = new THREE.Group();
    g.position.set(x, y, z);
    g.visible = false;
    root.add(g);
    groups[name] = g;
    const lights = new THREE.Group();
    g.add(lights);
    rigs[name] = lights;
    return g;
  }

  /* ---------- DESK ---------- */
  const deskW = world("desk", 0, 0, 0);
  add(deskW, geo.box, mats.oak, 0, -0.04, 0, 10, 0.08, 8);
  add(deskW, geo.box, mats.plaster, 0, 1.6, -3.6, 10, 3.2, 0.12, 0, 0, 0, false);
  add(deskW, geo.box, mats.plaster, -4.9, 1.6, 0, 0.12, 3.2, 8, 0, 0, 0, false);
  add(deskW, geo.box, mats.plaster, 4.9, 1.6, 0, 0.12, 3.2, 8, 0, 0, 0, false);
  add(deskW, geo.box, mats.plaster, 0, 3.2, 0, 10, 0.1, 8, 0, 0, 0, false);
  add(deskW, geo.box, mats.oakDark, 4.86, 1.7, 0, 0.08, 1.8, 2.4, 0, 0, 0, false);
  const deskWin = add(deskW, geo.plane, mats.glowCool, 4.83, 1.7, 0, 2.1, 1.5, 1, 0, 0, 0, false);
  deskWin.rotation.y = -Math.PI / 2;
  add(deskW, geo.box, mats.oakGloss, 0, 0.74, 0.15, 1.8, 0.06, 1.1);
  add(deskW, geo.box, mats.oakDark, -0.8, 0.37, -0.3, 0.08, 0.74, 0.08);
  add(deskW, geo.box, mats.oakDark, 0.8, 0.37, -0.3, 0.08, 0.74, 0.08);
  add(deskW, geo.box, mats.oakDark, -0.8, 0.37, 0.5, 0.08, 0.74, 0.08);
  add(deskW, geo.box, mats.oakDark, 0.8, 0.37, 0.5, 0.08, 0.74, 0.08);
  contact(deskW, 0, 0, 0.15, 1.2, 0.3);
  chair(deskW, 0, 0, 1.05, mats.oakDark, Math.PI);
  add(deskW, geo.cyl, mats.ink, 0.7, 0.81, 0.35, 0.04, 0.08, 0.04);
  add(deskW, geo.cyl, mats.brass, 0.7, 0.86, 0.35, 0.03, 0.02, 0.03, 0, 0, 0, false);
  add(deskW, geo.box, mats.oakDark, 0.55, 0.79, 0.2, 0.22, 0.01, 0.02, 0, 0.4, 0.1, false);
  hemi(rigs.desk, 0xf2e6d0, 0x3a3228, 0.45);
  const deskSun = keyLight(rigs.desk, 0xffefd4, 1.6, [6, 5, 2], 10, 1024);
  deskSun.target.position.set(0, 0.8, 0);
  const deskFill = new THREE.DirectionalLight(0xb8c4d4, 0.35);
  deskFill.position.set(-4, 3, 3);
  rigs.desk.add(deskFill);
  const deskWinL = new THREE.PointLight(0xdce8f4, 0.8, 10, 2);
  deskWinL.position.set(3.6, 1.8, 0);
  rigs.desk.add(deskWinL);

  const mini = new THREE.Group();
  mini.visible = false;
  deskW.add(mini);
  add(mini, geo.box, mats.oakGloss, 0, 0.76, 0, 1.16, 0.05, 0.86);
  add(mini, geo.box, mats.brassDull, 0, 0.734, 0, 1.2, 0.012, 0.9, 0, 0, 0, false);
  add(mini, geo.cyl, mats.flagstone, 0, 0.79, 0, 0.38, 0.016, 0.38, 0, 0, 0, false);
  /* low courtyard wall with thickness */
  add(mini, geo.cyl, mats.lime, 0, 0.84, 0, 0.38, 0.08, 0.38, 0, 0, 0, false);
  const wallHole = add(mini, geo.box, mats.flagstone, 0, 0.84, 0.36, 0.16, 0.1, 0.08, 0, 0, 0, false);
  function tinyHouse(x, z, w, d, h, face) {
    const g = new THREE.Group();
    add(g, geo.box, mats.limestone, 0, 0.015, 0, w + 0.02, 0.03, d + 0.02);
    add(g, geo.box, mats.lime, 0, 0.03 + h / 2, 0, w, h, d);
    add(g, geo.box, mats.glowWarm, 0, 0.03 + h * 0.4, face * (d / 2 + 0.002), w * 0.28, h * 0.38, 0.006, 0, 0, 0, false);
    const roof = new THREE.Group();
    hipRoof(roof, w, d, 0.07, 0.025, mats.oakDark);
    roof.position.y = 0.03 + h;
    g.add(roof);
    g.position.set(x, 0.79, z);
    mini.add(g);
  }
  tinyHouse(0, -0.14, 0.15, 0.15, 0.13, 1);
  tinyHouse(-0.22, 0.1, 0.1, 0.1, 0.09, -1);
  tinyHouse(-0.07, 0.18, 0.1, 0.1, 0.08, -1);
  tinyHouse(0.08, 0.18, 0.1, 0.1, 0.09, -1);
  tinyHouse(0.22, 0.1, 0.1, 0.1, 0.09, -1);
  /* gate with thickness */
  add(mini, geo.box, mats.stone, -0.07, 0.86, 0.36, 0.03, 0.1, 0.04);
  add(mini, geo.box, mats.stone, 0.07, 0.86, 0.36, 0.03, 0.1, 0.04);
  add(mini, geo.box, mats.stone, 0, 0.92, 0.36, 0.17, 0.03, 0.04);
  /* lamp and a small tree */
  add(mini, geo.cyl, mats.brassDull, 0.12, 0.86, -0.02, 0.01, 0.1, 0.01, 0, 0, 0, false);
  const miniGlow = glowSprite(0.16, 0xffd4a0, 0.6);
  miniGlow.position.set(0.12, 0.92, -0.02);
  mini.add(miniGlow);
  add(mini, geo.cyl, mats.oakDark, -0.14, 0.86, 0.02, 0.012, 0.08, 0.012, 0, 0, 0, false);
  add(mini, geo.sphere, mats.leaf, -0.14, 0.94, 0.02, 0.055, 0.055, 0.055, 0, 0, 0, false);
  mini.position.set(0.28, 0, 0.08);
  groups.mini = mini;

  /* ---------- ATRIUM ---------- */
  const atrium = world("atrium", 0, 0, 0);
  const riseBoxes = [];
  add(atrium, geo.cyl, mats.flagstone, 0, -0.04, 0, 16, 0.08, 16);
  add(atrium, geo.box, mats.lime, 0, 0.45, -12, 18, 0.9, 0.4);
  add(atrium, geo.box, mats.stone, 0, 0.92, -12, 18.2, 0.1, 0.5, 0, 0, 0, false);
  add(atrium, geo.box, mats.lime, 0, 0.45, 12, 18, 0.9, 0.4);
  add(atrium, geo.box, mats.stone, 0, 0.92, 12, 18.2, 0.1, 0.5, 0, 0, 0, false);
  add(atrium, geo.box, mats.lime, -9, 0.45, 0, 0.4, 0.9, 24);
  add(atrium, geo.box, mats.stone, -9, 0.92, 0, 0.5, 0.1, 24, 0, 0, 0, false);
  add(atrium, geo.box, mats.lime, 9, 0.45, 0, 0.4, 0.9, 24);
  add(atrium, geo.box, mats.stone, 9, 0.92, 0, 0.5, 0.1, 24, 0, 0, 0, false);
  add(atrium, geo.cyl, mats.brassDull, 0, 0.02, 0, 5.7, 0.02, 5.7, 0, 0, 0, false);
  add(atrium, geo.cyl, mats.flagstone, 0, 0.03, 0, 5.35, 0.02, 5.35, 0, 0, 0, false);
  [[-3.6, -3.2], [3.6, -3.2], [-3.6, 3.6], [3.6, 3.6]].forEach((p) => {
    add(atrium, geo.box, mats.oakDark, p[0], 0.22, p[1], 1.1, 0.08, 0.32);
    add(atrium, geo.box, mats.oak, p[0], 0.32, p[1], 1.05, 0.12, 0.28);
  });
  lanternPost(atrium, -4.6, 0, 0, 1.15);
  lanternPost(atrium, 4.6, 0, 0, 1.15);
  lanternPost(atrium, 0, 0, 5.4, 1.15);
  function pavilion(b) {
    const g = new THREE.Group();
    const wall = b.founder ? mats.lime : (b.alt ? mats.limestone : mats.plaster);
    const w = b.w, d = b.d, t = 0.12;
    const face = b.face;
    const plinth = new THREE.Group();
    add(plinth, geo.box, mats.limestone, 0, 0.05, 0, w + 0.18, 0.1, d + 0.18);
    add(plinth, geo.box, mats.stone, 0, 0.11, 0, w + 0.12, 0.04, d + 0.12, 0, 0, 0, false);
    g.add(plinth);
    g.userData.plinth = plinth;
    add(g, geo.box, mats.oak, 0, 0.14, 0, w - 0.1, 0.04, d - 0.1, 0, 0, 0, false);
    add(g, geo.box, wall, 0, 0.5, -face * (d / 2 - t / 2), w, 1, t);
    add(g, geo.box, wall, -w / 2 + t / 2, 0.5, 0, t, 1, d);
    add(g, geo.box, wall, w / 2 - t / 2, 0.5, 0, t, 1, d);
    const doorW = b.founder ? 0.7 : 0.48;
    const sideW = (w - doorW) / 2;
    const fz = face * (d / 2 - t / 2);
    add(g, geo.box, wall, -(doorW / 2 + sideW / 2), 0.5, fz, sideW, 1, t);
    add(g, geo.box, wall, (doorW / 2 + sideW / 2), 0.5, fz, sideW, 1, t);
    add(g, geo.box, wall, 0, 0.86, fz, doorW, 0.28, t);
    /* jambs and threshold — wall thickness at the door */
    add(g, geo.box, mats.oakDark, -doorW / 2, 0.42, fz + face * 0.02, 0.05, 0.84, 0.14, 0, 0, 0, false);
    add(g, geo.box, mats.oakDark, doorW / 2, 0.42, fz + face * 0.02, 0.05, 0.84, 0.14, 0, 0, 0, false);
    add(g, geo.box, mats.oakDark, 0, 0.84, fz + face * 0.02, doorW + 0.08, 0.06, 0.14, 0, 0, 0, false);
    add(g, geo.box, mats.stone, 0, 0.13, fz + face * 0.08, doorW + 0.16, 0.04, 0.18, 0, 0, 0, false);
    add(g, geo.plane, mats.glowWarm, 0, 0.42, fz + face * 0.01, doorW * 0.82, 0.68, 1, 0, 0, 0, false);
    /* window with frame and a mullion */
    const wx = b.founder ? -w / 2 + 0.01 : w / 2 - 0.01;
    const winDir = b.founder ? -1 : 1;
    add(g, geo.box, mats.oakDark, wx + winDir * 0.02, 0.62, 0, 0.04, 0.38, 0.46, 0, 0, 0, false);
    add(g, geo.box, mats.glowWarm, wx, 0.62, 0, 0.02, 0.28, 0.34, 0, 0, 0, false);
    add(g, geo.box, mats.oak, wx + winDir * 0.025, 0.62, 0, 0.015, 0.3, 0.03, 0, 0, 0, false);
    add(g, geo.box, mats.oak, wx + winDir * 0.025, 0.62, 0, 0.015, 0.03, 0.34, 0, 0, 0, false);
    /* roof (counter-scaled in the director so pitch stays true) */
    const roof = new THREE.Group();
    hipRoof(roof, w, d, b.founder ? 0.62 : 0.48, 0.2, mats.oakDark);
    roof.position.y = 1;
    g.add(roof);
    g.userData.roof = roof;
    add(g, geo.cyl, mats.brassDull, 0, 0.74, fz + face * 0.14, 0.03, 0.08, 0.03, 0, 0, 0, false);
    const gl = glowSprite(0.5, 0xffd4a0, 0.65);
    gl.position.set(0, 0.72, fz + face * 0.16);
    g.add(gl);
    const pl = new THREE.PointLight(0xffc888, 0.4, 3.2, 2);
    pl.position.set(0, 0.78, fz + face * 0.2);
    g.add(pl);
    g.position.set(b.x, 0, b.z);
    g.userData.h = b.h;
    atrium.add(g);
    riseBoxes.push(g);
    contact(atrium, b.x, 0, b.z, Math.max(b.w, b.d) * 0.75, 0.22);
  }
  pavilion({ x: 0, z: -2.2, w: 2.2, d: 2.2, h: 3.4, founder: true, face: 1 });
  pavilion({ x: -5.2, z: 3.2, w: 1.8, d: 1.8, h: 2.4, face: 1 });
  pavilion({ x: -1.7, z: 3.2, w: 1.8, d: 1.8, h: 2.2, alt: true, face: 1 });
  pavilion({ x: 1.7, z: 3.2, w: 1.8, d: 1.8, h: 2.3, face: 1 });
  pavilion({ x: 5.2, z: 3.2, w: 1.8, d: 1.8, h: 2.4, alt: true, face: 1 });
  add(atrium, geo.box, mats.stone, 0, 0.9, -11.2, 2.6, 1.8, 0.4);
  add(atrium, geo.box, mats.brassDull, 0, 0.9, -11.0, 1.25, 1.45, 0.1, 0, 0, 0, false);
  hemi(rigs.atrium, 0xffe6c4, 0x4a3a28, 0.62);
  rigs.atrium.add(new THREE.AmbientLight(0xc8b49a, 0.28));
  const atriumSun = keyLight(rigs.atrium, 0xffd3a0, 2.25, [14, 16, 8], 22, 2048);
  atriumSun.target.position.set(0, 0, 0);
  const atriumBounce = new THREE.DirectionalLight(0x9aa8b8, 0.4);
  atriumBounce.position.set(-8, 6, -4);
  rigs.atrium.add(atriumBounce);
  const atriumDawn = new THREE.DirectionalLight(0xffc090, 0.35);
  atriumDawn.position.set(10, 3, -12);
  rigs.atrium.add(atriumDawn);

  /* ---------- EXTREMES ---------- */
  const extremes = world("extremes", 180, 0, 0);
  const gateLeaves = [];
  const driftPapers = [];
  add(extremes, geo.box, mats.flagstone, 0, -0.16, 0, 12, 0.32, 16);
  add(extremes, geo.box, mats.slate, -5.2, 0.02, 1.0, 6.5, 0.1, 8);
  add(extremes, geo.box, mats.plasterDark, -6.2, 2.2, -4.4, 8, 4.4, 0.3, 0, 0, 0, false);
  /* unsupervised side: a shallow alcove, not a bare wall */
  add(extremes, geo.box, mats.plaster, 8.6, 1.7, -3.35, 6.4, 3.4, 0.28);
  add(extremes, geo.box, mats.plaster, 5.5, 1.7, -0.4, 0.28, 3.4, 5.6);
  add(extremes, geo.box, mats.plaster, 11.5, 1.7, -0.4, 0.28, 3.4, 5.6);
  add(extremes, geo.box, mats.oak, 8.6, 0.42, -3.2, 6.2, 0.84, 0.1, 0, 0, 0, false);
  add(extremes, geo.box, mats.flagstone, 8.6, 0.02, 0.4, 6.0, 0.08, 6.2);
  add(extremes, geo.box, mats.oak, 8.6, 3.42, -0.4, 6.2, 0.1, 6.0, 0, 0, 0, false);
  const alcoveL = new THREE.PointLight(0xe8dcc8, 1.3, 8, 2);
  alcoveL.position.set(8.2, 2.2, 0.6);
  alcoveL.castShadow = false;
  rigs.extremes.add(alcoveL);

  const cage = new THREE.Group();
  cage.position.set(-4.6, 0, 1.15);
  extremes.add(cage);
  /* plinth, interior floor, thicker iron, a threshold rail */
  add(cage, geo.box, mats.stone, 0, 0.08, 0, 3.7, 0.16, 3.7);
  add(cage, geo.box, mats.slate, 0, 0.18, 0, 3.15, 0.06, 3.15);
  add(cage, geo.box, mats.ironLite, 0, 0.22, 0, 3.45, 0.12, 3.45);
  add(cage, geo.box, mats.ironLite, 0, 1.95, 0, 3.45, 0.14, 3.45);
  for (let i = -1.4; i <= 1.4; i += 0.35) {
    add(cage, geo.cyl, mats.ironLite, i, 1.08, 1.58, 0.055, 1.72, 0.055);
    add(cage, geo.cyl, mats.ironLite, i, 1.08, -1.58, 0.055, 1.72, 0.055);
    add(cage, geo.cyl, mats.ironLite, 1.58, 1.08, i, 0.055, 1.72, 0.055);
    add(cage, geo.cyl, mats.ironLite, -1.58, 1.08, i, 0.055, 1.72, 0.055);
  }
  /* corner posts */
  [[-1.58, -1.58], [1.58, -1.58], [-1.58, 1.58], [1.58, 1.58]].forEach((p) => {
    add(cage, geo.cyl, mats.ironLite, p[0], 1.08, p[1], 0.08, 1.8, 0.08);
  });
  add(cage, geo.box, mats.linen, 0, 0.75, 0, 0.55, 0.95, 0.38, 0, 0.3, 0, false);
  const cageThresh = new THREE.PointLight(0xd8e4f0, 1.8, 5, 2);
  cageThresh.position.set(0, 0.9, 2.1);
  cageThresh.castShadow = false;
  cage.add(cageThresh);
  contact(extremes, -4.6, 0.1, 1.15, 2.3, 0.35);

  const gate = new THREE.Group();
  gate.position.set(0, 0, -1);
  extremes.add(gate);
  add(gate, geo.box, mats.stone, 0, 2.3, 0, 3.8, 0.4, 0.55);
  add(gate, geo.box, mats.stone, -1.8, 1.15, 0, 0.4, 2.3, 0.55);
  add(gate, geo.box, mats.stone, 1.8, 1.15, 0, 0.4, 2.3, 0.55);
  add(gate, geo.box, mats.flagstone, 0, 0.04, 0.4, 3.2, 0.08, 1.6, 0, 0, 0, false);
  add(gate, geo.torus, mats.brass, 0, 2.15, 0.3, 0.28, 0.28, 0.28, 0, 0, 0, false);
  const gateL = new THREE.Group();
  add(gateL, geo.box, mats.oakDark, -0.65, 1.05, 0, 1.25, 2.1, 0.1);
  add(gateL, geo.cyl, mats.brassDull, -0.15, 1.05, 0.08, 0.04, 0.04, 0.04);
  gate.add(gateL);
  const gateR = new THREE.Group();
  add(gateR, geo.box, mats.oakDark, 0.65, 1.05, 0, 1.25, 2.1, 0.1);
  add(gateR, geo.cyl, mats.brassDull, 0.15, 1.05, 0.08, 0.04, 0.04, 0.04);
  gate.add(gateR);
  gateLeaves.push(gateL, gateR);
  add(gate, geo.plane, mats.glowWarm, 0, 1.2, -0.4, 2.4, 2.4, 1, 0, 0, 0, false);
  const gateInner = new THREE.PointLight(0xffc888, 2.2, 8, 2);
  gateInner.position.set(0, 1.4, -1.2);
  rigs.extremes.add(gateInner);

  const rndE = seed(42);
  const paperMat = mats.paperWhite.clone();
  paperMat.side = THREE.DoubleSide;
  const paperSpots = [
    [2.35, 0.045, 3.15, 0.35],
    [3.7, 0.045, 2.15, 1.15],
    [4.85, 0.045, 4.55, 2.25],
    [2.9, 0.045, 5.05, 0.2],
    [4.55, 0.05, 2.95, 1.65],
    [3.35, 0.08, 3.85, 0.85],
    [5.15, 0.045, 5.25, 0.7],
    [7.15, 0.045, 1.2, 1.4],
    [8.05, 0.045, 0.45, 2.15]
  ];
  paperSpots.forEach((s) => {
    const p = curledPaper(extremes, s[0], s[1], s[2], paperMat, rndE, true);
    p.rotation.x = -Math.PI / 2 + (s[1] > 0.06 ? 0.1 : 0.02);
    p.rotation.z = s[3];
    p.userData = { ox: s[0], oy: s[1], oz: s[2], ph: 0, sp: 0.1, grounded: true };
    driftPapers.push(p);
  });
  hemi(rigs.extremes, 0xc8d0d8, 0x1a1c20, 0.7);
  rigs.extremes.add(new THREE.AmbientLight(0x5a6068, 0.55));
  const cold = keyLight(rigs.extremes, 0xb8c8d8, 2.0, [-14, 9, 7], 16, 1024);
  cold.target.position.set(-4.6, 0.8, 1.15);
  const warmGate = new THREE.SpotLight(0xffc888, 4.0, 22, 0.55, 0.4, 1.2);
  warmGate.position.set(0, 6, 4);
  warmGate.target.position.set(0, 1, -1);
  warmGate.castShadow = true;
  warmGate.shadow.mapSize.set(1024, 1024);
  rigs.extremes.add(warmGate);
  rigs.extremes.add(warmGate.target);
  const cageFill = new THREE.PointLight(0xd0dce8, 2.8, 11, 2);
  cageFill.position.set(-4.6, 3.0, 3.2);
  cageFill.castShadow = false;
  rigs.extremes.add(cageFill);
  const voidL = new THREE.PointLight(0xe8dcc8, 1.6, 12, 2);
  voidL.position.set(8.5, 2.6, 2);
  voidL.castShadow = false;
  rigs.extremes.add(voidL);
  const cageRim = new THREE.DirectionalLight(0xd8e4f0, 0.7);
  cageRim.position.set(-4, 5, 8);
  rigs.extremes.add(cageRim);

  /* ---------- STEER ---------- */
  const steer = world("steer", 0, 0, 200);
  add(steer, geo.box, mats.oakDark, 0, -0.04, 0, 16, 0.08, 14);
  add(steer, geo.box, mats.plasterDark, 0, 1.6, -6.8, 16, 3.2, 0.2);
  add(steer, geo.box, mats.plasterDark, 0, 1.6, 6.8, 16, 3.2, 0.2);
  add(steer, geo.box, mats.plasterDark, -7.9, 1.6, 0, 0.2, 3.2, 14);
  add(steer, geo.box, mats.plasterDark, 7.9, 1.6, 0, 0.2, 3.2, 14);
  add(steer, geo.box, mats.ink, 0, 3.2, 0, 16, 0.1, 14, 0, 0, 0, false);
  add(steer, geo.box, mats.oak, 0, 3.08, -6.68, 16, 0.12, 0.14, 0, 0, 0, false);
  add(steer, geo.box, mats.oak, -7.78, 3.08, 0, 0.14, 0.12, 14, 0, 0, 0, false);
  add(steer, geo.box, mats.oak, 7.78, 3.08, 0, 0.14, 0.12, 14, 0, 0, 0, false);
  add(steer, geo.box, mats.wool, 0, 0.01, -1.0, 5.4, 0.02, 4.2, 0, 0, 0, false);
  add(steer, geo.box, mats.oak, 0, 0.4, -6.68, 16, 0.8, 0.08, 0, 0, 0, false);
  add(steer, geo.box, mats.oak, 0, 0.4, 6.68, 16, 0.8, 0.08, 0, 0, 0, false);
  add(steer, geo.box, mats.oak, -7.78, 0.4, 0, 0.08, 0.8, 14, 0, 0, 0, false);
  add(steer, geo.box, mats.oak, 7.78, 0.4, 0, 0.08, 0.8, 14, 0, 0, 0, false);
  add(steer, geo.box, mats.oakGloss, 0, 0.76, -1.2, 3.6, 0.07, 1.5);
  add(steer, geo.box, mats.oakDark, 0, 0.38, -1.2, 2.8, 0.08, 0.8);
  [[-1.5, -1.7], [1.5, -1.7], [-1.5, -0.7], [1.5, -0.7]].forEach((p) => {
    add(steer, geo.cyl, mats.oakDark, p[0], 0.38, p[1], 0.07, 0.76, 0.07);
  });
  contact(steer, 0, 0, -1.2, 2.2, 0.35);
  chair(steer, 0, 0, 0.15, mats.oakDark, 0);
  add(steer, geo.box, mats.paperWhite, -0.4, 0.81, -1.3, 0.5, 0.006, 0.7, 0, 0.1, 0, false);
  add(steer, geo.box, mats.paper, 0.5, 0.81, -1.0, 0.45, 0.006, 0.6, 0, -0.2, 0, false);
  add(steer, geo.box, mats.paperWhite, 0.15, 0.816, -1.45, 0.38, 0.006, 0.5, 0, 0.25, 0, false);
  add(steer, geo.cyl, mats.brassDull, 1.1, 0.84, -0.7, 0.07, 0.04, 0.07, 0, 0, 0, false);
  add(steer, geo.cyl, mats.ink, 1.1, 0.9, -0.7, 0.035, 0.1, 0.035, 0, 0, 0, false);
  add(steer, geo.box, mats.brassDull, -1.2, 0.8, -0.7, 0.28, 0.02, 0.18, 0, 0.2, 0, false);
  add(steer, geo.cyl, mats.brass, 0, 2.7, -1.2, 0.02, 0.5, 0.02, 0, 0, 0, false);
  add(steer, geo.cyl, mats.brassDull, 0, 2.42, -1.2, 0.22, 0.06, 0.22, 0, 0, 0, false);
  add(steer, geo.cone, mats.linen, 0, 2.28, -1.2, 0.32, 0.22, 0.32, Math.PI, 0, 0, false);
  const pendGlow = glowSprite(2.2, 0xffd4a0, 0.55);
  pendGlow.position.set(0, 2.2, -1.2);
  steer.add(pendGlow);
  function bay(x, z) {
    const inward = x > 0 ? -1 : 1;
    add(steer, geo.box, mats.plasterDark, x + inward * -1.0, 1.2, z, 0.12, 2.4, 2.2);
    add(steer, geo.box, mats.plasterDark, x, 1.2, z - 1.05, 2.0, 2.4, 0.12);
    add(steer, geo.box, mats.plasterDark, x, 1.2, z + 1.05, 2.0, 2.4, 0.12);
    add(steer, geo.box, mats.oak, x, 0.72, z, 1.1, 0.05, 0.6);
    computer(steer, x, 0.75, z, x > 0 ? -Math.PI / 2 : Math.PI / 2);
    const glow = add(steer, geo.plane, mats.glowWarm, x + inward * 0.9, 1.5, z, 0.8, 1.2, 1, 0, 0, 0, false);
    glow.rotation.y = x > 0 ? -Math.PI / 2 : Math.PI / 2;
    glow.material = mats.glowWarm.clone();
    glow.material.opacity = 0.25;
  }
  bay(-5.6, -2.4); bay(-5.6, 1.6); bay(5.6, -2.4); bay(5.6, 1.6);
  const bayL1 = new THREE.PointLight(0xffc8a0, 0.7, 5, 2);
  bayL1.position.set(-5.4, 1.6, -2.4);
  rigs.steer.add(bayL1);
  const bayL2 = new THREE.PointLight(0xffc8a0, 0.7, 5, 2);
  bayL2.position.set(5.4, 1.6, 1.6);
  rigs.steer.add(bayL2);
  hemi(rigs.steer, 0xffd8b0, 0x1a1210, 0.24);
  rigs.steer.add(new THREE.AmbientLight(0x2a2218, 0.22));
  const steerLamp = new THREE.PointLight(0xffc078, 2.4, 11, 1.6);
  steerLamp.position.set(0, 2.15, -1.2);
  steerLamp.castShadow = true;
  steerLamp.shadow.mapSize.set(1024, 1024);
  steerLamp.shadow.camera.near = 0.2;
  steerLamp.shadow.camera.far = 14;
  rigs.steer.add(steerLamp);
  const steerRim = new THREE.DirectionalLight(0x4a5870, 0.2);
  steerRim.position.set(3, 4, 6);
  rigs.steer.add(steerRim);

  /* ---------- DOORS / APPROVAL ---------- */
  const doors = world("doors", 180, 0, 200);
  add(doors, geo.box, mats.slate, 0, -0.04, 0, 16, 0.08, 28);
  add(doors, geo.box, mats.stone, -6.4, 2.0, 0, 0.5, 4.0, 26);
  add(doors, geo.box, mats.stone, 6.4, 2.0, 0, 0.5, 4.0, 26);
  add(doors, geo.box, mats.stone, 0, 4.05, 0, 13.4, 0.16, 26, 0, 0, 0, false);
  for (let i = 0; i < 4; i++) {
    const z = 8 - i * 5.2;
    add(doors, geo.box, mats.lime, -6.1, 1.6, z + 1.7, 0.3, 3.2, 1.2);
    add(doors, geo.box, mats.lime, -6.1, 1.6, z - 1.7, 0.3, 3.2, 1.2);
    add(doors, geo.box, mats.lime, -6.1, 3.0, z, 0.3, 0.6, 2.2);
    const glow = add(doors, geo.plane, mats.glowWarm, -6.3, 1.4, z, 2.2, 2.6, 1, 0, 0, 0, false);
    glow.rotation.y = Math.PI / 2;
  }
  for (let i = 0; i < 4; i++) {
    const z = 8 - i * 5.2;
    add(doors, geo.box, mats.stone, 6.1, 2.0, z + 1.7, 0.3, 4.0, 1.2);
    add(doors, geo.box, mats.stone, 6.1, 2.0, z - 1.7, 0.3, 4.0, 1.2);
    add(doors, geo.box, mats.vermillion, 6.15, 1.4, z, 0.12, 2.6, 1.6);
    add(doors, geo.cyl, mats.sealRed, 6.24, 1.5, z, 0.22, 0.04, 0.22, 0, 0, Math.PI / 2, false);
    add(doors, geo.cyl, mats.brass, 6.26, 1.5, z, 0.16, 0.03, 0.16, 0, 0, Math.PI / 2, false);
  }
  add(doors, geo.box, mats.oak, 0, 0.9, 2, 0.8, 0.08, 0.5);
  add(doors, geo.box, mats.oakDark, 0, 0.45, 2, 0.12, 0.9, 0.12);
  add(doors, geo.box, mats.paperWhite, 0, 0.95, 2, 0.5, 0.01, 0.36, 0, 0.1, -0.2, false);
  contact(doors, 0, 0, 2, 0.6, 0.25);
  hemi(rigs.doors, 0xf0d8b0, 0x2a2420, 0.3);
  const doorSun = keyLight(rigs.doors, 0xffd0a0, 1.4, [4, 10, 16], 18, 1024);
  doorSun.target.position.set(0, 1, 0);
  const doorWarm = new THREE.PointLight(0xffb070, 1.1, 16, 2);
  doorWarm.position.set(-5, 2.2, 2);
  const doorSeal = new THREE.PointLight(0xc8a888, 0.85, 14, 2);
  doorSeal.position.set(5.2, 2.4, 2);
  doorSeal.castShadow = false;
  rigs.doors.add(doorSeal);
  rigs.doors.add(doorWarm);

  /* ---------- WORKSHOP ---------- */
  const workshop = world("workshop", 360, 0, 0);
  add(workshop, geo.box, mats.oak, 0, -0.04, 0, 28, 0.08, 36);
  /* timber shed */
  add(workshop, geo.box, mats.oakDark, -10, 2.4, 0, 0.25, 4.8, 32);
  add(workshop, geo.box, mats.oakDark, 10, 2.4, 0, 0.25, 4.8, 32);
  add(workshop, geo.box, mats.oakDark, 0, 5.0, 0, 21, 0.2, 33, 0, 0, 0, false);
  /* roof pitch suggestion */
  add(workshop, geo.box, mats.oakDark, -5.2, 5.5, 0, 12, 0.12, 33, 0, 0, 0.18, false);
  add(workshop, geo.box, mats.oakDark, 5.2, 5.5, 0, 12, 0.12, 33, 0, 0, -0.18, false);
  /* clerestory windows — cool light planes */
  for (let i = -12; i <= 8; i += 5) {
    const wL = add(workshop, geo.plane, mats.glowCool, -9.85, 4.0, i, 2.2, 1.1, 1, 0, 0, 0, false);
    wL.rotation.y = Math.PI / 2;
    const wR = add(workshop, geo.plane, mats.glowCool, 9.85, 4.0, i, 2.2, 1.1, 1, 0, 0, 0, false);
    wR.rotation.y = -Math.PI / 2;
  }
  const rndW = seed(99);
  function workbench(x, z, w, d, rotY) {
    const g = new THREE.Group();
    add(g, geo.box, mats.oak, 0, 0.78, 0, w, 0.08, d);
    add(g, geo.box, mats.oakDark, 0, 0.55, 0, w - 0.15, 0.06, d - 0.15);
    [[-w/2+0.12, -d/2+0.12], [w/2-0.12, -d/2+0.12], [-w/2+0.12, d/2-0.12], [w/2-0.12, d/2-0.12]].forEach((p) => {
      add(g, geo.box, mats.oakDark, p[0], 0.39, p[1], 0.1, 0.78, 0.1);
    });
    g.position.set(x, 0, z);
    if (rotY) g.rotation.y = rotY;
    workshop.add(g);
    contact(workshop, x, 0, z, Math.max(w, d) * 0.55, 0.22);
    return g;
  }
  workbench(3.2, 5.2, 2.6, 1.15, 0);
  workbench(-3.8, 6.4, 2.4, 1.05, 0.08);
  /* right bench still-life: frames, rolls, tools, a neat board stack */
  function frame(x, y, z, fw, fh, ry, lean) {
    add(workshop, geo.box, mats.oakDark, x, y, z, fw, fh, 0.05, lean || 0, ry || 0, 0);
    add(workshop, geo.box, mats.linen, x, y, z + 0.02, fw - 0.12, fh - 0.12, 0.02, lean || 0, ry || 0, 0, false);
  }
  frame(3.55, 1.15, 4.55, 0.85, 1.05, 0.15, -0.18);
  frame(2.85, 1.05, 4.5, 0.7, 0.9, 0.35, -0.22);
  add(workshop, geo.box, mats.oak, 3.3, 0.86, 5.15, 0.7, 0.04, 0.5, 0, 0.1, 0);
  add(workshop, geo.box, mats.oakDark, 3.3, 0.9, 5.15, 0.7, 0.035, 0.5, 0, 0.14, 0);
  add(workshop, geo.box, mats.oak, 3.3, 0.94, 5.15, 0.65, 0.03, 0.46, 0, 0.18, 0);
  const rollM = mats.paper.clone();
  [[3.85, 0.86, 5.45], [3.95, 0.86, 5.35], [3.75, 0.86, 5.55], [4.0, 0.9, 5.5]].forEach((p, i) => {
    add(workshop, geo.cyl, rollM, p[0], p[1], p[2], 0.045, 0.55 + (i % 2) * 0.1, 0.045, 0, 0.4 + i * 0.2, Math.PI / 2, false);
  });
  /* mallet, try square, plane */
  add(workshop, geo.box, mats.oakDark, 2.45, 0.86, 5.05, 0.22, 0.06, 0.08);
  add(workshop, geo.cyl, mats.oak, 2.45, 0.98, 5.05, 0.03, 0.18, 0.03, 0, 0, 0, false);
  add(workshop, geo.box, mats.brassDull, 2.15, 0.85, 5.35, 0.2, 0.02, 0.03, 0, 0.2, 0, false);
  add(workshop, geo.box, mats.brassDull, 2.08, 0.87, 5.35, 0.03, 0.16, 0.03, 0, 0.2, 0, false);
  add(workshop, geo.box, mats.oak, 2.6, 0.86, 5.5, 0.28, 0.07, 0.12, 0, -0.3, 0);
  add(workshop, geo.box, mats.ironDull, 2.55, 0.84, 5.5, 0.2, 0.03, 0.08, 0, -0.3, 0, false);
  /* crate of rolls on the floor */
  add(workshop, geo.box, mats.oakDark, 4.55, 0.22, 5.7, 0.55, 0.44, 0.4);
  [[4.45, 0.5, 5.7], [4.55, 0.5, 5.62], [4.65, 0.5, 5.78]].forEach((p) => {
    add(workshop, geo.cyl, rollM, p[0], p[1], p[2], 0.04, 0.42, 0.04, 0, 0.3, Math.PI / 2, false);
  });
  /* left bench: leaning boards and a tied roll bundle */
  add(workshop, geo.box, mats.oak, -4.1, 1.15, 5.85, 0.7, 1.15, 0.05, -0.2, 0.1, 0);
  add(workshop, geo.box, mats.oakDark, -3.85, 1.05, 5.8, 0.6, 1.0, 0.05, -0.28, 0.18, 0);
  add(workshop, geo.box, mats.linen, -3.6, 0.86, 6.35, 0.55, 0.015, 0.7, 0, 0.2, 0, false);
  [[-3.3, 0.86, 6.55], [-3.2, 0.86, 6.45], [-3.4, 0.86, 6.6]].forEach((p, i) => {
    add(workshop, geo.cyl, rollM, p[0], p[1], p[2], 0.045, 0.5, 0.045, 0, 0.2 * i, Math.PI / 2, false);
  });
  chair(workshop, 3.2, 0, 6.15, mats.oakDark, Math.PI);
  /* cleared far room: plaster end wall, window, easel, chair, lamp */
  add(workshop, geo.box, mats.plaster, 0, 2.2, -14.4, 19.5, 4.4, 0.22);
  const shopWin = add(workshop, geo.plane, mats.glowCool, 0, 2.55, -14.28, 2.6, 1.7, 1, 0, 0, 0, false);
  add(workshop, geo.box, mats.oakDark, 0, 2.55, -14.32, 2.8, 1.9, 0.06, 0, 0, 0, false);
  add(workshop, geo.box, mats.wool, 0.2, 0.01, -10.8, 3.4, 0.02, 3.2, 0, 0, 0, false);
  add(workshop, geo.box, mats.oakDark, -0.22, 0.95, -12.2, 0.07, 1.9, 0.07, 0.18, 0, 0);
  add(workshop, geo.box, mats.oakDark, 0.55, 0.95, -12.2, 0.07, 1.9, 0.07, -0.08, 0, 0);
  add(workshop, geo.box, mats.oak, 0.18, 0.55, -12.05, 0.9, 0.06, 0.06);
  add(workshop, geo.box, mats.oakDark, 0.18, 1.48, -11.95, 1.28, 1.65, 0.05);
  add(workshop, geo.box, mats.linen, 0.18, 1.48, -11.91, 1.12, 1.48, 0.02, 0, 0, 0, false);
  add(workshop, geo.box, mats.oak, 1.35, 0.7, -10.55, 0.7, 0.06, 0.5);
  add(workshop, geo.box, mats.oakDark, 1.15, 0.35, -10.7, 0.07, 0.7, 0.07);
  add(workshop, geo.box, mats.oakDark, 1.55, 0.35, -10.4, 0.07, 0.7, 0.07);
  tableLamp(workshop, 1.5, 0.73, -10.7);
  chair(workshop, 0.3, 0, -10.5, mats.oakDark, 0);
  contact(workshop, 0.3, 0, -10.5, 0.5, 0.3);
  contact(workshop, 0.18, 0, -11.9, 0.7, 0.2);
  hemi(rigs.workshop, 0xe8f0ff, 0x4a3e30, 0.5);
  const shopSun = keyLight(rigs.workshop, 0xfff0d0, 1.8, [8, 16, 10], 24, 2048);
  shopSun.target.position.set(0, 0, 0);
  const shopFill = new THREE.DirectionalLight(0xc8d4e4, 0.45);
  shopFill.position.set(-10, 8, -4);
  rigs.workshop.add(shopFill);
  const chairLamp = new THREE.PointLight(0xffd0a0, 0.7, 8, 2);
  chairLamp.position.set(0, 2.2, -10);
  rigs.workshop.add(chairLamp);
  const benchLamp = new THREE.PointLight(0xffe0b0, 1.1, 7, 2);
  benchLamp.position.set(3.2, 2.4, 5.2);
  rigs.workshop.add(benchLamp);

  /* ---------- CLOCKS ---------- */
  const clocksW = world("clocks", 360, 0, 200);
  const clockHands = [];
  add(clocksW, geo.box, mats.oak, 0, -0.04, 0, 16, 0.08, 14);
  add(clocksW, geo.box, mats.wool, 1.2, 0.01, 0.2, 7.2, 0.02, 8.4, 0, 0, 0, false);
  add(clocksW, geo.box, mats.oak, 0, 0.45, -6.35, 16, 0.9, 0.2);
  add(clocksW, geo.box, mats.plaster, 0, 3.5, -6.42, 16, 5.2, 0.18);
  add(clocksW, geo.box, mats.oak, -7.85, 0.45, 0, 0.2, 0.9, 14);
  add(clocksW, geo.box, mats.plaster, -7.92, 3.5, 0, 0.18, 5.2, 14);
  add(clocksW, geo.box, mats.oak, 7.85, 0.45, 0, 0.2, 0.9, 14);
  add(clocksW, geo.box, mats.plaster, 7.92, 3.5, 0, 0.18, 5.2, 14);
  add(clocksW, geo.box, mats.oakDark, 0, 6.15, 0, 16, 0.14, 14, 0, 0, 0, false);
  add(clocksW, geo.box, mats.oak, -5.2, 6.0, 0, 0.16, 0.2, 13.5, 0, 0, 0, false);
  add(clocksW, geo.box, mats.oak, 5.2, 6.0, 0, 0.16, 0.2, 13.5, 0, 0, 0, false);
  /* cornice, picture rail, wainscot cap */
  add(clocksW, geo.box, mats.oak, 0, 5.85, -6.28, 16, 0.14, 0.16, 0, 0, 0, false);
  add(clocksW, geo.box, mats.oak, -7.78, 5.85, 0, 0.16, 0.14, 14, 0, 0, 0, false);
  add(clocksW, geo.box, mats.oak, 7.78, 5.85, 0, 0.16, 0.14, 14, 0, 0, 0, false);
  add(clocksW, geo.box, mats.oakDark, 0, 4.15, -6.3, 16, 0.05, 0.08, 0, 0, 0, false);
  add(clocksW, geo.box, mats.oakDark, 0, 0.92, -6.28, 16, 0.07, 0.12, 0, 0, 0, false);
  add(clocksW, geo.box, mats.oakDark, -7.78, 0.92, 0, 0.12, 0.07, 14, 0, 0, 0, false);
  add(clocksW, geo.box, mats.oakDark, 7.78, 0.92, 0, 0.12, 0.07, 14, 0, 0, 0, false);
  chair(clocksW, 6.1, 0, 0.4, mats.oakDark, -0.6);
  add(clocksW, geo.box, mats.oak, 6.15, 0.7, -1.5, 0.7, 0.06, 0.45);
  add(clocksW, geo.box, mats.oakDark, 5.95, 0.35, -1.6, 0.07, 0.7, 0.07);
  add(clocksW, geo.box, mats.oakDark, 6.35, 0.35, -1.4, 0.07, 0.7, 0.07);
  add(clocksW, geo.cyl, mats.brassDull, 6.15, 1.05, -1.45, 0.07, 0.22, 0.07, 0, 0, 0, false);
  add(clocksW, geo.box, mats.oakDark, -2.2, 2.15, -6.25, 0.55, 1.1, 0.12);
  add(clocksW, geo.box, mats.brassDull, -2.2, 2.35, -6.18, 0.22, 0.22, 0.04, 0, 0, 0, false);
  for (let i = -4; i <= 4; i += 4) {
    const sl = add(clocksW, geo.plane, mats.glowMoon, 0, 5.35, -6.3, 0.55, 1.5, 1, 0, 0, 0, false);
    sl.position.x = i + 1.6;
  }
  [[-3.2, 2.4, -6.2], [5.6, 2.4, -6.2], [7.7, 2.2, -1.2]].forEach((p) => {
    add(clocksW, geo.box, mats.brassDull, p[0], p[1], p[2], 0.08, 0.16, 0.08, 0, 0, 0, false);
    const gl = glowSprite(0.7, 0xffd4a0, 0.5);
    gl.position.set(p[0], p[1] - 0.15, p[2] + 0.1);
    clocksW.add(gl);
    const sl = new THREE.PointLight(0xffc888, 0.7, 5, 2);
    sl.position.set(p[0], p[1] - 0.1, p[2] + 0.3);
    rigs.clocks.add(sl);
  });

  function clockFaceTex(label, warm) {
    const c = document.createElement("canvas");
    c.width = c.height = 1024;
    const g = c.getContext("2d");
    g.fillStyle = warm ? "#f4ead0" : "#f3efe6";
    g.fillRect(0, 0, 1024, 1024);
    g.beginPath();
    g.arc(512, 512, 500, 0, Math.PI * 2);
    g.fill();
    g.strokeStyle = "#16120c";
    for (let i = 0; i < 60; i++) {
      const a = (i / 60) * Math.PI * 2;
      const inner = i % 5 === 0 ? 355 : 428;
      g.beginPath();
      g.moveTo(512 + Math.sin(a) * inner, 512 - Math.cos(a) * inner);
      g.lineTo(512 + Math.sin(a) * 478, 512 - Math.cos(a) * 478);
      g.lineWidth = i % 5 === 0 ? 16 : 4;
      g.stroke();
    }
    g.fillStyle = "#16120c";
    g.textAlign = "center";
    g.textBaseline = "middle";
    const lines = String(label).split("\n");
    g.font = '650 78px "Noto Serif SC","Habitat Serif",serif';
    const y0 = lines.length === 1 ? 660 : 628;
    lines.forEach((ln, i) => g.fillText(ln, 512, y0 + i * 72));
    const tex = new THREE.CanvasTexture(c);
    if (THREE.SRGBColorSpace) tex.colorSpace = THREE.SRGBColorSpace;
    tex.needsUpdate = true;
    return tex;
  }
  function makeClock(parent, x, y, z, radius, depth, faceWarm, label) {
    const g = new THREE.Group();
    add(g, geo.cyl, mats.brassDull, 0, 0, -depth * 0.2, radius + 0.05, depth, radius + 0.05, Math.PI / 2, 0, 0);
    const faceMat = std(0xf8f4ea, { map: clockFaceTex(label, faceWarm), roughness: 0.82, env: 0.18, emissive: 0xf4efe4, emissiveIntensity: 0.06 });
    /* CircleGeometry in XY, facing +Z: canvas 12 o'clock and label sit right-side-up to the viewer. */
    add(g, geo.disc, faceMat, 0, 0, depth * 0.55, radius * 0.94, radius * 0.94, 1, 0, 0, 0, false);
    const minG = new THREE.Group();
    add(minG, geo.box, mats.ink, 0, radius * 0.32, depth * 0.55, 0.022, radius * 0.64, 0.01, 0, 0, 0, false);
    g.add(minG);
    const hrG = new THREE.Group();
    add(hrG, geo.box, mats.oakDark, 0, radius * 0.2, depth * 0.58, 0.032, radius * 0.4, 0.012, 0, 0, 0, false);
    g.add(hrG);
    add(g, geo.cyl, mats.brass, 0, 0, depth * 0.64, 0.03, 0.03, 0.03, Math.PI / 2, 0, 0, false);
    g.position.set(x, y, z);
    parent.add(g);
    clockHands.push({ min: minG, hr: hrG, speed: 1 });
    if (label) {
      const pl = plate(label.replace(/\n/g, "  ·  "), Math.max(0.9, radius * 2.2), 0.18, { size: 64, fill: "#f3eadc", bg: "#3a2a18", opacity: 1, cw: 768, ch: 160, serif: true });
      pl.position.set(x, y - radius - 0.22, z + depth * 0.5);
      parent.add(pl);
    }
    return g;
  }
  /* small fast mantel clock — early loop. All three faces sit right of the overlay column. */
  add(clocksW, geo.box, mats.oakDark, 0.7, 0.72, -1.9, 1.15, 0.08, 0.5);
  add(clocksW, geo.box, mats.oak, 0.7, 0.36, -1.9, 0.85, 0.72, 0.38);
  add(clocksW, geo.box, mats.oakDark, 0.7, 0.08, -1.9, 0.95, 0.12, 0.48);
  const cFast = makeClock(clocksW, 0.7, 1.22, -1.68, 0.42, 0.1, true, "20 分钟");
  clockHands[clockHands.length - 1].speed = 8;
  const fastGlow = glowSprite(1.5, 0xffd4a0, 0.75);
  fastGlow.position.set(0.7, 1.22, -1.35);
  clocksW.add(fastGlow);
  const fastL = new THREE.PointLight(0xffc888, 2.6, 8, 2);
  fastL.position.set(0.7, 1.5, -1.1);
  rigs.clocks.add(fastL);
  /* medium wall clock */
  const cMid = makeClock(clocksW, 3.15, 2.48, -6.15, 0.82, 0.12, false, "两天\n100 人");
  clocksW.children[clocksW.children.length - 1].visible = false;
  clockHands[clockHands.length - 1].speed = 1.2;
  const midL = new THREE.PointLight(0xf4f0e8, 0.55, 4.2, 2);
  midL.position.set(3.15, 2.48, -5.35);
  midL.castShadow = false;
  rigs.clocks.add(midL);
  const midPlaque = plate("两天  ·  100 人", 1.7, 0.2, { size: 64, fill: "#f3eadc", bg: "#3a2a18", opacity: 1, cw: 768, ch: 160, serif: true });
  midPlaque.position.set(3.15, 3.48, -6.0);
  clocksW.add(midPlaque);
  /* tall long-case clock */
  add(clocksW, geo.box, mats.oakDark, 4.55, 1.45, -2.35, 0.72, 2.9, 0.42);
  add(clocksW, geo.box, mats.oak, 4.55, 0.08, -2.35, 0.88, 0.16, 0.52);
  add(clocksW, geo.box, mats.oak, 4.55, 1.55, -2.35, 0.76, 0.08, 0.46, 0, 0, 0, false);
  const cSlow = makeClock(clocksW, 4.55, 2.58, -2.12, 0.32, 0.1, false, "一周\n1,000 人");
  clockHands[clockHands.length - 1].speed = 0.35;
  contact(clocksW, 0.7, 0, -1.9, 0.55, 0.28);
  contact(clocksW, 4.55, 0, -2.35, 0.5, 0.28);
  hemi(rigs.clocks, 0xc8d4e4, 0x12141c, 0.5);
  rigs.clocks.add(new THREE.AmbientLight(0x3a4250, 0.45));
  const moon = keyLight(rigs.clocks, 0xd0d8ec, 1.25, [-4, 10, 6], 14, 1024);
  moon.target.position.set(2, 1.6, -2);
  const hallFill = new THREE.PointLight(0xe8d4b0, 1.1, 14, 2);
  hallFill.position.set(2.2, 3.2, 1.5);
  hallFill.castShadow = false;
  rigs.clocks.add(hallFill);

  /* ---------- LIBRARY ---------- */
  const library = world("library", 540, 0, 0);
  /* cylindrical well */
  const wellWall = new THREE.Mesh(
    new THREE.CylinderGeometry(7.4, 7.4, 26, 96, 1, true),
    std(0x8a9298, { map: mapStone, roughness: 0.9, side: THREE.DoubleSide, env: 0.45, bumpScale: 0.08 })
  );
  wellWall.position.set(0, 13, 0);
  wellWall.receiveShadow = true;
  library.add(wellWall);
  add(library, geo.cyl, mats.slate, 0, -0.04, 0, 7.4, 0.08, 7.4);
  /* oculus */
  add(library, geo.cyl, mats.stone, 0, 26, 0, 7.6, 0.3, 7.6, 0, 0, 0, false);
  const oculus = add(library, geo.disc, mats.glowCool, 0, 25.8, 0, 3.2, 3.2, 1, Math.PI / 2, 0, 0, false);
  oculus.rotation.x = -Math.PI / 2;
  /* galleries + books in readable rows, with a railing */
  const bookColors = [0x6a3a28, 0x2c3a4a, 0x7a6240, 0x3a4a38, 0x5a3030, 0x4a4450, 0x8a6a48, 0x2a2e38, 0x6a5030, 0x4a2830];
  const rndL = seed(7);
  const bayN = 24;
  for (let level = 0; level < 7; level++) {
    const y = 2.2 + level * 3.2;
    for (let j = 0; j < bayN; j++) {
      const a = (j / bayN) * Math.PI * 2;
      add(library, geo.box, mats.oakDark, Math.sin(a) * 6.95, y, Math.cos(a) * 6.95, 1.85, 0.14, 0.62, 0, a, 0, false);
      /* walk thickness + railing toward the well */
      add(library, geo.box, mats.oak, Math.sin(a) * 6.45, y + 0.04, Math.cos(a) * 6.45, 1.7, 0.06, 0.42, 0, a, 0, false);
      add(library, geo.cyl, mats.oakDark, Math.sin(a) * 6.22, y + 0.42, Math.cos(a) * 6.22, 0.025, 0.7, 0.025, 0, 0, 0, false);
      add(library, geo.box, mats.oak, Math.sin(a) * 6.22, y + 0.76, Math.cos(a) * 6.22, 1.75, 0.035, 0.035, 0, a, 0, false);
      /* a short row of books on this bay, varied heights, shared baseline */
      const n = 5;
      const span = 1.15;
      const family = bookColors[(j + level) % bookColors.length];
      for (let k = 0; k < n; k++) {
        const t = (k - (n - 1) / 2) / n;
        const aa = a + t * (Math.PI * 2 / bayN) * 0.75;
        const h = 0.28 + rndL() * 0.32;
        const pulled = k === 2 && (j + level) % 5 === 0;
        const r = pulled ? 6.7 : 6.86;
        const col = bookColors[(j + k + level * 2) % bookColors.length];
        add(library, geo.box, std(col, { roughness: 0.7, env: 0.4 }), Math.sin(aa) * r, y + 0.14 + h / 2, Math.cos(aa) * r, 0.1, h, 0.26, 0, aa, 0, false);
      }
    }
  }
  const shaftMat = new THREE.MeshBasicMaterial({ color: 0xdce8f8, transparent: true, opacity: 0.07, depthWrite: false, side: THREE.DoubleSide });
  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 2.4, 24, 24, 1, true), shaftMat);
  shaft.position.set(0, 13.5, 0);
  library.add(shaft);
  /* reading table */
  add(library, geo.cyl, mats.oakGloss, 0, 0.75, 0, 1.3, 0.07, 1.3);
  add(library, geo.cyl, mats.oakDark, 0, 0.37, 0, 0.12, 0.74, 0.12);
  add(library, geo.box, mats.paperWhite, 0.2, 0.8, 0.15, 0.4, 0.006, 0.55, 0, 0.2, 0, false);
  const libLamp = tableLamp(library, -0.45, 0.79, -0.2);
  contact(library, 0, 0, 0, 1.4, 0.3);
  chair(library, 0, 0, 1.15, mats.oakDark, Math.PI);
  hemi(rigs.library, 0xd8e4f0, 0x2a3034, 0.55);
  rigs.library.add(new THREE.AmbientLight(0x4a5860, 0.4));
  const wellSun = keyLight(rigs.library, 0xe8f0ff, 2.2, [2, 30, 2], 12, 1024);
  wellSun.castShadow = false;
  wellSun.target.position.set(0, 0, 0);
  const wellBounce = new THREE.PointLight(0xd8e8f4, 4.2, 30, 1.2);
  wellBounce.position.set(0, 14, 0);
  wellBounce.castShadow = false;
  rigs.library.add(wellBounce);
  const wellFill = new THREE.PointLight(0xf0e8dc, 3.0, 16, 1.4);
  wellFill.position.set(0, 5.5, 0);
  wellFill.castShadow = false;
  rigs.library.add(wellFill);

  /* ---------- PATH / HIRING ---------- */
  const pathW = world("path", 540, 0, 200);
  const hireLamps = [];
  const pathLights = [];
  /* office floor left, path right */
  add(pathW, geo.box, mats.oakDark, -6, -0.04, 0, 12, 0.08, 14);
  add(pathW, geo.box, mats.flagstone, 10, -0.02, -1, 18, 0.06, 8);
  /* side depth: low walls and planting beds */
  add(pathW, geo.box, mats.limestone, 10, 0.28, -4.55, 18, 0.56, 0.35);
  add(pathW, geo.box, mats.limestone, 10, 0.28, 2.55, 18, 0.56, 0.35);
  add(pathW, geo.box, mats.leaf, 10, 0.62, -4.55, 16, 0.22, 0.22, 0, 0, 0, false);
  add(pathW, geo.box, mats.leaf, 10, 0.62, 2.55, 16, 0.22, 0.22, 0, 0, 0, false);
  add(pathW, geo.box, mats.plasterDark, -6, 1.6, -6.8, 12, 3.2, 0.2);
  add(pathW, geo.box, mats.plasterDark, -11.9, 1.6, 0, 0.2, 3.2, 14);
  add(pathW, geo.box, mats.plasterDark, -6, 3.2, 0, 12, 0.1, 14, 0, 0, 0, false);
  add(pathW, geo.box, mats.oak, -6, 0.45, -6.68, 12, 0.9, 0.08, 0, 0, 0, false);
  /* open wall toward the path */
  add(pathW, geo.box, mats.plasterDark, -0.2, 1.6, -5, 0.2, 3.2, 4);
  add(pathW, geo.box, mats.plasterDark, -0.2, 1.6, 5, 0.2, 3.2, 4);
  /* hiring desks */
  for (let i = 0; i < 3; i++) {
    const z = -3 + i * 3;
    add(pathW, geo.box, mats.oak, -7.5, 0.72, z, 1.4, 0.06, 0.7);
    chair(pathW, -7.5, 0, z + 0.7, mats.oakDark, Math.PI);
    const lp = tableLamp(pathW, -6.95, 0.75, z - 0.15);
    hireLamps.push(lp);
    add(pathW, geo.box, mats.paper, -7.6, 0.76, z, 0.3, 0.006, 0.4, 0, 0.1, 0, false);
  }
  /* limestone colonnade with base and capital — not noisy pixel posts */
  function column(x, z, h) {
    add(pathW, geo.cyl, mats.limestone, x, 0.1, z, 0.28, 0.2, 0.28);
    add(pathW, geo.cyl, mats.limestone, x, h / 2, z, 0.15, h, 0.15);
    add(pathW, geo.box, mats.limestone, x, h - 0.04, z, 0.42, 0.1, 0.42);
  }
  for (let i = 0; i < 7; i++) {
    const x = 2 + i * 2.4;
    column(x, -3.6, 2.4);
    column(x, 1.6, 2.4);
    add(pathW, geo.box, mats.limestone, x, 2.48, -1, 0.5, 0.14, 5.5);
    /* path fixture: brass lantern on a short post, plus a faint ground pool */
    add(pathW, geo.cyl, mats.limestone, x, 0.08, -1, 0.16, 0.16, 0.16);
    add(pathW, geo.cyl, mats.brassDull, x, 0.45, -1, 0.04, 0.7, 0.04, 0, 0, 0, false);
    add(pathW, geo.box, mats.brassDull, x, 0.88, -1, 0.2, 0.06, 0.2, 0, 0, 0, false);
    const discL = add(pathW, geo.box, mats.glowWarm.clone(), x, 0.78, -1, 0.12, 0.14, 0.12, 0, 0, 0, false);
    const pl = new THREE.PointLight(0xffe0b0, 0, 5, 2);
    pl.position.set(x, 0.9, -1);
    rigs.path.add(pl);
    pathLights.push({ mesh: discL, light: pl });
  }
  hemi(rigs.path, 0xe8dcc8, 0x1a1612, 0.4);
  const pathSun = keyLight(rigs.path, 0xffe8c8, 1.55, [18, 12, 6], 20, 1024);
  pathSun.target.position.set(8, 0, -1);
  const officeFill = new THREE.PointLight(0xffc888, 0.95, 12, 2);
  officeFill.position.set(-6, 2.2, 0);
  rigs.path.add(officeFill);

  /* ---------- SHARED TABLE ---------- */
  const tableW = world("table", 720, 0, 0);
  const chatWindows = [];
  add(tableW, geo.box, mats.slate, 0, -0.04, 0, 22, 0.08, 16);
  add(tableW, geo.box, mats.plasterDark, 0, 2.4, -7.5, 22, 4.8, 0.3);
  add(tableW, geo.box, mats.plasterDark, -10.8, 2.4, 0, 0.3, 4.8, 16);
  add(tableW, geo.box, mats.plasterDark, 10.8, 2.4, 0, 0.3, 4.8, 16);
  add(tableW, geo.box, mats.ink, 0, 4.8, 0, 22, 0.12, 16, 0, 0, 0, false);
  /* long communal bench */
  add(tableW, geo.box, mats.oakGloss, 0, 0.76, -0.2, 10.5, 0.08, 1.4);
  [[-4.8, -0.7], [4.8, -0.7], [-4.8, 0.3], [4.8, 0.3], [0, -0.7], [0, 0.3]].forEach((p) => {
    add(tableW, geo.cyl, mats.oakDark, p[0], 0.38, p[1], 0.08, 0.76, 0.08);
  });
  contact(tableW, 0, 0, -0.2, 5.5, 0.3);
  /* copper conduits into the floor and wall — wired to real systems */
  for (let i = -4; i <= 4; i += 2) {
    add(tableW, geo.cyl, mats.copper, i, 0.2, -0.95, 0.03, 0.4, 0.03, 0.6, 0, 0, false);
    add(tableW, geo.cyl, mats.copper, i, 0.04, -2.4, 0.03, 0.03, 3.0, Math.PI / 2, 0, 0, false);
    add(tableW, geo.cyl, mats.copper, i, 1.2, -7.3, 0.03, 2.4, 0.03, 0, 0, 0, false);
  }
  /* floating chat windows that will land on the table */
  const rndT = seed(21);
  for (let i = 0; i < 8; i++) {
    const g = new THREE.Group();
    const frame = add(g, geo.box, mats.ironDull, 0, 0, 0, 1.1, 0.8, 0.04, 0, 0, 0, false);
    const face = add(g, geo.box, mats.paperWhite, 0, 0, 0.025, 1.0, 0.7, 0.01, 0, 0, 0, false);
    /* faint UI lines */
    add(g, geo.box, mats.ink, -0.1, 0.2, 0.032, 0.7, 0.015, 0.005, 0, 0, 0, false);
    add(g, geo.box, mats.ink, -0.15, 0.05, 0.032, 0.55, 0.01, 0.005, 0, 0, 0, false);
    add(g, geo.box, mats.ink, -0.05, -0.12, 0.032, 0.7, 0.01, 0.005, 0, 0, 0, false);
    const start = {
      x: -7 + rndT() * 14,
      y: 2.2 + rndT() * 2.4,
      z: -4 + rndT() * 8
    };
    const end = { x: -4.2 + (i * 1.2), y: 0.95, z: -0.15 + (i % 2) * 0.15 };
    g.position.set(start.x, start.y, start.z);
    g.rotation.set(rndT() * 0.4 - 0.2, rndT() * 0.8 - 0.4, rndT() * 0.3 - 0.15);
    g.userData = { start, end, r0: g.rotation.clone() };
    tableW.add(g);
    chatWindows.push(g);
  }
  hemi(rigs.table, 0xffd8b0, 0x12100c, 0.35);
  rigs.table.add(new THREE.AmbientLight(0x2a2218, 0.3));
  const tableKey = keyLight(rigs.table, 0xffd0a0, 1.1, [6, 8, 8], 16, 1024);
  tableKey.target.position.set(0, 0, 0);
  const tableLampL = new THREE.PointLight(0xffc078, 2.0, 16, 2);
  tableLampL.position.set(0, 2.4, 0);
  rigs.table.add(tableLampL);

  /* ---------- BOT ROOMS + TRUST LANDINGS ---------- */
  const ladderW = world("ladder", 720, 0, 200);
  const terraceLights = [];
  add(ladderW, geo.cyl, mats.flagstone, 0, -0.06, 0, 16, 0.12, 16);
  const terraceLabels = ["任务", "工具", "目标", "整份工作"];
  const landings = [
    { y: 0.1, z: 2.6, w: 6.8, d: 3.2, label: "任务" },
    { y: 1.36, z: -1.15, w: 5.4, d: 2.7, label: "工具" },
    { y: 2.62, z: -4.35, w: 4.3, d: 2.4, label: "目标" },
    { y: 3.88, z: -7.15, w: 3.4, d: 2.3, label: "整份工作" }
  ];
  landings.forEach((L, i) => {
    add(ladderW, geo.box, mats.stone, 0, L.y - 0.12, L.z, L.w - 0.1, 0.16, L.d - 0.1);
    add(ladderW, geo.box, mats.limestone, 0, L.y, L.z, L.w, 0.18, L.d);
    add(ladderW, geo.box, mats.flagstone, 0, L.y + 0.1, L.z, L.w - 0.08, 0.03, L.d - 0.08, 0, 0, 0, false);
    add(ladderW, geo.box, mats.limestone, -L.w / 2 + 0.07, L.y + 0.42, L.z, 0.12, 0.55, L.d - 0.15);
    add(ladderW, geo.box, mats.limestone, L.w / 2 - 0.07, L.y + 0.42, L.z, 0.12, 0.55, L.d - 0.15);
    add(ladderW, geo.box, mats.oakDark, -L.w / 2 + 0.07, L.y + 0.72, L.z, 0.06, 0.05, L.d - 0.1, 0, 0, 0, false);
    add(ladderW, geo.box, mats.oakDark, L.w / 2 - 0.07, L.y + 0.72, L.z, 0.06, 0.05, L.d - 0.1, 0, 0, 0, false);
    if (i > 0) {
      const prev = landings[i - 1];
      const rise = (L.y - prev.y) / 6;
      const back = prev.z - prev.d / 2;
      const front = L.z + L.d / 2;
      const run = (back - front) / 6;
      stairFlight(ladderW, 0, prev.y + 0.09, back, 0, Math.max(2.15, L.w * 0.52), 6, rise, run, mats.stone);
    }
    const lampX = L.w / 2 - 0.35;
    const lampZ = L.z + L.d * 0.2;
    add(ladderW, geo.cyl, mats.brassDull, lampX, L.y + 0.55, lampZ, 0.03, 0.7, 0.03, 0, 0, 0, false);
    add(ladderW, geo.box, mats.brassDull, lampX, L.y + 0.95, lampZ, 0.16, 0.06, 0.16, 0, 0, 0, false);
    add(ladderW, geo.box, mats.glowWarm, lampX, L.y + 0.86, lampZ, 0.1, 0.1, 0.1, 0, 0, 0, false);
    const lamp = new THREE.PointLight(0xffc888, 0, 6, 2);
    lamp.position.set(lampX, L.y + 1.0, lampZ);
    rigs.ladder.add(lamp);
    const gl = glowSprite(0.7, 0xffd4a0, 0);
    gl.position.set(lampX, L.y + 0.92, lampZ);
    ladderW.add(gl);
    const pl = plate(L.label, i === 3 ? 1.4 : 1.1, 0.26, { size: 72, fill: "#f3eadc", bg: "#3a2a18", opacity: 0.0, cw: 512, ch: 128, serif: true });
    pl.position.set(0, L.y + 0.16, L.z + L.d / 2 + 0.04);
    ladderW.add(pl);
    terraceLights.push({ light: lamp, glow: gl, plate: pl });
    contact(ladderW, 0, 0, L.z, L.w * 0.4, 0.16);
  });
  /* top pavilion with a real hip roof */
  const topPav = new THREE.Group();
  add(topPav, geo.box, mats.limestone, 0, 0.06, 0, 1.85, 0.12, 1.75);
  add(topPav, geo.box, mats.lime, 0, 0.7, 0, 1.6, 1.15, 1.5);
  add(topPav, geo.plane, mats.glowWarm, 0, 0.55, 0.77, 0.5, 0.65, 1, 0, 0, 0, false);
  add(topPav, geo.box, mats.oakDark, -0.3, 0.55, 0.78, 0.06, 0.85, 0.08, 0, 0, 0, false);
  add(topPav, geo.box, mats.oakDark, 0.3, 0.55, 0.78, 0.06, 0.85, 0.08, 0, 0, 0, false);
  const topRoof = new THREE.Group();
  hipRoof(topRoof, 1.6, 1.5, 0.55, 0.18, mats.oakDark);
  topRoof.position.y = 1.28;
  topPav.add(topRoof);
  topPav.position.set(0, 3.98, -7.15);
  ladderW.add(topPav);
  const topPl = plate("整份工作", 1.45, 0.28, { size: 72, fill: "#f3eadc", bg: "#3a2a18", opacity: 1, cw: 512, ch: 128, serif: true });
  topPl.position.set(0, 4.55, -6.36);
  ladderW.add(topPl);

  /* four bot rooms around the court */
  function botRoom(x, z, rotY) {
    const g = new THREE.Group();
    add(g, geo.box, mats.lime, 0, 1.1, 0, 3.4, 2.2, 3.0);
    add(g, geo.box, mats.oakDark, 0, 2.25, 0, 3.6, 0.1, 3.2);
    /* opening toward center */
    add(g, geo.box, mats.oak, 0, 0.72, -0.4, 1.2, 0.06, 0.6);
    computer(g, 0, 0.75, -0.4, 0);
    chair(g, 0, 0, 0.35, mats.oakDark, Math.PI);
    const lp = tableLamp(g, 0.45, 0.75, -0.55);
    lp.light.intensity = 0.55;
    g.position.set(x, 0, z);
    g.rotation.y = rotY;
    ladderW.add(g);
  }
  botRoom(0, 9.5, Math.PI);
  botRoom(0, -9.5, 0);
  botRoom(9.5, 0, -Math.PI / 2);
  botRoom(-9.5, 0, Math.PI / 2);
  hemi(rigs.ladder, 0xffd0b0, 0x2a1c14, 0.42);
  rigs.ladder.add(new THREE.AmbientLight(0x3a2a20, 0.28));
  const ladderSun = keyLight(rigs.ladder, 0xffc8a0, 1.55, [10, 12, 8], 20, 1024);
  ladderSun.target.position.set(0, 1, 0);

  /* ---------- OUTER CIRCLE ---------- */
  const outer = world("outer", 900, 0, 0);
  const flyPapers = [];
  add(outer, geo.cyl, mats.flagstone, 0, -0.06, 0, 22, 0.12, 22);
  add(outer, geo.cyl, mats.stone, 0, -0.02, 0, 18.2, 0.06, 18.2, 0, 0, 0, false);
  add(outer, geo.cyl, mats.flagstone, 0, 0.01, 0, 13.6, 0.04, 13.6, 0, 0, 0, false);
  const pierR = 14.5;
  const nPier = 16;
  const archSpan = 2 * pierR * Math.sin(Math.PI / nPier) + 0.15;
  const archGeo = archBayGeom(archSpan, 3.35, 0.58, 1.85);
  const archMat = mats.limestone;
  for (let i = 0; i < nPier; i++) {
    const a = (i / nPier) * Math.PI * 2;
    const x = Math.sin(a) * pierR, z = Math.cos(a) * pierR;
    add(outer, geo.box, mats.limestone, x, 0.1, z, 0.7, 0.2, 0.7, 0, a, 0);
    add(outer, geo.box, mats.limestone, x, 1.5, z, 0.48, 3.0, 0.48, 0, a, 0);
    const a2 = a + Math.PI / nPier;
    const lx = Math.sin(a2) * pierR, lz = Math.cos(a2) * pierR;
    const bay = new THREE.Mesh(archGeo, archMat);
    bay.position.set(lx, 0, lz);
    bay.rotation.y = a2 + Math.PI;
    bay.castShadow = true;
    bay.receiveShadow = true;
    outer.add(bay);
  }
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2 + 0.3;
    const r = 16.6;
    const x = Math.sin(a) * r, z = Math.cos(a) * r;
    const desk = new THREE.Group();
    add(desk, geo.box, mats.oak, 0, 0.72, 0, 1.35, 0.08, 0.75);
    add(desk, geo.box, mats.oakDark, 0, 0.62, 0, 1.25, 0.08, 0.65);
    add(desk, geo.box, mats.oakDark, -0.5, 0.31, -0.25, 0.1, 0.62, 0.1);
    add(desk, geo.box, mats.oakDark, 0.5, 0.31, -0.25, 0.1, 0.62, 0.1);
    add(desk, geo.box, mats.oakDark, -0.5, 0.31, 0.25, 0.1, 0.62, 0.1);
    add(desk, geo.box, mats.oakDark, 0.5, 0.31, 0.25, 0.1, 0.62, 0.1);
    desk.position.set(x, 0, z);
    desk.rotation.y = a;
    outer.add(desk);
    chair(outer, x + Math.sin(a + Math.PI) * 0.75, 0, z + Math.cos(a + Math.PI) * 0.75, mats.oakDark, a + Math.PI);
    computer(outer, x, 0.76, z, a + Math.PI);
    const lp = tableLamp(outer, x + Math.sin(a) * 0.32, 0.76, z + Math.cos(a) * 0.32);
    lp.light.distance = 7;
    lp.light.intensity = 1.45;
  }
  const rndO = seed(33);
  const outerPaper = mats.paperWhite.clone();
  outerPaper.side = THREE.DoubleSide;
  for (let i = 0; i < 16; i++) {
    const grounded = i < 12;
    const x = -5 + rndO() * 10;
    const z = -3 + rndO() * 8;
    const y = grounded ? 0.05 + rndO() * 0.03 : 0.28 + rndO() * 0.4;
    const p = curledPaper(outer, x, y, z, outerPaper, rndO, grounded);
    p.userData = { ox: x, oy: y, oz: z, ph: rndO() * 6, grounded: grounded };
    flyPapers.push(p);
  }
  hemi(rigs.outer, 0xa8b4c8, 0x141820, 0.48);
  rigs.outer.add(new THREE.AmbientLight(0x2a3444, 0.35));
  const dusk = keyLight(rigs.outer, 0xe0c8a0, 1.25, [-12, 10, 8], 24, 1024);
  dusk.target.position.set(0, 0, 0);
  const duskFill = new THREE.DirectionalLight(0x6a7a98, 0.4);
  duskFill.position.set(10, 6, -6);
  rigs.outer.add(duskFill);

  /* ---------- SCRIPTORIUM ---------- */
  const scriptorium = world("scriptorium", 900, 0, 200);
  const niches = [];
  const skillPage = { mesh: null };
  add(scriptorium, geo.box, mats.oakDark, 0, -0.04, 0, 10, 0.08, 12);
  add(scriptorium, geo.box, mats.plasterDark, 0, 1.7, -5.8, 10, 3.4, 0.25);
  add(scriptorium, geo.box, mats.plasterDark, -4.9, 1.7, 0, 0.2, 3.4, 12);
  add(scriptorium, geo.box, mats.plasterDark, 4.9, 1.7, 0, 0.2, 3.4, 12);
  add(scriptorium, geo.box, mats.ink, 0, 3.4, 0, 10, 0.1, 12, 0, 0, 0, false);
  add(scriptorium, geo.box, mats.oak, 0, 3.28, -5.65, 10, 0.1, 0.12, 0, 0, 0, false);
  add(scriptorium, geo.box, mats.oak, -4.78, 3.28, 0, 0.12, 0.1, 12, 0, 0, 0, false);
  add(scriptorium, geo.box, mats.oak, 4.78, 3.28, 0, 0.12, 0.1, 12, 0, 0, 0, false);
  add(scriptorium, geo.box, mats.oak, 0, 0.4, -5.65, 10, 0.8, 0.12, 0, 0, 0, false);
  add(scriptorium, geo.box, mats.wool, 0.5, 0.01, -1.2, 3.2, 0.02, 2.8, 0, 0, 0, false);
  /* wooden scaffold with cross bracing */
  add(scriptorium, geo.box, mats.oak, -2.6, 1.5, -2.2, 0.06, 3.0, 0.06);
  add(scriptorium, geo.box, mats.oak, -1.2, 1.5, -2.2, 0.06, 3.0, 0.06);
  add(scriptorium, geo.box, mats.oak, -2.6, 1.5, -1.1, 0.06, 3.0, 0.06);
  add(scriptorium, geo.box, mats.oak, -1.2, 1.5, -1.1, 0.06, 3.0, 0.06);
  add(scriptorium, geo.box, mats.oak, -1.9, 3.0, -2.2, 1.5, 0.06, 0.06);
  add(scriptorium, geo.box, mats.oak, -1.9, 1.7, -2.2, 1.5, 0.06, 0.06);
  add(scriptorium, geo.box, mats.oak, -1.9, 0.4, -2.2, 1.5, 0.06, 0.06);
  add(scriptorium, geo.box, mats.oak, -1.9, 2.4, -1.65, 1.5, 0.05, 0.05, 0, 0, 0.55);
  add(scriptorium, geo.box, mats.oak, -1.9, 1.1, -1.65, 1.5, 0.05, 0.05, 0, 0, -0.55);
  /* side shelf of vellum and bindings */
  add(scriptorium, geo.box, mats.oakDark, 4.55, 1.2, -1.5, 0.28, 2.4, 2.6);
  for (let i = 0; i < 8; i++) {
    add(scriptorium, geo.box, mats.paper, 4.38, 0.35 + i * 0.28, -2.2 + (i % 3) * 0.5, 0.08, 0.22, 0.18, 0, 0, 0, false);
  }
  /* writing desk */
  add(scriptorium, geo.box, mats.oakGloss, 0.6, 0.76, -1.5, 1.6, 0.06, 0.8);
  add(scriptorium, geo.box, mats.oakDark, 0.2, 0.38, -1.7, 0.07, 0.76, 0.07);
  add(scriptorium, geo.box, mats.oakDark, 1.0, 0.38, -1.3, 0.07, 0.76, 0.07);
  chair(scriptorium, 0.6, 0, -0.55, mats.oakDark, 0);
  contact(scriptorium, 0.6, 0, -1.5, 1.0, 0.28);
  const page = add(scriptorium, geo.box, mats.paperWhite, 0.55, 0.81, -1.45, 0.45, 0.008, 0.62, 0, 0.05, 0, false);
  skillPage.mesh = page;
  /* niches on the back wall + brass routing lines */
  for (let i = 0; i < 6; i++) {
    const x = -2.4 + (i % 3) * 2.4;
    const y = 1.2 + Math.floor(i / 3) * 1.3;
    add(scriptorium, geo.box, mats.oakDark, x, y, -5.65, 0.9, 1.0, 0.12);
    const inner = add(scriptorium, geo.box, mats.ink, x, y, -5.58, 0.7, 0.8, 0.04, 0, 0, 0, false);
    const lit = add(scriptorium, geo.box, mats.paper, x, y, -5.52, 0.5, 0.6, 0.02, 0, 0, 0, false);
    lit.material = mats.paper.clone();
    lit.material.emissive = new THREE.Color(0xc8a870);
    lit.material.emissiveIntensity = 0;
    niches.push(lit);
    if (i === 0 || i === 4) lit.material.emissiveIntensity = 0.18;
  }
  /* routing inlay */
  add(scriptorium, geo.box, mats.brassDull, 0, 1.85, -5.66, 4.8, 0.015, 0.015, 0, 0, 0, false);
  add(scriptorium, geo.box, mats.brassDull, -2.4, 1.85, -5.66, 0.015, 1.3, 0.015, 0, 0, 0, false);
  add(scriptorium, geo.box, mats.brassDull, 0, 1.85, -5.66, 0.015, 1.3, 0.015, 0, 0, 0, false);
  add(scriptorium, geo.box, mats.brassDull, 2.4, 1.85, -5.66, 0.015, 1.3, 0.015, 0, 0, 0, false);
  const scriptLamp = tableLamp(scriptorium, 1.15, 0.79, -1.7);
  scriptLamp.light.intensity = 1.25;
  scriptLamp.light.distance = 8;
  add(scriptorium, geo.cyl, mats.brassDull, -0.15, 0.86, -1.2, 0.03, 0.04, 0.03, 0, 0, 0, false);
  add(scriptorium, geo.cyl, mats.vermillion, -0.15, 0.96, -1.2, 0.012, 0.16, 0.012, 0, 0, 0, false);
  const candleG = glowSprite(0.35, 0xffe0b0, 0.7);
  candleG.position.set(-0.15, 1.08, -1.2);
  scriptorium.add(candleG);
  const slit = add(scriptorium, geo.plane, mats.glowCool, 4.78, 2.2, 1.6, 0.7, 1.6, 1, 0, 0, 0, false);
  slit.rotation.y = -Math.PI / 2;
  const slitL = new THREE.PointLight(0xc8d4e8, 0.55, 7, 2);
  slitL.position.set(4.2, 2.2, 1.6);
  rigs.scriptorium.add(slitL);
  hemi(rigs.scriptorium, 0xffd0a0, 0x100c08, 0.22);
  rigs.scriptorium.add(new THREE.AmbientLight(0x2a2018, 0.2));
  const scriptKey = new THREE.PointLight(0xffc078, 1.85, 10, 1.8);
  scriptKey.position.set(0.8, 1.8, -1.0);
  scriptKey.castShadow = true;
  scriptKey.shadow.mapSize.set(1024, 1024);
  rigs.scriptorium.add(scriptKey);
  const scriptRim = new THREE.DirectionalLight(0x3a2a18, 0.2);
  scriptRim.position.set(-3, 3, 4);
  rigs.scriptorium.add(scriptRim);

  /* ---------- EIGHT RULES ---------- */
  const rulesW = world("rules", 1080, 0, 0);
  const tablets = [];
  add(rulesW, geo.cyl, mats.flagstone, 0, -0.04, 0, 13, 0.08, 13);
  add(rulesW, geo.cyl, mats.limestone, 0, 0.0, 0, 7.4, 0.03, 7.4, 0, 0, 0, false);
  add(rulesW, geo.cyl, mats.brassDull, 0, 0.03, 0, 6.3, 0.03, 6.3, 0, 0, 0, false);
  add(rulesW, geo.cyl, mats.wool, 0, 0.02, 0, 4.2, 0.02, 4.2, 0, 0, 0, false);
  const ruleWall = new THREE.Mesh(
    new THREE.CylinderGeometry(12.2, 12.2, 5.4, 48, 1, true),
    std(0x5c5248, { map: mapPlaster, roughness: 0.88, side: THREE.DoubleSide, env: 0.45 })
  );
  ruleWall.position.y = 2.6;
  rulesW.add(ruleWall);
  add(rulesW, geo.cyl, mats.plasterDark, 0, 5.35, 0, 12.3, 0.12, 12.3, 0, 0, 0, false);
  const rulePool = glowSprite(4.5, 0xffe0b0, 0.28);
  rulePool.position.set(0, 0.2, 0);
  rulePool.rotation.x = -Math.PI / 2;
  rulesW.add(rulePool);
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    const r = 5.4;
    const x = Math.sin(a) * r, z = Math.cos(a) * r;
    const g = new THREE.Group();
    add(g, geo.box, mats.limestone, 0, 1.3, 0, 1.15, 2.45, 0.14);
    const face = add(g, geo.box, std(0xe8dcc8, { roughness: 0.8, env: 0.35, emissive: 0xe8d4b0, emissiveIntensity: 0.28 }), 0, 1.3, 0.08, 0.85, 2.0, 0.02, 0, 0, 0, false);
    const num = plate(String(i + 1), 0.35, 0.35, { size: 120, fill: "#c4a36a", cw: 256, ch: 256 });
    num.position.set(0, 2.15, 0.1);
    g.add(num);
    g.position.set(x, 0, z);
    g.lookAt(0, 1.3, 0);
    g.rotateY(Math.PI);
    const spot = new THREE.SpotLight(0xffe0b0, 0, 8, 0.4, 0.5, 1.5);
    spot.position.set(x * 0.3, 3.2, z * 0.3);
    spot.target.position.set(x, 1.3, z);
    rigs.rules.add(spot);
    rigs.rules.add(spot.target);
    tablets.push({ group: g, spot: spot, paper: g.children[1] });
    rulesW.add(g);
  }
  hemi(rigs.rules, 0xd0c4b0, 0x1a1612, 0.55);
  rigs.rules.add(new THREE.AmbientLight(0x4a4036, 0.65));
  const rulesFill = new THREE.PointLight(0xe8d4b0, 2.6, 20, 2);
  const rulesWash = new THREE.PointLight(0xc8b8a0, 1.4, 16, 2);
  rulesWash.position.set(4, 3.2, 6);
  rulesWash.castShadow = false;
  rigs.rules.add(rulesWash);
  rulesFill.position.set(0, 3, 0);
  rigs.rules.add(rulesFill);

  /* ---------- director ---------- */
  function smooth(t) { t = Math.max(0, Math.min(1, t)); return t * t * (3 - 2 * t); }

  const api = {
    exposure: 1.15,
    groups: groups,
    update: function (time, beat) {
      const name = beat.world;
      const local = (time - beat.start) / Math.max(0.001, beat.dur);
      const look = looks[name] || looks.desk;

      /* visibility: current world + previous during early transition */
      const keep = {};
      keep[name] = true;
      if (beat.id === "rise") keep.desk = local < 0.22;
      if (beat.id === "ending") keep.desk = true;
      if (beat.id === "ordinary" || beat.id === "rewrite") keep.desk = true;
      Object.keys(groups).forEach((k) => {
        if (k === "mini") return;
        groups[k].visible = !!keep[k];
      });
      /* if a via is in progress early in a beat, also show nothing else */

      if (scene.fog) {
        scene.fog.color.setHex(look.fog);
        scene.fog.near = look.fogN;
        scene.fog.far = look.fogF;
      } else {
        scene.fog = new THREE.Fog(look.fog, look.fogN, look.fogF);
      }
      scene.background = new THREE.Color(look.bg);
      if (envs[look.env]) scene.environment = envs[look.env];
      api.exposure = look.exposure;

      /* DESK / ending miniature */
      mini.visible = beat.id === "ending";
      if (beat.id === "ending") {
        const u = smooth(Math.min(1, local / 0.4));
        mini.scale.setScalar(0.85 + u * 0.3);
        mini.visible = true;
      }

      /* RISE extrusion */
      if (beat.id === "rise" || (beat.world === "atrium")) {
        atrium.visible = true;
        const u = beat.id === "rise" ? smooth(Math.min(1, local / 0.7)) : 1;
        riseBoxes.forEach((g, i) => {
          const delay = i * 0.08;
          const uu = smooth(Math.max(0, Math.min(1, (u - delay) / Math.max(0.2, 1 - delay * 0.5))));
          const h = g.userData.h;
          const sy = 0.06 + uu * (h - 0.06);
          g.scale.set(1, sy, 1);
          g.position.y = 0;
          const inv = 1 / Math.max(0.08, sy);
          if (g.userData.roof) { g.userData.roof.visible = sy > Math.max(0.7, h * 0.32); g.userData.roof.scale.set(1, inv, 1); g.userData.roof.position.y = 1; }
          if (g.userData.plinth) { g.userData.plinth.scale.set(1, inv, 1); g.userData.plinth.position.y = 0; }
        });
        /* atrium walls fade in by scale-ish opacity: just visible */
        if (beat.id === "rise" && local < 0.22) deskW.visible = true;
      } else if (groups.atrium) {
        riseBoxes.forEach((g) => {
          const h = g.userData.h;
          g.scale.set(1, h, 1);
          g.position.y = 0;
          const inv = 1 / Math.max(0.08, h);
          if (g.userData.roof) { g.userData.roof.visible = true; g.userData.roof.scale.set(1, inv, 1); g.userData.roof.position.y = 1; }
          if (g.userData.plinth) { g.userData.plinth.scale.set(1, inv, 1); g.userData.plinth.position.y = 0; }
        });
      }

      /* EXTREMES: gate opens, papers drift */
      const open = beat.id === "extremes" ? smooth(Math.max(0, (local - 0.25) / 0.5)) : (beat.world === "extremes" ? 1 : 0);
      if (gateLeaves[0]) {
        gateLeaves[0].rotation.y = open * 0.95;
        gateLeaves[1].rotation.y = -open * 0.95;
      }
      driftPapers.forEach((p) => {
        if (p.userData.grounded) return;
        const t = time * p.userData.sp + p.userData.ph;
        p.position.y = p.userData.oy + Math.sin(t) * 0.12;
        p.position.x = p.userData.ox + Math.sin(t * 0.5) * 0.06;
        p.rotation.z += 0.0015;
      });

      /* CLOCKS */
      clockHands.forEach((h) => {
        h.min.rotation.z = -time * 0.9 * h.speed;
        h.hr.rotation.z = -time * 0.075 * h.speed;
      });

      /* PATH: office lamps die, path lights ignite */
      if (beat.id === "hiring") {
        hireLamps.forEach((lp, i) => {
          const die = smooth(Math.max(0, Math.min(1, (local - i * 0.12) / 0.25)));
          lp.light.intensity = 0.7 * (1 - die);
          lp.glow.material.opacity = 0.7 * (1 - die);
        });
        pathLights.forEach((pl, i) => {
          const on = smooth(Math.max(0, Math.min(1, (local - 0.2 - i * 0.08) / 0.2)));
          pl.light.intensity = 1.1 * on;
          pl.mesh.material.opacity = 0.15 + 0.7 * on;
        });
      } else if (beat.world === "path") {
        hireLamps.forEach((lp) => { lp.light.intensity = 0.15; });
        pathLights.forEach((pl) => { pl.light.intensity = 1.1; pl.mesh.material.opacity = 0.85; });
      }

      /* TABLE: windows land */
      const land = beat.id === "table" ? smooth(Math.min(1, local / 0.7)) : (beat.world === "table" ? 1 : 0);
      chatWindows.forEach((w) => {
        const s = w.userData.start, e = w.userData.end;
        w.position.set(
          s.x + (e.x - s.x) * land,
          s.y + (e.y - s.y) * land,
          s.z + (e.z - s.z) * land
        );
        w.rotation.x = w.userData.r0.x * (1 - land);
        w.rotation.y = w.userData.r0.y * (1 - land);
        w.rotation.z = w.userData.r0.z * (1 - land);
        w.scale.set(1, 1 - land * 0.55, 1);
      });

      /* TERRACES light in four stages */
      const stage = beat.id === "ladder" ? Math.min(4, 1 + Math.floor(local * 4)) : (beat.world === "ladder" ? 4 : 0);
      terraceLights.forEach((t, i) => {
        const on = i < stage ? 1 : 0;
        t.light.intensity = 1.1 * on;
        t.glow.material.opacity = 0.7 * on;
        t.plate.material.opacity = 0.85 * on;
      });

      /* OUTER papers settle */
      const settle = beat.id === "outer" ? smooth(Math.min(1, local / 0.65)) : (beat.world === "outer" ? 1 : 0);
      flyPapers.forEach((p) => {
        if (p.userData.grounded) return;
        const t = time * 0.4 + p.userData.ph;
        const y = p.userData.oy + Math.sin(t) * 0.18 * (1 - settle);
        p.position.y = y * (1 - settle) + 0.05 * settle;
        p.rotation.x = -Math.PI / 2 + (p.userData.ph * 0.15) * (1 - settle);
      });

      /* SCRIPTORIUM: a page files, a niche lights */
      if (beat.id === "own" || beat.world === "scriptorium") {
        const u = beat.id === "own" ? smooth(Math.max(0, (local - 0.3) / 0.5)) : 1;
        if (skillPage.mesh) {
          skillPage.mesh.position.set(
            0.55 + u * (-0.55 + 0),
            0.81 + u * (1.2 - 0.81),
            -1.45 + u * (-5.4 + 1.45)
          );
          skillPage.mesh.scale.set(1 - u * 0.2, 1, 1 - u * 0.15);
        }
        niches.forEach((n, i) => {
          n.material.emissiveIntensity = (i === 2 ? u * 0.8 : 0);
        });
      }

      /* RULES: one tablet at a time, turned to face the camera */
      if (beat.id === "rules" && beat.rules) {
        const n = Math.min(beat.rules.length, 1 + Math.floor(local * beat.rules.length));
        if (groups.rules) groups.rules.rotation.y = -((n - 1) / 8) * Math.PI * 2;
        tablets.forEach((t, i) => {
          const on = i === n - 1;
          t.spot.intensity = on ? 3.2 : 0.04;
          if (t.paper.material) {
            if (!t.paper.material.emissive) t.paper.material.emissive = new THREE.Color(0xffe8c0);
            t.paper.material.emissiveIntensity = on ? 0.55 : 0.28;
          }
        });
      } else if (beat.world === "rules") {
        tablets.forEach((t) => {
          t.spot.intensity = 0.45;
          if (t.paper.material) {
            if (!t.paper.material.emissive) t.paper.material.emissive = new THREE.Color(0xffe8c0);
            t.paper.material.emissiveIntensity = 0.12;
          }
        });
      }
    }
  };

  /* start with desk visible for the opening */
  deskW.visible = true;
  scene.background = new THREE.Color(looks.desk.bg);
  scene.fog = new THREE.Fog(looks.desk.fog, looks.desk.fogN, looks.desk.fogF);
  if (envs.day) scene.environment = envs.day;

  return api;
}
