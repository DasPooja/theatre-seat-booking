
import os
from dotenv import load_dotenv

# Load environment variables from the .env file
load_dotenv()


class Settings:
    PROJECT_NAME: str = "Theatre Booking API"
    API_VERSION: str = "1.0.0"

    # Database connection URL
    DATABASE_URL: str = os.getenv(
        "DATABASE_URL",
        "postgresql+psycopg://postgres:postgres@localhost:5432/theatre_booking"
    )


settings = Settings()
