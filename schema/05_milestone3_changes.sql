SELECT table_schema, table_name
FROM information_schema.tables
WHERE table_schema NOT IN ('pg_catalog', 'information_schema');
SELECT column_name, data_type
FROM information_schema.columns
WHERE table_name = 'reservations'
ORDER BY ordinal_position;
SELECT column_name, data_type
FROM information_schema.columns
WHERE table_name = 'bikes'
ORDER BY ordinal_position;
ALTER TABLE bikes
  ADD COLUMN IF NOT EXISTS lock_state VARCHAR(10) NOT NULL DEFAULT 'LOCKED',
  ADD COLUMN IF NOT EXISTS lat DOUBLE PRECISION,
  ADD COLUMN IF NOT EXISTS lng DOUBLE PRECISION,
  ADD COLUMN IF NOT EXISTS location_updated_at TIMESTAMPTZ,
  ADD COLUMN IF NOT EXISTS qr_data_url TEXT;

CREATE TABLE IF NOT EXISTS rentals (
  rental_id        BIGSERIAL PRIMARY KEY,
  user_id          BIGINT NOT NULL REFERENCES users(user_id),
  bike_id          BIGINT NOT NULL REFERENCES bikes(bike_id),
  start_station_id BIGINT REFERENCES stations(station_id),
  end_station_id   BIGINT REFERENCES stations(station_id),
  start_time       TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  end_time         TIMESTAMPTZ,
  distance_km      NUMERIC(10,2),
  co2_saved_g      NUMERIC(10,2),
  calories_burned  NUMERIC(10,2)
);

DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'chk_bikes_lock_state') THEN
    ALTER TABLE bikes ADD CONSTRAINT chk_bikes_lock_state
      CHECK (lock_state IN ('LOCKED', 'UNLOCKED'));
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'uq_bikes_qr_code') THEN
    ALTER TABLE bikes ADD CONSTRAINT uq_bikes_qr_code UNIQUE (qr_code);
  END IF;
END $$;
SELECT column_name FROM information_schema.columns
WHERE table_name = 'bikes'
AND column_name IN ('lock_state','lat','lng','location_updated_at','qr_data_url');
SELECT column_name FROM information_schema.columns
WHERE table_name = 'rentals';

ALTER TABLE damage_reports ALTER COLUMN report_status SET DEFAULT 'open';
UPDATE damage_reports SET report_status = 'open' WHERE report_status IS NULL;
-- Default status for damage reports
ALTER TABLE damage_reports ALTER COLUMN report_status SET DEFAULT 'open';
UPDATE damage_reports SET report_status = 'open' WHERE report_status IS NULL;
