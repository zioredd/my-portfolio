import React from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import "@fontsource-variable/anybody/wdth.css";
import "@fontsource-variable/hanken-grotesk/wght.css";
import "@fontsource-variable/noto-sans-ethiopic/wdth.css";
import "./styles/ethiopic-name.css";
import "./styles/base.css";
import App from "./App.jsx";
import { LangProvider } from "./lib/i18n.jsx";

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <BrowserRouter>
      <LangProvider>
        <App />
      </LangProvider>
    </BrowserRouter>
  </React.StrictMode>,
);
