import React from "react";
import { createRoot } from "react-dom/client";
import App from "./App";
import {worker} from "./api/mocks/browser";
const container = document.getElementById("root");

if (!container) {
  throw new Error('Root element "#root" not found. Check public/index.html.');
}
async function enableMocks() {
    if (process.env.NODE_ENV === 'development') {
        // await worker.start();
    }
}
await enableMocks();

createRoot(container).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
