import React from "react";
import { Link } from "react-router-dom";

const Type1 = () => {
  const tests = {
    timed: [
      { label: "30s Test", button: "30 Second Typing Test", route: "/type" },
      { label: "1min Test", button: "1 Minute Typing Test", route: "/type2" },
      { label: "2min Test", button: "2 Minute Typing Test", route: "/type3" },
    ],
    page: [
      { label: "1 Page Test", button: "1 Page Typing Test", route: "/type5" },
      { label: "2 Page Test", button: "2 Page Typing Test", route: "/type4" },
      { label: "3 Page Test", button: "3 Page Typing Test", route: "/type6" },
    ],
  };

  const containerStyle = {
    padding: "30px",
    fontFamily: "Arial, sans-serif",
    backgroundColor: "#f5faff",
    minHeight: "100vh",
  };

  const sectionStyle = {
    marginBottom: "40px",
    backgroundColor: "#09324aff",
    padding: "20px",
    borderRadius: "10px",
    color: "white",
  };

  const testRowStyle = {
    display: "flex",
    justifyContent: "space-around",
    flexWrap: "wrap",
    gap: "20px",
  };

  const testCardStyle = {
    backgroundColor: "white",
    color: "black",
    borderRadius: "10px",
    padding: "20px",
    width: "200px",
    textAlign: "center",
    boxShadow: "0 0 10px rgba(0, 0, 0, 0.1)",
    textDecoration: "none",
  };

  const iconStyle = {
    width: "40px",
    height: "40px",
    backgroundImage: "url('https://cdn-icons-png.flaticon.com/512/1828/1828817.png')",
    backgroundSize: "contain",
    backgroundRepeat: "no-repeat",
    backgroundPosition: "center",
    margin: "0 auto 10px auto",
  };

  const buttonStyle = {
    backgroundColor: "#ffc107",
    color: "black",
    border: "none",
    padding: "10px 12px",
    borderRadius: "5px",
    cursor: "pointer",
    fontWeight: "bold",
  };

  const TestCard = ({ label, button, route }) => (
    <Link to={route} style={testCardStyle}>
      <div style={iconStyle} />
      <h4>{label}</h4>
      <button style={buttonStyle}>{button}</button>
    </Link>
  );

  return (
    <div style={containerStyle}>
      <div style={sectionStyle}>
        <h2>Timed Tests</h2>
        <div style={testRowStyle}>
          {tests.timed.map((test, index) => (
            <TestCard key={index} {...test} />
          ))}
        </div>
      </div>

      <div style={sectionStyle}>
        <h2>Page Tests</h2>
        <div style={testRowStyle}>
          {tests.page.map((test, index) => (
            <TestCard key={index} {...test} />
          ))}
        </div>
      </div>
    </div>
  );
};

export default Type1;
