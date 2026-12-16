from app.notifications import notifier
"""API adapter for the existing rezervare_laboratoare MySQL schema."""
from datetime import date, datetime, time, timedelta, timezone
import hashlib
import hmac
from zoneinfo import ZoneInfo

import jwt
from fastapi import APIRouter, Depends, Request
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from pydantic import BaseModel, AwareDatetime, Field
from sqlalchemy import text

from app.config import settings
from app.database import get_db
from app.errors import DomainError
from app.limits import limiter
from app.passwords import hash_password, verify_password
from app.schemas import Login, PasswordChange

router = APIRouter()
bearer = HTTPBearer(auto_error=False)


def password_version(user):
    return hmac.new(settings().jwt_secret.encode(), user['parola_hash'].encode(), hashlib.sha256).hexdigest()


def token(user):
    return jwt.encode({
        'sub': str(user['id']),
        'pv': password_version(user),
        'exp': datetime.now(timezone.utc) + timedelta(minutes=30),
    }, settings().jwt_secret, algorithm='HS256')


def allowed_role(db, email, role):
    domain = email.rsplit('@', 1)[-1].lower()
    allowed = db.execute(text('SELECT rol FROM domenii_permise WHERE domeniu = :domain'), {'domain': domain}).scalar()
    return allowed == role


def identity(credentials: HTTPAuthorizationCredentials = Depends(bearer), db=Depends(get_db, scope='function')):
    try:
        payload = jwt.decode(credentials.credentials, settings().jwt_secret, algorithms=['HS256'])
        user = db.execute(text('SELECT id, email, nume, rol, parola_hash FROM utilizatori WHERE id = :id'), {'id': int(payload['sub'])}).mappings().first()
        if not user or not hmac.compare_digest(payload['pv'], password_version(user)):
            raise ValueError()
    except (jwt.PyJWTError, ValueError, KeyError, AttributeError, TypeError):
        raise DomainError('INVALID_CREDENTIALS')
    if not allowed_role(db, user['email'], user['rol']):
        raise DomainError('FORBIDDEN')
    return user


@router.post('/auth/login')
@limiter.limit('10/minute')
def login(request: Request, data: Login, db=Depends(get_db, scope='function')):
    email = str(data.email).strip().lower()
    user = db.execute(text('SELECT id, email, nume, rol, parola_hash FROM utilizatori WHERE email = :email'), {'email': email}).mappings().first()
    valid = verify_password(data.password, user['parola_hash'] if user else None)
    if not user or not valid or not allowed_role(db, email, user['rol']):
        raise DomainError('INVALID_CREDENTIALS')
    if data.role:
        selected = data.role.strip().lower()
        actual = str(user['rol']).strip().lower()
        selected_is_prof = selected in ('profesor', 'cadru_didactic')
        actual_is_prof = actual in ('profesor', 'cadru_didactic')
        if selected_is_prof != actual_is_prof:
            raise DomainError('FORBIDDEN', {'reason': 'ROLE_MISMATCH', 'expected_role': actual})
    return {'access_token': token(user), 'token_type': 'bearer', 'must_change_password': False, 'user': public_user(user)}


def public_user(user):
    return {'id': user['id'], 'email': user['email'], 'name': user['nume'], 'role': user['rol']}


@router.get('/auth/me')
def me(user=Depends(identity)):
    return public_user(user)


@router.post('/auth/change-password')
def change_password(data: PasswordChange, user=Depends(identity), db=Depends(get_db, scope='function')):
    # Serialize concurrent changes and invalidate tokens issued for the old hash.
    current = db.execute(text('SELECT id, email, nume, rol, parola_hash FROM utilizatori WHERE id = :id FOR UPDATE'), {'id': user['id']}).mappings().one()
    if current['parola_hash'] != user['parola_hash'] or not verify_password(data.old_password, current['parola_hash']):
        raise DomainError('INVALID_CREDENTIALS')
    if data.old_password == data.new_password:
        raise DomainError('VALIDATION_ERROR')
    updated = dict(current)
    updated['parola_hash'] = hash_password(data.new_password)
    db.execute(text('UPDATE utilizatori SET parola_hash = :hash WHERE id = :id'), {'hash': updated['parola_hash'], 'id': user['id']})
    return {'access_token': token(updated), 'token_type': 'bearer'}


def room_out(row):
    return {
        'id': row['nume'], 'name': row['nume'], 'building': row['cladire'],
        'capacity': row['capacitate'], 'active': bool(row['activa']),
        'floor': None, 'equipment': [], 'coordinator_ids': [],
        'requires_approval': False, 'open_time': None, 'close_time': None,
    }


def room(db, name, lock=False):
    query = 'SELECT nume, cladire, capacitate, activa FROM sali WHERE nume = :name'
    row = db.execute(text(query + (' FOR UPDATE' if lock else '')), {'name': name}).mappings().first()
    if row is None:
        raise DomainError('NOT_FOUND')
    return row


@router.get('/rooms')
def rooms(capacity: int = 1, floor: int | None = None, equipment: str | None = None, user=Depends(identity), db=Depends(get_db, scope='function')):
    ensure_corp_c_rooms(db)
    # These attributes do not exist in the supplied schema.
    if floor is not None or equipment:
        raise DomainError('VALIDATION_ERROR', {'unsupported_filters': ['floor', 'equipment']})
    rows = db.execute(text('SELECT nume, cladire, capacitate, activa FROM sali WHERE capacitate >= :capacity OR (:capacity <= 1 AND capacitate IS NULL) ORDER BY nume'), {'capacity': capacity}).mappings()
    return [room_out(row) for row in rows]


def local_time(value):
    return value.astimezone(ZoneInfo(settings().app_timezone)).replace(tzinfo=None)


def aware(value):
    return value.replace(tzinfo=ZoneInfo(settings().app_timezone))


def blocks(db, name, start, end):
    return db.execute(text('''
        SELECT start_at, end_at FROM rezervari
        WHERE sala_nume = :name AND status IN ('confirmata', 'in_asteptare') AND start_at < :end AND end_at > :start
        UNION ALL
        SELECT start_at, end_at FROM mentenanta
        WHERE sala_nume = :name AND start_at < :end AND end_at > :start
    '''), {'name': name, 'start': start, 'end': end}).mappings().all()


@router.get('/rooms/{name}/availability')
def availability(name: str, date: date, user=Depends(identity), db=Depends(get_db, scope='function')):
    selected = room(db, name)
    if not selected['activa']:
        return []
    start = datetime.combine(date, time.min)
    end = start + timedelta(days=1)
    cursor = max(start, local_time(datetime.now(timezone.utc)))
    result = []
    for block in sorted(blocks(db, name, start, end), key=lambda item: item['start_at']):
        stop = min(block['start_at'], end)
        if cursor < stop:
            result.append({'start_time': aware(cursor), 'end_time': aware(stop), 'effective_capacity': selected['capacitate']})
        cursor = max(cursor, block['end_at'])
    if cursor < end:
        result.append({'start_time': aware(cursor), 'end_time': aware(end), 'effective_capacity': selected['capacitate']})
    return result


class BookingCreate(BaseModel):
    room_id: str
    start_time: AwareDatetime
    end_time: AwareDatetime
    participants: int | None = Field(default=None, ge=1)


def is_restricted_room(room_name: str) -> bool:
    digits = ''.join(ch for ch in str(room_name) if ch.isdigit())
    return bool(digits) and digits[0] in ('1', '4')


def map_booking_status(db_status: str) -> str:
    return {
        'confirmata': 'approved',
        'in_asteptare': 'pending',
        'respinsa': 'rejected',
        'anulata': 'cancelled_by_user',
    }.get(db_status, 'cancelled_by_user')


def booking_out(row):
    return {
        'id': row['id'], 'room_id': row['sala_nume'], 'user_id': row['utilizator_id'],
        'user_name': row.get('user_name'), 'user_email': row.get('user_email'),
        'start_time': aware(row['start_at']), 'end_time': aware(row['end_at']),
        'status': map_booking_status(row['status']),
        'database_status': row['status'], 'participants': None, 'hold_expires_at': None,
        'decision_note': None, 'cancelled_at': None, 'cancel_maintenance_id': None,
    }



def trimite_notificare_email(destinatari: list[str], subiect: str, continut: str):
    try:
        notifier.send([d for d in destinatari if d], subiect, continut)
    except Exception:
        pass

@router.post('/bookings', status_code=201)
@limiter.limit('20/minute')
def create_booking(request: Request, data: BookingCreate, user=Depends(identity), db=Depends(get_db, scope='function')):
    # Lock user before room to serialize overlapping bookings for either resource.
    db.execute(text('SELECT id FROM utilizatori WHERE id = :id FOR UPDATE'), {'id': user['id']}).first()
    selected = room(db, data.room_id, lock=True)
    start, end = local_time(data.start_time), local_time(data.end_time)
    if data.end_time <= data.start_time:
        raise DomainError('VALIDATION_ERROR')
    if data.start_time < datetime.now(timezone.utc):
        raise DomainError('IN_THE_PAST')
    if not selected['activa']:
        raise DomainError('INVALID_STATE')
    if str(user['rol']).lower() == 'student':
        is_weekend = start.weekday() >= 5 or end.weekday() >= 5
        is_outside_hours = start.date() != end.date() or start.hour < 8 or end.hour > 16 or (end.hour == 16 and end.minute > 0)
        if is_weekend or is_outside_hours:
            raise DomainError('FORBIDDEN')
    if data.participants is not None:
        raise DomainError('VALIDATION_ERROR', {'field': 'participants', 'reason': 'Schema rezervari nu stochează numărul de participanți.'})
    if blocks(db, data.room_id, start, end):
        raise DomainError('SLOT_TAKEN')
    overlap = db.execute(text("SELECT id FROM rezervari WHERE utilizator_id = :id AND status IN ('confirmata', 'in_asteptare') AND start_at < :end AND end_at > :start LIMIT 1 FOR UPDATE"), {'id': user['id'], 'start': start, 'end': end}).first()
    if overlap:
        raise DomainError('USER_OVERLAP')
    initial_status = 'in_asteptare' if (user['rol'] == 'student' and is_restricted_room(data.room_id)) else 'confirmata'
    result = db.execute(text("INSERT INTO rezervari (sala_nume, utilizator_id, start_at, end_at, status) VALUES (:name, :user, :start, :end, :status)"), {'name': data.room_id, 'user': user['id'], 'start': start, 'end': end, 'status': initial_status})
    row = db.execute(text('SELECT * FROM rezervari WHERE id = :id'), {'id': result.lastrowid}).mappings().one()
    interval_txt = f"{row['start_at']} - {row['end_at']}"
    if initial_status == 'confirmata':
        trimite_notificare_email(
            [user.get('email')],
            f"[USV Corp C] Rezervare confirmată – {data.room_id}",
            f"Bună, {user.get('nume', 'utilizator')},\n\nRezervarea ta pentru laboratorul {data.room_id} în intervalul {interval_txt} a fost confirmată.\n\nEchipa Rezervări Laboratoare Corp C - USV"
        )
    else:
        trimite_notificare_email(
            [user.get('email')],
            f"[USV Corp C] Cerere de rezervare în așteptare – {data.room_id}",
            f"Bună, {user.get('nume', 'utilizator')},\n\nCererea ta pentru laboratorul {data.room_id} în intervalul {interval_txt} a fost înregistrată și așteaptă aprobarea unui cadru didactic.\n\nEchipa Rezervări Laboratoare Corp C - USV"
        )
    return booking_out(row)


@router.get('/bookings/me')
def mine(user=Depends(identity), db=Depends(get_db, scope='function')):
    rows = db.execute(text('SELECT * FROM rezervari WHERE utilizator_id = :id ORDER BY start_at DESC'), {'id': user['id']}).mappings()
    return [booking_out(row) for row in rows]


def own_booking(db, id, user):
    row = db.execute(text('SELECT * FROM rezervari WHERE id = :id FOR UPDATE'), {'id': id}).mappings().first()
    if not row:
        raise DomainError('NOT_FOUND')
    if row['utilizator_id'] != user['id']:
        raise DomainError('FORBIDDEN')
    return row


@router.post('/bookings/{id}/confirm')
def confirm(id: int, user=Depends(identity), db=Depends(get_db, scope='function')):
    row = own_booking(db, id, user)
    if row['status'] != 'confirmata':
        raise DomainError('INVALID_STATE')
    return booking_out(row)


@router.post('/bookings/{id}/cancel')
def cancel(id: int, user=Depends(identity), db=Depends(get_db, scope='function')):
    row = own_booking(db, id, user)
    if row['status'] != 'anulata':
        db.execute(text("UPDATE rezervari SET status = 'anulata' WHERE id = :id"), {'id': id})
        trimite_notificare_email(
            [user.get('email')],
            f"[USV Corp C] Rezervare anulată – {row['sala_nume']}",
            f"Bună, {user.get('nume', 'utilizator')},\n\nRezervarea ta pentru laboratorul {row['sala_nume']} ({row['start_at']} - {row['end_at']}) a fost anulată.\n\nEchipa Rezervări Laboratoare Corp C - USV"
        )
    return booking_out({**row, 'status': 'anulata'})


@router.get('/coordinator/bookings')
def coordinator_bookings(user=Depends(identity), db=Depends(get_db, scope='function')):
    if user['rol'] != 'profesor':
        raise DomainError('FORBIDDEN')
    rows = db.execute(text("""
        SELECT r.*, u.nume AS user_name, u.email AS user_email
        FROM rezervari r
        JOIN utilizatori u ON u.id = r.utilizator_id
        WHERE u.rol = 'student'
        ORDER BY (r.status = 'in_asteptare') DESC, r.start_at DESC
    """)).mappings()
    return [booking_out(row) for row in rows if is_restricted_room(row['sala_nume'])]


@router.post('/bookings/{id}/approve')
def approve_booking(id: int, user=Depends(identity), db=Depends(get_db, scope='function')):
    if user['rol'] != 'profesor':
        raise DomainError('FORBIDDEN')
    row = db.execute(text('SELECT * FROM rezervari WHERE id = :id FOR UPDATE'), {'id': id}).mappings().first()
    if not row:
        raise DomainError('NOT_FOUND')
    if row['status'] != 'in_asteptare':
        raise DomainError('INVALID_STATE')
    db.execute(text("UPDATE rezervari SET status = 'confirmata' WHERE id = :id"), {'id': id})
    solicitant = db.execute(text('SELECT nume, email FROM utilizatori WHERE id = :uid'), {'uid': row['utilizator_id']}).mappings().first()
    if solicitant:
        trimite_notificare_email(
            [solicitant['email']],
            f"[USV Corp C] Rezervare aprobată – {row['sala_nume']}",
            f"Bună, {solicitant['nume']},\n\nCererea ta pentru laboratorul {row['sala_nume']} ({row['start_at']} - {row['end_at']}) a fost aprobată de către {user.get('nume', 'coordonator')}.\n\nEchipa Rezervări Laboratoare Corp C - USV"
        )
    return booking_out({**row, 'status': 'confirmata'})


@router.post('/bookings/{id}/reject')
def reject_booking(id: int, user=Depends(identity), db=Depends(get_db, scope='function')):
    if user['rol'] != 'profesor':
        raise DomainError('FORBIDDEN')
    row = db.execute(text('SELECT * FROM rezervari WHERE id = :id FOR UPDATE'), {'id': id}).mappings().first()
    if not row:
        raise DomainError('NOT_FOUND')
    if row['status'] != 'in_asteptare':
        raise DomainError('INVALID_STATE')
    db.execute(text("UPDATE rezervari SET status = 'respinsa' WHERE id = :id"), {'id': id})
    solicitant = db.execute(text('SELECT nume, email FROM utilizatori WHERE id = :uid'), {'uid': row['utilizator_id']}).mappings().first()
    if solicitant:
        trimite_notificare_email(
            [solicitant['email']],
            f"[USV Corp C] Cerere de rezervare respinsă – {row['sala_nume']}",
            f"Bună, {solicitant['nume']},\n\nCererea ta pentru laboratorul {row['sala_nume']} ({row['start_at']} - {row['end_at']}) a fost respinsă.\n\nEchipa Rezervări Laboratoare Corp C - USV"
        )
    return booking_out({**row, 'status': 'respinsa'})


class MaintenanceSlotCreate(BaseModel):
    start_time: AwareDatetime
    end_time: AwareDatetime
    reason: str | None = Field(default=None, max_length=255)


@router.get('/maintenance')
def list_all_maintenance(user=Depends(identity), db=Depends(get_db, scope='function')):
    rows = db.execute(text('''
        SELECT id, sala_nume, start_at, end_at, motiv
        FROM mentenanta
        WHERE end_at >= NOW()
        ORDER BY start_at ASC
    ''')).mappings().all()
    return [
        {
            'id': r['id'],
            'room_id': r['sala_nume'],
            'start_time': aware(r['start_at']),
            'end_time': aware(r['end_at']),
            'reason': r['motiv'] or 'Mentenanță tehnică',
        }
        for r in rows
    ]


@router.get('/rooms/{name}/maintenance')
def list_room_maintenance(name: str, date: date, user=Depends(identity), db=Depends(get_db, scope='function')):
    room(db, name)
    start = datetime.combine(date, time.min)
    end = start + timedelta(days=1)
    rows = db.execute(text('''
        SELECT id, sala_nume, start_at, end_at, motiv
        FROM mentenanta
        WHERE sala_nume = :name AND start_at < :end AND end_at > :start
        ORDER BY start_at
    '''), {'name': name, 'start': start, 'end': end}).mappings().all()
    return [
        {
            'id': r['id'],
            'room_id': r['sala_nume'],
            'start_time': aware(r['start_at']),
            'end_time': aware(r['end_at']),
            'reason': r['motiv'],
        }
        for r in rows
    ]


@router.post('/rooms/{name}/maintenance', status_code=201)
def add_room_maintenance(name: str, data: MaintenanceSlotCreate, user=Depends(identity), db=Depends(get_db, scope='function')):
    if str(user['rol']).lower() not in ('profesor', 'admin', 'cadru_didactic'):
        raise DomainError('FORBIDDEN')
    room(db, name, lock=True)
    if data.end_time <= data.start_time:
        raise DomainError('VALIDATION_ERROR')
    start, end = local_time(data.start_time), local_time(data.end_time)
    if blocks(db, name, start, end):
        raise DomainError('SLOT_TAKEN')
    motiv = (data.reason or '').strip() or 'Mentenanță tehnică'
    result = db.execute(
        text('INSERT INTO mentenanta (sala_nume, start_at, end_at, motiv) VALUES (:name, :start, :end, :motiv)'),
        {'name': name, 'start': start, 'end': end, 'motiv': motiv},
    )
    return {
        'id': result.lastrowid,
        'room_id': name,
        'start_time': aware(start),
        'end_time': aware(end),
        'reason': motiv,
    }


@router.delete('/rooms/{name}/maintenance')
def remove_room_maintenance(name: str, start_time: AwareDatetime, end_time: AwareDatetime, user=Depends(identity), db=Depends(get_db, scope='function')):
    if str(user['rol']).lower() not in ('profesor', 'admin', 'cadru_didactic'):
        raise DomainError('FORBIDDEN')
    room(db, name, lock=True)
    start, end = local_time(start_time), local_time(end_time)
    db.execute(
        text('DELETE FROM mentenanta WHERE sala_nume = :name AND start_at < :end AND end_at > :start'),
        {'name': name, 'start': start, 'end': end},
    )
    return {'status': 'ok'}


CORP_C_REAL_ROOMS = [
    ('C001', 'Corp C', 18, 1), ('C002', 'Corp C', 16, 1), ('C003', 'Corp C', 16, 1),
    ('C004', 'Corp C', 14, 1), ('C005', 'Corp C', 14, 1), ('C006', 'Corp C', 12, 1),
    ('C101', 'Corp C', 23, 1), ('C102', 'Corp C', 22, 1), ('C103', 'Corp C', 20, 1),
    ('C104', 'Corp C', 20, 1), ('C105', 'Corp C', 18, 1), ('C107', 'Corp C', 16, 1), ('C109', 'Corp C', 15, 1),
    ('C201', 'Corp C', 33, 1), ('C202', 'Corp C', 32, 1), ('C203', 'Corp C', 30, 1),
    ('C204', 'Corp C', 30, 1), ('C205', 'Corp C', 29, 1), ('C207', 'Corp C', 28, 1), ('C209', 'Corp C', 28, 1),
    ('C301', 'Corp C', 30, 1), ('C302', 'Corp C', 28, 1), ('C303', 'Corp C', 26, 1),
    ('C304', 'Corp C', 25, 1), ('C305', 'Corp C', 24, 1), ('C306', 'Corp C', 23, 1), ('C307', 'Corp C', 22, 1),
    ('C401d', 'Corp C', 20, 1), ('C404', 'Corp C', 20, 1), ('C405', 'Corp C', 18, 1),
    ('C406', 'Corp C', 18, 1), ('C407', 'Corp C', 16, 1), ('C408', 'Corp C', 16, 1), ('C409', 'Corp C', 15, 1),
]


def ensure_corp_c_rooms(db):
    for fake in ('C401', 'C402', 'C403'):
        db.execute(text('DELETE FROM rezervari WHERE sala_nume = :nume'), {'nume': fake})
        db.execute(text('DELETE FROM mentenanta WHERE sala_nume = :nume'), {'nume': fake})
        db.execute(text('DELETE IGNORE FROM sali WHERE nume = :nume'), {'nume': fake})
    for nume, cladire, capacitate, activa in CORP_C_REAL_ROOMS:
        db.execute(text('''
            INSERT IGNORE INTO sali (nume, cladire, capacitate, activa)
            VALUES (:nume, :cladire, :capacitate, :activa)
        '''), {'nume': nume, 'cladire': cladire, 'capacitate': capacitate, 'activa': activa})


def detect_floor(room_name: str) -> str:
    digits = "".join(ch for ch in str(room_name) if ch.isdigit())
    if not digits:
        return "Altele"
    return {"0": "Parter", "1": "Etaj 1", "2": "Etaj 2", "3": "Etaj 3", "4": "Etaj 4"}.get(digits[0], f"Etaj {digits[0]}")


@router.get('/admin/occupancy')
def admin_occupancy(
    date: str | None = None,
    start_time: AwareDatetime | None = None,
    end_time: AwareDatetime | None = None,
    user=Depends(identity),
    db=Depends(get_db, scope='function'),
):
    if str(user['rol']).lower() not in ('profesor', 'admin', 'cadru_didactic'):
        raise DomainError('FORBIDDEN')

    now_local = datetime.now(ZoneInfo('Europe/Bucharest')).replace(tzinfo=None)
    target_date = now_local.date()
    if date:
        try:
            target_date = datetime.strptime(date[:10], '%Y-%m-%d').date()
        except ValueError:
            pass

    if start_time and end_time and end_time > start_time:
        win_start = local_time(start_time)
        win_end = local_time(end_time)
        target_date = win_start.date()
    elif date:
        win_start = datetime.combine(target_date, datetime.min.time()).replace(hour=8, minute=0)
        win_end = datetime.combine(target_date, datetime.min.time()).replace(hour=16, minute=0)
    else:
        win_start = now_local
        win_end = now_local + timedelta(minutes=30)

    day_start = datetime.combine(target_date, datetime.min.time()).replace(hour=8, minute=0)
    day_end = datetime.combine(target_date, datetime.min.time()).replace(hour=16, minute=0)

    rooms_rows = db.execute(text('SELECT nume, capacitate, activa FROM sali ORDER BY nume')).mappings().all()
    active_bookings = db.execute(text(
        "SELECT r.sala_nume, r.start_at, r.end_at, r.status, u.nume AS user_name "
        "FROM rezervari r JOIN utilizatori u ON u.id = r.utilizator_id "
        "WHERE r.status IN ('confirmata', 'in_asteptare') AND r.start_at < :w_end AND r.end_at > :w_start"
    ), {'w_start': win_start, 'w_end': win_end}).mappings().all()
    active_maint = db.execute(text(
        "SELECT sala_nume FROM mentenanta WHERE start_at < :w_end AND end_at > :w_start"
    ), {'w_start': win_start, 'w_end': win_end}).mappings().all()
    day_bookings = db.execute(text(
        "SELECT sala_nume, start_at, end_at, status FROM rezervari "
        "WHERE status IN ('confirmata', 'in_asteptare') AND start_at < :d_end AND end_at > :d_start"
    ), {'d_start': day_start, 'd_end': day_end}).mappings().all()
    pending_count = db.execute(text("SELECT COUNT(*) FROM rezervari WHERE status = 'in_asteptare'")).scalar() or 0

    booked_now_map = {}
    for b in active_bookings:
        booked_now_map.setdefault(b['sala_nume'], []).append({
            'user': b['user_name'],
            'status': b['status'],
            'interval': f"{b['start_at'].strftime('%H:%M')}-{b['end_at'].strftime('%H:%M')}",
        })
    maint_now_set = {m['sala_nume'] for m in active_maint}

    day_minutes_by_room = {}
    for b in day_bookings:
        if b['status'] != 'confirmata':
            continue
        s_clip = max(b['start_at'], day_start)
        e_clip = min(b['end_at'], day_end)
        if e_clip > s_clip:
            day_minutes_by_room[b['sala_nume']] = day_minutes_by_room.get(b['sala_nume'], 0.0) + (e_clip - s_clip).total_seconds() / 60.0

    floor_order = ['Parter', 'Etaj 1', 'Etaj 2', 'Etaj 3', 'Etaj 4']
    floors_data = {f: {'floor': f, 'total_rooms': 0, 'occupied_now': 0, 'maintenance_now': 0, 'available_now': 0, 'total_seats': 0, 'day_booked_minutes': 0.0, 'rooms': []} for f in floor_order}

    for r in rooms_rows:
        fl = detect_floor(r['nume'])
        entry = floors_data.setdefault(fl, {'floor': fl, 'total_rooms': 0, 'occupied_now': 0, 'maintenance_now': 0, 'available_now': 0, 'total_seats': 0, 'day_booked_minutes': 0.0, 'rooms': []})
        entry['total_rooms'] += 1
        entry['total_seats'] += int(r['capacitate'] or 0)
        entry['day_booked_minutes'] += day_minutes_by_room.get(r['nume'], 0.0)

        if (not r['activa']) or (r['nume'] in maint_now_set):
            entry['maintenance_now'] += 1
            state = 'mentenanta'
        elif r['nume'] in booked_now_map:
            entry['occupied_now'] += 1
            state = 'ocupat'
        else:
            entry['available_now'] += 1
            state = 'disponibil'

        entry['rooms'].append({'name': r['nume'], 'capacity': r['capacitate'], 'state': state, 'bookings': booked_now_map.get(r['nume'], [])})

    floors_list = []
    tot_rooms = tot_occ = tot_maint = tot_avail = 0
    for fl in floor_order + [k for k in floors_data if k not in floor_order]:
        item = floors_data[fl]
        tr = item['total_rooms']
        item['occupancy_percent'] = round(((item['occupied_now'] + item['maintenance_now']) / tr) * 100) if tr else 0
        day_cap_mins = tr * 8 * 60
        item['daily_utilization_percent'] = min(100, round((item['day_booked_minutes'] / day_cap_mins) * 100)) if day_cap_mins else 0
        del item['day_booked_minutes']
        floors_list.append(item)
        tot_rooms += tr
        tot_occ += item['occupied_now']
        tot_maint += item['maintenance_now']
        tot_avail += item['available_now']

    return {
        'window': {'start': win_start.strftime('%Y-%m-%d %H:%M'), 'end': win_end.strftime('%Y-%m-%d %H:%M'), 'date': target_date.isoformat()},
        'summary': {
            'total_rooms': tot_rooms,
            'occupied_now': tot_occ,
            'maintenance_now': tot_maint,
            'available_now': tot_avail,
            'occupancy_percent': round(((tot_occ + tot_maint) / tot_rooms) * 100) if tot_rooms else 0,
            'day_bookings_count': sum(1 for b in day_bookings if b['status'] == 'confirmata'),
            'pending_requests_count': int(pending_count),
        },
        'floors': floors_list,
    }
