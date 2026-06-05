 
function parseBmp(buffer) {
  const view = new DataView(buffer);

  if (view.getUint8(0) !== 0x42 || view.getUint8(1) !== 0x4D) {
    throw new Error("Це не BMP-файл.");
  }

  const pixelOffset = view.getUint32(10, true);
  const dibHeaderSize = view.getUint32(14, true);
  const width = view.getInt32(18, true);
  const heightRaw = view.getInt32(22, true);
  const planes = view.getUint16(26, true);
  const bitsPerPixel = view.getUint16(28, true);
  const compression = view.getUint32(30, true);

  if (dibHeaderSize < 40 || planes !== 1) {
    throw new Error("Непідтримуваний BMP-заголовок.");
  }

  if (bitsPerPixel !== 24) {
    throw new Error("Потрібен саме 24-розрядний BMP-файл.");
  }

  if (compression !== 0) {
    throw new Error("Підтримується тільки нестиснений BMP.");
  }

  const height = Math.abs(heightRaw);
  const topDown = heightRaw < 0;
  const rowSize = Math.floor((bitsPerPixel * width + 31) / 32) * 4;
  const pixelArraySize = rowSize * height;

  return {
    pixelOffset,
    width,
    height,
    heightRaw,
    topDown,
    bitsPerPixel,
    rowSize,
    pixelArraySize
  };
}

function pixelIndex(meta, x, yTop) {
  const realY = meta.topDown ? yTop : meta.height - 1 - yTop;
  return meta.pixelOffset + realY * meta.rowSize + x * 3;
}

function drawBmpToCanvas(buffer, meta) {
  const canvas = $("previewCanvas");
  const ctx = canvas.getContext("2d");

  canvas.width = meta.width;
  canvas.height = meta.height;

  const image = ctx.createImageData(meta.width, meta.height);
  const bytes = new Uint8Array(buffer);

  for (let y = 0; y < meta.height; y++) {
    for (let x = 0; x < meta.width; x++) {
      const src = pixelIndex(meta, x, y);
      const dst = (y * meta.width + x) * 4;

      image.data[dst] = bytes[src + 2];
      image.data[dst + 1] = bytes[src + 1];
      image.data[dst + 2] = bytes[src];
      image.data[dst + 3] = 255;
    }
  }

  ctx.putImageData(image, 0, 0);
}

async function loadBmpFile(event) {
  const file = event.target.files[0];
  if (!file) return;

  AppState.selectedFileName = file.name;
  AppState.originalBuffer = await file.arrayBuffer();

  try {
    AppState.bmpMeta = parseBmp(AppState.originalBuffer);

    $("fileInfo").innerHTML =
      `<b>Файл:</b> ${file.name}<br>` +
      `<b>Розмір:</b> ${AppState.bmpMeta.width} × ${AppState.bmpMeta.height}<br>` +
      `<b>Глибина кольору:</b> ${AppState.bmpMeta.bitsPerPixel} біт<br>` +
      `<b>Розмір рядка:</b> ${AppState.bmpMeta.rowSize} байт`;

    drawBmpToCanvas(AppState.originalBuffer, AppState.bmpMeta);
    addToRecent("files", AppState.selectedFileName);
  } catch (error) {
    $("fileInfo").textContent = error.message;
    AppState.originalBuffer = null;
    AppState.bmpMeta = null;
  }
}

async function saveBufferAsBmp(buffer, suggestedName) {
  const blob = new Blob([buffer], { type: "image/bmp" });

  if ("showSaveFilePicker" in window) {
    const handle = await window.showSaveFilePicker({
      suggestedName,
      types: [
        {
          description: "BMP image",
          accept: { "image/bmp": [".bmp"] }
        }
      ]
    });

    const writable = await handle.createWritable();
    await writable.write(blob);
    await writable.close();
  } else {
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = suggestedName;
    link.click();
    URL.revokeObjectURL(link.href);
  }
}
