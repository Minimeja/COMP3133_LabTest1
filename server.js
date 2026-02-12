const dns = require("dns");
dns.setServers(["1.1.1.1", "8.8.8.8"]);

require("dotenv").config();

const express = require("express");
const http = require("http");
const { Server } = require("socket.io");

const connectDB = require("./config/db");

const authRoutes = require("./routes/auth");
const messageRoutes = require("./routes/messages");

const GroupMessage = require("./models/GroupMessage");
const PrivateMessage = require("./models/PrivateMessage");

const app = express();
const server = http.createServer(app);

const io = new Server(server, {
  cors: { origin: "*", methods: ["GET", "POST"] }
});

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static("public"));

app.use("/api/auth", authRoutes);
app.use("/api/messages", messageRoutes);

connectDB(process.env.MONGO_URI);

io.on("connection", (socket) => {
  console.log("socket connected:", socket.id);

  socket.on("joinRoom", ({ room, username }) => {
    if (!room) return;
    socket.join(room);
    socket.data.username = username;
    socket.data.room = room;
  });

  socket.on("groupMessage", async (payload) => {
    try {
      const { room, from_user, message, date_sent } = payload || {};
      if (!room || !from_user || !message) return;

      const doc = await GroupMessage.create({
        room,
        from_user,
        message,
        date_sent: date_sent ? new Date(date_sent) : new Date()
      });

      io.to(room).emit("groupMessage", {
        room: doc.room,
        from_user: doc.from_user,
        message: doc.message,
        date_sent: doc.date_sent
      });
    } catch (err) {
      console.error("groupMessage error:", err.message);
    }
  });

  socket.on("privateMessage", async (payload) => {
    try {
      const { from_user, to_user, message, date_sent } = payload || {};
      if (!from_user || !to_user || !message) return;

      const doc = await PrivateMessage.create({
        from_user,
        to_user,
        message,
        date_sent: date_sent ? new Date(date_sent) : new Date()
      });

      socket.emit("privateMessage", {
        from_user: doc.from_user,
        to_user: doc.to_user,
        message: doc.message,
        date_sent: doc.date_sent
      });
    } catch (err) {
      console.error("privateMessage error:", err.message);
    }
  });

  socket.on("disconnect", () => {
    
  });
});

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
