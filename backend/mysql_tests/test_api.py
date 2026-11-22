import os
import sys
import re
from datetime import datetime, timedelta, timezone
from pathlib import Path

import pytest
from fastapi.testclient import TestClient
from sqlalchemy import text
from sqlalchemy.orm import Session

backend = Path(__file__).resolve().parents[1]
os.chdir(backend)
sys.path.insert(0, str(backend))
from app.database import engine, get_db
from app.main import app
from app.passwords import hash_password

PASSWORD = 'IntegrationPassword123!'


@pytest.fixture
def client():
    connection = engine.connect()
    tables = ['utilizatori', 'domenii_permise', 'sali', 'rezervari', 'mentenanta']
    for table in tables:
        definition = connection.execute(text(f'SHOW CREATE TABLE {table}')).one()[1]
        definition = definition.replace('CREATE TABLE', 'CREATE TEMPORARY TABLE', 1)
        definition = re.sub(r'^  CONSTRAINT .*FOREIGN KEY.*\n?', '', definition, flags=re.MULTILINE)
        definition = re.sub(r',\n\)', '\n)', definition)
        connection.execute(text(definition))
    connection.execute(text("INSERT INTO domenii_permise (domeniu,rol) VALUES ('usv.ro','profesor')"))
    connection.execute(text("INSERT INTO utilizatori (id,email,nume,rol,parola_hash) VALUES (1,'integration@usv.ro','Integration','profesor',:hash)"), {'hash': hash_password(PASSWORD)})
    connection.execute(text("INSERT INTO sali (nume,cladire,capacitate,activa) VALUES ('C 201','C',30,1)"))
    db = Session(bind=connection)
    def session():
        yield db
    app.dependency_overrides[get_db] = session
    try:
        app.state.limiter.reset()
        with TestClient(app) as test_client:
            yield test_client
    finally:
        app.dependency_overrides.clear()
        db.close()
        connection.rollback()
        for table in reversed(tables):
            connection.execute(text(f'DROP TEMPORARY TABLE IF EXISTS {table}'))
        connection.close()


def login(client):
    response = client.post('/auth/login', json={'email': 'integration@usv.ro', 'password': PASSWORD})
    assert response.status_code == 200
    data = response.json()
    assert data['user']['role'] == 'profesor'
    assert data['must_change_password'] is False
    return {'Authorization': 'Bearer ' + data['access_token']}


def test_login_and_wrong_credentials(client):
    headers = login(client)
    assert client.get('/auth/me', headers=headers).json()['email'] == 'integration@usv.ro'
    for email in ['integration@usv.ro', 'absent@usv.ro']:
        response = client.post('/auth/login', json={'email': email, 'password': 'incorrect'})
        assert response.status_code == 401
        assert response.json()['code'] == 'INVALID_CREDENTIALS'
    assert client.get('/rooms').status_code == 401


def test_password_change_and_token_invalidation(client):
    headers = login(client)
    new_password = 'DifferentPassword123!'
    response = client.post('/auth/change-password', headers=headers, json={'old_password': PASSWORD, 'new_password': new_password})
    assert response.status_code == 200
    assert client.get('/auth/me', headers=headers).status_code == 401
    new_headers = {'Authorization': 'Bearer ' + response.json()['access_token']}
    assert client.get('/auth/me', headers=new_headers).status_code == 200
    assert client.post('/auth/login', json={'email': 'integration@usv.ro', 'password': new_password}).status_code == 200
    assert client.post('/auth/change-password', headers=new_headers, json={'old_password': new_password, 'new_password': 'ă' * 37}).status_code == 422


def test_domain_role_enforcement(client):
    for db in app.dependency_overrides[get_db]():
        db.execute(text("UPDATE domenii_permise SET rol = 'student'"))
    response = client.post('/auth/login', json={'email': 'integration@usv.ro', 'password': PASSWORD})
    assert response.status_code == 401


def test_rooms_availability_and_reservations(client):
    headers = login(client)
    rooms = client.get('/rooms', headers=headers).json()
    assert len(rooms) == 1 and rooms[0]['id'] == 'C 201'
    assert client.get('/rooms?capacity=40', headers=headers).json() == []
    assert client.get('/rooms?floor=1', headers=headers).status_code == 422
    start = (datetime.now(timezone.utc) + timedelta(days=2)).replace(hour=10, minute=0, second=0, microsecond=0)
    end = start + timedelta(hours=1)
    data = {'room_id': 'C 201', 'start_time': start.isoformat(), 'end_time': end.isoformat()}
    response = client.post('/bookings', headers=headers, json=data)
    assert response.status_code == 201
    booking = response.json()
    assert booking['database_status'] == 'confirmata'
    assert client.post('/bookings', headers=headers, json=data).status_code == 409
    assert len(client.get('/bookings/me', headers=headers).json()) == 1
    availability = client.get('/rooms/C%20201/availability', params={'date': start.date().isoformat()}, headers=headers)
    assert availability.status_code == 200
    assert len(availability.json()) == 2
    assert client.post(f"/bookings/{booking['id']}/confirm", headers=headers).status_code == 200
    assert client.post(f"/bookings/{booking['id']}/cancel", headers=headers).json()['database_status'] == 'anulata'
    assert client.post(f"/bookings/{booking['id']}/cancel", headers=headers).status_code == 200
    assert client.post('/bookings', headers=headers, json=data).status_code == 201


def test_static_assets_and_private_files(client):
    for path in ['/', '/login.html', '/app.js', '/style.css']:
        assert client.get(path).status_code == 200
    for path in ['/backend/.env', '/.env']:
        assert client.get(path).status_code == 404
