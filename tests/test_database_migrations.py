import os
import sys
import tempfile
import unittest

ROOT_DIR = os.path.dirname(os.path.dirname(__file__))
if ROOT_DIR not in sys.path:
    sys.path.insert(0, ROOT_DIR)

from rebt_server import create_app
from rebt_server.database import get_db


class DatabaseMigrationTests(unittest.TestCase):
    def setUp(self):
        self.tempdir = tempfile.TemporaryDirectory()
        self.app = create_app(
            {
                "TESTING": True,
                "DATABASE": os.path.join(self.tempdir.name, "test.db"),
                "SECRET_KEY": "test-secret",
            }
        )

    def tearDown(self):
        self.tempdir.cleanup()

    def test_phase_one_tables_are_created(self):
        expected_tables = {
            "schema_migrations",
            "users",
            "projects",
            "saved_calculations",
            "saved_scenarios",
            "favorite_tools",
            "recent_activity",
        }

        with self.app.app_context():
            rows = get_db().execute(
                """
                SELECT name
                FROM sqlite_master
                WHERE type = 'table'
                """
            ).fetchall()

        table_names = {row["name"] for row in rows}
        self.assertTrue(expected_tables.issubset(table_names))


if __name__ == "__main__":
    unittest.main()
