from datetime import datetime, timedelta
from zoneinfo import ZoneInfo
from apscheduler.schedulers.background import BackgroundScheduler
from sqlalchemy import text
from sqlalchemy.engine import make_url
from app.config import settings
from app.database import Session
from app.notifications import notifier
from app.services.core import expire

BUCHAREST_TZ = ZoneInfo("Europe/Bucharest")

def expire_job():
    with Session.begin() as db:
        expire(db)

def reminder_job():
    with Session.begin() as db:
        db.execute(text('''
            CREATE TABLE IF NOT EXISTS rezervari_remindere (
                rezervare_id INT PRIMARY KEY,
                trimis_la DATETIME NOT NULL
            )
        '''))
        now_local = datetime.now(BUCHAREST_TZ).replace(tzinfo=None)
        limit_local = now_local + timedelta(minutes=30)
        rows = db.execute(text('''
            SELECT r.id, r.sala_nume, r.start_at, r.end_at, u.nume, u.email
            FROM rezervari r
            JOIN utilizatori u ON u.id = r.utilizator_id
            LEFT JOIN rezervari_remindere rr ON rr.rezervare_id = r.id
            WHERE r.status = 'confirmata'
              AND rr.rezervare_id IS NULL
              AND r.start_at > :now_dt
              AND r.start_at <= :limit_dt
        '''), {"now_dt": now_local, "limit_dt": limit_local}).mappings().all()

        for row in rows:
            try:
                if row["email"]:
                    notifier.send(
                        [row["email"]],
                        f"[USV Corp C] Reminder: laborator {row['sala_nume']} în mai puțin de 30 de minute",
                        f"Bună, {row['nume']},\n\nÎți reamintim că rezervarea ta pentru laboratorul {row['sala_nume']} începe în mai puțin de 30 de minute (interval: {row['start_at']} - {row['end_at']}).\n\nEchipa Rezervări Laboratoare Corp C - USV"
                    )
                db.execute(text('''
                    INSERT IGNORE INTO rezervari_remindere (rezervare_id, trimis_la)
                    VALUES (:rid, :sent_at)
                '''), {"rid": row["id"], "sent_at": now_local})
            except Exception:
                pass

def scheduler():
    uses_mysql = make_url(settings().database_url).get_backend_name() == "mysql"
    job = BackgroundScheduler(timezone="UTC")
    if uses_mysql:
        job.add_job(reminder_job, "interval", minutes=1, max_instances=1, coalesce=True)
    else:
        job.add_job(expire_job, "interval", minutes=1, max_instances=1, coalesce=True)
    return job
