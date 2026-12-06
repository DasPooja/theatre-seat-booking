
from sqlalchemy import Column, Integer, String, DateTime, ForeignKey
from app.db.database import Base


class Show(Base):
    __tablename__ = "shows"

    id = Column(Integer, primary_key=True, index=True)

    theatre_id = Column(
        Integer,
        ForeignKey("theatres.id"),
        nullable=False
    )

    movie_name = Column(String(150), nullable=False)
    show_time = Column(DateTime, nullable=False)
