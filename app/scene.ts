import * as T from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { makeDesk } from "./model";

function studio(dark: boolean, loader: T.TextureLoader) {
  const scene = new T.Scene();
  scene.add(makeDesk(dark, loader));
  const fill = new T.HemisphereLight(
    dark ? 0xa6bfff : 0xfff7f2,
    0xc88961,
    dark ? 0.19 : 0.59,
  );
  const key = new T.DirectionalLight(
    dark ? 0x9cbaff : 0xfff2dc,
    dark ? 0.36 : 1.35,
  );
  key.position.set(4, 5, 2);
  const edge = new T.DirectionalLight(
    dark ? 0xa7c0ff : 0xfff7ee,
    dark ? 1.34 : 0.84,
  );
  edge.position.set(-4, 2, -4);
  scene.add(fill, key, edge);
  const lamp = new T.SpotLight(0xffb154, dark ? 41 : 0, 9, 1.29, 0.82, 2);
  lamp.name = "Reading light";
  lamp.position.set(3.07, 1.88, -0.26);
  lamp.target.position.set(1.37, 0, 1.12);
  scene.add(lamp, lamp.target);
  if (dark) {
    const bounce = new T.PointLight(0xffbe7b, 4, 5);
    bounce.position.set(2.52, 1.58, 0.16);
    scene.add(bounce);
  }
  const shadowLight = dark ? lamp : key;
  shadowLight.castShadow = true;
  const resolution = matchMedia("(pointer: coarse)").matches ? 768 : 1536;
  shadowLight.shadow.mapSize.set(resolution, resolution);
  shadowLight.shadow.normalBias = 0.009;
  shadowLight.shadow.bias = -0.00018;
  shadowLight.shadow.radius = 4;
  Object.assign(key.shadow.camera, {
    left: -7,
    right: 7,
    top: 6,
    bottom: -6,
    far: 20,
  });
  scene.environmentIntensity = dark ? 0.24 : 0.28;
  return scene;
}

function release(scene: T.Scene) {
  const textures = new Set<T.Texture>();
  scene.traverse((obj) => {
    if (obj instanceof T.Mesh || obj instanceof T.Sprite) {
      if (obj instanceof T.Mesh) obj.geometry.dispose();
      if (obj.material.map) textures.add(obj.material.map);
      obj.material.dispose();
      if (obj instanceof T.InstancedMesh) obj.dispose();
    }
    if (obj instanceof T.Light) obj.dispose();
  });
  textures.forEach((t) => t.dispose());
}

function sceneParts(scene: T.Scene) {
  const book = scene.getObjectByName("Notebook")!;
  return {
    monitor: scene.getObjectByName("Monitor")!,
    panel: scene.getObjectByName("Monitor panel")!,
    stand: scene.getObjectByName("Monitor stand")!,
    preview: scene.getObjectByName("Chat preview") as T.Mesh<
      T.PlaneGeometry,
      T.MeshBasicMaterial
    >,
    terminal: scene.getObjectByName("Terminal") as T.Mesh<
      T.PlaneGeometry,
      T.MeshBasicMaterial
    >,
    activity: scene.getObjectByName("Activity") as T.Mesh<
      T.PlaneGeometry,
      T.MeshBasicMaterial
    >,
    book,
    sheet: book.getObjectByName("Turning page")!,
    pen: book.getObjectByName("Pen")!,
    cover: book.getObjectByName("Cover")!,
    shadow: book.getObjectByName("Open shadow")!,
    lamp: scene.getObjectByName("Task lamp")!,
    light: scene.getObjectByName("Reading light") as T.SpotLight,
    diffuser: scene.getObjectByName("Lamp diffuser") as T.Mesh<
      T.CylinderGeometry,
      T.MeshStandardMaterial
    >,
    january: scene.getObjectByName("January")!,
    mug: scene.getObjectByName("Coffee")!,
    keyboard: scene.getObjectByName("Mechanical keyboard")!,
    calendar: scene.getObjectByName("February")!,
    usb: scene.getObjectByName("USB stick")!,
  };
}

export function mount(canvas: HTMLCanvasElement) {
  const context = canvas.getContext("webgl2", { alpha: true, antialias: true });
  if (!context) return;
  const renderer = new T.WebGLRenderer({
    canvas,
    context,
    antialias: true,
    alpha: true,
  });
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = T.PCFShadowMap;
  renderer.shadowMap.autoUpdate = false;
  const pmrem = new T.PMREMGenerator(renderer);
  const room = new RoomEnvironment();
  const env = pmrem.fromScene(room, 0.035);
  room.dispose();
  pmrem.dispose();
  const theme = matchMedia("(prefers-color-scheme: dark)");
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const camera = new T.PerspectiveCamera(30, 1, 0.1, 80);
  const loading = new T.LoadingManager();
  loading.onLoad = requestDraw;
  const loader = new T.TextureLoader(loading);
  let scene = studio(theme.matches, loader);
  scene.environment = env.texture;
  let width = 0,
    height = 0,
    frame = 0,
    px = 0,
    py = 0,
    tx = 0,
    ty = 0;
  // Fit the tabletop independently of the legs, which extend below the fold.
  const bounds = new T.Box3().setFromObject(scene.getObjectByName("Desktop")!);
  const point = new T.Vector3();
  const hero = canvas.closest<HTMLElement>(".hero")!;
  const track = hero.parentElement!;
  const scroller = track.parentElement!;
  const chat = hero.querySelector<HTMLElement>("#archive-terminal")!;
  const insights = hero.querySelector<HTMLElement>("#insights")!;
  let restingHeight = 0;
  const steam = hero.querySelector<SVGSVGElement>(".steam")!;
  const target = new T.Vector3();
  const offset = new T.Vector3();
  const orbit = new T.Spherical();
  const { lerp, smoothstep, clamp } = T.MathUtils;
  let cameraEaseMs = 85;
  let lastDraw = 0;
  let timeline = -1;
  let lastPose = -1;
  let parts = sceneParts(scene);
  let fullResolution = 1;
  function draw(now: number) {
    frame = 0;
    if (context?.isContextLost()) return;
    canvas.toggleAttribute("data-static", reduced.matches);
    const portrait = width / height <= 1.2;
    const goal = reduced.matches
      ? 0
      : 15.35 *
        clamp(
          -track.getBoundingClientRect().top /
            Math.max(1, track.offsetHeight - hero.offsetHeight),
          0,
          1,
        );
    const dt = now - lastDraw > 250 ? 16 : Math.min(50, now - lastDraw);
    if (timeline < 0 || reduced.matches || Math.abs(goal - timeline) < 0.0005)
      timeline = goal;
    else timeline = lerp(timeline, goal, 1 - Math.exp(-dt / cameraEaseMs));
    // Hold the camera between #activity and #monthly while the screen changes.
    const progress = Math.min(12.55, timeline - clamp(timeline - 2.48, 0, 1.4));
    // The last scroll interval moves from the closing desk to the live chat.
    const upright = width < 640 && restingHeight > width;
    const zoomTime = clamp((timeline - 14.02) / 1.12, 0, 1);
    const zoom = smoothstep(zoomTime, 0, 1);
    // Raise the stand before the lower corner swings past the desk.
    // Driving both transforms from zoomTime also handles interrupted exits.
    const panelLift = upright ? smoothstep(zoomTime, 0.03, 0.42) : 0;
    const turnPanel = upright ? smoothstep(zoomTime, 0.18, 0.76) : 0;
    parts.panel.position.y = 1.92 + 1.04 * panelLift;
    parts.stand.scale.y = 1 + 1.04 * panelLift;
    parts.panel.rotation.z = (turnPanel * Math.PI) / 2;
    const ui = 1 - smoothstep(zoomTime, 0, 0.28);
    hero.style.setProperty("--desk-ui", String(ui));
    chat.toggleAttribute("data-monitor", !reduced.matches);
    hero.toggleAttribute("data-chat", zoomTime >= 0.28);
    chat.toggleAttribute("data-visible", zoomTime >= 0.78);
    if (zoomTime < 0.78 && chat.contains(document.activeElement)) {
      (document.activeElement as HTMLElement).blur();
    }
    const chart = smoothstep(timeline, 2.66, 3.34);
    const travel = smoothstep(progress, 0, 0.92);
    // Hold the notebook at the midpoint before rising to face the monitor.
    const screen = smoothstep(progress, 1.32, 2.29);
    const drive = smoothstep(progress, 2.68, 3.65);
    const projects =
      smoothstep(progress, 3.24, 3.61) * (1 - smoothstep(progress, 4.04, 4.32));
    const calendar = smoothstep(progress, 4.04, 5.06);
    const freelance =
      smoothstep(progress, 4.65, 5.01) * (1 - smoothstep(progress, 5.44, 5.72));
    const keyboard = smoothstep(progress, 5.44, 6.46);
    const stack =
      smoothstep(progress, 6.02, 6.4) * (1 - smoothstep(progress, 6.84, 7.12));
    const journal = smoothstep(progress, 6.84, 7.79);
    const turn = smoothstep(progress, 7.28, 7.85);
    const beyond =
      smoothstep(progress, 7.38, 7.79) * (1 - smoothstep(progress, 8.24, 8.52));
    const coffee = smoothstep(progress, 8.24, 9.26);
    const lessons =
      smoothstep(progress, 8.8, 9.2) * (1 - smoothstep(progress, 9.64, 9.96));
    const lamp = smoothstep(progress, 9.64, 10.85);
    const goals =
      smoothstep(progress, 10.34, 10.78) *
      (1 - smoothstep(progress, 11.24, 11.58));
    const pullback = smoothstep(progress, 11.24, 12.43);
    const closing = smoothstep(progress, 11.99, 12.39);
    // Change the calendar while it is off camera, including on reverse scroll.
    parts.january.visible = progress >= 9.62;
    parts.calendar.visible = !parts.january.visible;
    if (!theme.matches) {
      const glow = smoothstep(progress, 10.34, 10.84);
      parts.light.intensity = glow * 14;
      parts.diffuser.material.emissive.setHex(0xffdc9f);
      parts.diffuser.material.emissiveIntensity = 0.42 + glow * 0.93;
    }
    if (parts.sheet.rotation.z !== turn * (Math.PI + 0.124)) {
      parts.sheet.rotation.z = turn * (Math.PI + 0.124);
      parts.sheet.position.y = lerp(0.171, 0.249, turn);
      // Curl the sheet across its width, keeping both edges on the hinge plane.
      const geometry = (parts.sheet.children[0] as T.Mesh<T.PlaneGeometry>)
        .geometry;
      const vertices = geometry.attributes.position;
      const curl = 0.16 * Math.sin(Math.PI * turn);
      for (let i = 0; i < vertices.count; i++) {
        vertices.setZ(
          i,
          curl * Math.sin(Math.PI * geometry.attributes.uv.getX(i)),
        );
      }
      vertices.needsUpdate = true;
      geometry.computeVertexNormals();
    }
    const stats =
      smoothstep(progress, 1.85, 2.2) * (1 - smoothstep(progress, 2.68, 2.97));
    parts.terminal.visible = progress < 11.74;
    parts.terminal.material.color.setScalar(
      1 - smoothstep(progress, 1.68, 1.84),
    );
    parts.preview.visible = !parts.terminal.visible;
    parts.preview.material.color.setScalar(
      smoothstep(progress, 11.74, 12.1) *
        (upright ? 1 - smoothstep(zoomTime, 0.12, 0.45) : 1),
    );
    parts.activity.material.opacity =
      smoothstep(progress, 1.83, 2.12) *
      (1 - smoothstep(progress, 11.49, 11.82));
    parts.activity.visible = parts.activity.material.opacity > 0;
    const open = smoothstep(progress, 0.54, 0.96);
    const clear = smoothstep(progress, 0.27, 0.53);
    const { book, pen, cover, shadow, usb } = parts;
    usb.position.x = -1.97 + 0.28 * clear;
    book.position.x = -3.19 + 0.42 * clear;
    const lift = Math.sin(clear * Math.PI);
    pen.position.set(
      -0.55 * clear,
      0.2 * lift - 0.23 * smoothstep(clear, 0.75, 1),
      1.14 * clear,
    );
    pen.rotation.y = 1.1 * clear;
    cover.rotation.z = open * (Math.PI + 0.124);
    shadow.scale.setScalar(Math.max(0.001, smoothstep(open, 0.78, 1)));
    const pose = clear + open + panelLift + turnPanel;
    if (lastPose !== pose) renderer.shadowMap.needsUpdate = true;
    lastPose = pose;
    hero.style.setProperty(
      "--intro",
      String(1 - smoothstep(progress, 0.06, 0.32)),
    );
    hero.style.setProperty(
      "--story",
      String(
        smoothstep(progress, 0.61, 0.86) *
          (1 - smoothstep(progress, 1.32, 1.6)),
      ),
    );
    hero.style.setProperty(
      "--shade",
      String(
        ui *
          smoothstep(progress, 0.32, 0.75) *
          (1 - pullback) *
          (1 -
            0.78 *
              Math.sin(
                Math.PI *
                  (screen +
                    drive +
                    calendar +
                    keyboard +
                    journal +
                    coffee +
                    lamp),
              ) **
                4),
      ),
    );
    hero.style.setProperty("--stats", String(stats));
    hero.toggleAttribute("data-close", progress > 0.67 && progress < 1.72);
    hero.toggleAttribute("data-monitor", progress >= 1.72 && progress < 3.12);
    hero.toggleAttribute("data-insights", chart > 0 && progress < 3.12);
    hero.style.setProperty("--projects", String(projects));
    hero.toggleAttribute("data-drive", progress >= 3.12 && progress < 4.48);
    hero.style.setProperty("--freelance", String(freelance));
    hero.toggleAttribute("data-calendar", progress >= 4.48 && progress < 5.88);
    hero.style.setProperty("--stack", String(stack));
    hero.toggleAttribute("data-keyboard", progress >= 5.88 && progress < 7.23);
    hero.style.setProperty("--beyond", String(beyond));
    hero.toggleAttribute("data-beyond", progress >= 7.23 && progress < 8.67);
    hero.style.setProperty("--lessons", String(lessons));
    hero.toggleAttribute("data-coffee", progress >= 8.67 && progress < 10.16);
    hero.style.setProperty("--goals", String(goals));
    hero.toggleAttribute("data-lamp", progress >= 10.16 && progress < 11.82);
    hero.style.setProperty("--closing", String(closing));
    hero.toggleAttribute("data-closing", progress >= 11.99);
    // Time-based easing prevents a long tail of renders on slower devices.
    const easing = 1 - Math.exp(-Math.min(200, now - lastDraw) / 115);
    lastDraw = now;
    px += (tx - px) * easing;
    py += (ty - py) * easing;
    // Establish the original desktop composition before moving toward the spine.
    offset.set(-5.05 + px * 0.6, 2.48 + py * 0.28, 12.44);
    target.set(0.3, 1.34, 0);
    camera.position.copy(target).add(offset);
    camera.lookAt(target);
    camera.updateMatrixWorld();
    // Perspective makes the front corners much wider than the back corners.
    // Measure all eight corners in camera space as the viewing angle changes.
    let left = Infinity,
      right = -Infinity;
    for (let i = 0; i < 8; i++) {
      point
        .set(
          i & 1 ? bounds.max.x : bounds.min.x,
          i & 2 ? bounds.max.y : bounds.min.y,
          i & 4 ? bounds.max.z : bounds.min.z,
        )
        .applyMatrix4(camera.matrixWorldInverse);
      const slope = point.x / -point.z;
      left = Math.min(left, slope);
      right = Math.max(right, slope);
    }
    const aspect = width / height;
    const available = portrait ? 0.91 : 0.6;
    const startSpan = Math.max(
      (right - left) / available,
      aspect * (portrait ? 0.89 : 0.61),
    );
    const homeX = (portrait ? 0.5 : 0.655) - (left + right) / (2 * startSpan);
    const homeY = portrait ? clamp(0.43 + aspect * 0.244, 0.54, 0.62) : 0.45;
    // Interpolate distance logarithmically so the approach slows near the page.
    orbit.setFromVector3(offset);
    const distance = orbit.radius;
    orbit.theta = lerp(orbit.theta, -0.073, travel);
    orbit.phi = lerp(orbit.phi, 0.29, travel);
    orbit.radius = distance * Math.pow(4 / distance, travel);
    target.lerp(point.set(-3.43, 0.16, 1.57), travel);
    orbit.theta = lerp(orbit.theta, parts.monitor.rotation.y, screen);
    orbit.phi = lerp(orbit.phi, Math.PI / 2, screen);
    orbit.radius =
      lerp(orbit.radius, 5, screen) + Math.sin(Math.PI * screen) * 0.7;
    target.lerp(parts.activity.getWorldPosition(point), screen);
    // Tilt down over the keyboard and ease into a close-up of the drive.
    orbit.theta = lerp(orbit.theta, -0.46, drive);
    orbit.phi = lerp(orbit.phi, 0.49, drive);
    orbit.radius *= Math.pow(1.2 / 5, drive);
    target.lerp(usb.localToWorld(point.set(0, 0.085, 0.105)), drive);
    // Rise over the keyboard before closing in on the angled calendar page.
    orbit.theta = lerp(
      orbit.theta,
      parts.calendar.parent!.rotation.y + 0.09,
      calendar,
    );
    orbit.phi = lerp(orbit.phi, Math.PI / 2 - 0.41, calendar);
    orbit.radius =
      lerp(orbit.radius, 2.4, calendar) + 2.1 * Math.sin(Math.PI * calendar);
    target.lerp(parts.calendar.getWorldPosition(point), calendar);
    // Pull back from the binding, then tilt down to frame all five rows.
    orbit.theta = lerp(orbit.theta, -0.105, keyboard);
    orbit.phi = lerp(orbit.phi, 0.36, keyboard);
    orbit.radius =
      lerp(orbit.radius, 4.4, keyboard) + 1.05 * Math.sin(Math.PI * keyboard);
    target.lerp(parts.keyboard.localToWorld(point.set(0, 0.22, 0)), keyboard);
    // Follow the desk to the left and settle over the notebook spine.
    orbit.theta = lerp(orbit.theta, -0.04, journal);
    orbit.phi = lerp(orbit.phi, 0.26, journal);
    orbit.radius =
      lerp(orbit.radius, 4, journal) + 0.76 * Math.sin(Math.PI * journal);
    target.lerp(book.localToWorld(point.set(-0.66, 0.16, 0)), journal);
    // Keep the handle in frame while descending from the overhead notebook view.
    orbit.theta = lerp(orbit.theta, 0.12, coffee);
    orbit.phi = lerp(orbit.phi, 0.97, coffee);
    orbit.radius *= Math.pow(2.04 / 4, coffee);
    target.lerp(parts.mug.localToWorld(point.set(-0.105, 0.38, 0)), coffee);
    // Pull away from the mug before crossing the full width of the desk.
    const arc = Math.sin(Math.PI * lamp);
    orbit.theta = lerp(orbit.theta, -0.34, lamp);
    orbit.phi = lerp(orbit.phi, 1.39, lamp) - 0.18 * arc;
    orbit.radius = lerp(orbit.radius, 6.8, lamp) + 3.45 * arc;
    target.lerp(parts.lamp.localToWorld(point.set(-0.56, 1.33, 0)), lamp);
    // Rise above the opening angle to include the desk legs and open notebook.
    orbit.theta = lerp(orbit.theta, -0.385, pullback);
    orbit.phi = lerp(orbit.phi, Math.PI / 2 - 0.56, pullback);
    orbit.radius *= Math.pow(13.66 / 6.8, pullback);
    target.lerp(point.set(0.3, 1.34, 0), pullback);
    // Face the glass before revealing the interactive screen.
    const facing = smoothstep(zoomTime, 0, 0.78);
    orbit.theta = lerp(orbit.theta, parts.monitor.rotation.y, facing);
    orbit.phi = lerp(orbit.phi, Math.PI / 2, facing);
    orbit.radius *= Math.pow(5 / orbit.radius, zoom);
    target.lerp(parts.terminal.getWorldPosition(point), zoom);
    camera.position.copy(target).add(offset.setFromSpherical(orbit));
    camera.lookAt(target);
    const endSpan = portrait
      ? Math.max(3.26, 6.1 * aspect)
      : Math.max(5.2, 3.42 * aspect);
    const screenSpan = portrait
      ? Math.max(4.85, 8 * aspect)
      : Math.max(7.9, 4.05 * aspect);
    const monitorFovSpan = lerp(
      lerp(startSpan, endSpan / 4, travel),
      screenSpan / 5,
      screen,
    );
    const driveSpan = portrait
      ? Math.max(1.02, 1.68 * aspect)
      : Math.max(1.52, 0.87 * aspect);
    const calendarSpan = portrait
      ? Math.max(1.42, 2.55 * aspect)
      : Math.max(2.02, 1.52 * aspect);
    const calendarView = lerp(
      lerp(monitorFovSpan, driveSpan / 1.2, drive),
      calendarSpan / 2.4,
      calendar,
    );
    const keyboardSpan = portrait
      ? Math.max(4.18, 6.25 * aspect)
      : Math.max(6.65, 3.25 * aspect);
    const journalSpan = portrait
      ? Math.max(3.48, 6.38 * aspect)
      : Math.max(5.43, 3.62 * aspect);
    const journalView = lerp(
      lerp(calendarView, keyboardSpan / 4.4, keyboard),
      journalSpan / 4,
      journal,
    );
    const mugSpan = portrait
      ? Math.max(1.6, 3.05 * aspect)
      : Math.max(2.34, 1.68 * aspect);
    const lampSpan = portrait
      ? Math.max(3.95, 7.25 * aspect)
      : Math.max(5.5, 4.38 * aspect);
    const lampView = lerp(
      lerp(journalView, mugSpan / 2.04, coffee),
      lampSpan / 6.8,
      lamp,
    );
    // At this elevated angle the projected desk spans 0.81 by 0.75.
    const closingSpan = portrait
      ? Math.max(0.89, 1.98 * aspect)
      : Math.max(1.47, 0.98 * aspect);
    const deskSpan = lerp(lampView, closingSpan, pullback);
    const glass = parts.terminal.geometry.parameters;
    const visible = window.visualViewport;
    const viewHeight = Math.min(height, visible?.height ?? height);
    const viewTop = visible?.offsetTop ?? 0;
    const ratio = glass.width / glass.height;
    // Keep the phone bezel at a stable width when the keyboard reduces
    // visualViewport. Only the usable chat area needs to shrink.
    const screenHeight = upright
      ? Math.min(restingHeight * 0.86, width * 0.89 * ratio)
      : portrait
        ? Math.min(viewHeight * 0.76, Math.max(460, width * 1.3))
        : Math.min(viewHeight * 0.76, (width * 0.89) / ratio);
    const focusSpan =
      (width * (upright ? glass.width : glass.height)) / (screenHeight * 5);
    const span = deskSpan * Math.pow(focusSpan / deskSpan, zoom);
    const closingX = (portrait ? 0.5 : 0.68) - 0.038 / closingSpan;
    const closingY = portrait ? 0.51 : 0.53 - (0.19 * aspect) / closingSpan;
    const lampX = lerp(
      lerp(homeX, portrait ? 0.481 : 0.678, travel),
      portrait ? 0.5 : 0.68,
      screen,
    );
    const monitorY = lerp(
      lerp(homeY, portrait ? 0.668 : 0.49, travel),
      portrait ? clamp(0.43 + aspect * 0.28, 0.56, 0.627) : 0.47,
      screen,
    );
    const calendarY = lerp(
      lerp(monitorY, portrait ? 0.748 : 0.49, drive),
      portrait ? 0.675 : 0.49,
      calendar,
    );
    const journalY = lerp(
      lerp(calendarY, portrait ? 0.655 : 0.422, keyboard),
      portrait ? 0.716 : 0.49,
      journal,
    );
    const lampY = lerp(
      lerp(journalY, portrait ? 0.706 : 0.49, coffee),
      portrait ? 0.678 : 0.49,
      lamp,
    );
    const centerX = lerp(lerp(lampX, closingX, pullback), 0.5, zoom);
    const centerY = lerp(
      lerp(lampY, closingY, pullback),
      (viewTop + viewHeight / 2) / height,
      zoom,
    );
    camera.fov = T.MathUtils.radToDeg(2 * Math.atan(span / (2 * aspect)));
    camera.setViewOffset(
      width,
      height,
      (0.5 - centerX) * width,
      (0.5 - centerY) * height,
      width,
      height,
    );
    // Reduce fill cost during camera travel, then restore crisp ink at rest.
    const moving =
      Math.abs(timeline - goal) > 0.002 ||
      (travel < 1 && Math.abs(tx - px) + Math.abs(ty - py) > 0.003);
    const quality = moving
      ? Math.min(fullResolution, 1.35, 1280 / width)
      : fullResolution;
    if (renderer.getPixelRatio() !== quality) renderer.setPixelRatio(quality);
    renderer.render(scene, camera);
    // Insights follow the existing GitHub shot. Only the terminal moves the camera.
    const showInsights = chart > 0 && stats > 0 && !reduced.matches;
    const showTerminal = zoomTime >= 0.78;
    if (showInsights || showTerminal) {
      const panel = showInsights ? insights : chat;
      // Project the two corners of the front-facing screen into CSS pixels.
      const surface = showInsights ? parts.activity : parts.terminal;
      // A quarter-turn swaps which local corners sit at top left and bottom right.
      const rotated = showTerminal && upright;
      const leftCorner = ((rotated ? 1 : -1) * glass.width) / 2;
      surface
        .localToWorld(point.set(leftCorner, glass.height / 2, 0))
        .project(camera);
      const x = Math.max(0, ((point.x + 1) * width) / 2);
      const top = ((1 - point.y) * height) / 2;
      const y = rotated ? Math.max(top, viewTop + 6) : top;
      surface
        .localToWorld(point.set(-leftCorner, -glass.height / 2, 0))
        .project(camera);
      panel.style.setProperty("--screen-x", x + "px");
      panel.style.setProperty("--screen-y", y + "px");
      panel.style.setProperty(
        "--screen-width",
        Math.min(width, ((1 + point.x) * width) / 2) - x + "px",
      );
      const bottom = ((1 - point.y) * height) / 2;
      const limit = rotated
        ? Math.min(bottom, viewTop + viewHeight - 6)
        : bottom;
      panel.style.setProperty("--screen-height", limit - y + "px");
      panel.style.setProperty(
        "--screen-opacity",
        String(
          showInsights
            ? chart * smoothstep(stats, 0.88, 1)
            : smoothstep(zoomTime, 0.78, 0.98),
        ),
      );
    } else {
      insights.style.removeProperty("--screen-opacity");
      chat.style.removeProperty("--screen-opacity");
    }
    // Project two points above the coffee so the steam follows parallax and resizing.
    const vapor = (1 - smoothstep(progress, 0, 0.28) + lessons + pullback) * ui;
    steam.style.display = vapor > 0 ? "block" : "none";
    if (vapor > 0) {
      parts.mug.localToWorld(point.set(0, 0.69, 0)).project(camera);
      const rim = point.y;
      steam.style.left = ((point.x + 1) * width) / 2 + "px";
      steam.style.top = ((1 - rim) * height) / 2 + "px";
      parts.mug.localToWorld(point.set(0, 1.79, 0)).project(camera);
      // Keep the close-up plume below the text and clear of the header.
      const plumeHeight = Math.min(
        ((point.y - rim) * height) / 2,
        height * (portrait ? 0.14 : 0.24),
      );
      steam.style.height = plumeHeight + "px";
      steam.style.width = plumeHeight / 1.4 + "px";
      steam.style.opacity = String(vapor);
    }
    if (!canvas.dataset.ready) canvas.dataset.ready = "true";
    if (timeline !== goal || moving) requestDraw();
  }
  function requestDraw() {
    if (!frame) frame = requestAnimationFrame(draw);
  }
  function resize() {
    // The shorter phone track needs more damping during and after a swipe.
    cameraEaseMs = scroller.clientHeight < track.offsetHeight ? 145 : 85;
    // Some phone keyboards resize the layout viewport as well as the visible area.
    if (!chat.hasAttribute("data-visible") || width !== canvas.clientWidth)
      restingHeight = canvas.clientHeight;
    width = canvas.clientWidth;
    height = canvas.clientHeight;
    fullResolution = Math.min(Math.max(devicePixelRatio, 1.4), 2, 2500 / width);
    renderer.setSize(width, height, false);
    requestDraw();
  }
  function change() {
    release(scene);
    scene = studio(theme.matches, loader);
    parts = sceneParts(scene);
    scene.environment = env.texture;
    renderer.shadowMap.needsUpdate = true;
    requestDraw();
  }
  function move(e: PointerEvent) {
    if (e.pointerType !== "mouse" || reduced.matches || timeline >= 0.92)
      return;
    tx = e.clientX / width - 0.5;
    ty = e.clientY / height - 0.5;
    requestDraw();
  }
  function reset() {
    tx = ty = 0;
    if (reduced.matches) timeline = 0;
    requestDraw();
  }
  function lost() {
    chat.removeAttribute("data-monitor");
    canvas.dataset.static = "";
    delete canvas.dataset.ready;
    steam.style.display = "none";
    cancelAnimationFrame(frame);
    frame = 0;
  }
  canvas.addEventListener("webglcontextlost", lost);
  canvas.addEventListener("webglcontextrestored", change);
  function escapeChat(event: KeyboardEvent) {
    if (event.key === "Escape" && chat.hasAttribute("data-visible"))
      document.getElementById("closing")?.scrollIntoView();
  }
  window.addEventListener("keydown", escapeChat);
  window.visualViewport?.addEventListener("resize", requestDraw);
  window.visualViewport?.addEventListener("scroll", requestDraw);
  const observer = new ResizeObserver(resize);
  observer.observe(canvas);
  theme.addEventListener("change", change);
  reduced.addEventListener("change", reset);
  window.addEventListener("pointermove", move);
  window.addEventListener("scroll", requestDraw);
  scroller.addEventListener("scroll", requestDraw);
  window.addEventListener("resize", requestDraw);
  document.addEventListener("pointerleave", reset);
  renderer.shadowMap.needsUpdate = true;
  resize();
  return () => {
    loading.onLoad = () => {};
    cancelAnimationFrame(frame);
    observer.disconnect();
    window.removeEventListener("keydown", escapeChat);
    window.visualViewport?.removeEventListener("resize", requestDraw);
    window.visualViewport?.removeEventListener("scroll", requestDraw);
    canvas.removeEventListener("webglcontextlost", lost);
    canvas.removeEventListener("webglcontextrestored", change);
    theme.removeEventListener("change", change);
    reduced.removeEventListener("change", reset);
    window.removeEventListener("pointermove", move);
    window.removeEventListener("scroll", requestDraw);
    scroller.removeEventListener("scroll", requestDraw);
    window.removeEventListener("resize", requestDraw);
    document.removeEventListener("pointerleave", reset);
    release(scene);
    env.dispose();
    renderer.dispose();
  };
}
