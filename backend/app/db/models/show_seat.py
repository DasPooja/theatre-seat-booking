
from sqlalchemy import (
    Column,
    Integer,
    String,
    ForeignKey,
    UniqueConstraint,
)
from app.db.database import Base


class ShowSeat(Base):
    __tablename__ = "show_seats"

    id = Column(Integer, primary_key=True, index=True)

    show_id = Column(
        Integer,
        ForeignKey("shows.id"),
        nullable=False
    )

    seat_id = Column(
        Integer,
        ForeignKey("seats.id"),
        nullable=False
    )

    status = Column(
        String(20),
        nullable=False,
        default="available"
    )

    __table_args__ = (
        UniqueConstraint(
            "show_id",
            "seat_id",
            name="uq_show_seat"
        ),
    )
