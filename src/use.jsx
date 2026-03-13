import React, { useEffect, useState } from "react";

const Use = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // Track which user is pending deletion (id or null)
  const [userToDelete, setUserToDelete] = useState(null);

  // Fetch all users (admin only)
  const fetchUsers = async () => {
    try {
      const res = await fetch("http://localhost:5000/users", {
        credentials: "include",
      });
      const data = await res.json();
      setUsers(data);
      setLoading(false);
    } catch (err) {
      console.error("Error fetching users:", err);
    }
  };

  // Delete user
  const deleteUser = async (id) => {
    try {
      await fetch(`http://localhost:5000/users/${id}`, {
        method: "DELETE",
        credentials: "include",
      });
      setUsers(users.filter((user) => user.id !== id));
      setUserToDelete(null); // Clear confirmation message after deletion
    } catch (err) {
      console.error("Error deleting user:", err);
      setUserToDelete(null); // Clear confirmation on error too
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  if (loading) return <p style={{ textAlign: "center" }}>Loading...</p>;

  return (
    <div style={styles.container}>
      <h2 style={styles.heading}>All Logged-in Users</h2>
      <ul style={styles.userList}>
        {users.length > 0 ? (
          users.map((user) => (
            <li key={user.id} style={styles.userItem}>
              <span>{user.username} ({user.email})</span>
              <button
                style={styles.button}
                onClick={() => setUserToDelete(user.id)}
              >
                Delete
              </button>
            </li>
          ))
        ) : (
          <p>No users found</p>
        )}
      </ul>

      {/* Custom confirmation message */}
      {userToDelete && (
        <div style={styles.confirmBox}>
          <p>Are you sure you want to delete this user?</p>
          <button
            style={{ ...styles.button, backgroundColor: "crimson", marginRight: 10 }}
            onClick={() => deleteUser(userToDelete)}
          >
            Yes
          </button>
          <button
            style={{ ...styles.button, backgroundColor: "gray" }}
            onClick={() => setUserToDelete(null)}
          >
            No
          </button>
        </div>
      )}
    </div>
  );
};

// Inline styles
const styles = {
  container: {
    maxWidth: "500px",
    margin: "50px auto",
    padding: "15px",
    border: "1px solid #ccc",
    borderRadius: "8px",
    fontFamily: "Arial, sans-serif",
  },
  heading: {
    textAlign: "center",
  },
  userList: {
    listStyle: "none",
    padding: 0,
  },
  userItem: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    padding: "8px 10px",
    borderBottom: "1px solid #160b0bff",
  },
  button: {
    padding: "5px 10px",
    border: "none",
    backgroundColor: "crimson",
    color: "white",
    borderRadius: "4px",
    cursor: "pointer",
  },
  confirmBox: {
    marginTop: "20px",
    padding: "10px",
    border: "1px solid crimson",
    borderRadius: "6px",
    textAlign: "center",
    backgroundColor: "#ffe6e6",
  },
};

export default Use;
