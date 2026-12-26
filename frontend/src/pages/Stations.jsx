import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api/client";

export default function Stations() {
  const [stations, setStations] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const navigate = useNavigate();

  useEffect(() => {
    let active = true;
    api
      .get("/stations")
      .then((res) => {
        if (!active) return;
        setStations(Array.isArray(res.data) ? res.data : res.data?.stations || []);
      })
      .catch((err) => active && setError(err?.response?.data?.message || "Failed to load stations."))
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
    };
  }, []);

  const filtered = stations.filter((s) =>
    (s.name || s.station_name || "").toLowerCase().includes(search.toLowerCase())
  );

  if (loading) return <p className="loading">Loading stations...</p>;
  if (error) return <p className="error">{error}</p>;

  return (
    <div className="page">
      <h1>Stations</h1>
      <p className="card-sub" style={{ marginTop: -8, marginBottom: 16 }}>
        Pick a station to see its available bikes.
      </p>

      <input
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        placeholder="Search station"
      />

      {filtered.length === 0 ? (
        <p className="empty">No stations match "{search}".</p>
      ) : (
        <ul className="grid">
          {filtered.map((s) => {
            const id = s.id ?? s.station_id;
            const free = s.available_bikes ?? s.bikes_available ?? 0;
            return (
              <li key={id} className="card">
                <div>
                  <div className="card-title">{s.name || s.station_name}</div>
                  <span className={free > 0 ? "badge" : "badge badge-empty"}>
                    {free} {free === 1 ? "bike" : "bikes"} free
                  </span>
                </div>
                <button
                  onClick={() => navigate(`/bikes?stationId=${id}`)}
                  disabled={free === 0}
                >
                  View bikes
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
