import { useEffect, useState } from "react";
import api from "../api/client";

function formatDateTime(value) {
  if (!value) return "Not available";

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Not available";

  return new Intl.DateTimeFormat(undefined, {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(date);
}

function formatDuration(value) {
  if (value == null || !Number.isFinite(Number(value)) || Number(value) < 0) {
    return "Not available";
  }

  const totalMinutes = Math.round(Number(value));
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;

  return hours ? `${hours}h ${minutes}m` : `${minutes} min`;
}

function formatMetric(value, unit) {
  if (value == null || !Number.isFinite(Number(value))) return "Not available";

  return `${Number(value).toLocaleString(undefined, {
    maximumFractionDigits: 1,
  })} ${unit}`;
}

function Metric({ label, value }) {
  return (
    <div className="history-metric">
      <dt>{label}</dt>
      <dd>{value}</dd>
    </div>
  );
}

export default function History() {
  const [rentals, setRentals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [retryCount, setRetryCount] = useState(0);

  useEffect(() => {
    const controller = new AbortController();

    async function loadHistory() {
      setLoading(true);
      setError("");

      try {
        const response = await api.get("/rentals/history", {
          signal: controller.signal,
        });

        if (!Array.isArray(response.data)) {
          throw new Error("The server returned an unexpected rental history response.");
        }

        setRentals(response.data);
      } catch (requestError) {
        if (controller.signal.aborted) return;

        setError(
          requestError.response?.data?.error ||
            requestError.message ||
            "Unable to load your rental history."
        );
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }

    loadHistory();
    return () => controller.abort();
  }, [retryCount]);

  return (
    <main className="page history-page" aria-busy={loading}>
      <header className="history-header">
        <p className="history-eyebrow">YOUR RIDES</p>
        <h1>Rental History</h1>
        <p>Review your recent trips and ride details.</p>
      </header>

      {loading ? (
        <div className="history-state" role="status">
          Loading your rental history...
        </div>
      ) : error ? (
        <div className="history-state history-error" role="alert">
          <p>{error}</p>
          <button type="button" onClick={() => setRetryCount((count) => count + 1)}>
            Try again
          </button>
        </div>
      ) : rentals.length === 0 ? (
        <div className="history-state history-empty">
          <h2>No trips to show</h2>
          <p>
            No rides yet. Your rental history will appear here after your first bike ride.
          </p>
        </div>
      ) : (
        <section className="history-list" aria-label="Your rental history">
          {rentals.map((rental) => {
            const isActive = rental.is_active === true;

            return (
              <article className="history-card" key={rental.rental_id}>
                <div className="history-card-header">
                  <div>
                    <p className="history-card-label">Bike</p>
                    <h2>
                      {rental.bike_number
                        ? `Bike ${rental.bike_number}`
                        : `Bike #${rental.bike_id}`}
                    </h2>
                  </div>
                  <span
                    className={`history-status${isActive ? " history-status-active" : ""}`}
                  >
                    {isActive ? "In progress" : "Completed"}
                  </span>
                </div>

                <div className="history-route">
                  <div>
                    <span>From</span>
                    <strong>{rental.start_station || "Station unavailable"}</strong>
                  </div>
                  <div>
                    <span>To</span>
                    <strong>
                      {isActive
                        ? "Ride in progress"
                        : rental.end_station || "Station unavailable"}
                    </strong>
                  </div>
                </div>

                <dl className="history-metrics">
                  <Metric label="Started" value={formatDateTime(rental.start_time)} />
                  <Metric
                    label="Duration"
                    value={formatDuration(rental.duration_min)}
                  />
                  <Metric
                    label="Distance"
                    value={formatMetric(rental.distance_km, "km")}
                  />
                  <Metric
                    label="CO2 saved"
                    value={formatMetric(rental.co2_saved_g, "g")}
                  />
                  <Metric
                    label="Calories"
                    value={formatMetric(rental.calories_burned, "kcal")}
                  />
                </dl>
              </article>
            );
          })}
        </section>
      )}
    </main>
  );
}
