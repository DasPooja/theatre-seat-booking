# Theatre Booking System

A full-stack theatre seat booking application that allows users to browse theatres, view available shows, select seats, make bookings, retrieve bookings using their phone number, and cancel confirmed bookings.

The application uses a React frontend, FastAPI backend, and PostgreSQL database. The entire application can be started using Docker Compose.

## Features

### User Features
- Browse multiple theatres and their available shows.
- View show-specific seat layouts and real-time seat availability.
- Select multiple seats for a single booking.
- Book seats using customer name and phone number.
- Retrieve bookings using a phone number.
- Cancel confirmed bookings.
- Cancelled seats become available for future bookings.

### Admin Features
- Create new shows by selecting a theatre, movie name, and show date/time.
- Automatically generate seat inventory for newly created shows.

### Booking Safety
- Prevents double booking using atomic conditional database updates.
- Uses database transactions to ensure all selected seats are booked together or none are booked.
- Uses database constraints to maintain data integrity.
- Supports seat reassignment after booking cancellation.

## Tech Stack

| Layer | Technologies |
|---|---|
| Frontend | React, TypeScript, Vite |
| Styling | Tailwind CSS |
| Routing | React Router |
| HTTP Client | Axios |
| Backend | Python, FastAPI |
| ORM | SQLAlchemy |
| Database | PostgreSQL |
| Migrations | Alembic |
| Containerization | Docker, Docker Compose |
| Web Server | Nginx |

## Project Structure

```text
theatre-booking/
├── backend/
│   ├── app/
│   │   ├── core/
│   │   ├── db/
│   │   │   └── models/
│   │   ├── routes/
│   │   └── seed/
│   ├── migrations/
│   ├── .env.example
│   ├── Dockerfile
│   └── requirements.txt
│
├── frontend/
│   ├── src/
│   │   ├── api/
│   │   └── pages/
│   ├── Dockerfile
│   └── nginx.conf
│
├── docker-compose.yml
├── .gitignore
└── README.md
```

## Getting Started

### Prerequisites

- Docker Desktop
- Git

No separate Python, Node.js, or PostgreSQL installation is required when running the application through Docker Compose.

### Run with Docker Compose

1. Clone the repository:

```bash
git clone https://github.com/DasPooja/theatre-seat-booking.git
cd theatre-seat-booking
```

2. Build and start all services:

```bash
docker compose up --build
```

Docker Compose starts the following services:

- PostgreSQL database
- FastAPI backend
- React frontend served through Nginx

The backend waits for the database health check, applies Alembic migrations, and runs the seed script before starting the API.

### Application URLs

| Service | URL |
|---|---|
| Frontend | http://localhost:5173 |
| Backend API | http://localhost:8000 |
| API Documentation | http://localhost:8000/docs |
| Health Check | http://localhost:8000/health |

To stop the application:

```bash
docker compose down
```

Database data is stored in a persistent Docker volume and is retained when containers are stopped.

## Sample Data

The application automatically seeds sample data when the backend container starts.

The initial seed includes:

- 2 theatres
- 40 physical seats per theatre
- 4 sample shows
- Show-specific seat inventory for each show

The seed operation is designed to be idempotent, avoiding duplicate initial records on subsequent starts.

## API Endpoints

Base URL: `http://localhost:8000/api`

| Method | Endpoint | Description |
|---|---|---|
| GET | `/theatres` | Retrieve all theatres |
| GET | `/theatres/{theatre_id}/shows` | Retrieve shows for a theatre |
| GET | `/shows/{show_id}/seats` | Retrieve seat availability |
| POST | `/bookings` | Create a booking |
| GET | `/bookings?phone={phone}` | Find bookings by phone number |
| POST | `/bookings/{booking_id}/cancel` | Cancel a booking |
| POST | `/admin/shows` | Create a new show |

Interactive API documentation is available at `/docs`.

## Database Design

The database uses the following main entities:

- **Theatres:** Stores theatre details.
- **Seats:** Stores the physical seat layout for each theatre.
- **Shows:** Stores movie and showtime information.
- **ShowSeats:** Maintains seat availability separately for each show.
- **Bookings:** Stores customer booking information and booking status.
- **BookingSeats:** Associates bookings with the seats reserved.

A physical seat can be available in one show and booked in another because availability is maintained at the show-seat level.

## Concurrency Handling

Preventing double booking is a core requirement of this application.

When a user books seats, the backend performs an atomic conditional update on each requested show-seat record. A seat is marked as booked only if its current status is `available`.

If another request has already booked a seat, the update affects zero rows and the booking is rejected with an HTTP `409 Conflict` response.

All selected seat updates and booking records are handled within a database transaction. If any requested seat is unavailable, the transaction is rolled back so partial bookings are not created.

This ensures that two concurrent booking requests cannot successfully reserve the same show seat.

## Assumptions and Scope

- Each theatre has one screen and a fixed physical seat layout.
- Seat availability is tracked independently for every show.
- Customers use their phone number to retrieve their bookings.
- Cancellation releases the associated seats immediately.
- The admin show-creation endpoint is provided for demonstration purposes.

Additional design decisions, edge cases, trade-offs, and implementation notes are documented in [DECISIONS.md](DECISIONS.md).

## Stopping and Restarting

Stop containers without deleting database data:

```bash
docker compose down
```

Start the application again:

```bash
docker compose up
```

To rebuild after code or dependency changes:

```bash
docker compose up --build
```

---

## Author

Developed as a full-stack theatre seat booking assignment using React, FastAPI, PostgreSQL, and Docker.
