import React from 'react';
import { Link } from 'react-router-dom';
import logo from './assets/logo.jpg';

const Terms = () => {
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

      {/* Terms Content */}
      <div style={styles.privacyContent}>
        <h1>Terms</h1>
        <p>
          Welcome to Our Website, your go-to destination for gaming-related content, games, and entertainment.
          By accessing or using our website, you agree to comply with and be bound by the following terms and conditions.
          Please read them carefully before using our services.
        </p>

        <h2>1. Acceptance of Terms</h2>
        <p>
          By accessing or using Our Website you agree to these Terms and Conditions ("Terms"). If you do not agree with
          any part of these Terms, you must discontinue use of our Website immediately.
        </p>

        <h2>2. Use of the Website</h2>
        <ul>
          <li>Our Website is intended for users aged 13 and above. If you are under the age of 13, you are not permitted to use the Website.</li>
          <li>You agree to use the Website for personal, non-commercial purposes only.</li>
          <li>Any unauthorized use of the Website, such as hacking, distributing malware, or scraping data, is strictly prohibited.</li>
        </ul>

        <h2>3. Intellectual Property Rights</h2>
        <p>
          All content on Our Website, including but not limited to games, text, graphics, images, logos, and software, is
          our property or its content providers and gamemonetize our HTML5 game provider.
        </p>
        <p>You may not reproduce, distribute, or modify any content from the Website without prior written consent.</p>

        <h2>4. User-Generated Content</h2>
        <p>Our Website may allow users to submit comments, reviews, or other content ("User Content").</p>
        <p>
          You are solely responsible for any User Content you submit. By submitting content, you grant Our Website a
          non-exclusive, royalty-free, worldwide license to use, display, and distribute your content.
        </p>
        <p>
          User Content must not violate any laws or third-party rights. We reserve the right to remove or edit User Content at its discretion.
        </p>

        <h2>5. Third-Party Links and Advertisements</h2>
        <p>
          Our Website may include links to third-party websites or advertisements. We do not endorse or take responsibility
          for the content, products, or services offered by these third parties.
        </p>
        <p>You acknowledge that accessing any third-party websites is at your own risk.</p>

        <h2>6. Gaming Services and Content</h2>
        <p>
          Our Website provides games and related content for entertainment purposes only. We do not guarantee the availability,
          performance, or accuracy of any games or features.
        </p>
        <p>
          Some games may contain in-app purchases or advertisements. Our Website is not responsible for transactions made within third-party games.
        </p>

        <h2>7. Limitation of Liability</h2>
        <p>
          To the fullest extent permitted by law, indcoof.com and its owners, employees, or affiliates will not be liable for
          any damages arising from your use or inability to use the Website, including but not limited to direct, indirect,
          incidental, or consequential damages.
        </p>
        <p>Your sole remedy for dissatisfaction with the Website is to stop using it.</p>

        <h2>8. Indemnification</h2>
        <p>
          You agree to indemnify and hold harmless indcoof.com, its affiliates, and their respective employees from any claims,
          damages, or expenses arising from your violation of these Terms or misuse of the Website.
        </p>

        <h2>9. Termination</h2>
        <p>
          We reserve the right to terminate or suspend access to the Website at any time, without prior notice, for any reason,
          including but not limited to violations of these Terms.
        </p>

        <h2>10. Modifications to Terms</h2>
        <p>
          We may update or modify these Terms at any time. Any changes will be effective immediately upon posting on this page.
          Your continued use of the Website constitutes acceptance of the updated Terms.
        </p>

        <h2>11. Governing Law</h2>
        <p>
          These Terms are governed by and construed in accordance with the laws of India. Any disputes arising out of these Terms
          will be subject to the exclusive jurisdiction of the courts in India.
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
    marginLeft: '-20px',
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
    marginLeft: '-30px',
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

export default Terms;
