import { useEffect, useRef, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Html5Qrcode } from "html5-qrcode";
import api from "../api/client";

export default function Unlock() {
  const { bikeId } = useParams();
  const navigate = useNavigate();
  const scannerRef = useRef(null);
  const [code, setCode] = useState("");
  const [scanning, setScanning] = useState(false);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const stopScanner = async () => {
    const inst = scannerRef.current;
    if (!inst) return;
    try {
      if (inst.isScanning) await inst.stop();
      await inst.clear();
    } catch {
      // Scanner cleanup can fail if it has already stopped.
    }
    scannerRef.current = null;
    setScanning(false);
  };

  useEffect(() => () => { stopScanner(); }, []);

  const unlockBike = async (qrPayload) => {
    if (!navigator.onLine) return setError("You are offline. Unlocking a bike needs internet.");
    setSubmitting(true);
    setError("");
    try {
      const res = await api.post(`/bikes/${bikeId}/unlock`, { qr_payload: qrPayload });
      const data = res.data?.rental || res.data || {};
      await stopScanner();
      navigate("/ride", { state: { bikeId, rentalId: data.rental_id ?? data.id } });
    } catch (err) {
      const status = err?.response?.status;
      if (!err?.response) setError("Network error. Check your connection.");
      else if (status === 400) setError(err.response.data?.error || err.response.data?.message || "Invalid QR code.");
      else if (status === 409) setError(err.response.data?.error || err.response.data?.message || "This bike is taken, or you already have an active ride.");
      else setError(err.response.data?.error || err.response.data?.message || "Unlock failed.");
    } finally {
      setSubmitting(false);
    }
  };

  const startScanner = async () => {
    if (scannerRef.current) return;
    setError("");
    const inst = new Html5Qrcode("qr-reader");
    scannerRef.current = inst;
    setScanning(true);
    try {
      await inst.start({ facingMode: "environment" }, { fps: 10, qrbox: 220 }, (text) => {
        setCode(text);
        unlockBike(text);
      });
    } catch {
      setError("Camera unavailable. Enter the code manually.");
      await stopScanner();
    }
  };

  return (
    <div className="page narrow">
      <h1>Unlock bike #{bikeId}</h1>

      <div className="panel">
        <h3>Scan the QR code</h3>
        <p className="card-sub">Point your camera at the code on the bike.</p>
        <div id="qr-reader" />
        {!scanning ? (
          <button type="button" className="full" onClick={startScanner}>Scan QR code</button>
        ) : (
          <button type="button" className="btn-secondary full" onClick={stopScanner}>Stop camera</button>
        )}
      </div>

      <div className="panel">
        <h3>Or enter the code</h3>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            code.trim() ? unlockBike(code.trim()) : setError("Enter the bike's QR code.");
          }}
        >
          <input
            value={code}
            onChange={(e) => setCode(e.target.value)}
            placeholder="QR code printed on the bike"
          />
          <button type="submit" className="full" disabled={submitting}>
            {submitting ? "Unlocking..." : "Unlock bike"}
          </button>
        </form>
      </div>

      {error && <p className="error">{error}</p>}
      <button type="button" className="btn-secondary" onClick={() => navigate(-1)}>← Back</button>
    </div>
  );
}