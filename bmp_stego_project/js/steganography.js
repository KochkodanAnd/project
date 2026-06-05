 
function textToUtf8Bytes(text) {
  return new TextEncoder().encode(text);
}

function utf8BytesToText(bytes) {
  return new TextDecoder().decode(bytes);
}

function intToFourBytes(num) {
  return [
    num & 255,
    (num >> 8) & 255,
    (num >> 16) & 255,
    (num >> 24) & 255
  ];
}

function fourBytesToInt(bytes) {
  return bytes[0] | (bytes[1] << 8) | (bytes[2] << 16) | (bytes[3] << 24);
}

function getColorByteIndexes(meta) {
  const indexes = [];

  for (let y = 0; y < meta.height; y++) {
    for (let x = 0; x < meta.width; x++) {
      const idx = pixelIndex(meta, x, y);
      indexes.push(idx, idx + 1, idx + 2);
    }
  }

  return indexes;
}

function embedMessage() {
  const source = AppState.generatedBuffer || AppState.originalBuffer;

  if (!source || !AppState.bmpMeta) {
    alert("Спочатку оберіть BMP-файл або згенеруйте новий.");
    return;
  }

  const message = $("messageInput").value;

  if (!message) {
    alert("Введіть повідомлення для вкладення.");
    return;
  }

  const messageBytes = Array.from(textToUtf8Bytes(message));
  const dataBytes = [...intToFourBytes(messageBytes.length), ...messageBytes];

  const availableBits = AppState.bmpMeta.width * AppState.bmpMeta.height * 3;
  const neededBits = dataBytes.length * 8;

  if (neededBits > availableBits) {
    alert("Повідомлення занадто довге для цього BMP-файлу.");
    return;
  }

  const bytes = new Uint8Array(source.slice(0));
  const colorIndexes = getColorByteIndexes(AppState.bmpMeta);

  let bitPosition = 0;

  for (const byte of dataBytes) {
    for (let bit = 7; bit >= 0; bit--) {
      const valueBit = (byte >> bit) & 1;
      const colorIndex = colorIndexes[bitPosition];

      bytes[colorIndex] = (bytes[colorIndex] & 0xFE) | valueBit;
      bitPosition++;
    }
  }

  AppState.stegoBuffer = bytes.buffer;
  drawBmpToCanvas(AppState.stegoBuffer, AppState.bmpMeta);
  addToRecent("embeddedMessages", message);

  alert("Повідомлення вкладено у BMP-файл.");
}

function extractMessage() {
  const source = AppState.stegoBuffer || AppState.generatedBuffer || AppState.originalBuffer;

  if (!source || !AppState.bmpMeta) {
    alert("Спочатку оберіть BMP-файл.");
    return;
  }

  const bytes = new Uint8Array(source);
  const colorIndexes = getColorByteIndexes(AppState.bmpMeta);

  const readByte = (startBit) => {
    let result = 0;

    for (let i = 0; i < 8; i++) {
      result = (result << 1) | (bytes[colorIndexes[startBit + i]] & 1);
    }

    return result;
  };

  const lengthBytes = [
    readByte(0),
    readByte(8),
    readByte(16),
    readByte(24)
  ];

  const messageLength = fourBytesToInt(lengthBytes);

  if (messageLength <= 0 || messageLength > 100000) {
    $("extractedOutput").value = "Повідомлення не знайдено або файл не містить коректних даних.";
    return;
  }

  const availableBytes = Math.floor(colorIndexes.length / 8) - 4;

  if (messageLength > availableBytes) {
    $("extractedOutput").value = "Дані пошкоджені або повідомлення занадто велике.";
    return;
  }

  const messageBytes = [];
  let bitStart = 32;

  for (let i = 0; i < messageLength; i++) {
    messageBytes.push(readByte(bitStart));
    bitStart += 8;
  }

  const message = utf8BytesToText(new Uint8Array(messageBytes));

  $("extractedOutput").value = message;
  addToRecent("extractedMessages", message);
}
