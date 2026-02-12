const express = require("express");
const GroupMessage = require("../models/GroupMessage");
const PrivateMessage = require("../models/PrivateMessage");

const router = express.Router();

router.get("/group/:room", async (req, res) => {
  try {
    const room = req.params.room;
    const messages = await GroupMessage.find({ room }).sort({ date_sent: 1 }).limit(200);
    res.json(messages);
  } catch (err) {
    res.status(500).json({ message: "Server error" });
  }
});

router.get("/private", async (req, res) => {
  try {
    const { u1, u2 } = req.query;
    if (!u1 || !u2) return res.status(400).json({ message: "Missing users" });

    const messages = await PrivateMessage.find({
      $or: [
        { from_user: u1, to_user: u2 },
        { from_user: u2, to_user: u1 }
      ]
    }).sort({ date_sent: 1 }).limit(200);

    res.json(messages);
  } catch (err) {
    res.status(500).json({ message: "Server error" });
  }
});

module.exports = router;
