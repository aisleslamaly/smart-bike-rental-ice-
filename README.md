# smart-bike-rental-ice-
Smart Bike Rental App — GIU Software Engineering
## Team
| Name | ID | Role in team |
|------|----|--------------|
| <Aisl_Eslam> | <19001216> | Team leader |
| <Lojain_Ahmed> | <19002310> | Member |
| <Youssef_Ahmed> | <19009984> | Member |
| <Mohamed_Atef> | <19003860> | Member |
| <Lojain_Mohamed> | <19008210> | Member |
| <Hamza_Atef> | <19003008> | Member |
| <Omar_Harirah> | <19003409> | Member |
| <Yassin_Elazab> | <19001217> | Member |
## ERD Editable diagram: [erd.drawio](docs/erd.drawio) 
![ERD](docs/erd.png)
\## Traceability: Entities to User Stories Every entity in our relational schema directly corresponds to and is justified by the user stories defined in Milestone 1: | Entity / Table | Justified by User Stories | Business Capability Justified | | :--- | :--- | :--- | | \*\*\`users\`\*\* | US-001, US-002 | Allows riders, admins, and operators to register, verify identity documents, log in, and manage account status. | | \*\*\`trusted\_contacts\`\*\* | US-003 | Enables riders to add emergency contacts for trip safety and real-time location sharing. | | \*\*\`stations\`\*\* | US-004 | Tracks physical bike terminal locations, GPS coordinates, total dock capacity, and station operational status. | | \*\*\`bikes\`\*\* | US-005 | Catalogues physical bikes, battery levels, QR codes, rental rates, and current docking status. | | \*\*\`riding\_zones\`\*\* | US-006 | Defines geofenced operating boundaries and restricted speed/parking zones for bikes. | | \*\*\`reservations\`\*\* | US-007 | Allows riders to hold/reserve a bike prior to pickup before the reservation window expires. | | \*\*\`rentals\`\*\* | US-008 | Tracks active and completed trip rentals, start/end timestamps, GPS start/end locations, duration, total cost, and lock confirmation. | | \*\*\`location\_sharings\`\*\* | US-009 | Manages real-time location-sharing sessions initiated by a rider with their trusted contacts during a trip. | | \*\*\`trip\_locations\`\*\* | US-010 | Stores detailed GPS breadcrumb logs recorded during an active trip for route history. | | \*\*\`payments\`\*\* | US-011 | Processes and logs payment transactions, payment methods (credit card, digital wallet), and payment status for completed trips. | | \*\*\`damage\_reports\`\*\* | US-012 | Enables riders to report broken or damaged bikes with photo links and descriptions. | | \*\*\`maintenance\_records\`\*\*| US-013 | Allows admins and operators to schedule, track, and log repairs for damaged or offline bikes. | ---
\## Database - \*\*DBMS\*\*: PostgreSQL 16 / 17 - \*\*Database Name\*\*: \`smart\_bike\_rental\` - \*\*Execution\*\*: Scripts are located in the \`schema/\` directory and must be executed in numeric order: 1\. \`schema/01\_create\_tables.sql\` (Schema, foreign key constraints, \`ON DELETE\` rules, and indexes) 2\. \`schema/03\_seed\_data.sql\` (Sample seed data for testing constraints and relationships)
