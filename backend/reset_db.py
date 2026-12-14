import argparse
import os
from pathlib import Path

import psycopg
from dotenv import load_dotenv


ROOT = Path(__file__).resolve().parent.parent


def main():
    parser = argparse.ArgumentParser(description="Reset the application database.")
    parser.add_argument("--no-seed", action="store_true", help="Skip seed.sql.")
    parser.add_argument("--test", action="store_true", help="Use TEST_DATABASE_URL.")
    args = parser.parse_args()

    load_dotenv(ROOT / ".env")
    variable = "TEST_DATABASE_URL" if args.test else "DATABASE_URL"
    url = os.getenv(variable)
    if not url:
        parser.error(f"{variable} is not set in the root .env file.")
    url = url.replace("postgresql+psycopg://", "postgresql://", 1)

    with psycopg.connect(url) as connection:
        schema = (ROOT / "db" / "schema.sql").read_text()
        connection.execute(schema)
        if not args.no_seed:
            seed = (ROOT / "db" / "seed.sql").read_text()
            connection.execute(seed)


if __name__ == "__main__":
    main()
