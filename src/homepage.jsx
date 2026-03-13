import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import logo from './assets/logo.jpg';
import img1 from './assets/download3.jpg';
import img2 from './assets/download2.jpg';

const Home = () => {
  const [user, setUser] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [searchMessage, setSearchMessage] = useState("");
  const [suggestions, setSuggestions] = useState([]);
  const navigate = useNavigate();

  const games = [
    { title: 'Packergame', route: 'pac1' },
    { title: 'Minesweeper Game', route: 'startmine' },
    { title: 'Typing Speed', route: 'starttype' },
    { title: 'Wack A mole', route: 'startmole' },
    { title: 'Tic Tac Toe', route: 'starttic' },
    { title: 'Snake Game', route: 'startsnake' },
    { title: 'Rock Paper Scissor', route: 'startrock' },
  ];

  useEffect(() => {
    fetch("http://localhost:5000/me", { credentials: "include" })
      .then(res => res.json())
      .then(data => {
        if (!data.error) {
          setUser(data);
        }
      })
      .catch(() => setUser(null));
  }, []);

  const handleLogout = () => {
    fetch("http://localhost:5000/logout", {
      method: "POST",
      credentials: "include"
    }).then(() => {
      setUser(null);
      navigate("/login");
    });
  };

  // Debounced search function
  const debounce = (func, delay) => {
    let timeoutId;
    return (...args) => {
      clearTimeout(timeoutId);
      timeoutId = setTimeout(() => func(...args), delay);
    };
  };

  // Function to calculate string similarity for fuzzy search
  const calculateSimilarity = (str1, str2) => {
    str1 = str1.toLowerCase();
    str2 = str2.toLowerCase();
    const len1 = str1.length;
    const len2 = str2.length;
    const matrix = Array(len2 + 1).fill(null).map(() => Array(len1 + 1).fill(0));

    for (let i = 0; i <= len1; i++) matrix[0][i] = i;
    for (let j = 0; j <= len2; j++) matrix[j][0] = j;

    for (let j = 1; j <= len2; j++) {
      for (let i = 1; i <= len1; i++) {
        const cost = str1[i - 1] === str2[j - 1] ? 0 : 1;
        matrix[j][i] = Math.min(
          matrix[j - 1][i] + 1,
          matrix[j][i - 1] + 1,
          matrix[j - 1][i - 1] + cost
        );
      }
    }
    return 1 - (matrix[len2][len1] / Math.max(str1.length, str2.length));
  };

  // Update suggestions as user types
  const updateSuggestions = (term) => {
    if (!term.trim()) {
      setSuggestions([]);
      return;
    }

    const searchResults = games
      .map(game => ({
        ...game,
        similarity: calculateSimilarity(game.title, term)
      }))
      .filter(game => game.similarity > 0.3)
      .sort((a, b) => b.similarity - a.similarity)
      .slice(0, 5);

    setSuggestions(searchResults);
  };

  // Debounced version of updateSuggestions
  const debouncedUpdateSuggestions = debounce(updateSuggestions, 300);

  const handleSearch = () => {
    const searchTermLower = searchTerm.toLowerCase().trim();
    
    // Find exact or close matches
    const matches = games.filter(game => {
      const similarity = calculateSimilarity(game.title, searchTermLower);
      return similarity > 0.7; // High threshold for navigation
    });

    if (matches.length > 0) {
      // Navigate to the best match
      navigate(`/${matches[0].route}`);
      setSuggestions([]); // Clear suggestions after navigation
    } else {
      setSearchMessage("No matching game found. Try a different search term.");
      setTimeout(() => setSearchMessage(""), 3000);
    }
  };

  return (
    <div style={styles.page}>
      <style>{`
        .nav-link:hover { color: #ffcc00; }
        .login-btn:hover { background-color: #ffe600; color: #0f0f2c; }
      `}</style>

      <nav style={styles.navbar}>
        <div style={styles.logoSection}>
          <img src={logo} alt="Logo" style={styles.logo} />
          <span style={styles.siteName}>Funplay</span>
        </div>
        <ul style={styles.navLinks}>
          <li><Link to="/privacy" style={styles.navLink} className="nav-link">Privacy</Link></li>
          <li><Link to="/games" style={styles.navLink} className="nav-link">Games</Link></li>
          <li><Link to="/term" style={styles.navLink} className="nav-link">Terms</Link></li>
          <li><a href="#about" style={styles.navLink} className="nav-link">About Us</a></li>
          <li><Link to="/review" style={styles.navLink} className="nav-link">Review</Link></li>
          <li><a href="#contact" style={styles.navLink} className="nav-link">Contact Us</a></li>

          {/* Show admin-only link */}
          {user && user.email === "admin@gmail.com" && (
            <li>
              <Link to="/use" style={styles.navLink} className="nav-link">User Management</Link>
            </li>
          )}

          {user ? (
            <>
              <li style={{ color: "white", fontWeight: "bold" }}>{user.username}</li>
              <li>
                <button 
                  style={{ ...styles.loginBtn, backgroundColor: "#ff4444", color: "white" }} 
                  onClick={handleLogout}
                >
                  Logout
                </button>
              </li>
            </>
          ) : (
            <li>
              <Link to="/login" style={{ textDecoration: "none" }}>
                <button style={styles.loginBtn} className="login-btn">Login</button>
              </Link>
            </li>
          )}
        </ul>
      </nav>

      {user && (
        <div style={styles.searchSection}>
          <h2 style={styles.searchTitle}>Search the Game</h2>
          <div style={styles.searchContainer}>
            <input 
              type="text" 
              placeholder="Search by game name..." 
              value={searchTerm}
              onChange={(e) => {
                setSearchTerm(e.target.value);
                debouncedUpdateSuggestions(e.target.value);
              }}
              onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
              style={styles.searchInput} 
            />
            <button onClick={handleSearch} style={styles.searchBtn}>Search</button>
          </div>
          {suggestions.length > 0 && (
            <div style={styles.suggestionsContainer}>
              {suggestions.map((game, index) => (
                <div
                  key={index}
                  style={styles.suggestionItem}
                  onClick={() => {
                    setSearchTerm(game.title);
                    setSuggestions([]);
                    navigate(`/${game.route}`);
                  }}
                >
                  {game.title}
                </div>
              ))}
            </div>
          )}
          {searchMessage && <p style={styles.notFoundText}>{searchMessage}</p>}
        </div>
      )}

      <section id="about" style={styles.aboutSection}>
        <h2 style={styles.aboutTitle}>About Us</h2>
        <p style={styles.aboutText}>
          At <strong>Funplay</strong>, we bring you the most addictive and exciting games online — all for free!
          Whether you enjoy puzzles, strategy, or quick reflex games, we have something for everyone.
          Discover, play, and enjoy.
        </p>
        <div style={styles.imageRow}>
          <img src={img1} alt="Visual 1" style={styles.showcaseImage} />
          <img src={img2} alt="Visual 2" style={styles.showcaseImage} />
        </div>
      </section>

      <section id="contact" style={styles.contactSection}>
        <h2 style={styles.contactTitle}>Contact Us</h2>
        <p style={styles.contactText}>Have questions or feedback? Reach out to us:</p>
        <p style={styles.contactInfo}><strong>Email:</strong> support@funplay.com</p>
        <p style={styles.contactInfo}><strong>Phone:</strong> +1 (800) 123-4567</p>
      </section>

      <footer style={styles.footer}>
        <p>Funplay.com Play Free Games Online © 2025. All rights reserved. V-2.1.0</p>
      </footer>
    </div>
  );
};

const styles = {
  page: {
    fontFamily: "'Segoe UI', Tahoma, Geneva, Verdana, sans-serif",
    color: '#fff',
    backgroundColor: '#141434ff',
    width:'1700px',
    marginLeft: '-40px',
    marginRight: '30px',
  },
  navbar: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: '10px 40px',
    backgroundColor: '#15153f',
    color: 'white',
    position: 'fixed',
    top: 0,
    width: '100%',
    zIndex: 1000,
    height: '45px',
  },
  logoSection: {
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
  },
  logo: {
    width: '36px',
    height: '36px',
    borderRadius: '50%',
    objectFit: 'cover',
    marginLeft: '5px',
  },
  siteName: {
    fontSize: '26px',
    fontWeight: 'bold',
  },
  navLinks: {
    listStyle: 'none',
    display: 'flex',
    gap: '20px',
    margin: 0,
    padding: 0,
    alignItems: 'center',
  },
  navLink: {
    color: 'white',
    textDecoration: 'none',
    fontWeight: '600',
    fontSize: '16px',
    transition: 'color 0.3s',
  },
  loginBtn: {
    padding: '6px 14px',
    backgroundColor: '#fff',
    color: '#15153f',
    border: 'none',
    borderRadius: '5px',
    fontWeight: '600',
    cursor: 'pointer',
    marginRight: '20px',
  },
  searchSection: {
    paddingTop: '100px',
    paddingBottom: '40px',
    textAlign: 'center',
    backgroundColor: '#1d1d48',
    position: 'relative',
  },
  searchTitle: {
    fontSize: '32px',
    color: '#fff',
    marginBottom: '20px',
  },
  searchContainer: {
    position: 'relative',
    display: 'inline-block',
    width: '60%',
  },
  searchInput: {
    padding: '12px 20px',
    width: 'calc(100% - 120px)',
    fontSize: '16px',
    borderRadius: '30px',
    border: '2px solid #aaa',
    backgroundColor: '#fff',
    color: '#333',
    transition: 'all 0.3s ease',
    '&:focus': {
      borderColor: '#ffcc00',
      outline: 'none',
      boxShadow: '0 0 8px rgba(255,204,0,0.4)',
    },
  },
  searchBtn: { 
    marginLeft: '10px',
    marginTop: '20px',
    padding: '12px 24px',
    borderRadius: '30px',
    border: 'none',
    backgroundColor: '#ffcc00',
    color: '#15153f',
    fontWeight: '600',
    cursor: 'pointer',
    transition: 'all 0.3s ease',
    '&:hover': {
      backgroundColor: '#ffd700',
      transform: 'translateY(-2px)',
    },
  },
  suggestionsContainer: {
    position: 'absolute',
    top: '100%',
    left: '50%',
    transform: 'translateX(-50%)',
    width: 'calc(60% - 120px)',
    backgroundColor: '#fff',
    borderRadius: '10px',
    boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
    marginTop: '5px',
    zIndex: 1000,
    maxHeight: '300px',
    overflowY: 'auto',
  },
  suggestionItem: {
    padding: '12px 20px',
    cursor: 'pointer',
    color: '#333',
    transition: 'background-color 0.2s ease',
    '&:hover': {
      backgroundColor: '#f0f0f0',
    },
    borderBottom: '1px solid #eee',
  },
  notFoundText: {
    color: '#ff5555',
    marginTop: '15px',
    fontWeight: 'bold',
    padding: '10px 20px',
    backgroundColor: 'rgba(255,85,85,0.1)',
    borderRadius: '5px',
    display: 'inline-block',
  },
  aboutSection: {
    padding: '60px 40px',
    backgroundColor: '#26264d',
    textAlign: 'center',
  },
  aboutTitle: {
    fontSize: '36px',
    marginBottom: '20px',
  },
  aboutText: {
    fontSize: '18px',
    maxWidth: '800px',
    margin: '0 auto 40px',
    lineHeight: '1.6',
    color: '#fff',
  },
  imageRow: {
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    gap: '30px',
    flexWrap: 'wrap',
  },
  showcaseImage: {
    width: '200px',
    height: 'auto',
    borderRadius: '10px',
    boxShadow: '0 4px 12px rgba(0,0,0,0.3)',
  },
  contactSection: {
    padding: '60px 40px',
    backgroundColor: '#1d1d48',
    textAlign: 'center',
  },
  contactTitle: {
    fontSize: '36px',
    marginBottom: '20px',
  },
  contactText: {
    fontSize: '18px',
    marginBottom: '20px',
    color: '#fff',
  },
  contactInfo: {
    fontSize: '18px',
    color: '#ffcc00',
    marginBottom: '10px',
  },
  footer: {
    backgroundColor: '#1f1f3f',
    color: '#9baacf',
    textAlign: 'center',
    padding: '25px 10px',
    fontSize: '14px',
    marginTop: '40px',
    marginBottom: '-40px',
  },
};

export default Home;
