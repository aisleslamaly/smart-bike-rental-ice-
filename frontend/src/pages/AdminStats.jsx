import { useEffect, useState } from "react";
import api from "../api/client";

const SUMMARY_CARDS = [
  { key: "total_bikes", label: "Total bikes", format: "count" },
  { key: "total_stations", label: "Total stations", format: "count" },
  { key: "total_users", label: "Total users", format: "count" },
  { key: "total_riders", label: "Riders", format: "count" },
  { key: "total_rentals", label: "Total rentals", format: "count" },
  { key: "active_rentals", label: "Active rentals", format: "count" },
  { key: "total_distance_km", label: "Distance cycled", format: "distance" },
  { key: "total_co2_saved_g", label: "CO₂ saved", format: "co2" },
  { key: "total_calories_burned", label: "Calories burned", format: "calories" },
  { key: "total_reports", label: "Damage reports", format: "count" },
];

function getErrorMessage(error) {
  return (
    error.response?.data?.error ||
    error.response?.data?.message ||
    error.message ||
    "Unable to load admin statistics."
  );
}

function formatMetric(value, format) {
  if (value == null || value === "" || !Number.isFinite(Number(value))) {
    return "—";
  }

  const number = Number(value);
  const formatted = new Intl.NumberFormat(undefined, {
    maximumFractionDigits: format === "count" ? 0 : 2,
  }).format(number);

  if (format === "distance") return `${formatted} km`;
  if (format === "co2") return `${formatted} g`;
  if (format === "calories") return `${formatted} kcal`;
  return formatted;
}

function StatusChart({ title, data, emptyMessage }) {
  const entries = Object.entries(data || {}).filter(([, count]) =>
    Number.isFinite(Number(count))
  );
  const maxCount = Math.max(0, ...entries.map(([, count]) => Number(count)));

  return (
    <section className="admin-stats-chart" aria-label={title}>
      <h2>{title}</h2>
      {entries.length === 0 ? (
        <p className="admin-stats-chart-empty">{emptyMessage}</p>
      ) : (
        <ul className="admin-stats-bars">
          {entries.map(([status, count]) => {
            const numericCount = Number(count);
            const width = maxCount > 0 ? (numericCount / maxCount) * 100 : 0;

            return (
              <li className="admin-stats-bar-row" key={status}>
                <span className="admin-stats-bar-label">
                  {String(status).replaceAll("_", " ")}
                </span>
                <span className="admin-stats-bar-track" aria-hidden="true">
                  <span
                    className="admin-stats-bar-fill"
                    style={{ width: `${width}%` }}
                  />
                </span>
                <span className="admin-stats-bar-count">{numericCount}</span>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}

export default function AdminStats() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [reloadCount, setReloadCount] = useState(0);

  useEffect(() => {
    const controller = new AbortController();

    async function loadStats() {
      setLoading(true);
      setError("");

      try {
        const response = await api.get("/admin/stats", {
          signal: controller.signal,
        });

        if (
          !response.data ||
          typeof response.data !== "object" ||
          Array.isArray(response.data)
        ) {
          throw new Error("The server returned an unexpected statistics response.");
        }

        setStats(response.data);
      } catch (requestError) {
        if (controller.signal.aborted) return;
        setError(getErrorMessage(requestError));
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }

    loadStats();
    return () => controller.abort();
  }, [reloadCount]);

  const hasActivity = stats && SUMMARY_CARDS.some(({ key }) => Number(stats[key]) > 0);

  return (
    <main className="page admin-stats-page" aria-busy={loading}>
      <header className="admin-stats-header">
        <p className="admin-stats-eyebrow">ADMINISTRATION</p>
        <h1>Admin Statistics</h1>
        <p>Current fleet, rider, rental, and damage report totals.</p>
      </header>

      {loading ? (
        <p className="admin-stats-message" role="status">Loading statistics...</p>
      ) : error ? (
        <section className="admin-stats-error-panel" role="alert">
          <p>{error}</p>
          <button type="button" onClick={() => setReloadCount((count) => count + 1)}>
            Try again
          </button>
        </section>
      ) : stats ? (
        <>
          {!hasActivity && (
            <p className="admin-stats-empty-notice">
              No activity has been recorded yet. Statistics will update as the fleet is used.
            </p>
          )}

          <section className="admin-stats-summary" aria-label="Summary statistics">
            {SUMMARY_CARDS.map(({ key, label, format }) => (
              <article className="admin-stats-card" key={key}>
                <h2>{label}</h2>
                <p>{formatMetric(stats[key], format)}</p>
              </article>
            ))}
          </section>

          <div className="admin-stats-charts">
            <StatusChart
              title="Bikes by status"
              data={stats.bikes_by_status}
              emptyMessage="No bike status data is available."
            />
            <StatusChart
              title="Damage reports by status"
              data={stats.reports_by_status}
              emptyMessage="No damage report status data is available."
            />
          </div>
        </>
      ) : null}
    </main>
  );
}
