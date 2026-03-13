import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';

const Login = () => {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    login_email: '',
    login_pass: ''
  });

  const [error, setError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

  const handleChange = (e) => {
    setFormData(prev => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccessMessage('');

    try {
      const payload = {
        email: formData.login_email,
        password: formData.login_pass
      };

      const response = await fetch('http://localhost:5000/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
        credentials: 'include',
      });

      const data = await response.json();

      if (!response.ok) {
        setError(data.error || 'Login failed');
        return;
      }

      setSuccessMessage('Login successful!');

      setTimeout(() => {
        navigate('/');
      }, 2000);

    } catch (err) {
      setError('Something went wrong. Please try again.');
    }
  };

  return (
    <div style={styles.container}>
      <form
        style={styles.form}
        onSubmit={handleSubmit}
        autoComplete="off"
      >
        {/* Hidden dummy inputs */}
        <input type="text" name="fakeuser" style={{ display: 'none' }} autoComplete="username" />
        <input type="password" name="fakepass" style={{ display: 'none' }} autoComplete="new-password" />

        <h2 style={styles.heading}>Login</h2>

        {error && <p style={{ color: 'red', fontSize: '14px' }}>{error}</p>}
        {successMessage && <p style={{ color: 'green', fontSize: '14px' }}>{successMessage}</p>}

        <label style={styles.label}>Email</label>
        <input
          type="email"
          name="login_email"
          value={formData.login_email}
          onChange={handleChange}
          placeholder="Enter your email"
          style={styles.input}
          required
          autoComplete="off"
        />

        <label style={styles.label}>Password</label>
        <input
          type="password"
          name="login_pass"
          value={formData.login_pass}
          onChange={handleChange}
          placeholder="Enter your password"
          style={styles.input}
          required
          autoComplete="off"
        />

        <button type="submit" style={styles.button}>Login</button>

        <p
          style={{ ...styles.linkText, cursor: 'pointer', color: '#00458fff', marginTop: '10px' }}
          onClick={() => navigate('/Register', { state: { prefillEmail: formData.login_email } })}
        >
          Forgot Password?
        </p>

        <p style={styles.linkText}>
          Don't have an account?{' '}
          <Link to="/Register" style={styles.link}>Sign up first</Link>
        </p>
      </form>
    </div>
  );
};

const styles = {
  container: {
    backgroundColor: '#ffffffff',
    minHeight: '100vh',
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    padding: '20px',
  },
  form: {
    backgroundColor: '#fff',
    padding: '30px 40px',
    borderRadius: '10px',
    boxShadow: '0 0 10px rgba(0,0,0,0.1)',
    width: '100%',
    maxWidth: '400px',
  },
  heading: {
    marginBottom: '20px',
    textAlign: 'center',
    fontSize: '30px',
    fontFamily: 'curious, sans-serif',
  },
  label: {
    display: 'block',
    marginTop: '10px',
    fontSize: '15px',
    fontFamily: 'arial, sans-serif',
    fontWeight: 'bold',
  },
  input: {
    width: '100%',
    padding: '10px',
    marginTop: '5px',
    border: '1px solid #ccc',
    borderRadius: '5px',
    boxSizing: 'border-box',
  },
  button: {
    width: '100%',
    marginTop: '20px',
    backgroundColor: '#010852ff',
    color: 'white',
    padding: '12px',
    border: 'none',
    borderRadius: '10px',
    fontSize: '16px',
    cursor: 'pointer',
  },
  linkText: {
    textAlign: 'center',
    marginTop: '15px',
    fontSize: '14px',
  },
  link: {
    color: '#00458fff',
    textDecoration: 'none',
  },
};

export default Login;
