import React, { useState, useEffect } from "react";
import Confetti from "react-confetti";

const styles = {
  main: {
    textAlign: "center",
    minHeight: "100vh",
    paddingTop: "2rem",
    background: '#051a2cff',
    backgroundSize: "cover",
    margin: '-40px',
    color: 'white',
    fontFamily: 'sans-serif',
  },

  container: {
    height: "70vh",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
  },

  game: {
    height: "60vmin",
    width: "60vmin",
    display: "flex",
    flexWrap: "wrap",
    gap: "1.5vmin",
  },

  box: {
    height: "18vmin",
    width: "18vmin",
    borderRadius: "1rem",
    fontSize: "8vmin",
    background: "white",
    border: "none",
    cursor: "pointer",
    transition: "0.3s",
  },

  button: {
    padding: "1rem",
    fontSize: "1.25rem",
    background: "url('blue.jpg')",
    color: "#fff",
    borderRadius: "1rem",
    border: "none",
    margin: "10px",
    cursor: "pointer",
  },

  msg: {
    color: "#ffffc7",
    fontSize: "8vmin",
  },

  msgContainer: {
    height: "100vmin",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    flexDirection: "column",
    gap: "4rem",
  },

  turn: {
    fontSize: "2rem",
    marginBottom: "1rem",
    color: "lightgreen",
  },

  score: {
    fontSize: "1.5rem",
    color: "white",
    marginBottom: "1rem",
  },
};

const TicTacToe = () => {
  const [boxes, setBoxes] = useState(Array(9).fill(""));
  const [turnO, setTurnO] = useState(Math.random() < 0.5);
  const [winner, setWinner] = useState("");
  const [gameOver, setGameOver] = useState(false);
  const [score, setScore] = useState({ X: 0, O: 0 });

  const winPatterns = [
    [0, 1, 2], [0, 3, 6], [0, 4, 8], [1, 4, 7],
    [2, 5, 8], [2, 4, 6], [3, 4, 5], [6, 7, 8],
  ];

  const checkWinner = (newBoxes) => {
    for (let pattern of winPatterns) {
      const [a, b, c] = pattern;
      if (
        newBoxes[a] &&
        newBoxes[a] === newBoxes[b] &&
        newBoxes[a] === newBoxes[c]
      ) {
        setWinner(newBoxes[a]);
        setGameOver(true);
        setScore((prev) => ({
          ...prev,
          [newBoxes[a]]: prev[newBoxes[a]] + 1,
        }));
        return;
      }
    }

    // Draw detection
    if (newBoxes.every((box) => box !== "")) {
      setWinner("Draw");
      setGameOver(true);
    }
  };

  const handleClick = (index) => {
    if (boxes[index] !== "" || gameOver) return;
    const newBoxes = [...boxes];
    newBoxes[index] = turnO ? "O" : "X";
    setBoxes(newBoxes);
    setTurnO(!turnO);
    checkWinner(newBoxes);
  };

  const resetGame = () => {
    setBoxes(Array(9).fill(""));
    setTurnO(Math.random() < 0.5); // random starter
    setWinner("");
    setGameOver(false);
  };

  return (
    <div style={styles.main}>
      {gameOver && winner !== "Draw" && <Confetti />}
      <div style={styles.turn}>
        {!gameOver && `Turn: ${turnO ? "O " : "X "}`}
      </div>

      <div style={styles.score}>
        O: {score.O} |  X: {score.X}
      </div>

      {gameOver ? (
        <div style={styles.msgContainer}>
          <p style={styles.msg}>
            {winner === "Draw"
              ? "It's a Draw!"
              : `🎉 Congratulations! Winner is ${winner}`}
          </p>
          <button style={{ ...styles.button, backgroundColor: "green" }} onClick={resetGame}>
            New Game
          </button>
        </div>
      ) : (
        <main>
          <div style={styles.container}>
            <div style={styles.game}>
              {boxes.map((val, index) => (
                <button
                  key={index}
                  onClick={() => handleClick(index)}
                  style={{
                    ...styles.box,
                    color: val === "O" ? "green" : "red",
                  }}
                  onMouseEnter={(e) => (e.target.style.background = "black")}
                  onMouseLeave={(e) => (e.target.style.background = "white")}
                >
                  {val}
                </button>
              ))}
            </div>
          </div>
          <button
            style={{ ...styles.button, backgroundColor: "red" }}
            onClick={resetGame}
          >
            Reset the Game
          </button>
        </main>
      )}
    </div>
  );
};

export default TicTacToe;
