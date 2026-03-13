import React, { useState, useEffect, useRef } from 'react';

const passage = `Zahir Rayhan was a renowned Bangladeshi writer, journalist, and filmmaker, celebrated for his deep commitment to truth and justice. Born on August 19, 1935, in Feni, he played a significant role in the cultural and political awakening of Bangladesh. As a writer, he is best known for his novel Arek Phalgun, which captures the spirit of the 1952 Language Movement. As a filmmaker, his documentary Stop Genocide boldly exposed the brutalities of the Pakistan Army during the 1971 Liberation War. Rayhan was deeply influenced by democratic ideals and used his pen and camera as tools of resistance. He also edited several progressive newspapers, raising awareness against oppression. Tragically, he went missing on January 30, 1972, while searching for his brother Shahidullah Kaiser, who had been abducted by the Pakistani forces. Zahir Rayhan’s legacy lives on as a symbol of courage, intellect, and patriotism in Bangladesh. His works continue to inspire generations in the fight for truth and freedom.`;

const Type2 = () => {
  const [input, setInput] = useState('');
  const [timeLeft, setTimeLeft] = useState(60); // updated to 60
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

    const speed = (input.trim().length / 60).toFixed(2); // updated from 30 to 60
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
    setTimeLeft(60); // updated from 30 to 60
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
    setTimeLeft(60); // updated from 30 to 60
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
      maxWidth: '1100px',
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

export default Type2;
