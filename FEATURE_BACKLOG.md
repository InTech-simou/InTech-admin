# INTECH feature work still to do

- **Company SAV request flow:** A client scans a company QR, sees that company's logo and device choices only in its guarantee claim flow, and submits a request. INTECH calls to verify the request before assigning a company technician. The request must save `sav_company_id`, so company repair totals and later billing use real records.
- **Company dashboard and billing:** Provide a company-scoped account with its own requests, repair statistics, and INTECH invoices. Do not expose other companies or INTECH-wide data.
- **INTECH guarantee booking dates:** When a client requests INTECH guarantee service, show availability only for days with an eligible technician slot. Grey out fully booked days and make them unselectable. Recheck capacity on the server at submission time to prevent double booking.
