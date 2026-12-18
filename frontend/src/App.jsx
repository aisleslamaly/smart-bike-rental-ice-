import { useEffect, useState } from "react";
import api from "./api/client";

function App() {
  const [status, setStatus] = useState("Connecting...");

  useEffect(() => {
    api.get("/health")
      .then(() => setStatus("Backend connected successfully!"))
      .catch(() => setStatus("Connection failed"));
  }, []);

  return (
    <div style={{ textAlign: "center", padding: "50px" }}>
      <h1>Smart Bike Rental</h1>
      <h2>{status}</h2>
    </div>
  );
}

export default App;