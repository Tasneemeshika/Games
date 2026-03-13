import React, { useEffect, useState } from "react";

// Import your images here
// For example:
// import skinImg from "./assets/skin.png";
// import shoesImg from "./assets/shoes.png";
// import watchImg from "./assets/watch.png";
// import groImg from "./assets/gro.png";
// import clothingImg from "./assets/clothing.png";
// import foodImg from "./assets/food.png";

const sections = [
  { id: 1, title: "Minesweeper Game", img: skinImg, route: "startmine" },
  { id: 2, title: "Typing Speed", img: shoesImg, route: "starttype" },
  { id: 3, title: "Wack A mole", img: watchImg, route: "startmole" },
  { id: 4, title: "Tic Tac Toe", img: groImg, route: "starttic" },
  { id: 5, title: "Snake Game", img: clothingImg, route: "startsnake" },
  { id: 6, title: "Rock Paper Scissor", img: foodImg, route: "startrock" },
];

const Dash = () => {
  const [games, setGames] = useState([]);
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [adding, setAdding] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    checkUser();
  }, []);

  const checkUser = async () => {
    try {
      const res = await fetch("http://localhost:5000/me", {
        credentials: "include",
      });

      if (!res.ok) {
        setLoading(false);
        return;
      }

      const data = await res.json();
      setUser(data);

      if (data.role === "admin") {
        fetchGames();
      }

      setLoading(false);
    } catch (err) {
      console.error(err);
      setLoading(false);
    }
  };

  const fetchGames = async () => {
    try {
      const res = await fetch("http://localhost:5000/games?includeDeleted=true", {
        credentials: "include",
      });
      const data = await res.json();
      if (!data.error) {
        setGames(data);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const addGame = async (title, description = "") => {
    setError("");
    setAdding(true);
    try {
      const res = await fetch("http://localhost:5000/games", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ title, description }),
      });
      if (res.ok) {
        fetchGames();
      } else {
        const errData = await res.json();
        setError(errData.error || "Failed to add game");
      }
    } catch (err) {
      console.error(err);
      setError("Failed to add game");
    } finally {
      setAdding(false);
    }
  };

  const deleteGame = async (id) => {
    try {
      const res = await fetch(`http://localhost:5000/games/${id}`, {
        method: "PATCH", // soft delete
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ status: "deleted" }),
      });
      if (res.ok) {
        fetchGames();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const restoreGame = async (id) => {
    try {
      const res = await fetch(`http://localhost:5000/games/${id}`, {
        method: "PATCH", // restore
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ status: "active" }),
      });
      if (res.ok) {
        fetchGames();
      }
    } catch (err) {
      console.error(err);
    }
  };

  if (loading) return <p style={{ color: "white" }}>Loading...</p>;

  if (!user || user.role !== "admin") {
    return <h2 style={{ color: "white", textAlign: "center" }}>Access Denied</h2>;
  }

  // Map games by title for quick lookup (case-insensitive)
  const gamesMap = new Map(games.map((g) => [g.title.toLowerCase(), g]));

  // Helper to get game status or null if not added
  const getGameStatus = (title) => {
    const game = gamesMap.get(title.toLowerCase());
    return game ? game.status : null;
  };

  // Add or Restore handler
  const handleAddOrRestore = async (title) => {
    const game = gamesMap.get(title.toLowerCase());
    if (game) {
      // Restore if deleted
      if (game.status === "deleted") {
        await restoreGame(game.id);
      }
    } else {
      // Add new game with empty description
      await addGame(title, "");
    }
  };

  return (
    <div style={styles.page}>
      <h1 style={styles.title}>Admin Dashboard</h1>

      {error && <p style={styles.errorText}>{error}</p>}

      <h2>Manage Games</h2>
      <div style={styles.gamesContainer}>
        {sections.map((section) => {
          const status = getGameStatus(section.title);
          return (
            <div key={section.id} style={styles.card}>
              <img src={section.img} alt={section.title} style={styles.image} />
              <h3>{section.title}</h3>
              <p>Route: {section.route}</p>
              <p>Status: {status || "Not Added"}</p>

              {status === "active" && (
                <button
                  style={styles.deleteBtn}
                  onClick={() => deleteGame(gamesMap.get(section.title.toLowerCase()).id)}
                >
                  Inactive (Soft Delete)
                </button>
              )}

              {(status === "deleted" || status === null) && (
                <button
                  style={styles.addBtn}
                  onClick={() => handleAddOrRestore(section.title)}
                  disabled={adding}
                >
                  {adding ? "Processing..." : status === "deleted" ? "Restore" : "Add"}
                </button>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};

const styles = {
  page: {
    backgroundColor: "#1E3A8A",
    minHeight: "100vh",
    padding: "20px",
    color: "white",
  },
  title: {
    textAlign: "center",
    marginBottom: "20px",
  },
  errorText: {
    color: "yellow",
    marginBottom: "20px",
    textAlign: "center",
  },
  gamesContainer: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))",
    gap: "20px",
  },
  card: {
    backgroundColor: "#2563EB",
    padding: "15px",
    borderRadius: "10px",
    boxShadow: "0 4px 6px rgba(0,0,0,0.3)",
    textAlign: "center",
  },
  image: {
    width: "100%",
    height: "150px",
    objectFit: "cover",
    borderRadius: "8px",
    marginBottom: "10px",
  },
  deleteBtn: {
    backgroundColor: "red",
    color: "white",
    padding: "8px 12px",
    border: "none",
    borderRadius: "5px",
    cursor: "pointer",
    marginTop: "10px",
  },
  addBtn: {
    backgroundColor: "#00b300",
    color: "white",
    padding: "8px 12px",
    border: "none",
    borderRadius: "5px",
    cursor: "pointer",
    marginTop: "10px",
  },
};

export default Dash;
