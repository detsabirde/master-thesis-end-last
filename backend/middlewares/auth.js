const jwt = require("jsonwebtoken");

exports.auth = (req, res, next) => {
  // Token can come from Authorization header OR query param ?token=...
  // The query param is needed when opening files in a new browser tab
  const token =
    req.header("Authorization")?.replace("Bearer ", "") ||
    req.query.token;

  if (!token) return res.status(401).json({ message: "No token provided." });

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded;
    next();
  } catch (err) {
    res.status(401).json({ message: "Invalid token." });
  }
};
