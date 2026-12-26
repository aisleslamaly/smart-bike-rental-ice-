import { useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import api from "../api/client";

export default function Bikes() {
  const [bikes, setBikes] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const stationId = params.get("stationId");

  useEffect(() => {
    let active = true;
    api
      .get("/bikes", { params: stationId ? { station_id: stationId } : {} })
      .then((res) => {
        if (!active) return;
        setBikes(Array.isArray(res.data) ? res.data : res.data?.bikes || []);
      })
      .catch((err) => active && setError(err?.response?.data?.message || "Failed to load bikes."))
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
    };
  }, [stationId]);

  const filtered = bikes.filter((b) =>
    `${b.id ?? b.bike_id ?? ""} ${b.bike_number ?? ""} ${b.code ?? b.qr_code ?? ""}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  if (loading) return <p className="loading">Loading bikes...</p>;
  if (error) return <p className="error">{error}</p>;

  return (
    <div className="page">
      <h1>{stationId ? "Bikes at this station" : "All bikes"}</h1>
      {stationId && (
        <button className="btn-secondary" style={{ marginBottom: 16 }} onClick={() => navigate("/stations")}>
          ← Back to stations
        </button>
      )}

      <input
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        placeholder="Search by bike number"
      />

      {filtered.length === 0 ? (
        <p className="empty">No bikes found.</p>
      ) : (
        <ul className="grid">
          {filtered.map((b) => {
            const id = b.id ?? b.bike_id;
            const status = (b.status ?? b.bike_status ?? "unknown").toLowerCase();
            const available = status === "available";
            const type = b.bike_type ?? b.type;
            const battery = b.battery_level;
            const price = b.price_per_minute;
            return (
              <li key={id} className="card">
                <div>
                  <div className="card-title">{b.bike_number || `Bike #${id}`}</div>
                  <div className="card-sub">
                    {[type, b.model].filter(Boolean).join(" · ")}
                  </div>
                  <div className="card-sub">
                    {battery != null && <>🔋 {battery}% </>}
                  </div>
                  <span className={available ? "badge" : "badge badge-empty"}>
                    {status}
                  </span>
                </div>
                <button onClick={() => navigate(`/unlock/${id}`)} disabled={!available}>
                  Unlock
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}