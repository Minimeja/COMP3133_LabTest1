const user = JSON.parse(localStorage.getItem("user"));
if (!user) window.location.href = "/login.html";

const params = new URLSearchParams(window.location.search);
const room = params.get("room");

if (!room) window.location.href = "/rooms.html";

const socket = io();

const roomTitle = document.getElementById("roomTitle");
const messageList = document.getElementById("messageList");
const messageForm = document.getElementById("messageForm");
const messageInput = document.getElementById("messageInput");

if (!messageList || !messageForm || !messageInput) {
  console.error("Missing required elements in chat.html (messageList/messageForm/messageInput)");
}

if (roomTitle) roomTitle.textContent = `Room: ${room}`;

function addMessage({ from_user, message, date_sent }) {
  if (!messageList) return;

  const li = document.createElement("li");
  const time = date_sent ? new Date(date_sent).toLocaleTimeString() : "";
  li.textContent = `${time} ${from_user}: ${message}`.trim();
  messageList.appendChild(li);
  messageList.scrollTop = messageList.scrollHeight;
}

async function loadHistory() {
  try {
    const res = await fetch(`/api/messages/group/${encodeURIComponent(room)}`);
    const data = await res.json();
    if (res.ok && Array.isArray(data)) data.forEach(addMessage);
    else console.error("History error:", data);
  } catch (err) {
    console.error("History fetch failed:", err.message);
  }
}

socket.on("connect", () => {
  console.log("socket connected:", socket.id);
  socket.emit("joinRoom", { room, username: user.username });
});

socket.on("connect_error", (err) => {
  console.error("socket connect_error:", err.message);
});

socket.on("groupMessage", (data) => {
  console.log("received groupMessage:", data);
  addMessage(data);
});

messageForm.addEventListener("submit", (e) => {
  e.preventDefault();
  if (!messageInput) return;

  const text = messageInput.value.trim();
  if (!text) return;

  const payload = {
    room,
    from_user: user.username,
    message: text,
    date_sent: new Date().toISOString()
  };

  console.log("sending groupMessage:", payload);
  socket.emit("groupMessage", payload);
  messageInput.value = "";
});

loadHistory();
