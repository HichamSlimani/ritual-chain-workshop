import React from "react";
import ReactDOM from "react-dom/client";
import { NullScriptApp } from "@/app/NullScriptApp";
import "@/styles/globals.css";

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <NullScriptApp />
  </React.StrictMode>,
);
