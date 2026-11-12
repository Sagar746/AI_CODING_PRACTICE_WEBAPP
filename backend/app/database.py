from pathlib import Path
from datetime import datetime

from sqlalchemy import DateTime, String, create_engine, inspect, text
from sqlalchemy.orm import DeclarativeBase, Mapped, mapped_column

DATABASE_PATH = Path(__file__).resolve().parents[1] / "app.db"
DATABASE_URL = f"sqlite:///{DATABASE_PATH}"


class Base(DeclarativeBase):
    pass


class User(Base):
    __tablename__ = "users"

    id: Mapped[int] = mapped_column(primary_key=True, autoincrement=True)
    username: Mapped[str | None] = mapped_column(String(255), nullable=True)
    email: Mapped[str | None] = mapped_column(String(255), nullable=True)
    password: Mapped[str | None] = mapped_column(String(255), nullable=True)
    confirm_password: Mapped[str | None] = mapped_column(
        String(255), nullable=True
    )
    is_verified: Mapped[bool] = mapped_column(default=False, nullable=False)
    verification_token_hash: Mapped[str | None] = mapped_column(
        String(64), nullable=True
    )
    verification_expires_at: Mapped[datetime | None] = mapped_column(
        DateTime, nullable=True
    )


engine = create_engine(
    DATABASE_URL,
    connect_args={"check_same_thread": False},
)


def create_database_tables() -> None:
    Base.metadata.create_all(bind=engine)

    existing_columns = {
        column["name"] for column in inspect(engine).get_columns("users")
    }
    columns_to_add = {
        "username": "VARCHAR(255)",
        "email": "VARCHAR(255)",
        "password": "VARCHAR(255)",
        "confirm_password": "VARCHAR(255)",
        "is_verified": "BOOLEAN NOT NULL DEFAULT 0",
        "verification_token_hash": "VARCHAR(64)",
        "verification_expires_at": "DATETIME",
    }

    with engine.begin() as connection:
        for column_name, column_type in columns_to_add.items():
            if column_name not in existing_columns:
                connection.execute(
                    text(
                        f"ALTER TABLE users ADD COLUMN "
                        f"{column_name} {column_type}"
                    )
                )
