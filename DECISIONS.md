# Technical Decisions

## 1. Project Assumptions

The following assumptions were made while implementing the theatre booking system:

- Each theatre has one screen.
- Each theatre has a fixed physical seat layout.
- A show belongs to exactly one theatre.
- Seat availability is maintained independently for every show.
- Customers use their phone number to retrieve their bookings.
- A confirmed booking can be cancelled, and its seats become available immediately.
- Seats are reserved only when a booking is successfully confirmed. No temporary seat-hold mechanism is implemented.
- Payment processing is outside the scope of this assignment.

## 2. Database Design Decisions

PostgreSQL was selected as the relational database because it provides transaction support, constraints, and reliable concurrent data updates.

The database contains six main tables:

| Table | Responsibility |
|---|---|
| theatres | Stores theatre information |
| seats | Stores the fixed physical seat layout |
| shows | Stores movie and showtime information |
| show_seats | Tracks availability of each physical seat for a particular show |
| bookings | Stores customer and booking information |
| booking_seats | Associates bookings with their reserved show seats |

### Why a separate `show_seats` table?

A physical seat can be available for one show and booked for another.

Maintaining availability directly in the `seats` table would incorrectly share booking status across different shows.

Therefore, `show_seats` stores the relationship between a show and its physical seats, along with the current availability status.

### Database Constraints

- Theatre seat positions are unique within a theatre.
- A physical seat can appear only once in a particular show's inventory.
- Foreign keys maintain relationships between the tables.
- Database transactions maintain consistency during booking and cancellation.

## 3. Concurrency and Double-Booking Prevention

Preventing two customers from booking the same seat for the same show was one of the most important design considerations.

The backend uses an atomic conditional database update.

A seat is updated only when its current status is `available`:

```python
result = db.execute(
    update(ShowSeat)
    .where(
        ShowSeat.id == show_seat_id,
        ShowSeat.show_id == request.show_id,
        ShowSeat.status == "available",
    )
    .values(status="booked")
)
```

The backend checks the affected row count:

- If exactly one row is updated, the seat reservation succeeds.
- If zero rows are updated, the seat is no longer available and the request is rejected with HTTP `409 Conflict`.

### Transaction Handling

All requested seat updates and booking records are handled within a single database transaction.

If even one requested seat is unavailable, the transaction is rolled back. This prevents partial bookings.

The conditional update is important because the availability check and status change happen as one atomic database operation rather than as separate application-level operations.

## 4. Cancellation and Seat Reassignment

When a customer cancels a confirmed booking:

1. The booking record is locked while processing the cancellation.
2. The booking status is changed to `cancelled`.
3. All associated show-seat records are updated to `available`.
4. The transaction is committed.

The historical booking and booking-seat records are retained rather than deleted.

### Important Design Correction

During development, a unique constraint was initially added to `booking_seats.show_seat_id`.

This prevented a seat from being associated with a new booking after its previous booking was cancelled, because the historical association still existed.

The constraint was removed through an Alembic migration.

The atomic conditional update on `show_seats` remains the mechanism that prevents two bookings from reserving the same show seat.

Cancellation followed by rebooking was tested successfully.

## 5. Edge Cases Considered

- Attempting to book a seat that is already booked.
- Attempting to book seats belonging to another show.
- Selecting multiple seats when one or more are unavailable.
- Cancelling a booking and releasing all its seats.
- Attempting to cancel an already cancelled booking.
- Creating a show with an invalid or past showtime.
- Preventing duplicate physical seats within a theatre.
- Creating show-specific seat inventory when an admin adds a new show.
- Retaining historical booking records after cancellation.

## 6. Docker and Application Startup

Docker Compose is used to run the database, backend, and frontend together.

The following startup sequence is configured:

1. PostgreSQL starts and exposes a health check.
2. The backend waits until PostgreSQL is healthy.
3. Alembic applies pending database migrations.
4. The seed script inserts initial sample data.
5. FastAPI starts and exposes its health endpoint.
6. The frontend starts after the backend becomes healthy.

A persistent Docker volume is used for PostgreSQL data so that stopping containers does not automatically remove stored records.

## 7. AI Assistance

AI tools were used as development assistance for understanding unfamiliar backend concepts, exploring implementation approaches, troubleshooting errors, and reviewing code.

The implementation was reviewed and tested during development.

### Example of an AI-Assisted Mistake That Was Corrected

During development, an initially suggested unique constraint on `booking_seats.show_seat_id` caused a problem with seat reassignment after cancellation.

Testing revealed that the same show seat could not be associated with a new booking because its previous booking association was retained for history.

The database constraint was reviewed and removed through an Alembic migration. The cancellation and rebooking flow was then tested successfully.

This reinforced the importance of validating suggested database designs against actual application workflows rather than accepting them without testing.

## 8. Known Limitations and Future Improvements

The current implementation focuses on the core booking workflow.

Potential improvements include:

- Admin authentication and role-based authorization.
- Automated integration and concurrency stress tests.
- Temporary seat reservations with expiration.
- Payment gateway integration.
- Improved booking confirmation and notification workflows.
- Pagination and additional filtering for larger datasets.
- More comprehensive input validation and API test coverage.

## 9. Final Verification

The application was built and launched using Docker Compose.

The following were verified during development:

- Database migrations execute successfully.
- Seed data is created.
- The frontend and backend start successfully in Docker.
- Theatre and show information loads in the frontend.
- Seat selection and booking work.
- Bookings can be retrieved using a phone number.
- Booking cancellation releases seats.
- A released seat can be booked again.

The implementation uses transactional booking logic and atomic conditional updates to protect seat availability. A dedicated automated concurrent-request stress test remains a future improvement.