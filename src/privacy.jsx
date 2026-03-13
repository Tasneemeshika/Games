import React from 'react';
import { Link } from 'react-router-dom';
import logo from './assets/logo.jpg';

const Privacy = () => {
  return (
    <div style={styles.page}>
      {/* Hover styles */}
      <style>{`
        .nav-link:hover {
          color: #ffcc00;
        }
        .login-btn:hover {
          background-color: #ffe600;
          color: #0f0f2c;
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
          <li><Link to="/term" style={styles.navLink} className="nav-link">Terms</Link></li>
          <li><a href="/games" style={styles.navLink} className="nav-link">Games</a></li>
          <li><Link to="/review" style={styles.navLink} className="nav-link">Review</Link></li>
          <li>
            <Link to="/login" style={{ textDecoration: 'none' }}>
              <button style={styles.loginBtn} className="login-btn">Login</button>
            </Link>
          </li>
        </ul>
      </nav>

      {/* Content */}
      <div style={styles.privacyContent}>
        <h1>Privacy</h1>
        <p>
          Welcome to Our Website. We are committed to protecting your privacy and ensuring that your personal
          information is handled in a safe and responsible manner. This Privacy Policy outlines how we collect,
          use, disclose, and safeguard your information when you visit our website or use our services.
        </p>

        <h2>2. Information We Collect</h2>

        <h3>a. Personal Information</h3>
        <p>
          We may collect personal information that you provide directly to us, such as your name, email address,
          and any other contact details when you register on our site, subscribe to our newsletter, or
          participate in contests and promotions.
        </p>

        <h3>b. Usage Data</h3>
        <p>
          We collect information about your interactions with our site, such as IP address, browser type,
          operating system, pages visited, and the time spent on our site.
        </p>

        <h3>c. Cookies and Tracking Technologies</h3>
        <p>
          We use cookies and other tracking technologies to enhance your experience on our site, analyze traffic,
          and provide tailored content. You can manage your cookie preferences through your browser settings.
        </p>

        <h2>3. How We Use Your Information</h2>
        <ul>
          <li>Provide, operate, and improve our website and services.</li>
          <li>Personalize your experience and deliver relevant content.</li>
          <li>Send you updates, newsletters, and promotional materials (you can opt-out at any time).</li>
          <li>Respond to your inquiries, feedback, and support requests.</li>
          <li>Monitor and analyze usage and trends to enhance our website’s functionality.</li>
        </ul>

        <h2>4. Sharing Your Information</h2>
        <p>
          We do not sell, trade, or otherwise transfer your personal information to outside parties, except in the
          following circumstances:
        </p>
        <ul>
          <li>
            With trusted third-party service providers who assist us in operating our site and services, subject to
            confidentiality agreements.
          </li>
          <li>
            To comply with legal obligations or protect the rights, property, or safety of our company, users, or others.
          </li>
          <li>
            In connection with a business transfer, such as a merger or acquisition, where your information may be
            transferred as part of the transaction.
          </li>
        </ul>

        <h2>5. Security</h2>
        <p>
          We implement reasonable security measures to protect your information from unauthorized access, disclosure, or
          destruction. However, no data transmission over the Internet or electronic storage can be guaranteed to be
          completely secure.
        </p>

        <h2>6. Your Rights and Choices</h2>
        <p>You have the right to:</p>
        <ul>
          <li>Access and update your personal information.</li>
          <li>Request the deletion of your personal information.</li>
          <li>Opt-out of receiving promotional communications from us.</li>
        </ul>

        <h2>7. Children's Privacy</h2>
        <p>
          Our website is not intended for use by children under the age of 13. We do not knowingly collect or solicit
          personal information from children under 13. If we become aware that we have collected such information, we will
          take steps to delete it.
        </p>

        <h2>8. Changes to This Privacy Policy</h2>
        <p>
          We may update this Privacy Policy from time to time. Any changes will be posted on this page with an updated
          effective date. We encourage you to review this Privacy Policy periodically to stay informed about how we are
          protecting your information.
        </p>
      </div>

      {/* Footer */}
      <footer style={styles.footer}>
        <p>Kyabai.com Play Free Games Online © 2025. All rights reserved. V-2.1.0</p>
      </footer>
    </div>
  );
};

const styles = {
  page: {
    fontSize:'15px',
    fontFamily: "candara, sans-serif",
    color: '#ffffffff',
    backgroundColor: '#22103bff',
    margin: 0,
    padding: 0,
    marginLeft:'-20px',
    marginRight: '-10px',
    marginTop: '-18px',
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
    marginLeft:'-30px',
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
  privacyContent: {
    maxWidth: '100%',
    padding: '100px 40px 60px 40px',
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

export default Privacy;
