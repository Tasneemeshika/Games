import React, { useState, useEffect } from "react";

const ROWS = 8;
const COLUMNS = 8;
const MINES_COUNT = 10;

const API_URL = "http://localhost:5000";
const GAME_ID = 1; // Minesweeper game id

const numberColors = {
  1: "blue",
  2: "green",
  3: "red",
  4: "navy",
  5: "brown",
  6: "teal",
  7: "black",
  8: "gray",
};

const styles = {
  page: {
    fontFamily: "Arial, Helvetica, sans-serif",
    fontWeight: "bold",
    textAlign: "center",
    backgroundColor: "#081a33ff",
    minHeight: "100vh",
    color: "white",
    paddingTop: 40,
    margin: "-40px",
  },
  board: {
    width: 400,
    height: 400,
    border: "10px solid black",
    backgroundColor: "lightgray",
    margin: "0 auto",
    display: "flex",
    flexWrap: "wrap",
  },
  tile: {
    width: 48,
    height: 48,
    border: "1px solid whitesmoke",
    fontSize: 30,
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    cursor: "pointer",
    userSelect: "none",
    backgroundColor: "white",
    color: "black",
  },
  tileClicked: {
    backgroundColor: "darkgrey",
    cursor: "default",
  },
  flagButton: {
    width: 100,
    height: 50,
    fontSize: 30,
    backgroundColor: "lightgray",
    border: "none",
    cursor: "pointer",
    marginTop: 15,
  },
  resetButton: {
    marginLeft: 15,
    height: 50,
    fontSize: 18,
    cursor: "pointer",
  },
  message: {
    marginTop: 15,
    fontSize: 22,
    fontWeight: "bold",
  },
  scoreContainer: {
    marginTop: 10,
    fontSize: 24,
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    gap: "15px",
  },
  leaderboardContainer: {
    marginTop: 30,
    color: "white",
  },
  leaderboardTable: {
    margin: "0 auto",
    borderCollapse: "collapse",
    width: 300,
  },
  leaderboardThTd: {
    padding: 10,
    borderBottom: "1px solid white",
    textAlign: "center",
  },
};

function Leaderboard({ gameId }) {
  const [leaderboard, setLeaderboard] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(`${API_URL}/games/${gameId}/leaderboard`)
      .then((res) => {
        if (!res.ok) throw new Error("Failed to fetch leaderboard");
        return res.json();
      })
      .then((data) => {
        setLeaderboard(data);
        setLoading(false);
      })
      .catch((err) => {
        console.error("Error fetching leaderboard:", err);
        setLoading(false);
      });
  }, [gameId]);

  if (loading) return <p style={{ color: "white" }}>Loading leaderboard...</p>;
  if (leaderboard.length === 0)
    return <p style={{ color: "white" }}>No leaderboard data available.</p>;

  return (
    <div style={styles.leaderboardContainer}>
      <h2>Leaderboard</h2>
      <table style={styles.leaderboardTable}>
        <thead>
          <tr>
            <th style={styles.leaderboardThTd}>Rank</th>
            <th style={styles.leaderboardThTd}>Player</th>
            <th style={styles.leaderboardThTd}>High Score</th>
          </tr>
        </thead>
        <tbody>
          {leaderboard.map((entry, index) => (
            <tr key={entry.username}>
              <td style={styles.leaderboardThTd}>{index + 1}</td>
              <td style={styles.leaderboardThTd}>{entry.username}</td>
              <td style={styles.leaderboardThTd}>{entry.high_score}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function Mine() {
  const [board, setBoard] = useState([]);
  const [flagEnabled, setFlagEnabled] = useState(false);
  const [tilesClicked, setTilesClicked] = useState(0);
  const [score, setScore] = useState(0);
  const [highScore, setHighScore] = useState(0);
  const [gameOver, setGameOver] = useState(false);
  const [message, setMessage] = useState("");
  const [showLeaderboard, setShowLeaderboard] = useState(false);

  // Fetch high score from backend
  useEffect(() => {
    fetch(`${API_URL}/games/${GAME_ID}/score`, { credentials: "include" })
      .then((res) => {
        if (res.status === 401) {
          setMessage("⚠️ Please log in to save your high score");
          return null;
        }
        return res.json();
      })
      .then((data) => {
        if (data && data.high_score !== undefined) {
          setHighScore(data.high_score);
        }
      })
      .catch((err) => console.error("Error fetching high score:", err));
  }, []);

  // Save score to backend
  function saveScore(finalScore) {
    if (finalScore > highScore) {
      fetch(`${API_URL}/games/${GAME_ID}/score`, {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ high_score: finalScore }),
      })
        .then((res) => {
          if (res.status === 401) {
            setMessage("⚠️ Please log in to save your high score");
            return null;
          }
          return res.json();
        })
        .then((data) => {
          if (data) {
            setHighScore(finalScore);
            setMessage(`🏆 New High Score: ${finalScore}!`);
          }
        })
        .catch((err) => console.error("Error saving score:", err));
    }
  }

  useEffect(() => {
    startGame();
  }, []);

  function startGame() {
    setGameOver(false);
    setFlagEnabled(false);
    setTilesClicked(0);
    setScore(0);
    setMessage("");

    let mines = [];
    while (mines.length < MINES_COUNT) {
      const r = Math.floor(Math.random() * ROWS);
      const c = Math.floor(Math.random() * COLUMNS);
      const id = `${r}-${c}`;
      if (!mines.includes(id)) mines.push(id);
    }

    const newBoard = [];
    for (let r = 0; r < ROWS; r++) {
      let row = [];
      for (let c = 0; c < COLUMNS; c++) {
        const id = `${r}-${c}`;
        const value = mines.includes(id) ? -1 : countAdjacentMines(r, c, mines);
        row.push({ id, revealed: false, flagged: false, value });
      }
      newBoard.push(row);
    }
    setBoard(newBoard);
  }

  function countAdjacentMines(r, c, mines) {
    let count = 0;
    for (let dr = -1; dr <= 1; dr++) {
      for (let dc = -1; dc <= 1; dc++) {
        if (dr === 0 && dc === 0) continue;
        const nr = r + dr,
          nc = c + dc;
        if (nr >= 0 && nr < ROWS && nc >= 0 && nc < COLUMNS) {
          if (mines.includes(`${nr}-${nc}`)) count++;
        }
      }
    }
    return count;
  }

  function toggleFlag() {
    if (!gameOver) setFlagEnabled((f) => !f);
  }

  function handleTileClick(r, c) {
    if (gameOver) return;

    const tile = board[r][c];
    if (flagEnabled && !tile.revealed) {
      const newBoard = board.map((row) =>
        row.map((t) => (t.id === tile.id ? { ...t, flagged: !t.flagged } : t))
      );
      setBoard(newBoard);
      return;
    }

    if (tile.flagged || tile.revealed) return;

    if (tile.value === -1) {
      revealAllMines();
      setGameOver(true);
      setMessage("💥 Game Over! You hit a mine.");
      saveScore(score);
      return;
    }

    setScore((prev) => prev + 1);
    revealTiles(r, c);
  }

  function revealTiles(r, c) {
    let newBoard = board.map((row) => row.map((t) => ({ ...t })));
    let revealedCount = tilesClicked;

    function reveal(r, c) {
      if (
        r < 0 ||
        r >= ROWS ||
        c < 0 ||
        c >= COLUMNS ||
        newBoard[r][c].revealed ||
        newBoard[r][c].flagged
      )
        return;

      newBoard[r][c].revealed = true;
      revealedCount++;

      if (newBoard[r][c].value === 0) {
        for (let dr = -1; dr <= 1; dr++) {
          for (let dc = -1; dc <= 1; dc++) {
            if (dr !== 0 || dc !== 0) reveal(r + dr, c + dc);
          }
        }
      }
    }

    reveal(r, c);
    setBoard(newBoard);
    setTilesClicked(revealedCount);

    if (revealedCount === ROWS * COLUMNS - MINES_COUNT) {
      const finalScore = score + (revealedCount - tilesClicked);
      setMessage("🎉 Congratulations! You cleared the board!");
      setGameOver(true);
      saveScore(finalScore);
    }
  }

  function revealAllMines() {
    let newBoard = board.map((row) =>
      row.map((tile) => (tile.value === -1 ? { ...tile, revealed: true } : tile))
    );
    setBoard(newBoard);
  }

  return (
    <div style={styles.page}>
      <h1>
        Mines: <span>{flagEnabled ? "🚩 Flag Mode" : MINES_COUNT}</span>
      </h1>
      <div style={styles.scoreContainer}>
        <h2>Score: {score}</h2>
        <h2>High Score: {highScore}</h2>
      </div>
      <div
        id="board"
        style={styles.board}
        onContextMenu={(e) => e.preventDefault()}
      >
        {board.flat().map((tile) => {
          const [r, c] = tile.id.split("-").map(Number);
          let content = "";
          let tileStyle = { ...styles.tile };

          if (tile.revealed) {
            tileStyle = { ...tileStyle, ...styles.tileClicked };
            if (tile.value === -1) content = "💣";
            else if (tile.value > 0) {
              content = tile.value;
              tileStyle.color = numberColors[tile.value] || "black";
            }
          } else if (tile.flagged) {
            content = "🚩";
          }

          return (
            <div
              key={tile.id}
              style={tileStyle}
              onClick={() => handleTileClick(r, c)}
              onContextMenu={(e) => {
                e.preventDefault();
                if (!gameOver && !tile.revealed) {
                  const newBoard = board.map((row) =>
                    row.map((t) =>
                      t.id === tile.id ? { ...t, flagged: !t.flagged } : t
                    )
                  );
                  setBoard(newBoard);
                }
              }}
            >
              {content}
            </div>
          );
        })}
      </div>
      <button style={styles.flagButton} onClick={toggleFlag}>
        🚩
      </button>
      <button style={styles.resetButton} onClick={startGame}>
        Reset
      </button>

      {/* Button to toggle leaderboard */}
      <button
        style={{ ...styles.resetButton, marginLeft: 10 }}
        onClick={() => setShowLeaderboard((prev) => !prev)}
      >
        {showLeaderboard ? "Hide Leaderboard" : "Show Leaderboard"}
      </button>

      {message && (
        <div
          style={{
            ...styles.message,
            color: gameOver ? "#ff4444" : "#aeea00",
          }}
        >
          {message}
        </div>
      )}

      {/* Conditionally render leaderboard */}
      {showLeaderboard && <Leaderboard gameId={GAME_ID} />}
    </div>
  );
}

export default Mine;
