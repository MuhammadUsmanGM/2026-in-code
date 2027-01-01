import * as T from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import {
  coffeeSurface,
  calendarPage,
  activityScreen,
  journalPage,
  monitor,
  oak,
  paint,
} from "./materials";

type Point = [number, number, number];
const up = new T.Vector3(0, 1, 0);
const pi = Math.PI;
export function makeDesk(dark: boolean, loader: T.TextureLoader) {
  const root = new T.Group();
  function group(name: string, x: number, z: number, yaw = 0) {
    const part = new T.Group();
    part.name = name;
    part.position.set(x, 0, z);
    part.rotation.y = yaw;
    root.add(part);
    return part;
  }
  function mesh(
    parent: T.Object3D,
    g: T.BufferGeometry,
    m: T.Material,
    x: number,
    y: number,
    z: number,
  ) {
    const part = new T.Mesh(g, m);
    part.position.set(x, y, z);
    parent.add(part);
    part.castShadow = part.receiveShadow = true;
    return part;
  }
  function box(
    p: T.Object3D,
    m: T.Material,
    size: Point,
    pos: Point,
    r = 0.02,
  ) {
    return mesh(p, new RoundedBoxGeometry(...size, 3, r), m, ...pos);
  }
  function cyl(
    p: T.Object3D,
    m: T.Material,
    r: number,
    h: number,
    pos: Point,
    top = r,
  ) {
    return mesh(p, new T.CylinderGeometry(top, r, h, 64), m, ...pos);
  }
  function rod(
    p: T.Object3D,
    m: T.Material,
    a: Point,
    b: Point,
    r: number,
    top = r,
  ) {
    const v = new T.Vector3(...b).sub(new T.Vector3(...a));
    const obj = cyl(
      p,
      m,
      r,
      v.length(),
      [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2],
      top,
    );
    obj.quaternion.setFromUnitVectors(up, v.normalize());
    return obj;
  }
  function turned(
    p: T.Object3D,
    m: T.Material,
    profile: number[][],
    pos: Point,
  ) {
    return mesh(
      p,
      new T.LatheGeometry(
        profile.map(([r, h]) => new T.Vector2(r, h)),
        80,
      ),
      m,
      ...pos,
    );
  }
  const mat = (color: string, roughness = 0.45, metalness = 0) =>
    new T.MeshStandardMaterial({ color, roughness, metalness });
  const metal = mat(dark ? "#909298" : "#bcbaba", 0.3, 0.73);
  const black = mat("#232326", 0.33, 0.34),
    rubber = mat("#111113"),
    amber = mat("#ffa000", 0.33, 0.1);
  const paper = mat("#e9ddc9"),
    porcelain = mat(dark ? "#302e2b" : "#e0cdb5", 0.31);
  const grain = oak();
  const wood = mat(dark ? "#755653" : "#f6e5d3", 0.46);
  wood.map = wood.bumpMap = grain;
  wood.bumpScale = 0.037;
  const slab = box(
    root,
    wood,
    [10.45, 0.52, 5.25],
    [0.275, -0.26, 0.44],
    0.105,
  );
  slab.name = "Desktop";
  const { position, uv } = slab.geometry.attributes;
  for (let i = 0; i < position.count; i++) {
    uv.setXY(
      i,
      position.getX(i) / 12 + 0.5,
      position.getZ(i) / 6 + 0.5 - position.getY(i) / 6,
    );
  }
  // Soft contact shadows complement the directional shadows at points of contact.
  const shade = paint(128, 128, (c) => {
    const g = c.createRadialGradient(64, 64, 1, 64, 64, 64);
    g.addColorStop(0, "#000e");
    g.addColorStop(0.52, "#0009");
    g.addColorStop(0.8, "#0002");
    g.addColorStop(1, "#0000");
    c.fillStyle = g;
    c.fillRect(0, 0, 128, 128);
  });
  function contact(p: T.Group, w: number, d: number, x = 0, z = 0) {
    const s = mesh(
      p,
      new T.PlaneGeometry(w, d),
      new T.MeshBasicMaterial({
        map: shade,
        transparent: true,
        depthWrite: false,
      }),
      x,
      0.004,
      z,
    );
    s.rotation.x = -pi / 2;
    s.castShadow = s.receiveShadow = false;
  }
  // Recessed frame and two supports below the desktop.
  const frame = mat(dark ? "#363538" : "#64605c", 0.45, 0.42);
  box(root, frame, [8.7, 0.26, 3], [0.25, -0.655, 0.25], 0.04);
  for (const x of [-4.04, 4.54])
    box(root, frame, [0.46, 7, 2.63], [x, -4, 0.36], 0.08);
  const display = group("Monitor", -0.43, -0.72, -0.128);
  contact(display, 3, 1.65);
  box(display, metal, [1.75, 0.066, 1.06], [0, 0.045, 0], 0.032);
  const neck = new T.Shape();
  neck.moveTo(-0.44, 0.06);
  neck.bezierCurveTo(-0.29, 0.16, -0.29, 0.43, -0.29, 0.99);
  neck.lineTo(0.29, 0.99);
  neck.bezierCurveTo(0.29, 0.43, 0.29, 0.16, 0.44, 0.06);
  neck.closePath();
  const support = mesh(
    display,
    new T.ExtrudeGeometry(neck, {
      depth: 0.12,
      bevelSize: 0.024,
      bevelThickness: 0.032,
      bevelSegments: 5,
    }),
    mat(dark ? "#777880" : "#a4a3a1", 0.59, 0.56),
    0,
    0,
    -0.17,
  );
  support.rotation.x = -0.24;
  support.name = "Monitor stand";
  // Pivot the bezel and both display layers together around the glass center.
  const panel = new T.Group();
  panel.name = "Monitor panel";
  panel.position.y = 1.92;
  display.add(panel);
  box(panel, metal, [4.42, 2.49, 0.143], [0, -0.01, 0], 0.068);
  box(panel, black, [4.405, 2.476, 0.078], [0, -0.01, 0.052], 0.039);
  const glass = mesh(
    panel,
    new T.PlaneGeometry(4.3, 2.36),
    new T.MeshBasicMaterial({ map: monitor(), toneMapped: false }),
    0,
    0,
    0.094,
  );
  glass.castShadow = false;
  glass.name = "Terminal";
  const preview = glass.clone();
  preview.material = new T.MeshBasicMaterial({
    map: monitor(true),
    toneMapped: false,
  });
  preview.name = "Chat preview";
  panel.add(preview);
  const activity = mesh(
    panel,
    glass.geometry,
    new T.MeshBasicMaterial({
      map: activityScreen(),
      toneMapped: false,
      transparent: true,
      depthWrite: false,
    }),
    0,
    0,
    0.097,
  );
  activity.name = "Activity";
  activity.castShadow = false;
  box(panel, metal, [4.32, 0.025, 0.012], [0, -1.218, 0.093], 0.005);
  const keys = group("Mechanical keyboard", -0.27, 1.41);
  contact(keys, 5, 2.1);
  box(keys, black, [3.5, 0.12, 1.225], [0, 0.08, 0], 0.048);
  box(keys, rubber, [3.42, 0.042, 1.16], [0, 0.145, 0]);
  const ivory = mat("#cfc7b8"),
    gray = mat("#524f50");
  const unit = 0.22;
  const rows = [
    [...Array(15).fill(1)],
    [1.5, ...Array(12).fill(1), 1.5],
    [1.75, ...Array(11).fill(1), 2.25],
    [2.25, ...Array(10).fill(1), 2.75],
    [1.25, 1.25, 1.25, 6.25, 1.25, 1.25, 1.25, 1.25],
  ];
  // Instance repeated keycaps, with slightly narrower tops.
  const cap = new RoundedBoxGeometry(0.209, 0.132, 0.21, 2, 0.017);
  const points = cap.attributes.position;
  for (let i = 0; i < points.count; i++) {
    const taper = 1 - points.getY(i) * 1.22;
    points.setXYZ(
      i,
      points.getX(i) * taper,
      points.getY(i),
      points.getZ(i) * taper,
    );
  }
  const caps = new T.InstancedMesh(cap, mat("#ffffff"), rows.flat().length);
  caps.castShadow = caps.receiveShadow = true;
  keys.add(caps);
  let n = 0;
  rows.forEach((row, j) => {
    let x = -7.5 * unit;
    row.forEach((width, k) => {
      const color =
        n === 0
          ? amber
          : (width === 1 && k > 0 && k < row.length - 1) || width > 4
            ? ivory
            : gray;
      caps.setColorAt(n, color.color);
      caps.setMatrixAt(
        n++,
        new T.Matrix4()
          .makeScale(width, 1, 1)
          .setPosition(
            x + (width * unit) / 2,
            0.212 + (4 - j) * 0.008,
            (j - 2) * 0.227,
          ),
      );
      x += width * unit;
    });
  });
  // One transparent sheet follows the stepped key tops, keeping the lettering
  // in a single draw call. Use the same widths as the instanced caps.
  const labels = [
    ["Esc", ..."1234567890-=", "⌫", "Del"],
    ["Tab", ..."QWERTYUIOP[]", "\\"],
    ["Caps", ..."ASDFGHJKL;'", "Enter"],
    ["Shift", ..."ZXCVBNM,./", "Shift"],
    ["Ctrl", "⌘", "Alt", "< 2026 />", "Alt", "Fn", "≡", "Ctrl"],
  ];
  const legends = paint(1800, 600, (c) => {
    c.textAlign = "center";
    c.textBaseline = "middle";
    rows.forEach((row, j) => {
      let left = 0;
      row.forEach((width, k) => {
        const label = labels[j][k];
        c.fillStyle =
          (width === 1 && k > 0 && k < row.length - 1) ||
          width > 4 ||
          (!j && !k)
            ? "#262326"
            : "#faf5ee";
        c.font = label.length === 1 ? "bold 46px Arial" : "bold 32px monospace";
        c.fillText(label, (left + width / 2) * 120, 60 + j * 120, width * 86);
        left += width;
      });
    });
  });
  const lettering = mesh(
    keys,
    new T.PlaneGeometry(15 * unit, 5 * Math.hypot(0.227, 0.008)),
    new T.MeshBasicMaterial({
      map: legends,
      transparent: true,
      depthWrite: false,
      toneMapped: false,
    }),
    0,
    0.298,
    0,
  );
  lettering.rotation.x = -pi / 2 + Math.atan2(0.008, 0.227);
  lettering.castShadow = false;
  // Six keycaps with monochrome Simple Icons.
  const icons = [
    "python",
    "fastapi",
    "typescript",
    "react",
    "nextdotjs",
    "rust",
  ];
  const macropad = group("Tech macropad", 0.03, 2.51, -0.035);
  contact(macropad, 1.82, 1.33);
  box(macropad, black, [1.27, 0.124, 0.88], [0, 0.066, 0], 0.045);
  box(macropad, rubber, [1.18, 0.035, 0.795], [0, 0.133, 0], 0.017);
  const print = new T.PlaneGeometry(0.218, 0.218);
  icons.forEach((icon, index) => {
    const x = ((index % 3) - 1) * 0.386;
    const z = (Math.floor(index / 3) - 0.5) * 0.386;
    const accent = icon === "python";
    const body = mesh(macropad, cap, accent ? amber : gray, x, 0.222, z);
    body.scale.set(1.66, 1.14, 1.66);
    const map = loader.load(`/stack/${icon}.svg`);
    map.anisotropy = 4;
    const logo = mesh(
      macropad,
      print,
      new T.MeshBasicMaterial({
        map,
        color: accent ? 0x282526 : 0xfff6e6,
        transparent: true,
        depthWrite: false,
        toneMapped: false,
      }),
      x,
      0.298,
      z,
    );
    logo.rotation.x = -pi / 2;
    logo.castShadow = logo.receiveShadow = false;
  });
  const mouse = group("Mouse", 2.24, 1.36, -0.1);
  contact(mouse, 1.13, 1.62);
  const shell = mesh(
    mouse,
    new T.SphereGeometry(1, 56, 32),
    porcelain,
    0,
    0.055,
    0,
  );
  shell.scale.set(0.342, 0.23, 0.557);
  const base = cyl(mouse, black, 0.331, 0.052, [0, 0.033, 0]);
  base.scale.z = 1.65;
  rod(mouse, metal, [0, 0.27, -0.2], [0, 0.296, -0.035], 0.023);
  const mug = group("Coffee", -3.37, -0.53, 0.26);
  contact(mug, 1.48, 1.18);
  turned(
    mug,
    porcelain,
    [
      [0, 0],
      [0.27, 0],
      [0.325, 0.018],
      [0.361, 0.066],
      [0.376, 0.135],
      [0.385, 0.68],
      [0.382, 0.71],
      [0.372, 0.727],
      [0.351, 0.729],
      [0.34, 0.714],
      [0.337, 0.1],
      [0, 0.1],
    ],
    [0, 0, 0],
  );
  // Follow the taper of the ceramic wall with a printed terminal prompt.
  const stamp = mesh(
    mug,
    new T.CylinderGeometry(0.383, 0.38, 0.17, 40, 1, true, -0.5, 0.8),
    new T.MeshStandardMaterial({
      map: paint(512, 288, (c) => {
        c.strokeStyle = dark ? "#ffb329" : "#bb5900";
        c.lineWidth = 35;
        c.stroke(new Path2D("M65 48 L211 137 L65 221 M251 221 H448"));
      }),
      transparent: true,
      depthWrite: false,
      roughness: 0.45,
    }),
    0,
    0.391,
    0,
  );
  stamp.castShadow = false;
  const coffee = mesh(
    mug,
    new T.CircleGeometry(0.34, 96),
    new T.MeshStandardMaterial({ map: coffeeSurface(), roughness: 0.32 }),
    0,
    0.6675,
    0,
  );
  coffee.rotation.x = -pi / 2;
  mesh(
    mug,
    new T.TorusGeometry(0.329, 0.009, 8, 72),
    mat("#965019", 0.5),
    0,
    0.668,
    0,
  ).rotation.x = pi / 2;
  const handle = mesh(
    mug,
    new T.TorusGeometry(0.19, 0.05, 20, 50, pi + 0.36).rotateZ(pi / 2 - 0.18),
    porcelain,
    -0.397,
    0.394,
    0,
  );
  handle.scale.y = 1.24;
  const pad = group("Notebook", -3.19, 1.52, 0.076);
  contact(pad, 2.45, 2.9);
  const cover = mat("#343339", 0.82);
  const linen = paint(256, 256, (c) => {
    c.fillStyle = "#ddd";
    c.fillRect(0, 0, 256, 256);
    c.fillStyle = "#aaa";
    for (let i = 0; i < 256; i += 3) {
      c.fillRect(i, 0, 1, 256);
      c.fillRect(0, i, 256, 1);
    }
  });
  linen.wrapS = linen.wrapT = T.RepeatWrapping;
  linen.repeat.set(2, 2);
  cover.map = linen;
  box(pad, cover, [1.36, 0.059, 1.81], [0, 0.041, 0], 0.029);
  box(pad, paper, [1.307, 0.108, 1.73], [0, 0.111, 0], 0.02);
  box(pad, cover, [0.08, 0.18, 1.78], [-0.644, 0.112, 0], 0.039);
  const hinge = new T.Group();
  hinge.name = "Cover";
  hinge.position.set(-0.66, 0.205, 0);
  pad.add(hinge);
  box(hinge, cover, [1.36, 0.059, 1.81], [0.66, 0, 0], 0.029);
  box(hinge, amber, [0.073, 0.065, 1.814], [1.089, 0, 0], 0.01);
  const title = mesh(
    hinge,
    new T.PlaneGeometry(0.9, 0.355),
    new T.MeshBasicMaterial({
      map: paint(720, 284, (c) => {
        c.textAlign = "center";
        c.font = "bold 172px Arial";
        c.fillStyle = "#ffbb4b";
        c.fillText("NOTES", 360, 199);
      }),
      transparent: true,
      depthWrite: false,
      toneMapped: false,
    }),
    0.5,
    0.031,
    0.685,
  );
  title.rotation.x = -pi / 2;
  title.castShadow = false;
  for (const left of [true, false]) {
    const leaf = mat("#ffffff", 0.92);
    leaf.map = journalPage(left, !left);
    leaf.emissiveMap = leaf.map;
    leaf.emissive.setScalar(dark ? 0.39 : 0.025);
    const page = mesh(
      left ? hinge : pad,
      new T.PlaneGeometry(1.274, 1.695),
      leaf,
      left ? 0.66 : 0.01,
      left ? -0.034 : 0.166,
      0,
    );
    page.rotation.x = -pi / 2;
    if (left) page.rotation.y = pi;
    page.castShadow = false;
  }
  // The original date is the front of a sheet hinged at the binding.
  const sheet = new T.Group();
  sheet.name = "Turning page";
  sheet.position.set(-0.627, 0.171, 0);
  pad.add(sheet);
  const sheetGeometry = new T.PlaneGeometry(1.274, 1.695, 32, 1);
  for (const reverse of [false, true]) {
    const texture = journalPage(reverse, reverse);
    if (reverse) {
      texture.repeat.x = -1;
      texture.offset.x = 1;
    }
    const face = mesh(
      sheet,
      sheetGeometry,
      new T.MeshStandardMaterial({
        map: texture,
        emissiveMap: texture,
        emissive: dark ? 0xa8a8a8 : 0x2c2c2c,
        side: reverse ? T.BackSide : T.FrontSide,
        roughness: 0.92,
      }),
      0.637,
      0,
      0,
    );
    face.rotation.x = -pi / 2;
    face.castShadow = false;
  }
  const pen = new T.Group();
  pen.name = "Pen";
  pad.add(pen);
  rod(pen, black, [-0.41, 0.28, -0.595], [0.14, 0.28, 0.465], 0.045);
  rod(pen, metal, [0.14, 0.28, 0.465], [0.218, 0.28, 0.62], 0.045, 0.005);
  rod(pen, metal, [-0.415, 0.325, -0.595], [-0.26, 0.325, -0.292], 0.014);
  const openedShadow = new T.Group();
  openedShadow.name = "Open shadow";
  pad.add(openedShadow);
  contact(openedShadow, 1.7, 2.62, -1.24);
  const usb = group("USB stick", -1.97, 2.483, 0.77);
  contact(usb, 0.72, 1.28);
  box(usb, black, [0.259, 0.121, 0.49], [0, 0.065, 0], 0.031);
  box(usb, amber, [0.26, 0.123, 0.033], [0, 0.066, 0.169], 0.008);
  box(usb, metal, [0.199, 0.078, 0.215], [0, 0.065, 0.346], 0.005);
  for (const x of [-0.05, 0.05])
    box(usb, rubber, [0.032, 0.004, 0.054], [x, 0.105, 0.336], 0.001);
  box(usb, rubber, [0.17, 0.053, 0.009], [0, 0.065, 0.453], 0.003);
  const mark = mesh(
    usb,
    new T.PlaneGeometry(0.344, 0.086),
    new T.MeshBasicMaterial({
      map: paint(1024, 256, (c) => {
        c.fillStyle = "#ffb000";
        c.font = "bold 156px monospace";
        c.textAlign = "center";
        c.textBaseline = "middle";
        c.fillText("code-stick", 512, 128);
      }),
      transparent: true,
      depthWrite: false,
      toneMapped: false,
    }),
    0,
    0.126,
    -0.042,
  );
  mark.rotation.set(-pi / 2, -pi / 2, 0, "YXZ");
  mark.castShadow = false;
  const card = mat(dark ? "#bd9d81" : "#f9ead7", 0.87);
  const cal = group("Calendar", 2.92, -0.675, -0.24);
  contact(cal, 1.85, 1.17);
  for (const sign of [-1, 1])
    box(
      cal,
      card,
      [1.01, 0.84, 0.045],
      [0, 0.414, sign * 0.149],
      0.014,
    ).rotation.x = -sign * 0.35;
  const ink = mesh(
    cal,
    new T.PlaneGeometry(0.976, 0.797),
    new T.MeshBasicMaterial({
      map: calendarPage("February"),
      transparent: true,
      depthWrite: false,
      toneMapped: false,
    }),
    0,
    0.414,
    0.149,
  );
  ink.rotation.x = -0.35;
  ink.translateZ(0.024);
  ink.castShadow = false;
  ink.name = "February";
  const january = ink.clone();
  january.name = "January";
  const januaryInk = (ink.material as T.MeshBasicMaterial).clone();
  januaryInk.map = calendarPage("January");
  january.material = januaryInk;
  january.visible = false;
  cal.add(january);
  box(cal, card, [1, 0.032, 0.597], [0, 0.022, 0]);
  for (let i = 0; i < 11; i++)
    mesh(
      cal,
      new T.TorusGeometry(0.066, 0.011, 8, 24),
      metal,
      -0.42 + i * 0.084,
      0.804,
      0,
    ).rotation.y = pi / 2;
  const lamp = group("Task lamp", 4.16, -0.12, -0.26);
  contact(lamp, 2.1, 1.85);
  turned(
    lamp,
    black,
    [
      [0, 0],
      [0.528, 0],
      [0.57, 0.021],
      [0.57, 0.119],
      [0.552, 0.147],
      [0.49, 0.17],
      [0, 0.185],
    ],
    [0, 0, 0],
  );
  cyl(lamp, black, 0.084, 0.36, [0, 0.277, 0]);
  const joints: Point[] = [
    [0, 0.388, 0],
    [0.629, 1.617, 0],
    [-0.886, 2.52, 0],
  ];
  for (const [x, y, z] of joints) {
    rod(lamp, black, [x, y, z - 0.12], [x, y, z + 0.12], 0.098);
    rod(lamp, metal, [x, y, z + 0.12], [x, y, z + 0.135], 0.044);
  }
  for (const z of [-0.076, 0.076])
    for (let j = 0; j < 2; j++) {
      const [x, y] = joints[j],
        [u, v] = joints[j + 1];
      rod(lamp, black, [x, y, z], [u, v, z], 0.033);
      rod(
        lamp,
        black,
        [x - 0.067, y - 0.015, z],
        [u - 0.067, v - 0.015, z],
        0.015,
      );
    }
  for (const z of [-0.03, 0.03]) {
    rod(lamp, metal, [0.08, 0.51, z], [0.376, 1.035, z], 0.019);
    for (let i = 0; i < 16; i++) {
      const spring = mesh(
        lamp,
        new T.TorusGeometry(0.026, 0.006, 6, 12),
        black,
        0.08 + i * 0.012,
        0.51 + i * 0.021,
        z,
      );
      spring.rotation.set(pi / 2, 0.51, 0);
    }
  }
  const head = new T.Group();
  lamp.add(head);
  head.position.set(-1.23, 2.142, 0.035);
  head.rotation.z = -0.518;
  head.rotation.x = -0.24;
  const inner = mat(dark ? "#b8742f" : "#ead4ab");
  inner.emissive.set(dark ? "#ff922f" : "#000000");
  inner.emissiveIntensity = dark ? 1.54 : 0;
  const shadeMesh = turned(
    head,
    black,
    [
      [0.617, 0],
      [0.61, 0.105],
      [0.583, 0.197],
      [0.54, 0.287],
      [0.468, 0.38],
      [0.382, 0.45],
      [0.283, 0.501],
      [0.193, 0.527],
      [0, 0.53],
    ],
    [0, 0, 0],
  );
  shadeMesh.material.side = T.DoubleSide;
  // A recessed enamel reflector with a rolled edge around the opening.
  const reflector = turned(
    head,
    inner,
    [
      [0, 0.47],
      [0.19, 0.466],
      [0.32, 0.411],
      [0.45, 0.319],
      [0.544, 0.18],
      [0.59, 0.025],
      [0.603, 0.005],
    ],
    [0, 0, 0],
  );
  reflector.name = "Lamp diffuser";
  reflector.castShadow = false;
  const rim = mesh(
    head,
    new T.TorusGeometry(0.606, 0.016, 12, 80),
    black,
    0,
    0.004,
    0,
  );
  rim.rotation.x = pi / 2;
  cyl(head, black, 0.157, 0.186, [0, 0.587, 0]);
  const bulb = mesh(
    head,
    new T.SphereGeometry(0.144, 36, 20),
    new T.MeshBasicMaterial({ color: dark ? "#fff7cf" : "#fff9e8" }),
    0,
    0.062,
    0,
  );
  bulb.castShadow = false;
  if (dark) {
    const glow = paint(256, 256, (c) => {
      const g = c.createRadialGradient(128, 128, 0, 128, 128, 128);
      g.addColorStop(0, "#ffab456e");
      g.addColorStop(0.38, "#ff99232f");
      g.addColorStop(1, "#f9700000");
      c.fillStyle = g;
      c.fillRect(0, 0, 256, 256);
    });
    const halo = new T.Sprite(
      new T.SpriteMaterial({
        map: glow,
        transparent: true,
        blending: T.AdditiveBlending,
        depthWrite: false,
      }),
    );
    halo.scale.set(4.3, 4.3, 1);
    halo.position.set(0, -0.39, 0.14);
    head.add(halo);
  }
  return root;
}
