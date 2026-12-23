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
    if (!navigator.onLine) return setError("Offline. Unlock requires internet.");
    setSubmitting(true);
    setError("");
    try {
      const res = await api.post(`/bikes/${bikeId}/unlock`, { qr_code: qrPayload });
      const data = res.data?.rental || res.data || {};
      await stopScanner();
      navigate("/ride", { state: { bikeId, rentalId: data.rental_id ?? data.id } });
    } catch (err) {
      const status = err?.response?.status;
      if (!err?.response) setError("Offline or network error.");
      else if (status === 400) setError(err.response.data?.message || "Invalid QR code.");
      else if (status === 409) setError(err.response.data?.message || "Bike taken or active rental.");
      else setError(err.response.data?.message || "Unlock failed.");
    } finally {
      setSubmitting(false);
    }
  };

  const startScanner = async () => {
    if (scannerRef.current) return;
    const inst = new Html5Qrcode("qr-reader");
    scannerRef.current = inst;
    setScanning(true);
    try {
      await inst.start({ facingMode: "environment" }, { fps: 10, qrbox: 220 }, (text) => {
        setCode(text);
        unlockBike(text);
      });
    } catch {
      setError("Camera unavailable. Enter code manually.");
      await stopScanner();
    }
  };

  return (
    <div>
      <h2>Unlock Bike #{bikeId}</h2>
      <div id="qr-reader" style={{ width: 280 }} />
      {!scanning ? (
        <button type="button" onClick={startScanner}>Scan QR</button>
      ) : (
        <button type="button" onClick={stopScanner}>Stop Camera</button>
      )}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          code.trim() ? unlockBike(code.trim()) : setError("Enter a QR code.");
        }}
      >
        <input
          value={code}
          onChange={(e) => setCode(e.target.value)}
          placeholder="Manual QR code"
        />
        <button type="submit" disabled={submitting}>Unlock</button>
      </form>
      {error && <p>{error}</p>}
    </div>
  );
}