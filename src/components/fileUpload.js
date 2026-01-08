import React, { useState } from "react";

export default function FileUpload() {
  const [file, setFile] = useState(null);

  const handleUpload = () => {
    if (!file) return;
    alert(`You selected: ${file.name}`);
    // Later: send to backend
  };

  return (
    <div style={{ marginTop: "20px" }}>
      <label style={{ fontWeight: 600 }}>Upload Excel File</label>
      <br />

      <input
        type="file"
        accept=".xlsx,.xls"
        onChange={(e) => setFile(e.target.files[0])}
        style={{ marginTop: "10px" }}
      />

      <br />

      <button
        onClick={handleUpload}
        style={{
          marginTop: "15px",
          padding: "10px 20px",
          background: "#4d8ad5",
          color: "white",
          border: "none",
          borderRadius: "6px",
          cursor: "pointer",
        }}
      >
        Upload
      </button>
    </div>
  );
}