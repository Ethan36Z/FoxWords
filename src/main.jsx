import React from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import App from "./App";
import "./global.css";
import { applyAccent, applyAppearance, loadAccent, loadAppearance } from "./appearance";
import { API_BASE } from "./apiBase";

applyAppearance(loadAppearance());
applyAccent(loadAccent());
// the accent colour is shared (FoxWords Lens uses it too): the server's choice wins
fetch(API_BASE + "/api/settings")
  .then((r) => (r.ok ? r.json() : null))
  .then((s) => {
    if (s && typeof s.accent === "string" && s.accent !== loadAccent()) applyAccent(s.accent);
  })
  .catch(() => {});

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </React.StrictMode>
);