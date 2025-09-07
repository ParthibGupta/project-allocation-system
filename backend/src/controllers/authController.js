const supabase = require("../utils/supabaseClient");

// Sign up a new user
exports.signUp = async (req, res) => {
  try {
    const { email, password, usertype, fullname, username } = req.body;

    if (!email || !password || !usertype || !username) {
      return res.status(400).json({ error: "Missing required fields" });
    }

    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          usertype,
          fullname: fullname || "",
          username,
        },
      },
    });

    if (error) {
      return res.status(400).json({ error: error.message });
    }

    return res.status(201).json({ message: "User created successfully", data });
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
};

// Sign in a user
exports.signIn = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ error: "Email and password are required" });
    }

    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) {
      return res.status(401).json({ error: error.message });
    }

    return res.status(200).json({
      message: "Login successful",
      data: {
        session: data.session,
        user: data.user,
      },
    });
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
};

// Sign out a user
exports.signOut = async (req, res) => {
  try {
    const { error } = await supabase.auth.signOut();

    if (error) {
      return res.status(400).json({ error: error.message });
    }

    return res.status(200).json({ message: "Logged out successfully" });
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
};

// Get the current user
exports.getCurrentUser = async (req, res) => {
  try {
    const { data, error } = await supabase.auth.getUser();

    if (error) {
      return res.status(401).json({ error: error.message });
    }

    if (!data.user) {
      return res.status(404).json({ error: "No user found" });
    }

    return res.status(200).json({ user: data.user });
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
};
