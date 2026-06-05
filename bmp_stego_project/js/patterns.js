 
function paletteColor(palette, t) {
  t = Math.max(0, Math.min(1, t));

  if (palette === "bluePink") {
    return [
      Math.floor(40 + 210 * t),
      Math.floor(40 + 40 * Math.sin(t * Math.PI)),
      Math.floor(120 + 120 * (1 - t))
    ];
  }

  if (palette === "greenYellow") {
    return [
      Math.floor(20 + 220 * t),
      Math.floor(90 + 150 * (1 - Math.abs(t - 0.5))),
      Math.floor(40 + 40 * (1 - t))
    ];
  }

  return [
    Math.floor(120 + 135 * t),
    Math.floor(30 + 90 * t),
    Math.floor(10 + 40 * (1 - t))
  ];
}

function buildPatternValue(pattern, x, y, w, h) {
  const nx = x / Math.max(1, w - 1);
  const ny = y / Math.max(1, h - 1);

  if (pattern === "waves") {
    return (Math.sin(nx * 12 + ny * 8) + 1) / 2;
  }

  if (pattern === "circles") {
    const dx = nx - 0.5;
    const dy = ny - 0.5;
    const dist = Math.sqrt(dx * dx + dy * dy);
    return (Math.sin(dist * 35) + 1) / 2;
  }

  const cell = 32;
  const checker = (Math.floor(x / cell) + Math.floor(y / cell)) % 2;
  return checker ? nx : ny;
}

function generateNewBmp() {
  if (!AppState.originalBuffer || !AppState.bmpMeta) {
    alert("Спочатку оберіть 24-розрядний BMP-файл.");
    return;
  }

  const pattern = $("patternSelect").value;
  const palette = $("paletteSelect").value;
  const bytes = new Uint8Array(AppState.originalBuffer.slice(0));

  for (let y = 0; y < AppState.bmpMeta.height; y++) {
    for (let x = 0; x < AppState.bmpMeta.width; x++) {
      const t = buildPatternValue(pattern, x, y, AppState.bmpMeta.width, AppState.bmpMeta.height);
      const [r, g, b] = paletteColor(palette, t);

      const idx = pixelIndex(AppState.bmpMeta, x, y);
      bytes[idx] = b;
      bytes[idx + 1] = g;
      bytes[idx + 2] = r;
    }
  }

  AppState.generatedBuffer = bytes.buffer;
  drawBmpToCanvas(AppState.generatedBuffer, AppState.bmpMeta);

  addToRecent("modes", {
    pattern,
    palette,
    title: `${patternName(pattern)} + ${paletteName(palette)}`
  });

  alert("Новий BMP успішно згенеровано.");
}

function patternName(value) {
  return {
    waves: "Хвильовий градієнт",
    circles: "Кола від центру",
    checker: "Шахово-координатний візерунок"
  }[value];
}

function paletteName(value) {
  return {
    bluePink: "Синьо-рожева",
    greenYellow: "Зелено-жовта",
    fire: "Вогняна"
  }[value];
}
