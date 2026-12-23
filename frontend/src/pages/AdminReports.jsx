import { useEffect, useState } from "react";
import api from "../api/client";

function getErrorMessage(error, fallback) {
  return error.response?.data?.error || error.message || fallback;
}

function formatDateTime(value) {
  if (!value) return "Date unavailable";

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Date unavailable";

  return new Intl.DateTimeFormat(undefined, {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(date);
}

function getStatusClass(status) {
  if (!status) return "admin-report-status-unknown";
  const safeStatus = String(status).toLowerCase().replace(/[^a-z0-9-]/g, "-");
  return `admin-report-status-${safeStatus}`;
}

function getSafePhotoHref(value) {
  if (typeof value !== "string" || !value.trim()) return null;

  try {
    const url = new URL(value, window.location.origin);
    return url.protocol === "http:" || url.protocol === "https:" ? url.href : null;
  } catch {
    return null;
  }
}

export default function AdminReports() {
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [reloadCount, setReloadCount] = useState(0);

  useEffect(() => {
    const controller = new AbortController();

    async function loadReports() {
      setLoading(true);
      setError("");

      try {
        const response = await api.get("/reports", {
          signal: controller.signal,
        });

        if (!Array.isArray(response.data)) {
          throw new Error("The server returned an unexpected reports response.");
        }

        setReports(response.data);
      } catch (requestError) {
        if (controller.signal.aborted) return;
        setError(getErrorMessage(requestError, "Unable to load damage reports."));
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }

    loadReports();
    return () => controller.abort();
  }, [reloadCount]);

  return (
    <main className="page admin-reports-page" aria-busy={loading}>
      <header className="admin-reports-header">
        <p className="admin-reports-eyebrow">ADMINISTRATION</p>
        <h1>Damage Reports</h1>
        <p>Review reports submitted for bikes in the fleet.</p>
      </header>

      <section className="admin-reports-panel" aria-labelledby="admin-reports-list-title">
        <div className="admin-reports-list-heading">
          <div>
            <h2 id="admin-reports-list-title">Submitted reports</h2>
            {!loading && !error && (
              <p>{reports.length} {reports.length === 1 ? "report" : "reports"}</p>
            )}
          </div>
          {error && (
            <button type="button" onClick={() => setReloadCount((count) => count + 1)}>
              Try again
            </button>
          )}
        </div>

        {loading ? (
          <p className="admin-reports-message" role="status">Loading damage reports...</p>
        ) : error ? (
          <p className="admin-reports-message admin-reports-error" role="alert">{error}</p>
        ) : reports.length === 0 ? (
          <div className="admin-reports-empty">
            <h3>No damage reports yet</h3>
            <p>Submitted bike damage reports will appear here.</p>
          </div>
        ) : (
          <div className="admin-report-cards">
            {reports.map((report) => {
              const photoHref = getSafePhotoHref(report.photo_url);

              return (
                <article className="admin-report-card" key={report.report_id}>
                  <div className="admin-report-heading">
                    <div>
                      <p className="admin-report-id">Report #{report.report_id}</p>
                      <h3>
                        {report.bike_number
                          ? `Bike ${report.bike_number}`
                          : `Bike #${report.bike_id}`}
                      </h3>
                      <p className="admin-report-bike-id">Bike ID: {report.bike_id}</p>
                    </div>
                    <span className={`admin-report-status ${getStatusClass(report.report_status)}`}>
                      {report.report_status || "Status not set"}
                    </span>
                  </div>

                  <p className="admin-report-description">
                    {report.report_description || "No description provided."}
                  </p>

                  <dl className="admin-report-details">
                    <div>
                      <dt>Reported by</dt>
                      <dd>{report.reported_by || "Not available"}</dd>
                    </div>
                    <div>
                      <dt>Submitted</dt>
                      <dd>{formatDateTime(report.report_date)}</dd>
                    </div>
                    <div>
                      <dt>Photo</dt>
                      <dd>
                        {photoHref ? (
                          <a href={photoHref} target="_blank" rel="noreferrer">
                            View attachment
                          </a>
                        ) : (
                          report.photo_url || "No photo attached"
                        )}
                      </dd>
                    </div>
                  </dl>
                </article>
              );
            })}
          </div>
        )}
      </section>
    </main>
  );
}
