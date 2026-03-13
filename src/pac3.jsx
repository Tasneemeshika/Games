import React, { useState, useEffect } from "react";

const BOARD_SIZE = 10;
const GAME_ID = 7; // Your Pacman game ID in the DB

const initialBoard = [
  [1,1,1,1,1,1,1,1,1,1],
  [1,2,0,2,1,0,2,0,2,1],
  [1,0,1,0,1,0,1,1,0,1],
  [1,2,1,2,0,0,2,1,0,1],
  [1,0,1,1,1,1,0,1,2,1],
  [1,0,0,0,2,0,0,1,0,1],
  [1,0,1,1,1,1,1,1,0,1],
  [1,0,0,2,0,0,2,0,2,1],
  [1,1,1,1,1,1,1,1,1,1],
  [1,1,1,1,1,1,1,1,1,1],
];

const DIRECTIONS = {
  ArrowUp: [-1, 0],
  ArrowDown: [1, 0],
  ArrowLeft: [0, -1],
  ArrowRight: [0, 1],
};

const totalFood = initialBoard.flat().filter((cell) => cell === 2).length;

const Pac3 = () => {
  const [board, setBoard] = useState(initialBoard);
  const [pacmanPos, setPacmanPos] = useState({ row: 1, col: 1 });
  const [ghosts, setGhosts] = useState([{ row: 7, col: 8 }]);
  const [score, setScore] = useState(0);
  const [highScore, setHighScore] = useState(0);
  const [gameOver, setGameOver] = useState(false);
  const [isStarted, setIsStarted] = useState(false);
  const [win, setWin] = useState(false);

  // Fetch high score from backend on game start
  useEffect(() => {
    if (!isStarted) return;

    fetch(`http://localhost:5000/games/${GAME_ID}/score`, {
      credentials: "include",
    })
      .then((res) => {
        if (!res.ok) throw new Error("Failed to fetch high score");
        return res.json();
      })
      .then((data) => {
        setHighScore(data.high_score || 0);
      })
      .catch((err) => {
        console.error(err);
        setHighScore(0);
      });
  }, [isStarted]);

  const updateHighScoreBackend = (newHighScore) => {
    fetch(`http://localhost:5000/games/${GAME_ID}/score`, {
      method: "POST",
      credentials: "include",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ high_score: newHighScore }),
    })
      .then((res) => {
        if (!res.ok) throw new Error("Failed to update high score");
        return res.json();
      })
      .then(() => {
        setHighScore(newHighScore);
      })
      .catch((err) => {
        console.error(err);
      });
  };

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
        const newBoard = board.map((rowArr, r) =>
          rowArr.map((cell, c) => (r === newRow && c === newCol ? 0 : cell))
        );
        setBoard(newBoard);
        const newScore = score + 1;
        setScore(newScore);

        // Update high score live
        if (newScore > highScore) {
          updateHighScoreBackend(newScore);
        }

        if (newScore === totalFood) {
          setWin(true);
          setIsStarted(false);
        }
      }
    }
  };

  useEffect(() => {
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  });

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
    }, 400);

    return () => clearInterval(interval);
  }, [board, isStarted, gameOver, win]);

  useEffect(() => {
    if (!isStarted || gameOver || win) return;

    // If Pacman collides with any ghost, game over
    for (const ghost of ghosts) {
      if (pacmanPos.row === ghost.row && pacmanPos.col === ghost.col) {
        setGameOver(true);
        setIsStarted(false);
        // Update high score if score > highScore
        if (score > highScore) {
          updateHighScoreBackend(score);
        }
        return;
      }
    }
  }, [ghosts, pacmanPos, isStarted, gameOver, win]);

  const handleStart = () => {
    setBoard(initialBoard.map((row) => [...row]));
    setPacmanPos({ row: 1, col: 1 });
    setGhosts([{ row: 7, col: 8 }]);
    setScore(0);
    setGameOver(false);
    setWin(false);
    setIsStarted(true);
  };

  return (
    <>
      <h1 className="game-title">Pacman Maze Game</h1>
      <p className="score-display">
        Score: {score} | High Score: {highScore}
      </p>

      {!isStarted && !win && !gameOver && (
        <button className="start-button" onClick={handleStart}>
          Start Game
        </button>
      )}

      {(gameOver) && (
        <>
          <p style={{ color: "red", fontWeight: "bold", fontSize: "20px" }}>
            Game Over!
          </p>
          <button className="start-button" onClick={handleStart}>
            Restart
          </button>
        </>
      )}

      {(win) && (
        <>
          <p style={{ color: "lime", fontWeight: "bold", fontSize: "20px" }}>
            You Win!
          </p>
          {/* Show button to go to next level ONLY if highScore equals totalFood */}
          {highScore === totalFood && (
            <button
              className="start-button"
              onClick={() => window.location.href = "/pac"}
            >
              Next Level
            </button>
          )}
          <button className="start-button" onClick={handleStart}>
            Restart
          </button>
        </>
      )}

      {isStarted && (
        <div className="board">
          {board.map((rowArr, r) => (
            <div key={r} className="row">
              {rowArr.map((cell, c) => {
                let className = "cell ";
                if (cell === 1) className += "wall";
                else if (cell === 2) className += "dot";

                const isPacman = pacmanPos.row === r && pacmanPos.col === c;
                const ghostHere = ghosts.find((g) => g.row === r && g.col === c);

                return (
                  <div key={c} className={className}>
                    {isPacman && <div className="pacman"></div>}
                    {ghostHere && <div className="ghost"></div>}
                  </div>
                );
              })}
            </div>
          ))}
        </div>
      )}

      <p className="instruction">Use arrow keys to move Pacman.</p>

      <style>{`
        body, html {
          margin: 0;
          padding: 0;
          background-color: #10315c;
          font-family: sans-serif;
          text-align: center;
        }
        .game-title {
          color: white;
          margin-top: 20px;
          font-size: 35px;
          font-family: cursive;
        }
        .score-display {
          color: white;
          font-size: 18px;
        }
        .instruction {
          color: white;
        }
        .start-button {
          background-color: yellow;
          color: black;
          font-size: 18px;
          padding: 10px 20px;
          border: none;
          border-radius: 10px;
          cursor: pointer;
          margin: 20px 10px;
        }
        .board {
          display: inline-block;
          border: 3px solid #333;
          background-color: black;
        }
        .row {
          display: flex;
        }
        .cell {
          width: 50px;
          height: 50px;
          border: 1px solid #222;
          box-sizing: border-box;
          position: relative;
        }
        .wall {
          background-color: #c0d1ea;
        }
        .dot {
          background-color: black;
        }
        .dot::after {
          content: '';
          position: absolute;
          top: 50%;
          left: 50%;
          width: 8px;
          height: 8px;
          background: white;
          border-radius: 50%;
          transform: translate(-50%, -50%);
        }
        .pacman {
          width: 28px;
          height: 28px;
          background: yellow;
          border-radius: 50%;
          position: absolute;
          top: 1px;
          left: 1px;
          clip-path: polygon(25% 25%, 100% 50%, 25% 75%, 50% 50%);
          animation: chomp 0.5s infinite alternate;
        }
        @keyframes chomp {
          from { clip-path: polygon(25% 25%, 100% 50%, 25% 75%, 50% 50%); }
          to { clip-path: polygon(0% 0%, 100% 0%, 100% 100%, 0% 100%); }
        }
        .ghost {
          width: 28px;
          height: 28px;
          background: red;
          border-radius: 50% 50% 0 0;
          position: absolute;
          top: 1px;
          left: 1px;
        }
      `}</style>
    </>
  );
};

export default Pac3;
