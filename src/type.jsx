import React, { useState, useEffect, useRef } from 'react';

const passage = `In a world where life never slows down, taking a moment to breathe can make all the difference.
The sun rises each day, bringing new chances and choices.
Success is not just about speed, but about direction.
Stay focused, stay kind, and trust the journey you’re on`;

const Type = () => {
  const [input, setInput] = useState('');
  const [timeLeft, setTimeLeft] = useState(30);
  const [isRunning, setIsRunning] = useState(false);
  const [hasStarted, setHasStarted] = useState(false);
  const [wordCount, setWordCount] = useState(0);
  const [charSpeed, setCharSpeed] = useState(0);
  const [highSpeed, setHighSpeed] = useState(0);

  const inputRef = useRef(null);

  // Fetch the highest speed from backend on mount for typing game (id=2)
  useEffect(() => {
    fetch('/games/2/score', { credentials: 'include' })
      .then(res => res.json())
      .then(data => {
        if (data && data.high_score !== undefined) {
          setHighSpeed(data.high_score);
        }
      })
      .catch(err => console.error('Failed to fetch high speed:', err));
  }, []);

  useEffect(() => {
    if (!isRunning) return;

    if (timeLeft > 0) {
      const timer = setTimeout(() => setTimeLeft(prev => prev - 1), 1000);
      return () => clearTimeout(timer);
    } else {
      setIsRunning(false);
      calculateResults();
    }
  }, [timeLeft, isRunning]);

  const calculateResults = () => {
    const typedWords = input.trim().split(/\s+/);
    const originalWords = passage.trim().split(/\s+/);
    let correct = 0;
    for (let i = 0; i < typedWords.length; i++) {
      if (typedWords[i] === originalWords[i]) {
        correct++;
      }
    }
    setWordCount(correct);

    const speed = (input.trim().length / 30).toFixed(2);
    const numericSpeed = parseFloat(speed);
    setCharSpeed(numericSpeed);

    if (numericSpeed > highSpeed) {
      setHighSpeed(numericSpeed);
      saveHighSpeed(numericSpeed); // Save new high speed to backend
    }
  };

  const saveHighSpeed = async (speed) => {
    try {
      await fetch('/games/2/score', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
        body: JSON.stringify({ high_score: speed }),
      });
    } catch (err) {
      console.error('Failed to save high speed:', err);
    }
  };

  const handleStart = () => {
    setInput('');
    setTimeLeft(30);
    setWordCount(0);
    setCharSpeed(0);
    setIsRunning(true);
    setHasStarted(true);
    setTimeout(() => inputRef.current?.focus(), 100);
  };

  const handleChange = (e) => {
    if (!isRunning) return;
    setInput(e.target.value);
  };

  const handleRestart = () => {
    setInput('');
    setTimeLeft(30);
    setIsRunning(false);
    setHasStarted(false);
    setWordCount(0);
    setCharSpeed(0);
  };

  const styles = {
    container: {
      backgroundColor: '#0c0623ff',
      minHeight: '100vh',
      color: '#fff',
      fontFamily: 'cursive',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '20px',
      margin: '-40px',
    },
    container1: {
      fontSize: '40px',
      fontFamily: 'cursive',
      marginTop: '-40px',
    },
    passage: {
      fontSize: '18px',
      marginBottom: '20px',
      maxWidth: '600px',
      lineHeight: 1.6,
      textAlign: 'center',
    },
    input: {
      fontSize: '16px',
      padding: '10px',
      width: '100%',
      maxWidth: '600px',
      borderRadius: '5px',
      border: 'none',
      marginBottom: '20px',
    },
    stats: {
      marginTop: '20px',
      fontSize: '16px',
    },
    button: {
      marginTop: '20px',
      padding: '10px 20px',
      fontSize: '16px',
      backgroundColor: '#ffc107',
      border: 'none',
      borderRadius: '5px',
      cursor: 'pointer',
    }
  };

  return (
    <div style={styles.container}>
      <h1 style={styles.container1}>Typing Speed Test</h1>

      <div style={styles.passage}>{passage}</div>

      <textarea
        ref={inputRef}
        value={input}
        onChange={handleChange}
        style={styles.input}
        placeholder="Start typing here..."
        disabled={!isRunning}
        rows={5}
      />

      <div>⏱️ Time Left: {timeLeft}s</div>

      {!hasStarted && (
        <button style={styles.button} onClick={handleStart}>Start</button>
      )}

      {!isRunning && hasStarted && (
        <div style={styles.stats}>
          <p>✅ Correct Words Typed: {wordCount}</p>
          <p>⚡ Typing Speed: {charSpeed} characters per second</p>
          <p>🏆 Highest Speed: {highSpeed} characters per second</p>
          <button style={styles.button} onClick={handleRestart}>Restart</button>
        </div>
      )}
    </div>
  );
};

export default Type;
