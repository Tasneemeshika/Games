import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import rpsImg from './assets/photo.jpg';

const Startrock = () => {
  const gameId = 6; 
  const [liked, setLiked] = useState(false);
  const [rating, setRating] = useState(0);

  useEffect(() => {
    // Fetch like and rating on mount
    fetch(`http://localhost:5000/games/${gameId}/like`, { credentials: 'include' })
      .then(res => res.ok ? res.json() : null)
      .then(data => {
        if (data) setLiked(data.liked);
      })
      .catch(() => {});

    fetch(`http://localhost:5000/games/${gameId}/rating`, { credentials: 'include' })
      .then(res => res.ok ? res.json() : null)
      .then(data => {
        if (data) setRating(data.rating);
      })
      .catch(() => {});
  }, [gameId]);

  const toggleLike = () => {
    fetch(`http://localhost:5000/games/${gameId}/like`, {
      method: 'POST',
      credentials: 'include',
    })
      .then(res => res.ok ? res.json() : null)
      .then(data => {
        if (!data) return;
        setLiked(data.message === 'Liked');
      })
      .catch(() => {});
  };

  const handleRating = (rate) => {
    setRating(rate);
    fetch(`http://localhost:5000/games/${gameId}/rating`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify({ stars: rate }),
    }).catch(() => {});
  };

  // Remove rating handler
  const removeRating = () => {
    fetch(`http://localhost:5000/games/${gameId}/rating`, {
      method: 'DELETE',
      credentials: 'include',
    })
    .then(res => {
      if (!res.ok) throw new Error("Failed to remove rating");
      return res.json();
    })
    .then(() => {
      setRating(0);  // reset rating in UI
    })
    .catch(() => {
      alert("Failed to remove rating");
    });
  };

  return (
    <div
      style={{
        fontFamily: "'Segoe UI', Tahoma, Geneva, Verdana, sans-serif",
        backgroundColor: '#051a2c',
        minHeight: '100vh',
        padding: '40px 20px',
        color: '#f0f0f0',
        width: '1550px',
        marginLeft: '-40px',
        marginRight: '-40px',
        marginBottom: '-40px',
        marginTop: '-40px',
      }}
    >
      <h1
        style={{
          fontSize: '50px',
          fontFamily: 'cursive',
          textAlign: 'center',
          marginTop: '80px',
          marginBottom: '30px',
          fontWeight: 700,
        }}
      >
        Rock Paper Scissor
      </h1>

      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: '20px',
        }}
      >
        <img
          src={rpsImg}
          alt="minesweeper"
          style={{
            width: '400px',
            height: '250px',
            borderRadius: '10px',
            objectFit: 'cover',
            boxShadow: '0 4px 15px rgba(0, 0, 0, 0.3)',
          }}
        />
        <div
          style={{
            display: 'flex',
            gap: '20px',
          }}
        >
          <Link
            to="/rockpaperscissor"
            style={{
              padding: '10px 20px',
              fontWeight: 'bold',
              textDecoration: 'none',
              borderRadius: '8px',
              border: 'none',
              boxShadow: '0 2px 6px rgba(0, 0, 0, 0.2)',
              cursor: 'pointer',
              backgroundColor: '#ffffff',
              color: '#10315c',
            }}
          >
            Play Game
          </Link>
          <button
            onClick={toggleLike}
            style={{
              padding: '10px 20px',
              fontWeight: 'bold',
              borderRadius: '8px',
              border: 'none',
              boxShadow: '0 2px 6px rgba(0, 0, 0, 0.2)',
              cursor: 'pointer',
              backgroundColor: liked ? '#ffcc00' : 'white',
              color: liked ? '#0f0f2c' : '#10315c',
            }}
            aria-label={liked ? "Unlike game" : "Like game"}
          >
            {liked ? 'Liked' : 'Like'}
          </button>
        </div>

        {/* Rating */}
        <div style={{ marginTop: '30px', textAlign: 'center' }}>
          <p style={{ fontSize: '18px', marginBottom: '10px' }}>Rate this game:</p>
          {[1, 2, 3, 4, 5].map((star) => (
            <span
              key={star}
              onClick={() => handleRating(star)}
              style={{
                fontSize: '28px',
                cursor: 'pointer',
                color: star <= rating ? '#ffcc00' : '#ccc',
                margin: '0 5px',
                userSelect: 'none',
              }}
              role="button"
              tabIndex={0}
              onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') handleRating(star); }}
              aria-label={`Rate ${star} star${star > 1 ? 's' : ''}`}
            >
              ★
            </span>
          ))}

          {rating > 0 && (
            <>
              <p style={{ marginTop: '10px' }}>
                You rated this game {rating} star{rating > 1 ? 's' : ''}.
              </p>
              {/* Remove Rating button */}
              <button
                onClick={removeRating}
                style={{
                  padding: '10px 20px',
                  fontWeight: 'bold',
                  borderRadius: '8px',
                  border: 'none',
                  cursor: 'pointer',
                  backgroundColor: '#ff4d4d',
                  color: 'white',
                  marginLeft: '10px',
                  boxShadow: '0 2px 6px rgba(0, 0, 0, 0.2)',
                }}
                aria-label="Remove rating"
              >
                Remove Rating
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default Startrock;
