 
document.addEventListener("DOMContentLoaded", () => {
  getUsers();

  $("loginBtn").addEventListener("click", loginUser);
  $("logoutBtn").addEventListener("click", logoutUser);

  $("bmpInput").addEventListener("change", loadBmpFile);

  $("generateBtn").addEventListener("click", generateNewBmp);

  $("saveGeneratedBtn").addEventListener("click", async () => {
    if (!AppState.generatedBuffer) {
      alert("Спочатку згенеруйте BMP.");
      return;
    }

    await saveBufferAsBmp(AppState.generatedBuffer, "generated.bmp");
  });

  $("embedBtn").addEventListener("click", embedMessage);

  $("saveStegoBtn").addEventListener("click", async () => {
    if (!AppState.stegoBuffer) {
      alert("Спочатку вкладіть повідомлення.");
      return;
    }

    await saveBufferAsBmp(AppState.stegoBuffer, "stego_message.bmp");
  });

  $("extractBtn").addEventListener("click", extractMessage);

  document.querySelectorAll("[data-modal]").forEach(button => {
    button.addEventListener("click", () => openModal(button.dataset.modal));
  });

  $("closeModal").addEventListener("click", closeModal);

  $("modal").addEventListener("click", (event) => {
    if (event.target.id === "modal") {
      closeModal();
    }
  });
});
