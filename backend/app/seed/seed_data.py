from datetime import datetime, timedelta, time

from app.db.database import SessionLocal
from app.db.models import Theatre, Seat, Show, ShowSeat


THEATRES = [
    {
        "name": "CityPlex Central",
        "location": "Pune",
        "movies": [
            ("The Last Journey", 18, 0),
            ("Beyond the Stars", 21, 0),
        ],
    },
    {
        "name": "Grand Cinema",
        "location": "Pune",
        "movies": [
            ("The Last Journey", 19, 0),
            ("Mystery Island", 18, 0),
        ],
    },
]

ROWS = ["A", "B", "C", "D", "E"]
SEATS_PER_ROW = 8


def seed_data():
    db = SessionLocal()

    try:
        tomorrow = datetime.now().date() + timedelta(days=1)

        for theatre_data in THEATRES:
            theatre = db.query(Theatre).filter_by(
                name=theatre_data["name"],
                location=theatre_data["location"],
            ).first()

            if not theatre:
                theatre = Theatre(
                    name=theatre_data["name"],
                    location=theatre_data["location"],
                )
                db.add(theatre)
                db.flush()

            # Create the theatre's physical seats.
            seats = db.query(Seat).filter_by(
                theatre_id=theatre.id
            ).all()

            if not seats:
                for row in ROWS:
                    for number in range(1, SEATS_PER_ROW + 1):
                        db.add(
                            Seat(
                                theatre_id=theatre.id,
                                row_label=row,
                                seat_number=number,
                            )
                        )

                db.flush()
                seats = db.query(Seat).filter_by(
                    theatre_id=theatre.id
                ).all()

            # Create shows and their individual seat inventories.
            for movie_name, hour, minute in theatre_data["movies"]:
                show_time = datetime.combine(
                    tomorrow,
                    time(hour, minute),
                )

                show = db.query(Show).filter_by(
                    theatre_id=theatre.id,
                    movie_name=movie_name,
                    show_time=show_time,
                ).first()

                if not show:
                    show = Show(
                        theatre_id=theatre.id,
                        movie_name=movie_name,
                        show_time=show_time,
                    )
                    db.add(show)
                    db.flush()

                existing_seat_ids = {
                    item.seat_id
                    for item in db.query(ShowSeat).filter_by(
                        show_id=show.id
                    ).all()
                }

                for seat in seats:
                    if seat.id not in existing_seat_ids:
                        db.add(
                            ShowSeat(
                                show_id=show.id,
                                seat_id=seat.id,
                                status="available",
                            )
                        )

        db.commit()

        print("Seed data created successfully!")

        print(
            "Theatres:",
            db.query(Theatre).count()
        )
        print(
            "Physical seats:",
            db.query(Seat).count()
        )
        print(
            "Shows:",
            db.query(Show).count()
        )
        print(
            "Show-seat inventory:",
            db.query(ShowSeat).count()
        )

    except Exception:
        db.rollback()
        raise

    finally:
        db.close()


if __name__ == "__main__":
    seed_data()
