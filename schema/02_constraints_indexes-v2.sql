-- ============================================================================
-- SMART BIKE RENTAL DATABASE DESIGN - MILESTONE 2
-- File: schema/02_constraints_indexes.sql (v2 - Fixed completion_date typo)
-- Description: Independent SQL script for domain constraints, business rules,
--              and custom performance/uniqueness indexes.
-- Execution: Run this script in pgAdmin Query Tool AFTER running 01_create_tables.sql
-- ============================================================================

-- ----------------------------------------------------------------------------
-- 1. USERS CONSTRAINTS (US-001, US-002)
-- ----------------------------------------------------------------------------
ALTER TABLE users 
    ADD CONSTRAINT chk_users_role 
    CHECK (role IN ('rider', 'admin', 'operator')),
    
    ADD CONSTRAINT chk_users_verification 
    CHECK (verification_status IN ('pending', 'verified', 'rejected')),
    
    ADD CONSTRAINT chk_users_account_status 
    CHECK (account_status IN ('active', 'suspended', 'closed'));

-- ----------------------------------------------------------------------------
-- 2. STATIONS CONSTRAINTS (US-004)
-- ----------------------------------------------------------------------------
ALTER TABLE stations 
    ADD CONSTRAINT chk_stations_capacity 
    CHECK (capacity > 0),
    
    ADD CONSTRAINT chk_stations_status 
    CHECK (station_status IN ('active', 'maintenance', 'inactive'));

-- ----------------------------------------------------------------------------
-- 3. BIKES CONSTRAINTS (US-005)
-- ----------------------------------------------------------------------------
ALTER TABLE bikes 
    ADD CONSTRAINT chk_bikes_battery 
    CHECK (battery_level BETWEEN 0 AND 100),
    
    ADD CONSTRAINT chk_bikes_price 
    CHECK (price_per_minute >= 0),
    
    ADD CONSTRAINT chk_bikes_status 
    CHECK (bike_status IN ('available', 'rented', 'reserved', 'maintenance', 'offline'));

-- ----------------------------------------------------------------------------
-- 4. RIDING ZONES CONSTRAINTS (US-006)
-- ----------------------------------------------------------------------------
ALTER TABLE riding_zones 
    ADD CONSTRAINT chk_riding_zones_status 
    CHECK (zone_status IN ('active', 'restricted', 'inactive'));

-- ----------------------------------------------------------------------------
-- 5. RESERVATION CONSTRAINTS (US-007)
-- ----------------------------------------------------------------------------
ALTER TABLE reservations 
    ADD CONSTRAINT chk_reservations_expiration 
    CHECK (expiration_time > reservation_time),
    
    ADD CONSTRAINT chk_reservations_status 
    CHECK (reservation_status IN ('active', 'fulfilled', 'expired', 'cancelled'));

-- ----------------------------------------------------------------------------
-- 6. RENTALS CONSTRAINTS & BUSINESS RULES (US-008)
-- ----------------------------------------------------------------------------
ALTER TABLE rentals 
    ADD CONSTRAINT chk_rentals_time_order 
    CHECK (end_time IS NULL OR end_time >= start_time),
    
    ADD CONSTRAINT chk_rentals_total_cost 
    CHECK (total_cost IS NULL OR total_cost >= 0),
    
    ADD CONSTRAINT chk_rentals_status 
    CHECK (rental_status IN ('active', 'completed', 'cancelled'));

-- Business Rule: Enforce max 1 active rental per rider simultaneously
CREATE UNIQUE INDEX IF NOT EXISTS one_active_rental_per_user 
    ON rentals (user_id) 
    WHERE end_time IS NULL;

-- ----------------------------------------------------------------------------
-- 7. LOCATION SHARINGS CONSTRAINTS (US-009)
-- ----------------------------------------------------------------------------
ALTER TABLE location_sharings 
    ADD CONSTRAINT chk_location_sharings_time 
    CHECK (sharing_end_time IS NULL OR sharing_end_time >= sharing_start_time),
    
    ADD CONSTRAINT chk_location_sharings_status 
    CHECK (sharing_status IN ('active', 'completed', 'cancelled'));

-- ----------------------------------------------------------------------------
-- 8. PAYMENTS CONSTRAINTS (US-011)
-- ----------------------------------------------------------------------------
ALTER TABLE payments 
    ADD CONSTRAINT chk_payments_amount 
    CHECK (amount >= 0),
    
    ADD CONSTRAINT chk_payments_method 
    CHECK (payment_method IN ('credit_card', 'debit_card', 'apple_pay', 'google_pay', 'wallet')),
    
    ADD CONSTRAINT chk_payments_status 
    CHECK (payment_status IN ('pending', 'completed', 'failed', 'refunded'));

-- ----------------------------------------------------------------------------
-- 9. DAMAGE REPORTS CONSTRAINTS (US-012)
-- ----------------------------------------------------------------------------
ALTER TABLE damage_reports 
    ADD CONSTRAINT chk_damage_reports_status 
    CHECK (report_status IN ('submitted', 'under_review', 'resolved', 'dismissed'));

-- ----------------------------------------------------------------------------
-- 10. MAINTENANCE RECORDS CONSTRAINTS (US-013)
-- ----------------------------------------------------------------------------
ALTER TABLE maintenance_records 
    ADD CONSTRAINT chk_maintenance_completion 
    CHECK (completion_date IS NULL OR completion_date >= start_date),
    
    ADD CONSTRAINT chk_maintenance_status 
    CHECK (maintenance_status IN ('scheduled', 'in_progress', 'completed', 'cancelled'));
