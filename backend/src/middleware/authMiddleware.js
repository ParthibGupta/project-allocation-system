const supabase = require("../utils/supabaseClient");

// Middleware to check if a user is authenticated
const requireAuth = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(401).json({ error: "No token provided" });
    }

    const token = authHeader.split(" ")[1];

    // Set the auth token for this request
    supabase.auth.setSession({ access_token: token });

    // Get the user from the token
    const { data, error } = await supabase.auth.getUser(token);

    if (error) {
      return res.status(401).json({ error: "Invalid or expired token" });
    }

    if (!data.user) {
      return res.status(401).json({ error: "User not found" });
    }

    // Attach the user to the request object
    req.user = data.user;
    next();
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
};

// Middleware to check if user is an admin
const requireAdmin = (req, res, next) => {
  if (!req.user || req.user.user_metadata.usertype !== "admin") {
    return res
      .status(403)
      .json({ error: "Access denied. Admin privileges required." });
  }
  next();
};

// Middleware to check if user is a student
const requireStudent = (req, res, next) => {
  if (!req.user || req.user.user_metadata.usertype !== "student") {
    return res
      .status(403)
      .json({ error: "Access denied. Student privileges required." });
  }
  next();
};

module.exports = {
  requireAuth,
  requireAdmin,
  requireStudent,
};
