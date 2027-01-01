import { calendar, colors, stats } from "./activity";
import * as T from "three";

export function paint(
  w: number,
  h: number,
  draw: (ctx: CanvasRenderingContext2D) => void,
) {
  const surface = document.createElement("canvas");
  surface.width = w;
  surface.height = h;
  draw(surface.getContext("2d")!);
  const texture = new T.CanvasTexture(surface);
  texture.colorSpace = T.SRGBColorSpace;
  texture.anisotropy = 4;
  return texture;
}

// Layer fine pores and long wavy fibers along the length of the slab.
export function oak() {
  let seed = 377;
  function random() {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  }
  const map = paint(2048, 1024, (c) => {
    c.fillStyle = "#ddb68d";
    c.fillRect(0, 0, 2048, 1024);
    for (let i = 0; i < 11000; i++) {
      const y = random() * 1050 - 12;
      const x = random() * 2900 - 900;
      c.strokeStyle = random() > 0.45 ? "#734125" : "#fff0d7";
      c.globalAlpha = random() * 0.32;
      c.lineWidth = random() ** 5 * 3 + 0.34;
      c.beginPath();
      const length = random() * 900 + 30;
      for (let t = x; t < x + length; t += 15) {
        const wave =
          7 * Math.sin(t * 0.004 + y * 0.013) +
          2 * Math.sin(t * 0.013 + y * 0.03) +
          Math.sin(t * 0.023 + y * 0.051);
        c.lineTo(t, y + wave + random() * 0.6);
      }
      c.stroke();
    }
  });
  map.wrapS = map.wrapT = T.RepeatWrapping;
  return map;
}

export function monitor(chat = false) {
  return paint(1024, 560, (c) => {
    const g = c.createLinearGradient(0, 0, 245, 610);
    g.addColorStop(0, "#272627");
    g.addColorStop(0.6, "#101012");
    g.addColorStop(1, "#171617");
    c.fillStyle = g;
    c.fillRect(0, 0, 1024, 560);
    c.fillStyle = "#ffffff0e";
    c.fillRect(0, 0, 1024, 82);
    ["#ffb000", "#aaa5a1", "#686669"].forEach((color, i) => {
      c.fillStyle = color;
      c.beginPath();
      c.arc(51 + i * 38, 42, 11, 0, Math.PI * 2);
      c.fill();
    });
    c.font = "36px monospace";
    c.fillStyle = "#c7c4bf";
    c.textAlign = "center";
    c.fillText("usman@dev  ~", 512, 55);
    c.textAlign = "left";
    c.font = "bold 64px monospace";
    c.fillStyle = "#ffb000";
    c.fillText(">", 68, 194);
    c.fillStyle = "#fff5e7";
    if (chat) {
      c.fillText("Ask about my year", 139, 194);
      c.font = "42px monospace";
      c.fillStyle = "#c7c4bf";
      c.fillText("How did you land your first client?", 68, 290);
      c.fillText("What will change in 2027?", 68, 358);
      c.strokeStyle = "#ffffff55";
      c.lineWidth = 3;
      c.strokeRect(68, 412, 888, 98);
      c.fillStyle = "#ffb000";
      c.fillText("> Type a question", 105, 476);
      return;
    }
    c.fillText("ls ~/2026", 139, 194);
    c.font = "50px monospace";
    ["projects/", "articles/", "notes/", "goals/"].forEach((name, i) => {
      const x = 74 + (i % 2) * 476,
        y = 292 + Math.floor(i / 2) * 82;
      c.fillStyle = "#ffb000";
      c.fill(new Path2D("M" + x + " " + (y - 37) + " h20 l8 8 h26 v31 h-54 z"));
      c.fillStyle = "#e4dfda";
      c.fillText(name, x + 77, y);
    });
    c.font = "bold 64px monospace";
    c.fillStyle = "#ffb000";
    c.fillText(">_", 68, 485);
  });
}

// The two leaves share paper stock, with a darker wash at the binding.
export function journalPage(left: boolean, beyond = false) {
  return paint(900, 1200, (c) => {
    c.fillStyle = "#fff4da";
    c.fillRect(0, 0, 900, 1200);
    c.fillStyle = "#65523a33";
    for (let y = 52; y < 1160; y += 32)
      for (let x = 34; x < 880; x += 32) {
        c.beginPath();
        c.arc(x, y, 1.65, 0, Math.PI * 2);
        c.fill();
      }
    const crease = c.createLinearGradient(
      left ? 900 : 0,
      0,
      left ? 745 : 155,
      0,
    );
    crease.addColorStop(0, "#492b1399");
    crease.addColorStop(0.23, "#71431b38");
    crease.addColorStop(1, "#71381000");
    c.fillStyle = crease;
    c.fillRect(0, 0, 900, 1200);
    c.lineCap = "round";
    c.lineJoin = "round";
    c.strokeStyle = "#382d25";
    if (beyond) {
      c.translate(450, 600);
      c.rotate(left ? -0.055 : 0.045);
      c.textAlign = "center";
      c.fillStyle = "#382d25";
      c.lineWidth = 13;
      // A lined manuscript and a pair of code brackets, sketched in ink.
      c.stroke(
        new Path2D(
          left
            ? "M-119 -348 L60 -348 L122 -286 L122 -60 L-119 -60 Z M60 -348 L60 -286 L122 -286 M-67 -230 L65 -230 M-67 -174 L65 -174 M-67 -120 L12 -120"
            : "M-80 -295 L-185 -202 L-80 -112 M80 -295 L185 -202 L80 -112",
        ),
      );
      c.strokeStyle = "#e89b0a";
      c.lineWidth = 21;
      c.stroke(new Path2D(left ? "M-72 -285 L5 -285" : "M34 -333 L-34 -78"));
      c.font = "italic bold 108px Georgia,serif";
      c.fillText(left ? "Articles" : "Hackathons", 0, 141);
      c.lineWidth = 14;
      c.stroke(new Path2D("M-202 196 Q-70 178 202 196"));
      c.font = "bold 52px monospace";
      c.fillText(left ? "2025–2026" : "PIAIC + DEV", 0, 325);
      return;
    }
    if (left) {
      // A pencil sketch of the first commit.
      c.translate(450, 600);
      c.rotate(-0.07);
      c.lineWidth = 7;
      c.stroke(
        new Path2D(
          "M-197 1 Q-119 -2 -66 0 M63 0 Q130 2 196 -3 M-65 3 C-72 -80 55 -93 64 -3 C71 82 -57 84 -65 3",
        ),
      );
      c.fillStyle = "#f3a61a";
      c.beginPath();
      c.arc(0, 0, 39, 0, 2 * Math.PI);
      c.fill();
      return;
    }
    // Hand-lettered date drawn as ink strokes, independent of device fonts.
    c.translate(63, 570);
    c.rotate(-0.055);
    c.transform(1, 0, -0.14, 1, 0, 0);
    c.lineWidth = 9;
    c.stroke(
      new Path2D(
        "M65 -102 C21 -68 -7 -7 30 -1 C68 6 76 -25 43 -57 C0 -96 58 -132 66 -99 C70 -76 44 -63 42 -60 " +
          "M98 -106 Q84 -34 106 -50 L113 -56 M82 -88 L114 -90 M127 -124 L124 -53 Q150 -112 149 -72 Q147 -38 165 -59 " +
          "M217 -102 L214 1 M195 -92 C231 -142 337 -116 300 -42 Q279 3 206 2 " +
          "M330 -24 Q384 -53 358 -64 C323 -77 311 26 375 -11 " +
          "M423 -53 C430 -91 373 -53 393 -11 Q407 11 432 -13 " +
          "M449 -26 Q499 -50 480 -62 C448 -82 421 20 497 -12 " +
          "M511 -64 L508 -3 Q531 -88 541 -54 L541 -6 Q568 -92 577 -47 Q570 21 596 -12 " +
          "M616 -114 L607 -6 C603 -41 655 -101 653 -41 Q649 -4 612 -4 " +
          "M674 -26 Q726 -46 706 -62 C670 -83 649 19 723 -11 " +
          "M739 -61 L736 -6 Q745 -67 777 -60",
      ),
    );
    c.translate(215, 179);
    c.lineWidth = 11;
    c.stroke(
      new Path2D(
        "M0 -88 C15 -149 95 -134 51 -72 L-1 0 L73 -4 M134 -118 C88 -126 63 -2 110 1 C151 5 178 -128 133 -118 M181 -93 C193 -144 259 -133 235 -81 Q224 -51 178 -1 L253 -3 M323 -126 L272 -40 L355 -42 M334 -93 L331 1",
      ),
    );
    c.strokeStyle = "#ed9b09";
    c.lineWidth = 12;
    c.stroke(new Path2D("M-49 45 Q114 25 408 42"));
    c.lineWidth = 4;
    c.stroke(new Path2D("M-9 55 Q130 35 377 49"));
  });
}

export function activityScreen() {
  return paint(1720, 944, (c) => {
    const bg = c.createLinearGradient(0, 0, 1720, 944);
    bg.addColorStop(0, "#262629");
    bg.addColorStop(1, "#101013");
    c.fillStyle = bg;
    c.fillRect(0, 0, 1720, 944);
    c.fillStyle = "#ffb000";
    c.font = "bold 68px monospace";
    c.fillText(">_", 90, 157);
    c.fillStyle = "#faf5ee";
    c.font = "bold 68px Arial";
    c.fillText("@MuhammadUsmanGM", 208, 160);
    c.textAlign = "right";
    c.font = "56px monospace";
    c.fillText("2026", 1630, 158);
    c.textAlign = "left";
    c.font = "44px Arial";
    const months = "Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec".split(" ");
    function cell(x: number, y: number, color: string) {
      c.fillStyle = color;
      c.beginPath();
      c.roundRect(x, y, 24, 24, 5);
      c.fill();
    }
    for (const day of calendar) {
      if (day.date.endsWith("-01")) {
        c.fillStyle = "#e1ded9";
        c.fillText(
          months[Number(day.date.slice(5, 7)) - 1],
          94 + day.week * 29,
          347,
        );
      }
      cell(94 + day.week * 29, 388 + day.row * 29, day.color);
    }
    c.fillStyle = "#faf5ee";
    c.font = "bold 58px Arial";
    c.fillText(stats.total.toLocaleString("en-US") + " contributions", 94, 797);
    c.font = "44px Arial";
    c.fillText("Less", 1188, 794);
    c.fillText("More", 1524, 794);
    colors.forEach((color, i) => cell(1308 + i * 38, 766, color));
  });
}

export function calendarPage(month: "February" | "January") {
  const january = month === "January";
  const year = january ? 2027 : 2026;
  const firstDay = new Date(Date.UTC(year, january ? 0 : 1, 1)).getUTCDay();
  const days = january ? 31 : 28;
  const rows = Math.ceil((firstDay + days) / 7);
  return paint(1200, 980, (c) => {
    c.fillStyle = "#2c2520";
    c.font = "bold 112px Arial";
    c.fillText(month, 75, 225);
    c.textAlign = "right";
    c.font = "bold 78px monospace";
    c.fillText(String(year), 1125, 222);
    c.fillStyle = "#df8300";
    c.fillRect(75, 272, 1050, 10);
    c.textAlign = "center";
    for (let i = 0; i < 7; i++) {
      const x = 150 + i * 150;
      c.fillStyle = "#6a5140";
      c.font = "bold 44px monospace";
      c.fillText(["SUN", "MON", "TUE", "WED", "THU", "FRI", "SAT"][i], x, 377);
      c.fillStyle = i === 0 ? "#ab5200" : "#2c2520";
      c.font = january ? "54px Arial" : "60px Arial";
      for (let row = 0; row < rows; row++) {
        const day = 1 + i + row * 7 - firstDay;
        if (day >= 1 && day <= days)
          c.fillText(String(day), x, 443 + ((row + 0.5) * 512) / rows);
      }
    }
  });
}

// A narrow ring of bubbles gathers against the inside of the mug.
export function coffeeSurface() {
  return paint(512, 512, (c) => {
    const liquid = c.createRadialGradient(245, 263, 6, 256, 256, 256);
    liquid.addColorStop(0, "#28150d");
    liquid.addColorStop(0.91, "#42200f");
    liquid.addColorStop(1, "#965326");
    c.fillStyle = liquid;
    c.fillRect(0, 0, 512, 512);
    let seed = 2026;
    const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    for (let i = 0; i < 440; i++) {
      const angle = random() * Math.PI * 2;
      const radius = 242 - random() ** 3 * (14 + 12 * Math.sin(5 * angle));
      const size = 0.6 + random() ** 4 * 3;
      c.beginPath();
      c.arc(
        256 + Math.cos(angle) * radius,
        256 + Math.sin(angle) * radius,
        size,
        0,
        2 * Math.PI,
      );
      c.lineWidth = 1.65;
      c.strokeStyle = "#efb97d99";
      c.stroke();
    }
  });
}
