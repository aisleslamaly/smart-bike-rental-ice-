-- 04_milestone3_changes.sql (safe to re-run)
ALTER TABLE bikes
  ADD COLUMN IF NOT EXISTS lock_state VARCHAR(10) NOT NULL DEFAULT 'LOCKED',
  ADD COLUMN IF NOT EXISTS lat DOUBLE PRECISION,
  ADD COLUMN IF NOT EXISTS lng DOUBLE PRECISION,
  ADD COLUMN IF NOT EXISTS location_updated_at TIMESTAMPTZ,
  ADD COLUMN IF NOT EXISTS qr_data_url TEXT;

ALTER TABLE rentals
  ADD COLUMN IF NOT EXISTS start_station_id BIGINT REFERENCES stations(station_id),
  ADD COLUMN IF NOT EXISTS end_station_id BIGINT REFERENCES stations(station_id),
  ADD COLUMN IF NOT EXISTS co2_saved_g NUMERIC(10,2),
  ADD COLUMN IF NOT EXISTS calories_burned NUMERIC(10,2);

DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'uq_users_email') THEN
    ALTER TABLE users ADD CONSTRAINT uq_users_email UNIQUE (email);
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'chk_bikes_lock_state') THEN
    ALTER TABLE bikes ADD CONSTRAINT chk_bikes_lock_state CHECK (lock_state IN ('LOCKED', 'UNLOCKED'));
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'uq_bikes_qr_code') THEN
    ALTER TABLE bikes ADD CONSTRAINT uq_bikes_qr_code UNIQUE (qr_code);
  END IF;
END $$;

UPDATE bikes SET lock_state = 'UNLOCKED' WHERE bike_status = 'rented';