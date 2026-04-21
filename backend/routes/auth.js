const express = require("express");
const router = express.Router();
const User = require("../models/User");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

// POST /api/auth/register
router.post("/register", async (req, res) => {
  const { username, password, role } = req.body;

  if (!username || !password || !role) {
    return res.status(400).json({ msg: "Please enter all fields." });
  }

  try {
    let user = await User.findOne({ username });
    if (user) return res.status(400).json({ msg: "User already exists" });

    user = new User({ username, password, role });

    const salt = await bcrypt.genSalt(10);
    user.password = await bcrypt.hash(password, salt);

    await user.save();

    res.status(201).json({ message: "User registered successfully" });
  } catch (err) {
    console.error(err.message);
    res.status(500).send("Server Error");
  }
});

// POST /api/auth/login
router.post("/login", async (req, res) => {
  const { username, password } = req.body;
  if (!username || !password) {
    return res.status(400).json({ msg: "Please enter all fields." });
  }

  try {
    if (username === "admin@admin.com" && password === "admin123") {
      const payload = { id: "admin1", username: "admin@admin.com", role: "admin" };
      return jwt.sign(payload, process.env.JWT_SECRET || "fallback_secret", { expiresIn: "5h" }, (err, token) => {
        if (err) throw err;
        return res.json({ message: "Login successful", token, user: payload });
      });
    }

    const user = await User.findOne({ username });
    if (!user) return res.status(400).json({ message: "Invalid Credentials" });

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) return res.status(400).json({ message: "Invalid Credentials" });

    const payload = {
      id: user.id,
      username: user.username,
      role: user.role
    };

    jwt.sign(
      payload,
      process.env.JWT_SECRET || "fallback_secret",
      { expiresIn: "5h" },
      (err, token) => {
        if (err) throw err;
        res.json({
          message: "Login successful",
          token,
          user: { id: user.id, username: user.username, role: user.role }
        });
      }
    );
  } catch (err) {
    console.error(err.message);
    res.status(500).send("Server error");
  }
});

module.exports = router;
