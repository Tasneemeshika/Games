import express from "express";
import cors from "cors";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import Database from "better-sqlite3";
import cookieParser from "cookie-parser";

const app = express();
const PORT = 5000;
const JWT_SECRET = "your_super_secret_key";

app.use(cors({
  origin: ["http://localhost:3000", "http://localhost:5173"],
  credentials: true
}));
app.use(express.json());
app.use(cookieParser());

const db = new Database("multigame.db");

// =========================
// Database Setup
// =========================
db.exec(`
CREATE TABLE IF NOT EXISTS users (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  username TEXT UNIQUE,
  email TEXT UNIQUE,
  password TEXT,
  role TEXT DEFAULT 'user'
);

CREATE TABLE IF NOT EXISTS user_tokens (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER,
  token TEXT,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY(user_id) REFERENCES users(id)
);

CREATE TABLE IF NOT EXISTS games (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  title TEXT,
  description TEXT,
  high_score INTEGER DEFAULT 0,
  last_winner TEXT,
  last_loser TEXT,
  likes INTEGER DEFAULT 0
);
CREATE TABLE IF NOT EXISTS high_speed (
    id INTEGER PRIMARY KEY CHECK (id = 1),
    value REAL NOT NULL
  );
CREATE TABLE IF NOT EXISTS user_scores (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER,
  game_id INTEGER,
  score INTEGER DEFAULT 0,
  typing_speed INTEGER DEFAULT 0,
  high_score INTEGER DEFAULT 0,
  FOREIGN KEY(user_id) REFERENCES users(id),
  FOREIGN KEY(game_id) REFERENCES games(id)
);

CREATE TABLE IF NOT EXISTS recent_history (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER,
  game_id INTEGER,
  score INTEGER,
  typing_speed INTEGER,
  result TEXT,
  played_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY(user_id) REFERENCES users(id),
  FOREIGN KEY(game_id) REFERENCES games(id)
);

CREATE TABLE IF NOT EXISTS ratings (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER,
  game_id INTEGER,
  stars INTEGER CHECK(stars >= 1 AND stars <= 5),
  UNIQUE(user_id, game_id),
  FOREIGN KEY(user_id) REFERENCES users(id),
  FOREIGN KEY(game_id) REFERENCES games(id)
);

CREATE TABLE IF NOT EXISTS likes (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER,
  game_id INTEGER,
  UNIQUE(user_id, game_id),
  FOREIGN KEY(user_id) REFERENCES users(id),
  FOREIGN KEY(game_id) REFERENCES games(id)
);

CREATE TABLE IF NOT EXISTS reviews (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER,
  content TEXT,
  admin_reply TEXT,
  FOREIGN KEY(user_id) REFERENCES users(id)
);

CREATE TABLE IF NOT EXISTS review_comments (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  review_id INTEGER,
  user_id INTEGER,
  content TEXT,
  admin_reply TEXT,
  FOREIGN KEY(review_id) REFERENCES reviews(id),
  FOREIGN KEY(user_id) REFERENCES users(id)
);
`);

// =========================
// Prepopulate Games Table with Fixed 6 Games
// =========================
const predefinedGames = [
  { id: 1, title: 'Minesweeper Game', description: 'Play Minesweeper on route /startmine' },
  { id: 2, title: 'Typing Speed', description: 'Play Typing Speed on route /starttype' },
  { id: 3, title: 'Wack A mole', description: 'Play Wack A mole on route /startmole' },
  { id: 4, title: 'Tic Tac Toe', description: 'Play Tic Tac Toe on route /starttic' },
  { id: 5, title: 'Snake Game', description: 'Play Snake Game on route /startsnake' },
  { id: 6, title: 'Rock Paper Scissor', description: 'Play Rock Paper Scissor on route /startrock' },
  { id: 7, title: 'packergame', description: 'Play Packergame on route /pac1' },
];

predefinedGames.forEach(game => {
  const exists = db.prepare("SELECT id FROM games WHERE id = ?").get(game.id);
  if (!exists) {
    db.prepare("INSERT INTO games (id, title, description) VALUES (?, ?, ?)").run(
      game.id,
      game.title,
      game.description
    );
  }
});

// =========================
// Auto-create Admin Account
// =========================
const adminEmail = "admin@gmail.com";
const adminPassword = "admin123";
const adminUser = db.prepare("SELECT * FROM users WHERE email = ?").get(adminEmail);

if (!adminUser) {
  const hashedPassword = bcrypt.hashSync(adminPassword, 10);
  db.prepare(`
    INSERT INTO users (username, email, password, role) 
    VALUES (?, ?, ?, ?)
  `).run("Admin", adminEmail, hashedPassword, "admin");
  console.log(`✅ Admin account created: ${adminEmail} / ${adminPassword}`);
} else {
  console.log(`✅ Admin account already exists: ${adminEmail}`);
}

// =========================
// Middleware
// =========================
function authMiddleware(req, res, next) {
  const token = req.cookies.token;
  if (!token) return res.status(401).json({ error: "No token provided" });

  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    req.user = decoded;
    next();
  } catch (err) {
    console.error("JWT verification error:", err);
    res.status(401).json({ error: "Invalid token" });
  }
}

function adminMiddleware(req, res, next) {
  if (req.user.role !== "admin") {
    return res.status(403).json({ error: "Admin only" });
  }
  next();
}
// =========================
// =========================
// Users (Admin Only)
// =========================
app.get("/users", authMiddleware, adminMiddleware, (req, res) => {
  try {
    const users = db.prepare("SELECT id, username, email, role FROM users").all();
    res.json(users);
  } catch (err) {
    console.error("Get users error:", err);
    res.status(500).json({ error: "Failed to get users" });
  }
});

app.delete("/users/:id", authMiddleware, adminMiddleware, (req, res) => {
  try {
    const { id } = req.params;
    db.prepare("DELETE FROM users WHERE id = ?").run(id);
    db.prepare("DELETE FROM user_tokens WHERE user_id = ?").run(id);
    res.json({ message: "User deleted successfully" });
  } catch (err) {
    console.error("Delete user error:", err);
    res.status(500).json({ error: "Failed to delete user" });
  }
});

// =========================
// Auth Routes
// =========================
app.post("/register", (req, res) => {
  try {
    const { username, email, password } = req.body;
    if (!username || !email || !password)
      return res.status(400).json({ error: "All fields required" });

    if (email === adminEmail) {
      return res.status(403).json({ error: "Cannot register with this email" });
    }

    const user = db.prepare("SELECT * FROM users WHERE email = ?").get(email);

    const hashed = bcrypt.hashSync(password, 10);

    if (user) {
      // Update password and username for existing email (password reset functionality)
      db.prepare("UPDATE users SET password = ?, username = ? WHERE email = ?").run(hashed, username, email);
      return res.json({ message: "Password updated successfully" });
    } else {
      // Create new user
      db.prepare(
        "INSERT INTO users (username, email, password, role) VALUES (?, ?, ?, 'user')"
      ).run(username, email, hashed);
      return res.json({ message: "Registered successfully" });
    }
  } catch (err) {
    console.error("Register error:", err);
    res.status(400).json({ error: "User already exists or other error" });
  }
});

app.post("/login", (req, res) => {
  try {
    const { email, password } = req.body;
    const user = db.prepare("SELECT * FROM users WHERE email = ?").get(email);
    if (!user) return res.status(400).json({ error: "Invalid credentials" });

    if (!bcrypt.compareSync(password, user.password))
      return res.status(400).json({ error: "Invalid credentials" });

    const token = jwt.sign(
      { id: user.id, username: user.username, role: user.role },
      JWT_SECRET,
      { expiresIn: "7d" }
    );

    db.prepare("INSERT INTO user_tokens (user_id, token) VALUES (?, ?)").run(user.id, token);
    res.cookie("token", token, { httpOnly: true, maxAge: 7 * 24 * 60 * 60 * 1000, sameSite: "lax" });

    res.json({ message: "Login successful" });
  } catch (err) {
    console.error("Login error:", err);
    res.status(500).json({ error: "Server error" });
  }
});

app.post("/logout", (req, res) => {
  res.clearCookie("token");
  res.json({ message: "Logged out" });
});

app.get("/me", authMiddleware, (req, res) => {
  try {
    const user = db
      .prepare("SELECT id, username, email, role FROM users WHERE id = ?")
      .get(req.user.id);
    if (!user) return res.status(404).json({ error: "User not found" });
    res.json(user);
  } catch (err) {
    console.error("Get me error:", err);
    res.status(500).json({ error: "Server error" });
  }
});

// =========================
// Games Routes
// =========================
app.get("/games", (req, res) => {
  res.json(db.prepare("SELECT * FROM games").all());
});

// Disabled adding/deleting games (admin)
app.post("/games", authMiddleware, adminMiddleware, (req, res) => {
  return res.status(403).json({ error: "Adding new games is disabled." });
});
app.delete("/games/:id", authMiddleware, adminMiddleware, (req, res) => {
  return res.status(403).json({ error: "Deleting games is disabled." });
});

// =========================
// Universal High Score for All Games
// =========================
// Get user's high score
app.get("/games/:id/score", authMiddleware, (req, res) => {
  try {
    const game_id = parseInt(req.params.id);
    const user_id = req.user.id;

    const row = db.prepare(
      "SELECT high_score FROM user_scores WHERE user_id = ? AND game_id = ?"
    ).get(user_id, game_id);

    res.json({ high_score: row ? row.high_score : 0 });
  } catch (err) {
    console.error("Get high score error:", err);
    res.status(500).json({ error: "Failed to get high score" });
  }
});

// Update high score
app.post("/games/:id/score", authMiddleware, (req, res) => {
  try {
    const { high_score } = req.body;
    const game_id = parseInt(req.params.id);
    const user_id = req.user.id;

    const existing = db.prepare(
      "SELECT high_score FROM user_scores WHERE user_id = ? AND game_id = ?"
    ).get(user_id, game_id);

    if (!existing) {
      db.prepare(
        "INSERT INTO user_scores (user_id, game_id, high_score) VALUES (?, ?, ?)"
      ).run(user_id, game_id, high_score || 0);
    } else if (high_score > existing.high_score) {
      db.prepare(
        "UPDATE user_scores SET high_score = ? WHERE user_id = ? AND game_id = ?"
      ).run(high_score, user_id, game_id);
    }

    res.json({ message: "High score updated" });
  } catch (err) {
    console.error("High score update error:", err);
    res.status(500).json({ error: "Failed to update high score" });
  }
});

// GET high speed
app.get('/api/high-speed', (req, res) => {
  try {
    const row = db.prepare("SELECT value FROM high_speed WHERE id = 1").get();
    res.json({ highSpeed: row ? row.value : 0 });
  } catch (err) {
    console.error('Error getting high speed:', err);
    res.status(500).json({ error: 'Failed to get high speed' });
  }
});

// POST update high speed if new speed is higher
app.post('/api/high-speed', (req, res) => {
  try {
    const { highSpeed } = req.body;
    if (typeof highSpeed !== 'number' || isNaN(highSpeed)) {
      return res.status(400).json({ error: 'Invalid highSpeed value' });
    }

    const existing = db.prepare("SELECT value FROM high_speed WHERE id = 1").get();

    if (!existing) {
      // Insert new record
      db.prepare("INSERT INTO high_speed (id, value) VALUES (1, ?)").run(highSpeed);
      return res.json({ message: 'High speed saved', highSpeed });
    }

    if (highSpeed > existing.value) {
      // Update existing record
      db.prepare("UPDATE high_speed SET value = ? WHERE id = 1").run(highSpeed);
      return res.json({ message: 'High speed updated', highSpeed });
    }

    res.json({ message: 'High speed not updated, current is higher', highSpeed: existing.value });
  } catch (err) {
    console.error('Error updating high speed:', err);
    res.status(500).json({ error: 'Failed to update high speed' });
  }
});

// =========================
// Likes & Ratings
// =========================
app.post("/games/:id/rating", authMiddleware, (req, res) => {
  try {
    const { stars } = req.body;
    if (!stars || stars < 1 || stars > 5) {
      return res.status(400).json({ error: "Stars must be between 1 and 5" });
    }

    const game_id = parseInt(req.params.id);
    const user_id = req.user.id;

    const existing = db.prepare("SELECT * FROM ratings WHERE user_id = ? AND game_id = ?").get(user_id, game_id);
    if (existing) {
      db.prepare("UPDATE ratings SET stars = ? WHERE id = ?").run(stars, existing.id);
    } else {
      db.prepare("INSERT INTO ratings (user_id, game_id, stars) VALUES (?, ?, ?)").run(user_id, game_id, stars);
    }
    res.json({ message: "Rating saved" });
  } catch (err) {
    console.error("Rating save error:", err);
    res.status(500).json({ error: "Failed to save rating" });
  }
});

app.post("/games/:id/like", authMiddleware, (req, res) => {
  try {
    const game_id = parseInt(req.params.id);
    const user_id = req.user.id;

    const existing = db.prepare("SELECT * FROM likes WHERE user_id = ? AND game_id = ?").get(user_id, game_id);

    if (existing) {
      db.prepare("DELETE FROM likes WHERE id = ?").run(existing.id);
      // Prevent likes count from going below 0
      db.prepare("UPDATE games SET likes = CASE WHEN likes > 0 THEN likes - 1 ELSE 0 END WHERE id = ?").run(game_id);
      return res.json({ message: "Unliked" });
    }

    db.prepare("INSERT INTO likes (user_id, game_id) VALUES (?, ?)").run(user_id, game_id);
    db.prepare("UPDATE games SET likes = likes + 1 WHERE id = ?").run(game_id);
    res.json({ message: "Liked" });
  } catch (err) {
    console.error("Like update error:", err);
    res.status(500).json({ error: "Failed to update like" });
  }
});

app.get("/games/:id/rating", authMiddleware, (req, res) => {
  const game_id = parseInt(req.params.id);
  const user_id = req.user.id;

  try {
    const rating = db.prepare("SELECT stars FROM ratings WHERE user_id = ? AND game_id = ?").get(user_id, game_id);
    res.json({ rating: rating ? rating.stars : 0 });
  } catch (err) {
    console.error("Get rating error:", err);
    res.status(500).json({ error: "Failed to get rating" });
  }
});

app.get("/games/:id/like", authMiddleware, (req, res) => {
  const game_id = parseInt(req.params.id);
  const user_id = req.user.id;

  try {
    const like = db.prepare("SELECT id FROM likes WHERE user_id = ? AND game_id = ?").get(user_id, game_id);
    res.json({ liked: Boolean(like) });
  } catch (err) {
    console.error("Get like status error:", err);
    res.status(500).json({ error: "Failed to get like status" });
  }
});
// DELETE rating for a user/game
app.delete("/games/:id/rating", authMiddleware, (req, res) => {
  try {
    const game_id = parseInt(req.params.id);
    const user_id = req.user.id;

    const existing = db.prepare("SELECT * FROM ratings WHERE user_id = ? AND game_id = ?").get(user_id, game_id);
    if (!existing) {
      return res.status(404).json({ error: "Rating not found" });
    }

    db.prepare("DELETE FROM ratings WHERE id = ?").run(existing.id);
    res.json({ message: "Rating removed" });
  } catch (err) {
    console.error("Remove rating error:", err);
    res.status(500).json({ error: "Failed to remove rating" });
  }
});

// =========================
// Site-wide Reviews & Comments
// =========================
app.get("/reviews", (req, res) => {
  const reviews = db.prepare(`
    SELECT r.*, u.username 
    FROM reviews r
    JOIN users u ON r.user_id = u.id
    ORDER BY r.id DESC
  `).all();
  res.json(reviews);
});

app.post("/reviews", authMiddleware, (req, res) => {
  try {
    const { content } = req.body;
    if (!content || !content.trim()) {
      return res.status(400).json({ error: "Review content is required" });
    }

    const info = db.prepare(
      "INSERT INTO reviews (user_id, content) VALUES (?, ?)"
    ).run(req.user.id, content);

    const newReview = db.prepare(`
      SELECT r.*, u.username
      FROM reviews r
      JOIN users u ON r.user_id = u.id
      WHERE r.id = ?
    `).get(info.lastInsertRowid);

    res.json(newReview);
  } catch (err) {
    console.error("Add review error:", err);
    res.status(500).json({ error: "Failed to add review" });
  }
});

app.get("/reviews/:id/comments", (req, res) => {
  const comments = db.prepare(`
    SELECT c.*, u.username 
    FROM review_comments c
    JOIN users u ON c.user_id = u.id
    WHERE c.review_id = ?
    ORDER BY c.id ASC
  `).all(req.params.id);
  res.json(comments);
});

app.post("/reviews/:id/comments", authMiddleware, (req, res) => {
  try {
    const { content } = req.body;
    if (!content || !content.trim()) {
      return res.status(400).json({ error: "Comment content is required" });
    }

    const info = db.prepare(
      "INSERT INTO review_comments (review_id, user_id, content) VALUES (?, ?, ?)"
    ).run(req.params.id, req.user.id, content);

    const newComment = db.prepare(`
      SELECT c.*, u.username
      FROM review_comments c
      JOIN users u ON c.user_id = u.id
      WHERE c.id = ?
    `).get(info.lastInsertRowid);

    res.json(newComment);
  } catch (err) {
    console.error("Add comment error:", err);
    res.status(500).json({ error: "Failed to add comment" });
  }
});

app.post("/reviews/:id/reply", authMiddleware, adminMiddleware, (req, res) => {
  db.prepare("UPDATE reviews SET admin_reply = ? WHERE id = ?")
    .run(req.body.reply, req.params.id);
  res.json({ message: "Reply added" });
});

app.post("/review_comments/:id/reply", authMiddleware, adminMiddleware, (req, res) => {
  db.prepare("UPDATE review_comments SET admin_reply = ? WHERE id = ?")
    .run(req.body.reply, req.params.id);
  res.json({ message: "Reply added" });
});

app.delete("/reviews/:id", authMiddleware, (req, res) => {
  const review = db.prepare("SELECT * FROM reviews WHERE id = ?").get(req.params.id);
  if (!review) return res.status(404).json({ error: "Review not found" });

  if (review.user_id !== req.user.id && req.user.role !== "admin") {
    return res.status(403).json({ error: "Not authorized" });
  }

  db.prepare("DELETE FROM reviews WHERE id = ?").run(req.params.id);
  db.prepare("DELETE FROM review_comments WHERE review_id = ?").run(req.params.id);
  res.json({ message: "Review deleted" });
});

app.delete("/review_comments/:id", authMiddleware, (req, res) => {
  const comment = db.prepare("SELECT * FROM review_comments WHERE id = ?").get(req.params.id);
  if (!comment) return res.status(404).json({ error: "Comment not found" });

  if (comment.user_id !== req.user.id && req.user.role !== "admin") {
    return res.status(403).json({ error: "Not authorized" });
  }

  db.prepare("DELETE FROM review_comments WHERE id = ?").run(req.params.id);
  res.json({ message: "Comment deleted" });
});
// Leaderboard endpoint: Top 20 users by high score for a specific game
app.get("/games/:id/leaderboard", (req, res) => {
  try {
    const game_id = parseInt(req.params.id);
    if (isNaN(game_id)) return res.status(400).json({ error: "Invalid game ID" });

    const leaderboard = db.prepare(`
      SELECT u.username, us.high_score
      FROM user_scores us
      JOIN users u ON us.user_id = u.id
      WHERE us.game_id = ?
      ORDER BY us.high_score DESC
      LIMIT 20
    `).all(game_id);

    res.json(leaderboard);
  } catch (err) {
    console.error("Leaderboard fetch error:", err);
    res.status(500).json({ error: "Failed to fetch leaderboard" });
  }
});

// =========================
// Root
// =========================
app.get('/', (req, res) => {
  res.send('Backend server is running!');
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
