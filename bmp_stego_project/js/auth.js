 
function getUsers() {
  return JSON.parse(localStorage.getItem("bmp_users") || "{}");
}

function saveUsers(users) {
  localStorage.setItem("bmp_users", JSON.stringify(users));
}

function getCurrentData() {
  const users = getUsers();
  return users[AppState.currentUser];
}

function saveCurrentData(data) {
  const users = getUsers();
  users[AppState.currentUser] = data;
  saveUsers(users);
}

function loginUser() {
  const username = $("usernameInput").value.trim();
  const password = $("passwordInput").value;

  if (!username || !password) {
    $("authMessage").textContent = "Введіть ім’я користувача і пароль.";
    return;
  }

  const users = getUsers();

  if (users[username]) {
    if (users[username].password !== password) {
      $("authMessage").textContent = "Неправильний пароль.";
      return;
    }
  } else {
    users[username] = {
      password,
      files: [],
      modes: [],
      embeddedMessages: [],
      extractedMessages: [],
      lastSettings: {
        pattern: "waves",
        palette: "bluePink",
        fileName: ""
      }
    };
    saveUsers(users);
  }

  AppState.currentUser = username;

  $("authPanel").classList.add("hidden");
  $("workPanel").classList.remove("hidden");
  $("logoutBtn").classList.remove("hidden");

  const data = getCurrentData();

  if (data.lastSettings) {
    $("patternSelect").value = data.lastSettings.pattern || "waves";
    $("paletteSelect").value = data.lastSettings.palette || "bluePink";
  }

  renderHistory();
}

function logoutUser() {
  if (AppState.currentUser) {
    const data = getCurrentData();

    data.lastSettings = {
      pattern: $("patternSelect").value,
      palette: $("paletteSelect").value,
      fileName: AppState.selectedFileName
    };

    saveCurrentData(data);
  }

  AppState.currentUser = null;

  $("authPanel").classList.remove("hidden");
  $("workPanel").classList.add("hidden");
  $("logoutBtn").classList.add("hidden");
}
