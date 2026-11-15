
-- ============================================================================
-- SMART BIKE RENTAL DATABASE DESIGN - MILESTONE 2
-- File: schema/03_seed_data-v4.sql
-- Description: Perfect, clean seed data script for PostgreSQL pgAdmin 4.
--              Includes TRUNCATE ... RESTART IDENTITY CASCADE so it can be re-run
--              infinitely without primary key, sequence, or ON CONFLICT errors.
-- ============================================================================

-- Safely clear all existing data and reset auto-increment ID counters to 1
TRUNCATE TABLE 
    maintenance_records,
    damage_reports,
    payments,
    trip_locations,
    location_sharings,
    rentals,
    reservations,
    riding_zones,
    bikes,
    stations,
    trusted_contacts,
    users
RESTART IDENTITY CASCADE;

-- 1. USERS SEED DATA
INSERT INTO users (name, email, phone_number, password_hash, role, id_type, id_number, verification_status, account_status, location_permission_granted)
VALUES 
('Alice Smith', 'alice@example.com', '+15550101', '$2b$12$hash_alice_123', 'rider', 'driver_license', 'DL-987654', 'verified', 'active', TRUE),
('Bob Johnson', 'bob@example.com', '+15550102', '$2b$12$hash_bob_456', 'rider', 'passport', 'PASS-123456', 'verified', 'active', TRUE),
('Carol Admin', 'carol.admin@smartbike.com', '+15550103', '$2b$12$hash_admin_789', 'admin', 'national_id', 'NID-555444', 'verified', 'active', TRUE),
('Dave Operator', 'dave.op@smartbike.com', '+15550104', '$2b$12$hash_op_321', 'operator', 'national_id', 'NID-666777', 'verified', 'active', TRUE);

-- 2. TRUSTED_CONTACTS SEED DATA (user_id 1 and 2 exist from above)
INSERT INTO trusted_contacts (user_id, contact_name, contact_phone)
VALUES 
(1, 'Charlie Smith', '+15559901'),
(2, 'David Johnson', '+15559902');

-- 3. STATIONS SEED DATA
INSERT INTO stations (station_name, latitude, longitude, capacity, station_status, is_return_eligible)
VALUES 
('Central Square Terminal', 42.365100, -71.103500, 20, 'active', TRUE),
('Harvard Yard Hub', 42.377000, -71.116700, 15, 'active', TRUE),
('MIT Media Lab Station', 42.360100, -71.087300, 25, 'active', TRUE);

-- 4. BIKES SEED DATA (station_ids 1, 2, 3 exist from above)
INSERT INTO bikes (station_id, bike_number, qr_code, bike_type, model, battery_level, bike_status, price_per_minute)
VALUES 
(1, 'BK-1001', 'QR-BK-1001-A', 'e-bike', 'City Cruiser E1', 85, 'available', 0.25),
(1, 'BK-1002', 'QR-BK-1002-B', 'city', 'Standard Pedal v2', 100, 'rented', 0.15),
(2, 'BK-1003', 'QR-BK-1003-C', 'e-bike', 'City Cruiser E1', 45, 'available', 0.25),
(3, 'BK-1004', 'QR-BK-1004-D', 'mountain', 'Trail Blazer 500', 90, 'maintenance', 0.20);

-- 5. RIDING_ZONES SEED DATA
INSERT INTO riding_zones (zone_name, boundary_coordinates, zone_status)
VALUES 
('Downtown Speed Zone', '{"type": "Polygon", "coordinates": [[[-71.11, 42.36], [-71.09, 42.36], [-71.09, 42.37], [-71.11, 42.37], [-71.11, 42.36]]]}'::jsonb, 'active'),
('University Campus Zone', '{"type": "Polygon", "coordinates": [[[-71.12, 42.37], [-71.10, 42.37], [-71.10, 42.38], [-71.12, 42.38], [-71.12, 42.37]]]}'::jsonb, 'active');

-- 6. RESERVATIONS SEED DATA (user_id 1, 2 and bike_id 1, 3 exist)
INSERT INTO reservations (user_id, bike_id, reservation_time, expiration_time, reservation_status)
VALUES 
(1, 1, CURRENT_TIMESTAMP - INTERVAL '30 minutes', CURRENT_TIMESTAMP - INTERVAL '15 minutes', 'fulfilled'),
(2, 3, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP + INTERVAL '15 minutes', 'active');

-- 7. RENTALS SEED DATA (user_id 1, 2; bike_id 1, 2; reservation_id 1; zone_id 1, 2 exist)
INSERT INTO rentals (user_id, bike_id, reservation_id, zone_id, start_time, end_time, start_latitude, start_longitude, end_latitude, end_longitude, distance, duration, total_cost, applied_price_per_minute, rental_status, return_lock_confirmed, return_lock_confirmed_at)
VALUES 
(1, 1, 1, 1, CURRENT_TIMESTAMP - INTERVAL '30 minutes', CURRENT_TIMESTAMP, 42.365100, -71.103500, 42.377000, -71.116700, 3.45, INTERVAL '30 minutes', 7.50, 0.25, 'completed', TRUE, CURRENT_TIMESTAMP),
(2, 2, NULL, 2, CURRENT_TIMESTAMP - INTERVAL '10 minutes', NULL, 42.365100, -71.103500, NULL, NULL, NULL, NULL, NULL, 0.15, 'active', FALSE, NULL);

-- 8. LOCATION_SHARINGS SEED DATA (rental_id 1, 2; contact_id 1, 2 exist)
INSERT INTO location_sharings (rental_id, contact_id, sharing_start_time, sharing_end_time, sharing_status)
VALUES 
(1, 1, CURRENT_TIMESTAMP - INTERVAL '30 minutes', CURRENT_TIMESTAMP, 'completed'),
(2, 2, CURRENT_TIMESTAMP - INTERVAL '10 minutes', NULL, 'active');

-- 9. TRIP_LOCATIONS SEED DATA (rental_id 1, 2 exist)
INSERT INTO trip_locations (rental_id, latitude, longitude, recorded_at)
VALUES 
(1, 42.365500, -71.104000, CURRENT_TIMESTAMP - INTERVAL '25 minutes'),
(1, 42.370000, -71.110000, CURRENT_TIMESTAMP - INTERVAL '15 minutes'),
(2, 42.365200, -71.103600, CURRENT_TIMESTAMP - INTERVAL '5 minutes');

-- 10. PAYMENTS SEED DATA (rental_id 1 exists)
INSERT INTO payments (rental_id, amount, payment_method, payment_date, payment_status)
VALUES 
(1, 7.50, 'credit_card', CURRENT_TIMESTAMP, 'completed');

-- 11. DAMAGE_REPORTS SEED DATA (user_id 1, bike_id 4 exist)
INSERT INTO damage_reports (user_id, bike_id, report_description, photo_url, report_date, report_status)
VALUES 
(1, 4, 'Chain slipped off front sprocket and rear brake squealing.', 'dmg_1004.jpg', CURRENT_TIMESTAMP - INTERVAL '2 hours', 'submitted');

-- 12. MAINTENANCE_RECORDS SEED DATA (bike_id 4, admin_id 3 exist; completion_date matches schema)
INSERT INTO maintenance_records (bike_id, admin_id, problem_description, maintenance_status, start_date, completion_date)
VALUES 
(4, 3, 'Replace chain assembly and adjust rear brake tension.', 'in_progress', CURRENT_TIMESTAMP - INTERVAL '1 hour', NULL);
SELECT * FROM users
