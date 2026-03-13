import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';

import logo from './assets/logo.jpg';
import foodImg1 from './assets/maze.jpg';
import groImg from './assets/tic.jpg';
import clothingImg from './assets/snake.jpg';
import watchImg from './assets/mole.jpg';
import skinImg from './assets/mine.jpg';
import shoesImg from './assets/type.jpg';
import foodImg from './assets/photo.jpg';
const sections = [
  { id: 1, title: 'Minesweeper Game', img: skinImg, route: 'startmine' },
  { id: 2, title: 'Typing Speed', img: shoesImg, route: 'starttype' },
  { id: 7, title: 'Packergame', img: foodImg1, route: 'pac1' },
  { id: 3, title: 'Wack A mole', img: watchImg, route: 'startmole' },
  { id: 4, title: 'Tic Tac Toe', img: groImg, route: 'starttic' },
  { id: 5, title: 'Snake Game', img: clothingImg, route: 'startsnake' },
  { id: 6, title: 'Rock Paper Scissor', img: foodImg, route: 'startrock' },
 
];

const Games = () => {
  const [user, setUser] = useState(null);
  const navigate = useNavigate();

  // Fetch logged-in user info on mount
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

  // Handle logout
  const handleLogout = () => {
    fetch("http://localhost:5000/logout", {
      method: "POST",
      credentials: "include",
    }).then(() => {
      setUser(null);
      navigate("/login");
    });
  };

  // Handle clicking on a game
  const handleGameClick = (route) => {
    if (user) {
      navigate(`/${route}`);
    } else {
      navigate("/login");
    }
  };

  return (
    <div style={styles.page}>
      <style>{`
        .nav-link:hover {
          color: #ffcc00;
        }
        .login-btn:hover {
          background-color: #ffe600;
          color: #0f0f2c;
        }
        .product-box .overlay {
          position: absolute;
          top: 0; left: 0; right: 0; bottom: 0;
          background-color: transparent;
          display: flex;
          justify-content: center;
          align-items: center;
          opacity: 0;
          transition: background-color 0.3s ease, opacity 0.3s ease;
          border-radius: 10px;
        }
        .product-box:hover .overlay {
          background-color: rgba(0, 0, 0, 0.7);
          opacity: 1;
        }
        .product-box:hover img {
          transform: scale(1.1);
          transition: transform 0.3s ease;
        }
      `}</style>

      {/* Navbar */}
      <nav style={styles.navbar}>
        <div style={styles.logoSection}>
          <img src={logo} alt="Logo" style={styles.logo} />
          <span style={styles.siteName}>Funplay</span>
        </div>
        <ul style={styles.navLinks}>
          <li><Link to="/" style={styles.navLink} className="nav-link">Home</Link></li>
          <li><Link to="/privacy" style={styles.navLink} className="nav-link">Privacy</Link></li>
          <li><Link to="/games" style={styles.navLink} className="nav-link">Games</Link></li>
          <li><Link to="/term" style={styles.navLink} className="nav-link">Terms</Link></li>
          <li><Link to="/review" style={styles.navLink} className="nav-link">Review</Link></li>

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
              <Link to="/login" style={{ textDecoration: 'none' }}>
                <button style={styles.loginBtn} className="login-btn">Login</button>
              </Link>
            </li>
          )}
        </ul>
      </nav>

      {/* Main content */}
      <h1 style={styles.title}>Let's Play!!!</h1>
      <div style={styles.container}>
        {sections.map(({ id, title, img, route }) => (
          <div
            key={id}
            style={styles.link}
            onClick={() => handleGameClick(route)}
          >
            <div style={styles.box} className="product-box">
              <img src={img} alt={`${title} category`} style={styles.image} />
              <div className="overlay">
                <span style={styles.overlayText}>{title}</span>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Footer */}
      <footer style={styles.footer}>
        <p>Funplay.com Play Free Games Online © 2025. All rights reserved. V-2.1.0</p>
      </footer>
    </div>
  );
};

const styles = {
  page: {
    fontFamily: "'Segoe UI', Tahoma, Geneva, Verdana, sans-serif",
    backgroundColor: '#051a2cff',
    minHeight: '100vh',
    padding: '40px 20px',
    color: '#f0f0f0',
    marginBottom: '-20px',
    marginLeft: '-25px',
    marginTop: '-20px',
    marginRight: '-20px',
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
    marginLeft: '-40px',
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
    color: '#10315c',
    border: 'none',
    borderRadius: '5px',
    fontWeight: '600',
    cursor: 'pointer',
    marginRight: '20px',
  },
  title: {
    fontSize: '36px',
    textAlign: 'center',
    marginBottom: '40px',
    color: '#f0f0f0',
    fontWeight: '700',
    marginTop: '70px',
  },
  container: {
    display: 'flex',
    justifyContent: 'center',
    gap: '30px',
    flexWrap: 'wrap',
    width: '1530px',
    marginRight: '-50px',
  },
  box: {
    position: 'relative',
    width: '250px',
    height: '200px',
    cursor: 'pointer',
    overflow: 'hidden',
    borderRadius: '10px',
    boxShadow: '0 4px 15px rgba(5, 0, 0, 0.3)',
  },
  image: {
    width: '250px',
    height: '250px',
    objectFit: 'cover',
    display: 'block',
    transition: 'transform 0.3s ease',
  },
  link: {
    textDecoration: 'none',
    color: 'inherit',
  },
  overlayText: {
    color: 'white',
    fontSize: '24px',
    fontWeight: 'bold',
    textAlign: 'center',
  },
  footer: {
    backgroundColor: '#1f1f3f',
    color: '#c9d6df',
    textAlign: 'center',
    padding: '25px 10px',
    fontSize: '14px',
    marginTop: '60px',
    marginBottom: '-120px',
    marginLeft: '-40px',
    width: '1550px',
    height: '50px',
  },
};

export default Games;
