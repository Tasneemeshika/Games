import React, { useState, useEffect } from "react";

const BOARD_SIZE = 15;
const GAME_ID = 2; // Pacman game id
const API_URL = "http://localhost:5000";

const initialBoard = [
  [1,1,1,1,1,1,1,1,1,1,1,1,1],
  [1,2,2,1,1,1,1,2,1,1,2,2,1],
  [1,2,1,1,1,2,1,2,1,1,1,2,1],
  [1,2,1,2,2,2,2,2,2,2,1,2,1],
  [1,2,1,2,1,1,1,1,1,2,1,2,1],
  [1,2,2,2,1,2,2,2,1,2,2,2,1],
  [1,1,1,2,1,2,1,2,1,2,1,1,1],
  [1,2,2,2,2,2,1,2,2,2,2,2,1],
  [1,2,1,1,1,1,1,1,1,1,1,2,1],
  [1,2,1,2,2,2,2,2,2,2,1,2,1],
  [1,2,2,2,1,1,2,1,1,2,2,2,1],
  [1,2,2,2,2,2,2,2,2,2,2,2,1],
  [1,1,1,1,1,1,1,1,1,1,1,1,1],
];

const DIRECTIONS = {
  ArrowUp: [-1, 0],
  ArrowDown: [1, 0],
  ArrowLeft: [0, -1],
  ArrowRight: [0, 1],
};

const styles = {
  page: {
    fontFamily: "'Segoe UI', Tahoma, Geneva, Verdana, sans-serif",
    textAlign: "center",
    background: "radial-gradient(circle at center, #001f3f, #001030)",
    minHeight: "100vh",
    color: "#eee",
    userSelect: "none",
    margin:"-20px",
  },
  title: {
    color: "#ffd500",
    marginTop: 20,
    fontSize: 40,
    fontFamily: "'Comic Sans MS', cursive, sans-serif",
    textShadow: "2px 2px 8px #ffb700",
    letterSpacing: 2,
  },
  board: {
    display: "inline-block",
    border: "5px solid #f7e03c",
    backgroundColor: "#050f1d",
    boxShadow: "0 0 30px #f7e03c88",
    marginTop: 15,
    
  },
  row: {
    display: "flex",
  },
  cell: {
    width: 44,
    height: 44,
    border: "1px solid #222",
    boxSizing: "border-box",
    position: "relative",
    transition: "background-color 0.3s ease",
  },
  wall: {
    background: "linear-gradient(145deg, #a0aeea, #7286d3)",
    boxShadow: "inset 2px 2px 6px #4969c3, inset -2px -2px 6px #b3c0f2",
    borderRadius: 5,
    
  },
  dot: {
    backgroundColor: "#111d05ff",
  },
  dotAfter: {
    content: "''",
    position: "absolute",
    top: "50%",
    left: "50%",
    width: 10,
    height: 10,
    background: "#c9ba13ff",
    borderRadius: "50%",
    boxShadow: "0 0 6px #fff8a6aa",
    transform: "translate(-50%, -50%)",
    animation: "pulseDot 1.5s infinite ease-in-out",
  },
  pacman: {
    width: 34,
    height: 34,
    background: "radial-gradient(circle at 15% 35%, #fff842, #ffd700)",
    borderRadius: "50%",
    position: "absolute",
    top: 5,
    left: 5,
    clipPath: "polygon(25% 25%, 100% 50%, 25% 75%, 50% 50%)",
    animation: "chomp 0.5s infinite alternate",
    boxShadow: "0 0 12px #ffde00",
    filter: "drop-shadow(0 0 3px #ffde00)",
  },
  ghost: {
    width: 34,
    height: 34,
    background: "radial-gradient(circle at 40% 30%, #ff4d4d, #b30000)",
    borderRadius: "50% 50% 0 0",
    position: "absolute",
    top: 5,
    left: 5,
    boxShadow: "0 0 10px #ff3333",
    animation: "floatGhost 3s ease-in-out infinite",
    borderBottom: "5px solid #800000",
  },
  button: {
    backgroundColor: "#ffcc00",
    color: "#333",
    fontWeight: 700,
    fontSize: 20,
    padding: "12px 30px",
    border: "none",
    borderRadius: 15,
    cursor: "pointer",
    margin: "20px 10px",
    boxShadow: "0 0 12px #ffcc00aa",
    transition: "background-color 0.3s ease",
  },
  score: {
    fontSize: 24,
    fontWeight: "bold",
    marginTop: 10,
  },
  leaderboardContainer: {
    marginTop: 30,
    color: "white",
    width: 350,
    marginLeft: "auto",
    marginRight: "auto",
    border: "2px solid #ffd500",
    borderRadius: 10,
    padding: 10,
    backgroundColor: "#001030dd",
  },
  leaderboardTable: {
    width: "100%",
    borderCollapse: "collapse",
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

  if (loading) return <p>Loading leaderboard...</p>;
  if (leaderboard.length === 0)
    return <p>No leaderboard data available.</p>;

  return (
    <div style={styles.leaderboardContainer}>
      <h2>Leaderboard</h2>
      <table style={styles.leaderboardTable}>
        <thead>
          <tr>
            <th style={styles.leaderboardThTd}>Rank</th>
            <th style={styles.leaderboardThTd}>Player</th>
            <th style={styles.leaderboardThTd}>Score</th>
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

const Pac5 = () => {
  const [board, setBoard] = useState(initialBoard);
  const [pacmanPos, setPacmanPos] = useState({ row: 1, col: 1 });
  const [ghosts, setGhosts] = useState([
    { row: 7, col: 10 },
    { row: 9, col: 6 },
    { row: 1, col: 11 },
  ]);
  const [gameOver, setGameOver] = useState(false);
  const [isStarted, setIsStarted] = useState(false);
  const [win, setWin] = useState(false);
  const [score, setScore] = useState(0);
  const [highScore, setHighScore] = useState(0);
  const [message, setMessage] = useState("");
  const [showLeaderboard, setShowLeaderboard] = useState(false);

  // Fetch high score from backend on mount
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

  const handleKeyDown = (e) => {
    if (!isStarted || gameOver || win || !DIRECTIONS[e.key]) return;
    const [dRow, dCol] = DIRECTIONS[e.key];
    const newRow = pacmanPos.row + dRow;
    const newCol = pacmanPos.col + dCol;

    if (
      newRow >= 0 &&
      newRow < BOARD_SIZE &&
      newCol >= 0 &&
      newCol < BOARD_SIZE &&
      board[newRow][newCol] !== 1
    ) {
      const isDot = board[newRow][newCol] === 2;
      setPacmanPos({ row: newRow, col: newCol });

      if (isDot) {
        setScore((prev) => prev + 1);
        const newBoard = board.map((rowArr, r) =>
          rowArr.map((cell, c) => (r === newRow && c === newCol ? 0 : cell))
        );
        setBoard(newBoard);

        const dotsLeft = newBoard.flat().filter((cell) => cell === 2).length;
        if (dotsLeft === 0) {
          setWin(true);
          setIsStarted(false);
          saveScore(score + 1); // Add 1 for this dot eaten
        }
      }
    }
  };

  useEffect(() => {
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [handleKeyDown, isStarted, gameOver, win, board, pacmanPos, score]);

  useEffect(() => {
    if (!isStarted || gameOver || win) return;

    const interval = setInterval(() => {
      setGhosts((prevGhosts) =>
        prevGhosts.map((ghost) => {
          const dirs = Object.values(DIRECTIONS);
          let newGhost = { ...ghost };
          for (let i = 0; i < 5; i++) {
            const [dRow, dCol] = dirs[Math.floor(Math.random() * dirs.length)];
            const r = ghost.row + dRow;
            const c = ghost.col + dCol;
            if (
              r >= 0 &&
              r < BOARD_SIZE &&
              c >= 0 &&
              c < BOARD_SIZE &&
              board[r][c] !== 1
            ) {
              newGhost = { row: r, col: c };
              break;
            }
          }
          return newGhost;
        })
      );
    }, 350);

    return () => clearInterval(interval);
  }, [board, isStarted, gameOver, win]);

  useEffect(() => {
    if (!isStarted || gameOver || win) return;
    for (const ghost of ghosts) {
      if (pacmanPos.row === ghost.row && pacmanPos.col === ghost.col) {
        setGameOver(true);
        setIsStarted(false);
        setMessage("💀 Game Over! You were caught by a ghost.");
        saveScore(score);
        return;
      }
    }
  }, [ghosts, pacmanPos, isStarted, gameOver, win, score]);

  const handleStart = () => {
    setBoard(initialBoard.map((row) => [...row]));
    setPacmanPos({ row: 1, col: 1 });
    setGhosts([
      { row: 7, col: 10 },
      { row: 9, col: 6 },
      { row: 1, col: 11 },
    ]);
    setGameOver(false);
    setWin(false);
    setIsStarted(true);
    setScore(0);
    setMessage("");
  };

  return (
    <div style={styles.page}>
      <h1 style={styles.title}>Packergame</h1>

      <div>
        {!isStarted && !win && !gameOver && (
          <button style={styles.button} onClick={handleStart}>
            Start Game
          </button>
        )}

        {(gameOver || win) && (
          <>
            <p
              style={{
                color: win ? "lime" : "red",
                fontWeight: "bold",
                fontSize: 20,
              }}
            >
              {win ? "You Win!" : "Game Over!"}
            </p>
            <button style={styles.button} onClick={handleStart}>
              Restart
            </button>
          </>
        )}

        {isStarted && (
          <>
            <div style={{ marginTop: 15, fontSize: 20 }}>
              Score: <b>{score}</b> | High Score: <b>{highScore}</b>
            </div>

            <div style={styles.board}>
              {board.map((rowArr, r) => (
                <div key={r} style={styles.row}>
                  {rowArr.map((cell, c) => {
                    let cellStyle = { ...styles.cell };
                    if (cell === 1) Object.assign(cellStyle, styles.wall);
                    else if (cell === 2) Object.assign(cellStyle, styles.dot);

                    const isPacman = pacmanPos.row === r && pacmanPos.col === c;
                    const ghostHere = ghosts.find((g) => g.row === r && g.col === c);

                    return (
                      <div key={c} style={cellStyle}>
                        {cell === 2 && <div style={styles.dotAfter} />}
                        {isPacman && <div style={styles.pacman}></div>}
                        {ghostHere && <div style={styles.ghost}></div>}
                      </div>
                    );
                  })}
                </div>
              ))}
            </div>
          </>
        )}
      </div>

      <p style={{ marginTop: 15, fontSize: 16, fontWeight: 600 }}>
        Use arrow keys to move Pacman.
      </p>

      <button
        style={styles.button}
        onClick={() => setShowLeaderboard((prev) => !prev)}
      >
        {showLeaderboard ? "Hide Leaderboard" : "Show Leaderboard"}
      </button>

      {message && (
        <p
          style={{
            color: gameOver ? "red" : "lime",
            fontWeight: "bold",
            marginTop: 10,
          }}
        >
          {message}
        </p>
      )}

      {showLeaderboard && <Leaderboard gameId={GAME_ID} />}

      <style>{`
        @keyframes pulseDot {
          0%, 100% {
            transform: translate(-50%, -50%) scale(1);
            opacity: 1;
          }
          50% {
            transform: translate(-50%, -50%) scale(1.3);
            opacity: 0.7;
          }
        }
        @keyframes chomp {
          from { clip-path: polygon(25% 25%, 100% 50%, 25% 75%, 50% 50%); }
          to { clip-path: polygon(0% 0%, 100% 0%, 100% 100%, 0% 100%); }
        }
        @keyframes floatGhost {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-6px); }
        }
      `}</style>
    </div>
  );
};

export default Pac5;
