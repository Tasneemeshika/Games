import React, { useState, useEffect } from 'react';

const Review = () => {
  const [reviews, setReviews] = useState([]);
  const [newReview, setNewReview] = useState("");
  const [commentInputs, setCommentInputs] = useState({});
  const [visibleComments, setVisibleComments] = useState({});
  const [user, setUser] = useState(null);

  // Fetch logged-in user
  useEffect(() => {
    fetch(`http://localhost:5000/me`, { credentials: 'include' })
      .then(res => res.ok ? res.json() : null)
      .then(data => setUser(data))
      .catch(() => setUser(null));
  }, []);

  // Fetch all site-wide reviews
  useEffect(() => {
    fetch(`http://localhost:5000/reviews`, { credentials: 'include' })
      .then(res => res.json())
      .then(data => setReviews(data))
      .catch(err => console.error("Failed to fetch reviews:", err));
  }, []);

  // Submit a new review
  const handleReviewSubmit = (e) => {
    e.preventDefault();
    if (!newReview.trim()) return;

    fetch(`http://localhost:5000/reviews`, {
      method: "POST",
      credentials: 'include',
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ content: newReview.trim() })
    })
      .then(res => res.json())
      .then(newReviewObj => {
        setReviews(prev => [newReviewObj, ...prev]);
        setNewReview("");
      })
      .catch(err => console.error("Failed to submit review:", err));
  };

  // Submit a comment
  const handleCommentSubmit = (e, reviewId) => {
    e.preventDefault();
    const commentText = commentInputs[reviewId]?.trim();
    if (!commentText) return;

    fetch(`http://localhost:5000/reviews/${reviewId}/comments`, {
      method: "POST",
      credentials: 'include',
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ content: commentText })
    })
      .then(res => res.json())
      .then(newComment => {
        setReviews(prev =>
          prev.map(r =>
            r.id === reviewId
              ? { ...r, comments: [...(r.comments || []), newComment] }
              : r
          )
        );
        setCommentInputs({ ...commentInputs, [reviewId]: "" });
        setVisibleComments(prev => ({ ...prev, [reviewId]: true }));
      })
      .catch(err => console.error("Failed to submit comment:", err));
  };

  // Toggle comments
  const toggleComments = (reviewId) => {
    const isVisible = visibleComments[reviewId];

    if (isVisible) {
      setVisibleComments(prev => ({ ...prev, [reviewId]: false }));
      return;
    }

    if (!reviews.find(r => r.id === reviewId)?.comments) {
      fetch(`http://localhost:5000/reviews/${reviewId}/comments`, { credentials: 'include' })
        .then(res => res.json())
        .then(data => {
          setReviews(prev =>
            prev.map(r =>
              r.id === reviewId ? { ...r, comments: data } : r
            )
          );
          setVisibleComments(prev => ({ ...prev, [reviewId]: true }));
        })
        .catch(err => console.error("Failed to fetch comments:", err));
    } else {
      setVisibleComments(prev => ({ ...prev, [reviewId]: true }));
    }
  };

  // Delete a review
  const deleteReview = (reviewId) => {
    if (!window.confirm("Are you sure you want to delete this review?")) return;

    fetch(`http://localhost:5000/reviews/${reviewId}`, {
      method: "DELETE",
      credentials: "include"
    })
      .then(res => {
        if (!res.ok) throw new Error("Failed to delete review");
        return res.json();
      })
      .then(() => {
        setReviews(prev => prev.filter(r => r.id !== reviewId));
        setVisibleComments(prev => {
          const copy = { ...prev };
          delete copy[reviewId];
          return copy;
        });
      })
      .catch(err => alert(err.message));
  };

  // Delete a comment
  const deleteComment = (commentId, reviewId) => {
    if (!window.confirm("Are you sure you want to delete this comment?")) return;

    fetch(`http://localhost:5000/review_comments/${commentId}`, {
      method: "DELETE",
      credentials: "include"
    })
      .then(res => {
        if (!res.ok) throw new Error("Failed to delete comment");
        return res.json();
      })
      .then(() => {
        setReviews(prev =>
          prev.map(r =>
            r.id === reviewId
              ? { ...r, comments: r.comments.filter(c => c.id !== commentId) }
              : r
          )
        );
      })
      .catch(err => alert(err.message));
  };

  const AdminBadge = () => (
    <span style={{
      background: "gold",
      color: "#000",
      fontSize: "0.75rem",
      padding: "2px 6px",
      borderRadius: "4px",
      marginLeft: "6px",
      fontWeight: "bold"
    }}>
      ADMIN
    </span>
  );

  const AdminReplyBox = ({ text }) => (
    <div style={{
      background: "#ffeeba",
      padding: "8px",
      borderRadius: "5px",
      marginTop: "5px",
      fontWeight: "bold",
      color: "#5a3e00",
      border: "1px solid #ffc107"
    }}>
      🛡 Admin Reply: {text}
    </div>
  );

  return (
    <div style={{ padding: '20px', background: '#0a2542', color: '#fff' }}>
      <h1>User Reviews</h1>

      {user ? (
        <form onSubmit={handleReviewSubmit}>
          <textarea
            value={newReview}
            onChange={(e) => setNewReview(e.target.value)}
            placeholder="Write your review..."
            rows="4"
            style={{ width: '100%', padding: '10px' }}
          />
          <button type="submit">Submit Review</button>
        </form>
      ) : (
        <p style={{ fontStyle: 'italic' }}>Login to write a review.</p>
      )}

      {reviews.map(review => (
        <div key={review.id} style={{ background: '#fff', color: '#000', margin: '10px', padding: '10px', borderRadius: '8px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <strong>
              {review.username}
              {review.username === "Admin" && <AdminBadge />}
            </strong>
            {(user && (user.id === review.user_id || user.role === 'admin')) && (
              <button
                onClick={() => deleteReview(review.id)}
                style={{ background: 'red', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer' }}
                title="Delete Review"
              >
                Delete
              </button>
            )}
          </div>
          <p>{review.content}</p>
          {review.admin_reply && <AdminReplyBox text={review.admin_reply} />}
          <button onClick={() => toggleComments(review.id)} style={{ marginBottom: '10px' }}>
            {visibleComments[review.id] ? "Hide Comments" : "Show Comments"}
          </button>

          {visibleComments[review.id] && (
            <div style={{ marginTop: '10px' }}>
              {review.comments?.length > 0 ? (
                review.comments.map((c) => (
                  <div
                    key={c.id}
                    style={{
                      background: c.username === "admin" ? "#eacedfff" : "#eee",
                       padding: '5px',
                      borderRadius: '5px',
                      marginBottom: '5px',
                      position: 'relative',
                      color: c.username === "admin" ? "#030303ff" : "#000",
                      fontWeight: c.username === "admin" ? "bold" : "normal",
                      border: c.username === "admin" ? "1px solid #ffffffff" : "none",
                    }}
                  >
                    <strong>
                      {c.username}
                      {c.username === "Admin" && <AdminBadge />}
                    </strong>: {c.content}
                    {(user && (user.id === c.user_id || user.role === 'admin')) && (
                      <button
                        onClick={() => deleteComment(c.id, review.id)}
                        style={{
                          position: 'absolute',
                          top: '5px',
                          right: '5px',
                          background: 'red',
                          color: 'white',
                          border: 'none',
                          borderRadius: '3px',
                          cursor: 'pointer',
                          fontSize: '12px'
                        }}
                        title="Delete Comment"
                      >
                        X
                      </button>
                    )}
                    {c.admin_reply && <AdminReplyBox text={c.admin_reply} />}
                  </div>
                ))
              ) : (
                <p>No comments yet</p>
              )}

              {user ? (
                <form onSubmit={(e) => handleCommentSubmit(e, review.id)}>
                  <textarea
                    value={commentInputs[review.id] || ""}
                    onChange={(e) => setCommentInputs({ ...commentInputs, [review.id]: e.target.value })}
                    placeholder="Write a comment..."
                    rows="2"
                    style={{ width: '100%', padding: '5px' }}
                  />
                  <button type="submit">Submit Comment</button>
                </form>
              ) : (
                <p style={{ fontStyle: 'italic' }}>Login to comment.</p>
              )}
            </div>
          )}
        </div>
      ))}
    </div>
  );
};

export default Review;
