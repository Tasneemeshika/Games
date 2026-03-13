import React from "react";
import { Link } from "react-router-dom";

const Pac2 = () => {
  const tests = {
    levels: [
      { label: "type1", button: "type1 Packergame", route: "/pac3" },
      { label: "type 2", button: "type2 Packergame", route: "/pac" },
      { label: "type 3", button: "type3 Packergame", route: "/pac4" },
      { label: "type 4", button: "type4 Packergame", route: "/pac5" },
      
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
        <h2>levels</h2>
        <div style={testRowStyle}>
          {tests.levels.map((test, index) => (
            <TestCard key={index} {...test} />
          ))}
        </div>
      </div>
    </div>
  );
};

export default Pac2;