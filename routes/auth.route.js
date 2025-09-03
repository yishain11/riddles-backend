import { Router } from "express";
import bcrypt from "bcrypt";
import { createClient } from "@supabase/supabase-js";

const router = Router();

// Supabase setup
const supabaseUrl = process.env.SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_KEY;
const supabase = createClient(supabaseUrl, supabaseKey);

/**
 * Sign up a new user.
 * POST /api/auth/signup
 * Body: { username, password }
 */
router.post("/signup", async (req, res) => {
    const { username, password } = req.body;
    console.log("Signup attempt:", username);

    if (!username || !password) {
        console.log("Missing username or password");
        return res.status(400).json({ error: "Username and password required" });
    }

    try {
        // Check if user exists
        const { data: existing, error: findError } = await supabase
            .from("players")
            .select("id")
            .eq("username", username)
            .single();

        if (existing) {
            console.log("Username already exists:", username);
            return res.status(409).json({ error: "Username already exists" });
        }

        // Hash password
        const hash = await bcrypt.hash(password, 10);

        // Insert user
        const { data, error } = await supabase
            .from("players")
            .insert([{ username, password: hash }])
            .select();

        if (error) {
            console.error("Error inserting user:", error.message);
            return res.status(500).json({ error: "Failed to create user" });
        }

        console.log("User created:", username);
        res.status(201).json({ message: "User created", user: data[0] });
    } catch (err) {
        console.error("Signup error:", err.message);
        res.status(500).json({ error: "Signup failed" });
    }
});

/**
 * Login user.
 * POST /api/auth/login
 * Body: { username, password }
 */
router.post("/login", async (req, res) => {
    const { username, password } = req.body;
    console.log("Login attempt:", username);

    if (!username || !password) {
        console.log("Missing username or password");
        return res.status(400).json({ error: "Username and password required" });
    }

    try {
        // Find user
        const { data: user, error } = await supabase
            .from("players")
            .select("id,username,password")
            .eq("username", username)
            .single();

        if (error || !user) {
            console.log("User not found:", username);
            return res.status(401).json({ error: "Invalid credentials" });
        }

        // Compare password
        const match = await bcrypt.compare(password, user.password);
        if (!match) {
            console.log("Password mismatch for:", username);
            return res.status(401).json({ error: "Invalid credentials" });
        }

        console.log("Login successful:", username);
        res.status(200).json({ message: "Login successful", user: { id: user.id, username: user.username } });
    } catch (err) {
        console.error("Login error:", err.message);
        res.status(500).json({ error: "Login failed" });
    }
});

export { router }