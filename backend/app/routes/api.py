from datetime import datetime
from typing import List

from fastapi import APIRouter, Depends, HTTPException, Query
from pydantic import BaseModel, Field
from sqlalchemy import update
from sqlalchemy.orm import Session

from app.db.database import get_db
from app.db.models import Theatre, Seat, Show, Booking, BookingSeat, ShowSeat


router = APIRouter(prefix="/api")


# ---------- Request schemas ----------

class BookingRequest(BaseModel):
    show_id: int
    customer_name: str = Field(min_length=2, max_length=150)
    phone: str = Field(min_length=10, max_length=20)
    show_seat_ids: List[int] = Field(min_length=1)


class ShowRequest(BaseModel):
    theatre_id: int
    movie_name: str = Field(min_length=1, max_length=150)
    show_time: datetime


# ---------- Theatre endpoints ----------

@router.get("/theatres")
def get_theatres(db: Session = Depends(get_db)):
    theatres = db.query(Theatre).order_by(Theatre.id).all()

    return [
        {
            "id": theatre.id,
            "name": theatre.name,
            "location": theatre.location,
        }
        for theatre in theatres
    ]


@router.get("/theatres/{theatre_id}/shows")
def get_theatre_shows(
    theatre_id: int,
    db: Session = Depends(get_db)
):
    theatre = db.query(Theatre).filter(
        Theatre.id == theatre_id
    ).first()

    if not theatre:
        raise HTTPException(404, "Theatre not found")

    shows = db.query(Show).filter(
        Show.theatre_id == theatre_id
    ).order_by(Show.show_time).all()

    return [
        {
            "id": show.id,
            "movie_name": show.movie_name,
            "show_time": show.show_time,
            "theatre_id": show.theatre_id,
        }
        for show in shows
    ]


# ---------- Seat endpoints ----------

@router.get("/shows/{show_id}/seats")
def get_show_seats(
    show_id: int,
    db: Session = Depends(get_db)
):
    show = db.query(Show).filter(Show.id == show_id).first()

    if not show:
        raise HTTPException(404, "Show not found")

    results = (
        db.query(ShowSeat, Seat)
        .join(Seat, ShowSeat.seat_id == Seat.id)
        .filter(ShowSeat.show_id == show_id)
        .order_by(Seat.row_label, Seat.seat_number)
        .all()
    )

    return {
        "show_id": show.id,
        "movie_name": show.movie_name,
        "show_time": show.show_time,
        "seats": [
            {
                "show_seat_id": show_seat.id,
                "seat_id": seat.id,
                "row": seat.row_label,
                "number": seat.seat_number,
                "label": f"{seat.row_label}{seat.seat_number}",
                "status": show_seat.status,
            }
            for show_seat, seat in results
        ],
    }


# ---------- Booking endpoint ----------

@router.post("/bookings", status_code=201)
def create_booking(
    request: BookingRequest,
    db: Session = Depends(get_db)
):
    if len(request.show_seat_ids) != len(set(request.show_seat_ids)):
        raise HTTPException(400, "Duplicate seats are not allowed")

    show = db.query(Show).filter(
        Show.id == request.show_id
    ).first()

    if not show:
        raise HTTPException(404, "Show not found")

    try:
        booking = Booking(
            show_id=request.show_id,
            customer_name=request.customer_name.strip(),
            phone=request.phone.strip(),
            status="confirmed",
        )

        db.add(booking)
        db.flush()

        for show_seat_id in request.show_seat_ids:
            # Atomically claim a seat only if it is still available.
            result = db.execute(
                update(ShowSeat)
                .where(
                    ShowSeat.id == show_seat_id,
                    ShowSeat.show_id == request.show_id,
                    ShowSeat.status == "available",
                )
                .values(status="booked")
            )

            if result.rowcount != 1:
                db.rollback()
                raise HTTPException(
                    409,
                    f"Seat {show_seat_id} is unavailable. Please refresh the seat layout."
                )

            db.add(
                BookingSeat(
                    booking_id=booking.id,
                    show_seat_id=show_seat_id,
                )
            )

        db.commit()
        db.refresh(booking)

        return {
            "message": "Booking confirmed successfully",
            "booking_id": booking.id,
            "customer_name": booking.customer_name,
            "phone": booking.phone,
            "show_id": booking.show_id,
            "status": booking.status,
            "show_seat_ids": request.show_seat_ids,
        }

    except HTTPException:
        db.rollback()
        raise
    except Exception:
        db.rollback()
        raise HTTPException(500, "Unable to complete booking")


# ---------- Find bookings by phone ----------

@router.get("/bookings")
def get_bookings_by_phone(
    phone: str = Query(min_length=10, max_length=20),
    db: Session = Depends(get_db)
):
    bookings = db.query(Booking).filter(
        Booking.phone == phone.strip()
    ).order_by(Booking.created_at.desc()).all()

    response = []

    for booking in bookings:
        seats = (
            db.query(ShowSeat, Seat)
            .join(BookingSeat, BookingSeat.show_seat_id == ShowSeat.id)
            .join(Seat, ShowSeat.seat_id == Seat.id)
            .filter(BookingSeat.booking_id == booking.id)
            .all()
        )

        show = db.query(Show).filter(
            Show.id == booking.show_id
        ).first()

        response.append({
            "booking_id": booking.id,
            "customer_name": booking.customer_name,
            "phone": booking.phone,
            "status": booking.status,
            "created_at": booking.created_at,
            "movie_name": show.movie_name if show else None,
            "show_time": show.show_time if show else None,
            "seats": [
                f"{seat.row_label}{seat.seat_number}"
                for show_seat, seat in seats
            ],
        })

    return response


# ---------- Cancel booking ----------

@router.post("/bookings/{booking_id}/cancel")
def cancel_booking(
    booking_id: int,
    db: Session = Depends(get_db)
):
    try:
        booking = (
            db.query(Booking)
            .filter(Booking.id == booking_id)
            .with_for_update()
            .first()
        )

        if not booking:
            raise HTTPException(404, "Booking not found")

        if booking.status != "confirmed":
            raise HTTPException(400, "Booking is already cancelled")

        booking_seats = db.query(BookingSeat).filter(
            BookingSeat.booking_id == booking_id
        ).all()

        for item in booking_seats:
            db.execute(
                update(ShowSeat)
                .where(ShowSeat.id == item.show_seat_id)
                .values(status="available")
            )

        booking.status = "cancelled"
        db.commit()

        return {
            "message": "Booking cancelled successfully",
            "booking_id": booking.id,
            "status": booking.status,
        }

    except HTTPException:
        db.rollback()
        raise
    except Exception:
        db.rollback()
        raise HTTPException(500, "Unable to cancel booking")


# ---------- Admin: Create show ----------

@router.post("/admin/shows", status_code=201)
def create_show(
    request: ShowRequest,
    db: Session = Depends(get_db)
):
    theatre = db.query(Theatre).filter(
        Theatre.id == request.theatre_id
    ).first()

    if not theatre:
        raise HTTPException(404, "Theatre not found")

    if request.show_time <= datetime.now():
        raise HTTPException(400, "Show time must be in the future")

    seats = db.query(Seat).filter(
        Seat.theatre_id == request.theatre_id
    ).all()

    if not seats:
        raise HTTPException(400, "Theatre has no configured seats")

    show = Show(
        theatre_id=request.theatre_id,
        movie_name=request.movie_name.strip(),
        show_time=request.show_time,
    )

    try:
        db.add(show)
        db.flush()

        for seat in seats:
            db.add(
                ShowSeat(
                    show_id=show.id,
                    seat_id=seat.id,
                    status="available",
                )
            )

        db.commit()
        db.refresh(show)

        return {
            "message": "Show created successfully",
            "id": show.id,
            "theatre_id": show.theatre_id,
            "movie_name": show.movie_name,
            "show_time": show.show_time,
        }

    except Exception:
        db.rollback()
        raise HTTPException(500, "Unable to create show")
