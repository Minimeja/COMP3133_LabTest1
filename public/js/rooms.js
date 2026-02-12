document.addEventListener("DOMContentLoaded", () => {
  const roomInput = document.querySelector('input[type="text"]') || document.querySelector("#room");
  const joinBtn = document.querySelector("button") || document.querySelector("#joinBtn");
  const logoutBtn = document.querySelector("#logoutBtn") || document.querySelector('button[type="button"]');

  if (joinBtn) {
    joinBtn.addEventListener("click", (e) => {
      e.preventDefault();

      const room = roomInput ? roomInput.value.trim() : "";

      if (!room) {
        alert("Please enter a room name");
        return;
      }

      window.location.href = `/chat.html?room=${encodeURIComponent(room)}`;
    });
  }

  if (logoutBtn) {
    logoutBtn.addEventListener("click", async (e) => {
      e.preventDefault();
      try {
        await fetch("/api/auth/logout", { method: "POST" });
      } catch (err) {}
      window.location.href = "/login.html";
    });
  }
});
