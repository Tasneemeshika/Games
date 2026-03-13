import React, { useState, useEffect } from 'react';

const GRID_SIZE = 20;
const CELL_SIZE = 20;
const INITIAL_SNAKE = [{ x: 10, y: 10 }];
const INITIAL_FOOD = { x: 15, y: 15 };
const INITIAL_DIRECTION = 'RIGHT';

const API_URL = 'http://localhost:5000';
const SNAKE_GAME_ID = 5;

const Snake = () => {
  const [snake, setSnake] = useState(INITIAL_SNAKE);
  const [food, setFood] = useState(INITIAL_FOOD);
  const [direction, setDirection] = useState(INITIAL_DIRECTION);
  const [gameOver, setGameOver] = useState(false);
  const [gameRunning, setGameRunning] = useState(false);
  const [score, setScore] = useState(0);
  const [highScore, setHighScore] = useState(0);
  const [leaderboard, setLeaderboard] = useState([]);
  const [showLeaderboard, setShowLeaderboard] = useState(false);

  const styles = {
    gameContainer: {
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      fontFamily: 'Arial, sans-serif',
      padding: '2rem',
      backgroundColor: '#13052fff',
      minHeight: '100vh',
      width: '100%',
      margin: '-40px',
    },
    gameBoard: {
      width: GRID_SIZE * CELL_SIZE,
      height: GRID_SIZE * CELL_SIZE,
      border: '2px solid white',
      position: 'fixed',
      backgroundColor: '#000',
      marginTop: '220px',
    },
    snakeSegment: {
      position: 'absolute',
      width: CELL_SIZE,
      height: CELL_SIZE,
      backgroundColor: 'limegreen',
    },
    food: {
      position: 'absolute',
      width: CELL_SIZE,
      height: CELL_SIZE,
      backgroundColor: 'crimson',
      borderRadius: '50%',
    },
    gameOver: {
      position: 'absolute',
      top: '50%',
      left: '50%',
      transform: 'translate(-50%, -50%)',
      fontSize: '24px',
      color: 'yellow',
      textAlign: 'center',
      zIndex: 1,
    },
    score: {
      fontSize: '40px',
      fontFamily: 'cursive',
      margin: '10px 0',
      color: '#fff',
      marginTop: '80px',
      marginBottom: '10px',
      position: 'fixed',
    },
    highScore: {
      fontSize: '20px',
      color: '#ffcc00',
      marginBottom: '20px',
      marginTop: '30px',
      position: 'fixed',
    },
    button: {
      padding: '10px 20px',
      fontSize: '16px',
      cursor: 'pointer',
      marginTop: '150px',
      backgroundColor: '#fff',
      border: '1px solid #333',
      borderRadius: '5px',
      position: 'fixed',
    },
    leaderboard: {
      marginTop: '130px',
      marginLeft: '-1100px',
      backgroundColor: '#222',
      color: '#fff',
      padding: '10px',
      borderRadius: '8px',
      width: '250px',
    },
    leaderboardTitle: {
      fontSize: '18px',
      marginBottom: '10px',
      textAlign: 'center',
      color: '#ffcc00',
    },
    leaderboardItem: {
      display: 'flex',
      justifyContent: 'space-between',
      padding: '4px 0',
      borderBottom: '1px solid #444',
    },
    toggleButton: {
      position: 'absolute',
      top: '50px',
      left: '60px',
      backgroundColor: '#ffcc00',
      color: '#000',
      padding: '8px 12px',
      border: 'none',
      borderRadius: '5px',
      cursor: 'pointer',
    },
  };

  // Fetch user's high score
  useEffect(() => {
    const fetchHighScore = async () => {
      try {
        const res = await fetch(`${API_URL}/games/${SNAKE_GAME_ID}/score`, {
          method: 'GET',
          credentials: 'include',
        });
        const data = await res.json();
        setHighScore(data.high_score || 0);
      } catch (error) {
        console.error('Failed to fetch high score:', error);
      }
    };
    fetchHighScore();
  }, []);

  // Fetch leaderboard
  const fetchLeaderboard = async () => {
    try {
      const res = await fetch(`${API_URL}/games/${SNAKE_GAME_ID}/leaderboard`, {
        method: 'GET',
        credentials: 'include',
      });
      const data = await res.json();
      setLeaderboard(data || []);
    } catch (error) {
      console.error('Failed to fetch leaderboard:', error);
    }
  };

  // Toggle leaderboard visibility
  const toggleLeaderboard = () => {
    if (!showLeaderboard) {
      fetchLeaderboard();
    }
    setShowLeaderboard(prev => !prev);
  };

  // Update high score on server
  const updateHighScoreOnServer = async (newHighScore) => {
    try {
      await fetch(`${API_URL}/games/${SNAKE_GAME_ID}/score`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ high_score: newHighScore }),
      });
      fetchLeaderboard();
    } catch (error) {
      console.error('Failed to update high score:', error);
    }
  };

  const getRandomFood = () => {
    let newFood;
    do {
      newFood = {
        x: Math.floor(Math.random() * GRID_SIZE),
        y: Math.floor(Math.random() * GRID_SIZE),
      };
    } while (snake.some(segment => segment.x === newFood.x && segment.y === newFood.y));
    return newFood;
  };

  const moveSnake = () => {
    setSnake(prevSnake => {
      const newSnake = [...prevSnake];
      const head = { ...newSnake[0] };

      switch (direction) {
        case 'UP': head.y -= 1; break;
        case 'DOWN': head.y += 1; break;
        case 'LEFT': head.x -= 1; break;
        case 'RIGHT': head.x += 1; break;
        default: break;
      }

      if (
        head.x < 0 || head.x >= GRID_SIZE ||
        head.y < 0 || head.y >= GRID_SIZE ||
        newSnake.some(segment => segment.x === head.x && segment.y === head.y)
      ) {
        setGameOver(true);
        setGameRunning(false);
        if (score > highScore) {
          setHighScore(score);
          updateHighScoreOnServer(score);
        }
        return prevSnake;
      }

      newSnake.unshift(head);

      if (head.x === food.x && head.y === food.y) {
        setScore(prev => prev + 1);
        setFood(getRandomFood());
      } else {
        newSnake.pop();
      }

      return newSnake;
    });
  };

  useEffect(() => {
    if (!gameRunning) return;
    const interval = setInterval(() => {
      if (!gameOver) moveSnake();
    }, 150);
    return () => clearInterval(interval);
  }, [direction, gameRunning, gameOver]);

  useEffect(() => {
    const handleKeyDown = (e) => {
      switch (e.key) {
        case 'ArrowUp': if (direction !== 'DOWN') setDirection('UP'); break;
        case 'ArrowDown': if (direction !== 'UP') setDirection('DOWN'); break;
        case 'ArrowLeft': if (direction !== 'RIGHT') setDirection('LEFT'); break;
        case 'ArrowRight': if (direction !== 'LEFT') setDirection('RIGHT'); break;
        default: break;
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [direction]);

  const startGame = () => {
    setSnake(INITIAL_SNAKE);
    setFood(getRandomFood());
    setDirection(INITIAL_DIRECTION);
    setGameOver(false);
    setScore(0);
    setGameRunning(true);
  };

  const resetGame = () => {
    startGame();
  };

  return (
    <div style={styles.gameContainer}>
      <button style={styles.toggleButton} onClick={toggleLeaderboard}>
        {showLeaderboard ? 'Hide Leaderboard' : 'Show Leaderboard'}
      </button>

      <h2 style={styles.score}>Score: {score}</h2>
      <div style={styles.highScore}>High Score: {highScore}</div>

      {!gameRunning && !gameOver && (
        <button style={styles.button} onClick={startGame}>
          Start Game
        </button>
      )}

      <div style={styles.gameBoard}>
        {snake.map((segment, idx) => (
          <div
            key={idx}
            style={{
              ...styles.snakeSegment,
              left: `${segment.x * CELL_SIZE}px`,
              top: `${segment.y * CELL_SIZE}px`,
            }}
          />
        ))}
        <div
          style={{
            ...styles.food,
            left: `${food.x * CELL_SIZE}px`,
            top: `${food.y * CELL_SIZE}px`,
          }}
        />
        {gameOver && (
          <div style={styles.gameOver}>
            <div>Game Over!</div>
            <button style={styles.button} onClick={resetGame}>
              Restart
            </button>
          </div>
        )}
      </div>

      {showLeaderboard && (
        <div style={styles.leaderboard}>
          <div style={styles.leaderboardTitle}>Leaderboard</div>
          {leaderboard.length > 0 ? (
            leaderboard.map((player, idx) => (
              <div key={idx} style={styles.leaderboardItem}>
                <span>{player.username}</span>
                <span>{player.high_score}</span>
              </div>
            ))
          ) : (
            <div>No leaderboard data available</div>
          )}
        </div>
      )}
    </div>
  );
};

export default Snake;
