# smart-bike-rental-ice-
Smart Bike Rental App — GIU Software Engineering
## Team
| Name | ID | Role in team |
|------|----|--------------|
| Aisl Eslam | 19001216 | Team leader |
| Lojain Ahmed | 19002310 | Member |
| Youssef Ahmed | 19009984 | Member |
| Mohamed Atef | 19003860 | Member |
| Lojain Mohamed | 19008210 | Member |
| Hamza Atef | 19003008 | Member |
| Omar Harirah | 19003409 | Member |
| Yassin Elazab | 19001217 | Member |
## ERD Editable diagram: [erd.drawio](docs/erd.drawio) 
![ERD](docs/erd.png)
\## Traceability: Entities to User Stories Every entity in our relational schema directly corresponds to and is justified by the user stories defined in Milestone 1: | Entity / Table | Justified by User Stories | Business Capability Justified | | :--- | :--- | :--- | | \*\*\`users\`\*\* | US-001, US-002 | Allows riders, admins, and operators to register, verify identity documents, log in, and manage account status. | | \*\*\`trusted\_contacts\`\*\* | US-003 | Enables riders to add emergency contacts for trip safety and real-time location sharing. | | \*\*\`stations\`\*\* | US-004 | Tracks physical bike terminal locations, GPS coordinates, total dock capacity, and station operational status. | | \*\*\`bikes\`\*\* | US-005 | Catalogues physical bikes, battery levels, QR codes, rental rates, and current docking status. | | \*\*\`riding\_zones\`\*\* | US-006 | Defines geofenced operating boundaries and restricted speed/parking zones for bikes. | | \*\*\`reservations\`\*\* | US-007 | Allows riders to hold/reserve a bike prior to pickup before the reservation window expires. | | \*\*\`rentals\`\*\* | US-008 | Tracks active and completed trip rentals, start/end timestamps, GPS start/end locations, duration, total cost, and lock confirmation. | | \*\*\`location\_sharings\`\*\* | US-009 | Manages real-time location-sharing sessions initiated by a rider with their trusted contacts during a trip. | | \*\*\`trip\_locations\`\*\* | US-010 | Stores detailed GPS breadcrumb logs recorded during an active trip for route history. | | \*\*\`payments\`\*\* | US-011 | Processes and logs payment transactions, payment methods (credit card, digital wallet), and payment status for completed trips. | | \*\*\`damage\_reports\`\*\* | US-012 | Enables riders to report broken or damaged bikes with photo links and descriptions. | | \*\*\`maintenance\_records\`\*\*| US-013 | Allows admins and operators to schedule, track, and log repairs for damaged or offline bikes. | ---

## Database
- DBMS: PostgreSQL 16/17
- Database name: smart_bike_rental_ice
- Scripts are in the ‘schema/‘ folder; run them in numeric order.

## Backend (Milestone 3)

Node.js + Express API on the PostgreSQL schema from Milestone 2, secured with JWT.

### How to run
1. `npm install`
2. Copy `.env.example` to `.env` and fill in `DATABASE_URL`, `JWT_SECRET` and `DEVICE_KEY`
3. Run the scripts in `schema/` in the pgAdmin Query Tool (database `smart_bike_rental`)
4. `npm run dev` -> API on `http://localhost:3000/api`

To create an admin: register normally, then run `UPDATE users SET role = 'admin' WHERE email = '...';` and log in again.

### Postman
- Collection link: https://www.postman.com/aisleslam2008-6438615/smart-bike-rental-api/collection/5kx9n7w/smart-bike-rental-api
- Exported collection (v2.1): `postman/smart-bike-rental.postman_collection.json`
- Before running, set `riderPassword`, `adminPassword` and `deviceKey` in the collection's Variables tab, then run the whole collection in the Collection Runner.

### Endpoints -> user stories
| Method | Endpoint | Access | User story |
|---|---|---|---|
| POST | /api/auth/register | public | US-003 |
| POST | /api/auth/login | public | US-003 |
| GET | /api/users/me | JWT | US-004 |
| PATCH | /api/users/me | JWT | US-004 |
| GET | /api/users/me/stats | JWT | US-004 |
| GET | /api/stations | JWT | US-004 |
| POST | /api/stations | admin | US-004 |
| GET | /api/bikes | JWT | US-005 |
| POST | /api/bikes | admin | US-005 |
| PATCH | /api/bikes/:id/status | admin | US-005 |
| POST | /api/bikes/:id/unlock | rider | US-005 |
| GET | /api/bikes/:id/lock-status | device | US-005 |
| POST | /api/bikes/:id/location | device | US-005 |
| GET | /api/bikes/:id/location | JWT | US-005 |
| POST | /api/rentals/:id/end | JWT | US-006 |
| GET | /api/rentals/history | JWT | US-006 |
| POST | /api/reports | JWT | US-006 |
| GET | /api/reports | admin | US-006 |
| GET | /api/admin/stats | admin | US-006 |

Authentication middleware (`src/middleware/auth.js`, `src/middleware/deviceAuth.js`) was written with GitHub Copilot; see `docs/copilot/`.

## Frontend

React + Vite single-page app, installable as a PWA (manifest, service worker, offline page, offline banner).

**Deployed app:** https://charismatic-renewal-production-c1e4aaef.up.railway.app
**API:** https://smart-bike-rental-ice-production.up.railway.app/api

### Run locally
cd frontend, then: npm install, create .env with VITE_API_URL=http://localhost:3000/api, then npm run dev

### Pages and user stories
| Page | Route | Story |
|---|---|---|
| Register | /register | US-003 |
| Login | /login | US-003 |
| Stations | /stations | US-004 |
| Bikes | /bikes | US-005 |
| Unlock | /unlock/:bikeId | US-005 |
| Active ride | /ride | US-005, US-006 |
| History | /history | US-006 |
| Profile | /profile | US-004 |
| Report damage | /report | US-006 |
| Admin stations | /admin/stations | US-004 |
| Admin bikes | /admin/bikes | US-005 |
| Admin reports | /admin/reports | US-006 |
| Admin statistics | /admin/stats | US-006 |

### PWA notes
Only GET data (stations, bikes, profile, history) is cached. Unlock, end ride, reports and admin actions always go to the network. The PWA files were built with GitHub Copilot, and screenshots plus test evidence are in docs/copilot/.
