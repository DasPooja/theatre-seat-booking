from sqlalchemy import (
    Column,
    Integer,
    String,
    ForeignKey,
    UniqueConstraint,
)
from app.db.database import Base


class Seat(Base):
    __tablename__ = "seats"

    id = Column(Integer, primary_key=True, index=True)

    theatre_id = Column(
        Integer,
        ForeignKey("theatres.id"),
        nullable=False
    )

    row_label = Column(String(5), nullable=False)
    seat_number = Column(Integer, nullable=False)

    __table_args__ = (
        UniqueConstraint(
            "theatre_id",
            "row_label",
            "seat_number",
            name="uq_theatre_seat_position"
        ),
    )
