import React, { useState, useEffect, useRef } from 'react';

const passagePages = [
  `Education is the cornerstone of modern society, acting as the foundation for individual empowerment, national development, and global progress. In an age of rapid technological advancement and constant change, education provides the tools needed to think critically, solve problems, and adapt effectively. It instills essential values like empathy, tolerance, and civic responsibility, which help create more just and inclusive communities. Beyond academic knowledge, education opens doors to economic opportunity, enabling people to improve their livelihoods and break the cycle of poverty. It also contributes to better health outcomes by promoting awareness of hygiene, nutrition, and disease prevention. Education encourages environmental consciousness and responsible citizenship, preparing individuals to care for the planet and engage actively in society. In underdeveloped and rural areas, access to education can empower communities by improving agriculture, public health, and local governance. Despite its proven importance, many still face barriers such as poverty, gender bias, and political instability. Addressing these issues requires inclusive policies, quality teaching, and accessible resources to ensure everyone has the chance to learn. Ultimately, education is more than a tool for personal success—it's a lifelong journey and a fundamental human right that strengthens individuals, builds communities, and transforms nations.`,
  
  `Moreover, education serves as a powerful engine for economic growth by developing a skilled and knowledgeable workforce capable of competing effectively in the global marketplace and driving continuous technological innovation. Beyond its clear economic advantages, education plays an essential role in promoting overall health and well-being by equipping individuals with the knowledge needed to make informed and responsible choices about nutrition, personal hygiene, and disease prevention, thereby reducing the burden of illness and improving quality of life. Furthermore, education raises environmental awareness by fostering an understanding of sustainability and encouraging behaviors that protect natural resources, ensuring that future generations inherit a healthier planet. Despite the critical importance of education, countless regions worldwide continue to face significant obstacles such as poverty, gender inequality, social discrimination, and political instability, all of which hinder access to quality learning opportunities. Overcoming these challenges requires sustained and collaborative efforts from governments, local communities, civil society, and international organizations to create inclusive, equitable, and high-standard educational systems that leave no one behind. Ultimately, education transcends its role as a mere pathway to economic prosperity; it stands as a fundamental human right that enriches individuals’ lives, empowers societies, and lays the foundation for peaceful, just, and thriving communities across the globe.`,

  `Climate change represents one of the most urgent and complex challenges facing humanity today. The increase in global temperatures caused by greenhouse gas emissions has led to more frequent and severe weather events, such as hurricanes, droughts, and wildfires, impacting ecosystems and human societies worldwide. Addressing climate change requires coordinated global efforts, including transitioning to renewable energy sources, enhancing energy efficiency, and promoting sustainable land use practices. Governments, businesses, and individuals all play critical roles in reducing carbon footprints and protecting natural resources. Additionally, raising awareness and educating communities about climate risks fosters resilience and encourages proactive adaptation strategies. The fight against climate change also intersects with issues of social justice, as vulnerable populations often bear the brunt of environmental degradation despite contributing least to the problem. By adopting equitable policies and innovative solutions, the global community can mitigate the impacts of climate change while building a more sustainable and inclusive future for all.`
];

const Type6 = () => {
  const [input, setInput] = useState('');
  const [isRunning, setIsRunning] = useState(false);
  const [hasFinished, setHasFinished] = useState(false);
  const [startTime, setStartTime] = useState(null);
  const [endTime, setEndTime] = useState(null);
  const [wordCount, setWordCount] = useState(0);
  const [charSpeed, setCharSpeed] = useState(0);
  const [highSpeed, setHighSpeed] = useState(0);
  const [pageIndex, setPageIndex] = useState(0);

  const passage = passagePages[pageIndex];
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

  useEffect(() => {
    // Reset typing state on page change
    handleRestart();
  }, [pageIndex]);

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
      padding: '20px',
      margin: '-40px',
    },
    contentRow: {
      display: 'flex',
      justifyContent: 'space-between',
      gap: '20px',
      marginBottom: '20px',
    },
    passage: {
      fontSize: '18px',
      flex: 1,
      lineHeight: 1.6,
      whiteSpace: 'pre-wrap',
      paddingRight: '10px',
      marginLeft:'20px',
    },
    input: {
      fontSize: '16px',
      flex: 1,
      padding: '10px',
      height: '400px',
      borderRadius: '5px',
      border: 'none',
      marginRight:'20px',
      resize: 'none',
    },
    stats: {
      marginTop: '20px',
      fontSize: '16px',
    },
    button: {
      marginTop: '15px',
      padding: '10px 20px',
      fontSize: '16px',
      backgroundColor: '#ffc107',
      border: 'none',
      borderRadius: '5px',
      cursor: 'pointer',
      marginLeft: '400px',
      width:'80px',
    },
    button1: {
      marginTop: '30px',
      padding: '10px 20px',
      fontSize: '16px',
      backgroundColor: '#ffc107',
      border: 'none',
      borderRadius: '5px',
      cursor: 'pointer',
      marginLeft: '10px',
      width:'100px',
    },
    pageButtonContainer: {
      display: 'flex',
      justifyContent: 'center',
      marginBottom: '20px',
      gap: '10px',
    }
  };

  return (
    <div style={styles.container}>
      <div style={styles.pageButtonContainer}>
        <button
          style={{ 
            ...styles.button1, 
            backgroundColor: pageIndex === 0 ? '#e0a800' : '#ffc107' 
          }}
          onClick={() => setPageIndex(0)}
        >
          Page 1
        </button>
        <button
          style={{ 
            ...styles.button1, 
            backgroundColor: pageIndex === 1 ? '#e0a800' : '#ffc107' 
          }}
          onClick={() => setPageIndex(1)}
        >
          Page 2
        </button>
        <button
          style={{ 
            ...styles.button1, 
            backgroundColor: pageIndex === 2 ? '#e0a800' : '#ffc107' 
          }}
          onClick={() => setPageIndex(2)}
        >
          Page 3
        </button>
      </div>

      <div style={styles.contentRow}>
        <div style={styles.passage}>{passage}</div>

        <textarea
          ref={inputRef}
          value={input}
          onChange={handleChange}
          style={styles.input}
          placeholder="Start typing here..."
          disabled={hasFinished}
          rows={15}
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

export default Type6;
