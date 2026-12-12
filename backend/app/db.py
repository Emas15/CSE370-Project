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
    # XAMPP MySQL-e connect koro (localhost)
    return mysql.connector.connect(
        host=os.getenv("DB_HOST", "localhost"),
        user=os.getenv("DB_USER", "root"),
        password=os.getenv("DB_PASSWORD", ""),
        database=os.getenv("DB_NAME", "devbook"),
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
