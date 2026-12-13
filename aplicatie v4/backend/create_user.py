"""Create a local MySQL application account; password is prompted and bcrypt-hashed."""
import getpass
import re
import sys

from sqlalchemy import text
from app.database import engine
from app.passwords import hash_password

ROLES = {"student", "profesor", "doctorand"}

def main():
    email = input("Email instituțional: ").strip().lower()
    name = input("Nume complet: ").strip()
    role = input("Rol (student/profesor/doctorand): ").strip().lower()
    if not re.fullmatch(r"[^@\s]+@[^@\s]+\.[^@\s]+", email):
        sys.exit("Adresa de email nu este validă.")
    if not name or role not in ROLES:
        sys.exit("Completează numele și alege un rol valid.")
    password = getpass.getpass("Parolă (minimum 10 caractere): ")
    repeated = getpass.getpass("Repetă parola: ")
    if password != repeated:
        sys.exit("Parolele nu coincid.")
    password_hash = hash_password(password)
    domain = email.rsplit("@", 1)[1]
    with engine.begin() as conn:
        allowed = conn.execute(text("SELECT rol FROM domenii_permise WHERE domeniu=:domain"), {"domain": domain}).scalar()
        if allowed != role:
            sys.exit(f"Domeniul {domain} nu este configurat pentru rolul {role} în domenii_permise.")
        conn.execute(text("INSERT INTO utilizatori (email,nume,rol,parola_hash) VALUES (:email,:name,:role,:hash)"),
                     {"email": email, "name": name, "role": role, "hash": password_hash})
    print(f"Cont creat pentru {email}. Parola nu a fost afișată sau salvată în clar.")

if __name__ == "__main__":
    main()
