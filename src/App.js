import React, { useState } from "react";

export default function App() {
  const [rosterFile, setRosterFile] = useState(null);
  const [contribFile, setContribFile] = useState(null);
  const [results, setResults] = useState([]);
  const [didNotGive, setDidNotGive] = useState([]);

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
  function cap(str) {
    if (!str) return "";
    return str
      .split(/[\s-]+/) // split on spaces or hyphens
      .map(word => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
      .join(" ");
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
        setDidNotGive(data.did_not_give);
        setPage(0);
      })
      .catch(err => console.error("Contrib upload error:", err));
  }
  React.createElement(
    "div",
    { style: { margin: "10px 0", fontWeight: "bold" } },
    `Total Did Not Give: ${didNotGive.length}`
  )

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
                    React.createElement("th", { key: "h1" }, "First Name"),
                    React.createElement("th", { key: "h2" }, "lastName"),
                    React.createElement("th", { key: "h3" }, "Email"),
                    React.createElement("th", { key: "h4" }, "Region"),
                    React.createElement("th", { key: "h5" }, "Date")
                  ]
                )
              ),

              // BODY
              React.createElement(
                "tbody",
                { key: "tbody-didnotgive" },
                didNotGive.map((member, index) => {
                  return React.createElement(
                    "tr",
                    { key: index },
                    [
                      React.createElement("td", { key: "fn" }, cap(member.first_name)),
                      React.createElement("td", { key: "ln" }, cap(member.last_name)),
                      React.createElement("td", { key: "email" }, member.email),
                      React.createElement("td", { key: "region" }, cap(member.region) || "")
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