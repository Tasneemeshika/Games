import React, { useEffect, useState } from 'react';
import rockImg from './assets/rock.jpg';
import paperImg from './assets/paper.jpg';
import scissorsImg from './assets/scissor.jpg';

const GAME_ID = 6;
const API_URL = 'http://localhost:5000';

function Rockpaperscissor() {
  const [userScore, setUserScore] = useState(0);
  const [compScore, setCompScore] = useState(0);
  const [highScore, setHighScore] = useState(0);
  const [msg, setMsg] = useState('Play Your Move');
  const [bgColor, setBgColor] = useState('#1e1e1e');
  const [compChoice, setCompChoice] = useState(null);
  const [gameHistory, setGameHistory] = useState([]);
  const [leaderboard, setLeaderboard] = useState([]);

  const styles = {
    body: {
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      minHeight: '100vh',
      backgroundColor: 'rgba(14, 3, 43, 1)',
      color: 'white',
      fontFamily: 'sans-serif',
      textAlign: 'center',
      padding: '2rem',
      margin: '-20px',
    },
    choices: {
      display: 'flex',
      justifyContent: 'center',
      gap: '3rem',
      marginTop: '2rem',
    },
    choice: {
      height: '165px',
      width: '165px',
      borderRadius: '50%',
      display: 'flex',
      justifyContent: 'center',
      alignItems: 'center',
      cursor: 'pointer',
    },
    img: {
      height: '150px',
      width: '150px',
      borderRadius: '50%',
      objectFit: 'cover',
      transition: 'all 0.3s',
    },
    scoreboard: {
      display: 'flex',
      justifyContent: 'center',
      gap: '5rem',
      fontSize: '2rem',
      marginTop: '2rem',
    },
    scoreValue: {
      fontSize: '4rem',
    },
    msg: {
      fontSize: '2rem',
      padding: '1rem',
      borderRadius: '1rem',
      marginTop: '2rem',
      backgroundColor: bgColor,
      display: 'inline-block',
    },
    containers: {
      display: 'flex',
      gap: '20px',
      marginTop: '2rem',
      flexWrap: 'wrap',
      justifyContent: 'center',
    },
    box: {
      backgroundColor: '#222',
      padding: '1rem',
      borderRadius: '10px',
      width: '200px',
      textAlign: 'center',
      fontSize: '1.5rem',
      border: '2px solid #4CAF50',
    },
    highscore: {
      fontSize: '3rem',
      color: '#d9a509',
    },
    totalscore: {
      fontSize: '3rem',
      color: '#00BCD4',
    },
    resetBtn: {
      marginTop: '20px',
      padding: '10px 20px',
      backgroundColor: '#081b31',
      color: 'white',
      border: 'none',
      borderRadius: '10px',
      fontSize: '1.2rem',
      cursor: 'pointer',
    },
    compChoiceDisplay: {
      marginTop: '1rem',
      fontSize: '1.5rem',
      color: '#ccc',
    },
    historyBox: {
      marginTop: '2rem',
      backgroundColor: '#222',
      padding: '1rem',
      borderRadius: '10px',
      width: '300px',
      textAlign: 'left',
      color: '#ccc',
    },
    leaderboard: {
      marginTop: '2rem',
      backgroundColor: '#111',
      padding: '1rem',
      borderRadius: '10px',
      width: '300px',
      textAlign: 'left',
      color: '#fff',
    },
    leaderboardTitle: {
      fontSize: '1.5rem',
      marginBottom: '10px',
      borderBottom: '1px solid #444',
      paddingBottom: '5px',
    },
    leaderboardItem: {
      fontSize: '1.2rem',
      margin: '5px 0',
    },
  };

  const choices = [
    { id: 'rock', image: rockImg },
    { id: 'paper', image: paperImg },
    { id: 'scissors', image: scissorsImg },
  ];

  useEffect(() => {
    const fetchHighScore = async () => {
      try {
        const res = await fetch(`${API_URL}/games/${GAME_ID}/score`, {
          credentials: 'include',
        });
        if (!res.ok) throw new Error('Failed to fetch high score');
        const data = await res.json();
        setHighScore(data.high_score || 0);
      } catch (err) {
        console.error('Error fetching high score:', err);
      }
    };

    const fetchLeaderboard = async () => {
      try {
        const res = await fetch(`${API_URL}/games/${GAME_ID}/leaderboard`);
        if (!res.ok) throw new Error('Failed to fetch leaderboard');
        const data = await res.json();
        setLeaderboard(data || []);
      } catch (err) {
        console.error('Error fetching leaderboard:', err);
      }
    };

    fetchHighScore();
    fetchLeaderboard();
  }, []);

  const genCompChoice = () => {
    const options = ['rock', 'paper', 'scissors'];
    const rand = Math.floor(Math.random() * 3);
    return options[rand];
  };

  const playGame = async (userChoice) => {
    const comp = genCompChoice();
    setCompChoice(comp);

    if (userChoice === comp) {
      setMsg('Draw! Try again.');
      setBgColor('#444');
      setGameHistory(prev => [`Draw (${userChoice} vs ${comp})`, ...prev.slice(0, 4)]);
      return;
    }

    const win =
      (userChoice === 'rock' && comp === 'scissors') ||
      (userChoice === 'paper' && comp === 'rock') ||
      (userChoice === 'scissors' && comp === 'paper');

    if (win) {
      const newUserScore = userScore + 1;
      setUserScore(newUserScore);
      setMsg(`You Win! ${userChoice} beats ${comp}`);
      setBgColor('green');
      setGameHistory(prev => [`Win (${userChoice} vs ${comp})`, ...prev.slice(0, 4)]);

      if (newUserScore > highScore) {
        setHighScore(newUserScore);
        try {
          await fetch(`${API_URL}/games/${GAME_ID}/score`, {
            method: 'POST',
            credentials: 'include',
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({ high_score: newUserScore }),
          });
        } catch (err) {
          console.error('Error updating high score:', err);
        }
      }
    } else {
      const newCompScore = compScore + 1;
      setCompScore(newCompScore);
      setMsg(`You Lose! ${comp} beats ${userChoice}`);
      setBgColor('red');
      setGameHistory(prev => [`Lose (${userChoice} vs ${comp})`, ...prev.slice(0, 4)]);
    }
  };

  const resetGame = async () => {
    setUserScore(0);
    setCompScore(0);
    setMsg('Play Your Move');
    setBgColor('#1e1e1e');
    setCompChoice(null);
    setGameHistory([]);

    try {
      await fetch(`${API_URL}/games/${GAME_ID}/score`, {
        method: 'POST',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ high_score: 0 }),
      });
      setHighScore(0);
    } catch (err) {
      console.error('Error resetting high score:', err);
    }
  };

  return (
    <div style={styles.body}>
      <div style={styles.choices}>
        {choices.map((choice) => (
          <div
            key={choice.id}
            style={styles.choice}
            onClick={() => playGame(choice.id)}
            onMouseEnter={(e) => {
              e.currentTarget.firstChild.style.height = '180px';
              e.currentTarget.firstChild.style.width = '180px';
              e.currentTarget.firstChild.style.border = '5px solid #fff';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.firstChild.style.height = '150px';
              e.currentTarget.firstChild.style.width = '150px';
              e.currentTarget.firstChild.style.border = 'none';
            }}
          >
            <img src={choice.image} alt={choice.id} style={styles.img} />
          </div>
        ))}
      </div>

      <div style={styles.scoreboard}>
        <div>
          <p style={{ ...styles.scoreValue, color: '#4CAF50' }}>{userScore}</p>
          <p>You</p>
        </div>
        <div>
          <p style={{ ...styles.scoreValue, color: '#F44336' }}>{compScore}</p>
          <p>Comp</p>
        </div>
      </div>

      <div>
        <p style={styles.msg}>{msg}</p>
        {compChoice && (
          <p style={styles.compChoiceDisplay}>Computer chose: <strong>{compChoice}</strong></p>
        )}
      </div>

      <div style={styles.containers}>
        <div style={styles.box}>
          <p>High Score</p>
          <p style={styles.highscore}>{highScore}</p>
        </div>
        <div style={styles.box}>
          <p>Your Score</p>
          <p style={styles.totalscore}>{userScore}</p>
        </div>
      </div>

      <div>
        <button style={styles.resetBtn} onClick={resetGame}>Reset Game</button>
      </div>

      {gameHistory.length > 0 && (
        <div style={styles.historyBox}>
          <h3>Recent Results:</h3>
          <ul>
            {gameHistory.map((result, index) => (
              <li key={index}>• {result}</li>
            ))}
          </ul>
        </div>
      )}

      {leaderboard.length > 0 && (
        <div style={styles.leaderboard}>
          <div style={styles.leaderboardTitle}>Leaderboard</div>
          {leaderboard.map((player, idx) => (
            <div key={idx} style={styles.leaderboardItem}>
              {idx + 1}. {player.username} — {player.high_score}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default Rockpaperscissor;
