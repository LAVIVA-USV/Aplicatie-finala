import argparse, csv
from app.database import Session
from app.schemas import UserCreate, RoomCreate
from app.services.core import user_create, room_save
from app.models import Room, User
from sqlalchemy import select
from sqlalchemy.exc import OperationalError
from sqlalchemy.orm import selectinload

def list_rooms():
    query = select(Room).options(selectinload(Room.equipment)).order_by(Room.floor, Room.name)
    try:
        with Session() as db:
            rooms = db.scalars(query).all()
    except OperationalError:
        raise SystemExit("Nu m-am putut conecta la baza de date. Verifică dacă PostgreSQL rulează și dacă setările de conectare sunt corecte.") from None

    if not rooms:
        print("Nu există laboratoare în baza de date.")
        return

    headers = ("ID", "Laborator", "Corp", "Etaj", "Locuri", "Activ", "Program", "Dotări")
    rows = [
        (
            str(room.id),
            room.name,
            room.building or "—",
            str(room.floor),
            str(room.capacity),
            "Da" if room.active else "Nu",
            f"{room.open_time:%H:%M}–{room.close_time:%H:%M}",
            ", ".join(sorted(item.name for item in room.equipment)) or "—",
        )
        for room in rooms
    ]
    widths = [max(map(len, column)) for column in zip(headers, *rows)]
    for row in (headers, tuple("─" * width for width in widths), *rows):
        print("  ".join(value.ljust(width) for value, width in zip(row, widths)).rstrip())


def main():
    from app.config import settings
    from sqlalchemy.engine import make_url
    if make_url(settings().database_url).get_backend_name() == 'mysql':
        parser = argparse.ArgumentParser()
        parser.add_argument('command', choices=['list-rooms'])
        parser.parse_args()
        from sqlalchemy import text
        with Session() as db:
            for room in db.execute(text('SELECT nume, cladire, capacitate, activa FROM sali ORDER BY nume')).mappings():
                print(room['nume'], room['cladire'] or '', room['capacitate'], bool(room['activa']))
        return
    parser=argparse.ArgumentParser()
    sub=parser.add_subparsers(dest='command',required=True)
    imp=sub.add_parser('import-users'); imp.add_argument('file')
    sub.add_parser('seed')
    sub.add_parser('list-rooms', help='Afișează laboratoarele din baza de date')
    args=parser.parse_args()
    if args.command == "list-rooms":
        list_rooms()
        return

    report=[]
    with Session.begin() as db:
        if args.command=='import-users':
            with open(args.file,newline='',encoding='utf-8-sig') as source:
                for row in csv.DictReader(source):
                    user,password=user_create(db,UserCreate(**row))
                    report.append((user.email,password))
        else:
            if db.scalar(select(User.id).limit(1)): raise SystemExit('Seed permis doar într-o bază fără utilizatori.')
            admin,password=user_create(db,UserCreate(external_id='seed-admin',full_name='Administrator',email='admin@univ.ro',role='admin'))
            report.append((admin.email,password))
            coordinator,password=user_create(db,UserCreate(external_id='seed-prof',full_name='Profesor coordonator',email='profesor@univ.ro',role='profesor'))
            report.append((coordinator.email,password))
            for name,floor in [('Lab 001',0),('Lab 002',0),('Lab 101',1)]:
                room_save(db,RoomCreate(name=name,capacity=24,floor=floor,coordinator_ids=[coordinator.id] if floor==1 else [],equipment=['Calculatoare','Proiector']),admin)
    writer=csv.writer(__import__('sys').stdout)
    writer.writerow(['email','initial_password'])
    writer.writerows(report)
if __name__=='__main__': main()
