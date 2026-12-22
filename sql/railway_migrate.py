"""
railway_migrate.py = ekbar Railway MySQL e schema + dummy data dhukay

Feature na. Live site deploy er por data na thakle ei script.
Tunnel 127.0.0.1:3307 e khola thakte hobe.
Usage:
  python sql/railway_migrate.py
"""

import os
import re
import pathlib
import mysql.connector

ROOT = pathlib.Path(__file__).resolve().parents[1]
CREATE_FILE = ROOT / "sql" / "database_creation.sql"
SEED_FILE = ROOT / "sql" / "dummy_data.sql"

RESERVED = [
    "USER",
    "COMMENT",
    "FOLLOWS",
    "ADMIN",
    "DEVELOPER",
    "SKILL",
    "PROJECT",
    "STORY",
    "POST",
    "REACTS",
    "POINT_HISTORY",
    "USER_SKILL",
    "PROJECT_SKILL",
    "PROJECT_TECH_STACK",
]


def adapt_sql(raw: str) -> str:
    # local SQL devbook naam e. Railway database naam railway
    # USER reserved word, tai backtick lagbe
    raw = re.sub(
        r"DROP DATABASE IF EXISTS devbook;\s*CREATE DATABASE devbook;\s*",
        "",
        raw,
        flags=re.I,
    )
    raw = re.sub(r"USE\s+devbook\s*;", "USE railway;", raw, flags=re.I)
    for name in RESERVED:
        raw = re.sub(rf"\bCREATE TABLE {name}\b", f"CREATE TABLE `{name}`", raw)
        raw = re.sub(rf"\bREFERENCES {name}\(", f"REFERENCES `{name}`(", raw)
        raw = re.sub(rf"\bINSERT INTO {name}\b", f"INSERT INTO `{name}`", raw)
        raw = re.sub(rf"\bFROM {name}\b", f"FROM `{name}`", raw)
        raw = re.sub(rf"\bJOIN {name}\b", f"JOIN `{name}`", raw)
        raw = re.sub(rf"\bUPDATE {name}\b", f"UPDATE `{name}`", raw)
        raw = re.sub(rf"\bDELETE FROM {name}\b", f"DELETE FROM `{name}`", raw)
        raw = re.sub(rf"\bTRUNCATE TABLE {name}\b", f"TRUNCATE TABLE `{name}`", raw)
    return raw


def split_sql(text: str):
    stmts, buf = [], []
    in_s = in_d = False
    for ch in text:
        if ch == "'" and not in_d:
            in_s = not in_s
            buf.append(ch)
        elif ch == '"' and not in_s:
            in_d = not in_d
            buf.append(ch)
        elif ch == ";" and not in_s and not in_d:
            stmt = "".join(buf).strip()
            if stmt:
                stmts.append(stmt)
            buf = []
        else:
            buf.append(ch)
    tail = "".join(buf).strip()
    if tail:
        stmts.append(tail)
    return stmts


def clean(stmt: str) -> str:
    lines = [
        ln
        for ln in stmt.splitlines()
        if ln.strip() and not ln.strip().startswith("--")
    ]
    return "\n".join(lines).strip()


def main():
    create_sql = adapt_sql(CREATE_FILE.read_text(encoding="utf-8-sig"))
    seed_sql = adapt_sql(SEED_FILE.read_text(encoding="utf-8-sig"))

    conn = mysql.connector.connect(
        host="127.0.0.1",
        port=3307,
        user=os.environ["MYSQLUSER"],
        password=os.environ["MYSQLPASSWORD"],
        database=os.environ.get("MYSQLDATABASE", "railway"),
    )
    cur = conn.cursor()

    for label, blob in (("CREATE", create_sql), ("SEED", seed_sql)):
        for idx, stmt in enumerate(split_sql(blob), 1):
            body = clean(stmt)
            if not body:
                continue
            try:
                cur.execute(body)
                print(f"OK {label}#{idx}")
            except Exception as exc:
                print(f"FAIL {label}#{idx}: {body[:140]}")
                raise exc

    conn.commit()
    cur.execute("SHOW TABLES")
    tables = [r[0] for r in cur.fetchall()]
    cur.execute("SELECT COUNT(*) FROM `USER`")
    users = cur.fetchone()[0]
    print("TABLES", len(tables), tables)
    print("USERS", users)
    cur.close()
    conn.close()


if __name__ == "__main__":
    main()
