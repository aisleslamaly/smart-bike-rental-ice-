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
    `${b.id ?? b.bike_id ?? ""} ${b.code ?? b.qr_code ?? ""}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  if (loading) return <p>Loading bikes...</p>;
  if (error) return <p>{error}</p>;

  return (
    <div>
      <input
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        placeholder="Search bike"
      />
      <ul>
        {filtered.map((b) => {
          const id = b.id ?? b.bike_id;
          return (
            <li key={id}>
              Bike #{id} — {b.status}
              <button onClick={() => navigate(`/unlock/${id}`)}>Unlock</button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}