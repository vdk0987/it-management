import os
import subprocess
import sys
from pathlib import Path

import pytest
from dotenv import load_dotenv
from fastapi.testclient import TestClient


ROOT = Path(__file__).resolve().parents[1]
load_dotenv(ROOT / ".env")
TEST_DATABASE_URL = os.getenv("TEST_DATABASE_URL")
if not TEST_DATABASE_URL:
    raise RuntimeError("Set TEST_DATABASE_URL before running the test suite.")
os.environ["DATABASE_URL"] = TEST_DATABASE_URL
sys.path.insert(0, str(ROOT / "backend"))

from app.database import SessionLocal  # noqa: E402
from app.main import app  # noqa: E402


@pytest.fixture
def reset_database():
    subprocess.run(
        [
            sys.executable,
            str(ROOT / "backend" / "reset_db.py"),
            "--no-seed",
            "--test",
        ],
        cwd=ROOT,
        check=True,
    )


@pytest.fixture(autouse=True)
def reset_before_each_test(reset_database):
    pass


@pytest.fixture
def client(reset_database):
    with TestClient(app) as test_client:
        yield test_client


@pytest.fixture
def db_session(reset_database):
    with SessionLocal() as session:
        yield session
