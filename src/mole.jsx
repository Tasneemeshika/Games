import React, { useEffect, useState, useRef } from 'react';
import rock from './assets/snake1.jpg';
import paper from './assets/mole2.jpg';
import scissor from './assets/mole1.jpg';

const API_URL = "http://localhost:5000"; // Change if your backend URL is different
const GAME_ID = 3; // Wack A Mole game ID from your backend

const moleImages = [rock, paper, scissor];

// Leaderboard component fetches and displays leaderboard entries
const Leaderboard = ({ gameId }) => {
  const [leaderboard, setLeaderboard] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(`${API_URL}/games/${gameId}/leaderboard`)
      .then((res) => {
        if (!res.ok) throw new Error('Failed to fetch leaderboard');
        return res.json();
      })
      .then((data) => {
        setLeaderboard(data);
        setLoading(false);
      })
      .catch((err) => {
        console.error('Error fetching leaderboard:', err);
        setLoading(false);
      });
  }, [gameId]);

  if (loading) return <p style={{ color: 'white' }}>Loading leaderboard...</p>;
  if (leaderboard.length === 0)
    return <p style={{ color: 'white' }}>No leaderboard data available.</p>;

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
};

const Mole = () => {
  const [tiles, setTiles] = useState(Array(9).fill(null));
  const [score, setScore] = useState(0);
  const [highScore, setHighScore] = useState(0);
  const [message, setMessage] = useState("");
  const [gameRunning, setGameRunning] = useState(false);
  const [gameOver, setGameOver] = useState(false);
  const [showLeaderboard, setShowLeaderboard] = useState(false);

  const moleIndex = useRef(null);
  const gameInterval = useRef(null);

  // Fetch high score once on mount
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

  // Save high score to backend
  const saveScore = (finalScore) => {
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
  };

  // Start the game
  const startGame = () => {
    setGameRunning(true);
    setScore(0);
    setGameOver(false);
    setMessage("");
    gameInterval.current = setInterval(() => {
      const newTiles = Array(9).fill(null);
      const randomIndex = Math.floor(Math.random() * 9);
      const randomMole = moleImages[Math.floor(Math.random() * moleImages.length)];
      newTiles[randomIndex] = randomMole;
      moleIndex.current = { index: randomIndex, image: randomMole };
      setTiles(newTiles);
    }, 800);
  };

  // Stop the game and clear state
  const stopGame = () => {
    clearInterval(gameInterval.current);
    setTiles(Array(9).fill(null));
    setGameRunning(false);
  };

  // Cleanup interval on unmount
  useEffect(() => {
    return () => stopGame();
  }, []);

  // Handle clicking on a tile
  const handleTileClick = (index) => {
    if (!gameRunning) return;

    if (moleIndex.current?.index === index) {
      if (moleIndex.current.image === rock) {
        // Snake hit, game over
        stopGame();
        saveScore(score);
        setGameOver(true);
      } else {
        // Hit mole or paper - increment score
        const newScore = score + 1;
        setScore(newScore);
        if (newScore > highScore) {
          saveScore(newScore); // Save new high score to backend
        }
        setTiles(Array(9).fill(null));
      }
    }
  };

  return (
    <div style={styles.body}>
      <style>
        {`
          .board {
            display: grid;
            grid-template-columns: repeat(3, 100px);
            gap: 10px;
            justify-content: center;
            margin-top: 30px;
          }
          .tile {
            width: 100px;
            height: 100px;
            background-color: #ffffff90;
            border-radius: 10px;
            display: flex;
            align-items: center;
            justify-content: center;
            cursor: pointer;
            transition: background-color 0.2s ease;
            overflow: hidden;
          }
          .tile:hover {
            background-color: #eeeeee;
          }
          .mole-image {
            width: 80px;
            height: 80px;
            object-fit: contain;
            pointer-events: none;
          }
          .btn {
            margin: 10px;
            padding: 10px 20px;
            background-color: #ffd700;
            border: none;
            border-radius: 8px;
            font-weight: bold;
            font-family: sans-serif;
            cursor: pointer;
            font-size: 16px;
          }
          .game-over {
            margin-top: 20px;
            font-size: 24px;
            color: #ffeb3b;
            font-weight: bold;
          }
        `}
      </style>

      <h1 style={{ color: 'white' }}>Whac-A-Mole</h1>
      <div style={styles.scoreContainer}>
        <span>Score: {score}</span>
        <br />
        <span>High Score: {highScore}</span>
        <br />
        {message && <div style={{ color: "yellow", marginTop: "10px" }}>{message}</div>}
      </div>

      <div className="board">
        {tiles.map((tile, index) => (
          <div
            key={index}
            className="tile"
            onClick={() => handleTileClick(index)}
          >
            {tile && <img src={tile} alt="mole" className="mole-image" />}
          </div>
        ))}
      </div>

      {!gameRunning ? (
        <button className="btn" onClick={startGame}>
          Start Game
        </button>
      ) : (
        <button className="btn" onClick={stopGame}>
          Stop Game
        </button>
      )}

      {gameOver && <div className="game-over">Game Over! A snake found You</div>}

      <button
        className="btn"
        onClick={() => setShowLeaderboard((prev) => !prev)}
        style={{ marginTop: 20 }}
      >
        {showLeaderboard ? "Hide Leaderboard" : "Show Leaderboard"}
      </button>

      {showLeaderboard && <Leaderboard gameId={GAME_ID} />}
    </div>
  );
};

const styles = {
  body: {
    fontFamily: 'cursive',
    fontSize: '30px',
    textAlign: 'center',
    padding: '30px',
    backgroundColor: '#092540ff',
    minHeight: '100vh',
    margin: '-40px',
  },
  scoreContainer: {
    fontSize: '20px',
    margin: '15px',
    color: 'white',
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

export default Mole;
