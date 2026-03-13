import React, { useState, useEffect, useRef } from 'react';

const passage = `Education is the cornerstone of modern society, serving as the foundation for personal growth, economic development, and social progress. In today’s rapidly evolving world, education is more crucial than ever, empowering individuals with the knowledge and skills necessary to navigate complex challenges and seize opportunities. It cultivates critical thinking, creativity, and problem-solving abilities, which are essential for innovation and adaptation in a constantly changing global landscape. Beyond the acquisition of facts and figures, education promotes values such as tolerance, empathy, and civic responsibility, fostering more inclusive and harmonious communities. Access to quality education can break the cycle of poverty by opening doors to better job prospects and improved living standards, thereby reducing social inequalities. Moreover, education fuels economic growth by creating a skilled workforce that can compete in the global marketplace and drive technological advancement. In addition to its economic benefits, education plays a vital role in promoting health and well-being, as it equips people with the understanding necessary to make informed decisions about nutrition, hygiene, and disease prevention. Education also supports environmental awareness, encouraging sustainable practices that protect the planet for future generations. Despite its undeniable importance, many regions around the world still face significant barriers to education, including poverty, gender discrimination, and political instability. Addressing these challenges requires concerted efforts from governments, communities, and international organizations to ensure that education is inclusive, equitable, and of high quality for all individuals. As society continues to confront issues such as climate change, technological disruption, and social unrest, the role of education becomes even more pivotal in preparing citizens to engage thoughtfully and responsibly. Ultimately, education is not merely a means to economic success but a fundamental human right that enriches lives and strengthens societies. By investing in education and ensuring its accessibility, we lay the groundwork for a more just, prosperous, and sustainable future where everyone has the opportunity to thrive.`;

const Type5 = () => {
  const [input, setInput] = useState('');
  const [isRunning, setIsRunning] = useState(false);
  const [hasFinished, setHasFinished] = useState(false);
  const [startTime, setStartTime] = useState(null);
  const [endTime, setEndTime] = useState(null);
  const [wordCount, setWordCount] = useState(0);
  const [charSpeed, setCharSpeed] = useState(0);
  const [highSpeed, setHighSpeed] = useState(0);

  const inputRef = useRef(null);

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

    const totalSeconds = (endTime - startTime) / 1000;
    const speed = (input.trim().length / totalSeconds).toFixed(2);
    const numericSpeed = parseFloat(speed);
    setCharSpeed(numericSpeed);

    if (numericSpeed > highSpeed) {
      setHighSpeed(numericSpeed);
      saveHighSpeed(numericSpeed);
    }
  };

  const saveHighSpeed = async (speed) => {
    try {
      await fetch('/games/2/score', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ high_score: speed }),
      });
    } catch (err) {
      console.error('Failed to save high speed:', err);
    }
  };

  const handleStart = () => {
    setInput('');
    setIsRunning(true);
    setHasFinished(false);
    setStartTime(Date.now());
    setEndTime(null);
    setWordCount(0);
    setCharSpeed(0);
    setTimeout(() => inputRef.current?.focus(), 100);
  };

  const handleChange = (e) => {
    if (!isRunning) return;

    const val = e.target.value;
    setInput(val);

    if (val.length >= passage.length) {
      setEndTime(Date.now());
      setIsRunning(false);
      setHasFinished(true);
      setTimeout(() => calculateResults(), 50);
    }
  };

  const handleRestart = () => {
    setInput('');
    setIsRunning(false);
    setHasFinished(false);
    setWordCount(0);
    setCharSpeed(0);
    setStartTime(null);
    setEndTime(null);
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
    },
    contentBox: {
      display: 'flex',
      flexDirection: 'row',
      gap: '40px',
      justifyContent: 'center',
      alignItems: 'flex-start',
      maxWidth: '1400px',
      width: '100%',
    },
    passage: {
      fontSize: '18px',
      lineHeight: 1.6,
      textAlign: 'left',
      width: '50%',
      backgroundColor: '#1c1c3c',
      padding: '20px',
      borderRadius: '10px',
    },
    input: {
      fontSize: '16px',
      padding: '10px',
      width: '50%',
      height: '500px',
      borderRadius: '10px',
      border: 'none',
      resize: 'none',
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
      <div style={styles.contentBox}>
        <div style={styles.passage}>{passage}</div>

        <textarea
          ref={inputRef}
          value={input}
          onChange={handleChange}
          style={styles.input}
          placeholder="Start typing here..."
          disabled={hasFinished}
        />
      </div>

      {!isRunning && !hasFinished && (
        <button style={styles.button} onClick={handleStart}>Start</button>
      )}

      {hasFinished && (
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

export default Type5;
