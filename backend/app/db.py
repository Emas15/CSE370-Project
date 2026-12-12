"""
db.py = MySQL connection helper

Website/API jokhon data chai:
1. ei file connection khole
2. SQL chalay
3. connection bondho kore
"""

import os
from contextlib import contextmanager

import mysql.connector
from dotenv import load_dotenv

# .env file theke DB_HOST, DB_USER, DB_PASSWORD, DB_NAME poro
load_dotenv()


def get_connection():
    # Local XAMPP ba online MySQL (Railway)
    # Railway MySQL plugin often gives MYSQLHOST / MYSQLUSER / ...
    host = os.getenv("DB_HOST") or os.getenv("MYSQLHOST", "localhost")
    user = os.getenv("DB_USER") or os.getenv("MYSQLUSER", "root")
    password = os.getenv("DB_PASSWORD") or os.getenv("MYSQLPASSWORD", "")
    database = os.getenv("DB_NAME") or os.getenv("MYSQLDATABASE", "devbook")
    port = int(os.getenv("DB_PORT") or os.getenv("MYSQLPORT", "3306"))

    return mysql.connector.connect(
        host=host,
        user=user,
        password=password,
        database=database,
        port=port,
    )


@contextmanager
def get_cursor(dictionary=True):
    """
    Shortcut helper.

    Kaaj:
    - connection khole
    - cursor dey (cursor diye SQL chalano hoy)
    - kaj sheshe commit / close kore

    dictionary=True mane result emon ashe:
    {"user_id": 1, "full_name": "Ayesha"}
    tuple na, dictionary so pora easy.
    """
    conn = get_connection()
    cursor = conn.cursor(dictionary=dictionary)
    try:
        # route er vitore SQL chalano jabe
        yield conn, cursor
        # sob thik thakle save
        conn.commit()
    except Exception:
        # error hole changes batal
        conn.rollback()
        raise
    finally:
        # last e always bondho
        cursor.close()
        conn.close()
