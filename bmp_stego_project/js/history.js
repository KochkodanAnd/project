 
function addToRecent(key, value) {
  if (!AppState.currentUser || !value) return;

  const data = getCurrentData();

  data[key] = data[key] || [];
  data[key] = [
    value,
    ...data[key].filter(item => JSON.stringify(item) !== JSON.stringify(value))
  ].slice(0, 3);

  data.lastSettings = {
    pattern: $("patternSelect").value,
    palette: $("paletteSelect").value,
    fileName: AppState.selectedFileName
  };

  saveCurrentData(data);
  renderHistory();
}

function renderHistory() {
  if (!AppState.currentUser) return;

  const data = getCurrentData();

  renderList("filesHistory", data.files || [], item => item);

  renderList("modesHistory", data.modes || [], item => item.title, item => {
    $("patternSelect").value = item.pattern;
    $("paletteSelect").value = item.palette;
  });

  renderList("embeddedHistory", data.embeddedMessages || [], item => item, item => {
    $("messageInput").value = item;
  });

  renderList("extractedHistory", data.extractedMessages || [], item => item);
}

function renderList(id, items, textGetter, clickHandler) {
  const list = $(id);
  list.innerHTML = "";

  if (!items.length) {
    const li = document.createElement("li");
    li.textContent = "Немає даних";
    li.className = "muted";
    list.appendChild(li);
    return;
  }

  items.forEach(item => {
    const li = document.createElement("li");
    li.textContent = textGetter(item);

    if (clickHandler) {
      li.addEventListener("click", () => clickHandler(item));
    }

    list.appendChild(li);
  });
}
