import React, { useState } from "react";

export default function App() {
  const [rosterFile, setRosterFile] = useState(null);
  const [contribFile, setContribFile] = useState(null);
  const [results, setResults] = useState([]);

  const pageSize = 50;
  const [page, setPage] = useState(0);

  const filtered = results.filter(r => !r.matched_member);

  const start = page * pageSize;
  const end = start + pageSize;
  const visibleRows = filtered.slice(start, end);

  function nextPage() {
    if ((page + 1) * pageSize < filtered.length) {
      setPage(page + 1);
    }
  }

  function prevPage() {
    if (page > 0) {
      setPage(page - 1);
    }
  }

  function handleRosterChange(e) {
    setRosterFile(e.target.files[0]);
  }

  function handleContribChange(e) {
    setContribFile(e.target.files[0]);
  }

  function handleOverride(row, newMember) {
    const updated = results.map(r => {
      if ( r == row ) {
        return {
          ...r,
          matched_member: newMember,
          confidence: 1.0
        };
      }
      return r;
    });
    setResults(updated);
  }

  function uploadRoster() {
    if (!rosterFile) {
      alert("Select a roster file first");
      return;
    }

    const formData = new FormData();
    formData.append("file", rosterFile);

    fetch("http://localhost:8000/upload-roster", {
      method: "POST",
      body: formData
    })
      .then(res => res.json())
      .then(data => {
        alert(`Roster loaded: ${data.rows} members`);
      })
      .catch(err => console.error("Roster upload error:", err));
  }

  function uploadContributions() {
    if (!contribFile) {
      alert("Select a contributions file first");
      return;
    }

    const formData = new FormData();
    formData.append("file", contribFile);

    fetch("http://localhost:8000/upload-contributions", {
      method: "POST",
      body: formData
    })
      .then(res => res.json())
      .then(data => {
        setResults(data.results || []);
        setPage(0);
      })
      .catch(err => console.error("Contrib upload error:", err));
  }

  return React.createElement(
    "div",
    null,
    [
      // ROSTER UPLOAD
      React.createElement("h3", { key: "rlabel" }, "Upload Roster"),
      React.createElement("input", {
        key: "rinput",
        type: "file",
        accept: ".csv,.xlsx",
        onChange: handleRosterChange
      }),
      React.createElement(
        "button",
        {
          key: "rupload",
          onClick: uploadRoster,
          style: { marginLeft: "10px" }
        },
        "Upload Roster"
      ),

      React.createElement("br", { key: "brA" }),
      React.createElement("br", { key: "brB" }),

      // CONTRIBUTIONS UPLOAD
      React.createElement("h3", { key: "clabel" }, "Upload Contributions"),
      React.createElement("input", {
        key: "cinput",
        type: "file",
        accept: ".csv,.xlsx",
        onChange: handleContribChange
      }),
      React.createElement(
        "button",
        {
          key: "cupload",
          onClick: uploadContributions,
          style: { marginLeft: "10px" }
        },
        "Upload Contributions"
      ),

      React.createElement("br", { key: "brC" }),
      React.createElement("br", { key: "brD" }),

      // RESULTS TABLE
      results.length > 0
        ? React.createElement(
            "table",
            {
              key: "table",
              border: "1",
              cellPadding: "6",
              style: { width: "100%", borderCollapse: "collapse" }
            },
            [
              // HEADER
              React.createElement(
                "thead",
                { key: "thead" },
                React.createElement(
                  "tr",
                  null,
                  [
                    React.createElement("th", { key: "h1" }, "Raw Name"),
                    React.createElement("th", { key: "h2" }, "Matched Name"),
                    React.createElement("th", { key: "h3" }, "Confidence"),
                    React.createElement("th", { key: "h4" }, "Amount"),
                    React.createElement("th", { key: "h5" }, "Date")
                  ]
                )
              ),

              // BODY
              React.createElement(
                "tbody",
                { key: "tbody" },
                visibleRows
                  .filter(r => !r.matched_member)
                  .map(function (row, index) {
                    const conf = row.matched_member?.confidence || 0;
                    const bg =
                      conf >= 0.95
                        ? "#d4ffd4"
                        : conf >= 0.75
                        ? "#fff7cc"
                        : "#ffd4d4";

                    const matched = row.matched_member
                      ? `${row.matched_member.member.first_name} ${row.matched_member.member.last_name}`
                      : "No match";

                    const confText = row.matched_member
                      ? Math.round(conf * 100) + "%"
                      : "-";

                    return React.createElement(
                      "tr",
                      { key: index, style: { background: bg } },
                      [
                        React.createElement("td", { key: "raw" }, row.raw_name),
                        React.createElement("td", { key: "match" }, matched),
                        React.createElement("td", { key: "conf" }, confText),
                        React.createElement("td", { key: "amt" }, row.amount),
                        React.createElement("td", { key: "date" }, row.date),
                        React.createElement(
                          "td",
                          { key: "dbg" },
                          React.createElement(
                            "details",
                            { style: { cursor: "pointer" } },
                            [
                              React.createElement("summary", { key: "sum" }, "Debug"),
                              React.createElement(
                                "ul",
                                { key: "list", style: { paddingLeft: "20px" } },

                                row.debug.map((attempt, i) => {
                                  if (!attempt.member) {
                                    return React.createElement(
                                      "li",
                                      { key: i, style: { color: "gray" } },
                                      "No member match"
                                    );
                                  }

                                  return React.createElement(
                                    "li",
                                    {
                                      key: i,
                                      style: { cursor: "pointer", color: "blue" },
                                      onClick: () => handleOverride(row, attempt.member)
                                    },
                                    `${attempt.member.first_name} ${attempt.member.last_name}`
                                  );
                                })
                              )
                            ]
                          )
                        )
                      ]
                  );
                })
              ),

              // PAGINATION
              React.createElement(
                "div",
                {
                  key: "pagination",
                  style: { marginTop: "20px", textAlign: "center" }
                },
                [
                  React.createElement(
                    "button",
                    {
                      key: "prev",
                      onClick: prevPage,
                      disabled: page === 0
                    },
                    "Previous"
                  ),
                  React.createElement(
                    "span",
                    { key: "info", style: { margin: "0 10px" } },
                    "Page " +
                      (page + 1) +
                      " of " +
                      Math.ceil(filtered.length / pageSize)
                  ),
                  React.createElement(
                    "button",
                    {
                      key: "next",
                      onClick: nextPage,
                      disabled: (page + 1) * pageSize >= filtered.length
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