const jwt = require("jsonwebtoken");

const auth = (req, res, next) => {
  const token = req.header("x-auth-token");
  if (!token) return res.status(401).json({ msg: "No token, authorization denied" });

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET || "fallback_secret");
    req.user = decoded;
    next();
  } catch (e) {
    res.status(400).json({ msg: "Token is not valid" });
  }
};

const verifyLawyer = (req, res, next) => {
  if (req.user && req.user.role === "lawyer") {
    next();
  } else {
    res.status(403).json({ msg: "Access denied. Lawyer role required." });
  }
};

module.exports = { auth, verifyLawyer };
