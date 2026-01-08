import React, { useState } from "react";

export default function App() {
  const [file, setFile] = useState(null);
  const [rows, setRows] = useState([]);
  const pageSize = 50;
  const [page, setPage] = useState(0);

  const start = page * pageSize;
  const end = start + pageSize;
  const visibleRows = rows.slice(start, end);

  function nextPage() {
    if ((page + 1) * pageSize < rows.length) {
      setPage(page + 1);
    }
  }

  function prevPage() {
    if (page > 0) {
      setPage(page - 1);
    }
  }

  function handleFileChange(e) {
    setFile(e.target.files[0]);
  }

  function handleUpload() {
    if (!file) {
      alert("Please select a CSV file first");
      return;
    }

    const formData = new FormData();
    formData.append("file", file);

    fetch("http://localhost:8000/upload-csv", {
      method: "POST",
      body: formData
    })
      .then(res => res.json())
      .then(data => {
        setRows(data.rows || []);
      })
      .catch(err => {
        console.error("Upload error:", err);
      });
  }

  return React.createElement(
    "div",
    null,
    [
      // Label
      React.createElement(
        "label",
        { key: "label", style: { fontWeight: "600" } },
        "Upload CSV File"
      ),

      React.createElement("br", { key: "br1" }),

      // File input
      React.createElement("input", {
        key: "file-input",
        type: "file",
        accept: ".csv",
        onChange: handleFileChange,
        style: { marginTop: "10px" }
      }),

      React.createElement("br", { key: "br2" }),

      // Upload button
      React.createElement(
        "button",
        {
          key: "upload-btn",
          onClick: handleUpload,
          style: {
            marginTop: "15px",
            padding: "10px 20px",
            background: "#4d8ad5",
            color: "white",
            border: "none",
            borderRadius: "6px",
            cursor: "pointer"
          }
        },
        "Upload"
      ),

      React.createElement("br", { key: "br3" }),
      React.createElement("br", { key: "br4" }),

      // Preview table (only if rows exist)
      rows.length > 0
        ? React.createElement(
            "table",
            {
              key: "table",
              border: "1",
              cellPadding: "6",
              style: { width: "100%", borderCollapse: "collapse" }
            },
            [
              // Header
              React.createElement(
                "tbody",
                { key: "tbody" },
                visibleRows.map(function (row, index) {
                  return React.createElement(
                    "tr",
                    null,
                    [
                      React.createElement("th", { key: "h1" }, "Date"),
                      React.createElement("th", { key: "h2" }, "Time"),
                      React.createElement("th", { key: "h3" }, "First Name"),
                      React.createElement("th", { key: "h4" }, "Last Name"),
                      React.createElement("th", { key: "h5" }, "Amount"),
                      React.createElement("th", { key: "h6" }, "Fund"),
                      React.createElement("th", { key: "h7" }, "batch"),
                      React.createElement("th", { key: "h8" }, "Email"),
                    ]
                  );
                })
              ),

              // Body
              React.createElement(
                "tbody",
                { key: "tbody" },
                rows.map(function (row, index) {
                  return React.createElement(
                    "tr",
                    { key: index },
                    [
                      React.createElement("td", { key: "dt" }, row.date),
                      React.createElement("td", { key: "tm" }, row.time),
                      React.createElement("td", { key: "fn" }, row.first_name),
                      React.createElement("td", { key: "ln" }, row.last_name),
                      React.createElement("td", { key: "am" }, row.amount),
                      React.createElement("td", { key: "fd" }, row.fund),
                      React.createElement("td", { key: "bt" }, row.batch),
                      React.createElement("td", { key: "em" }, row.email),
                    ]
                  );
                })
              ),
              React.createElement(
                "div",
                { key: "pagination", style: { marginTop: "20px", textAlign: "center" } },
                [
                  React.createElement(
                    "button",
                    {
                      key: "prev",
                      onClick: prevPage,
                      disabled: page === 0,
                      style: {
                        padding: "8px 16px",
                        marginRight: "10px",
                        cursor: page === 0 ? "not-allowed" : "pointer"
                      }
                    },
                    "Previous"
                  ),

                  React.createElement(
                    "span",
                    { key: "page-info", style: { margin: "0 10px" } },
                    "Page " + (page + 1) + " of " + Math.ceil(rows.length / pageSize)
                  ),

                  React.createElement(
                    "button",
                    {
                      key: "next",
                      onClick: nextPage,
                      disabled: (page + 1) * pageSize >= rows.length,
                      style: {
                        padding: "8px 16px",
                        marginLeft: "10px",
                        cursor:
                          (page + 1) * pageSize >= rows.length
                            ? "not-allowed"
                            : "pointer"
                      }
                    },
                    "Next"
                  )
                ]
              )
            ]
          )
        : null
    ]
  );
}