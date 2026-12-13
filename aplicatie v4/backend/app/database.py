from sqlalchemy import create_engine
from sqlalchemy.orm import DeclarativeBase, sessionmaker
from app.config import settings
class Base(DeclarativeBase): pass
from sqlalchemy.engine import make_url

url = make_url(settings().database_url)
engine_options = {'isolation_level': 'READ COMMITTED'} if url.get_backend_name() == 'mysql' else {}
engine = create_engine(url, pool_pre_ping=True, **engine_options)
Session = sessionmaker(engine, expire_on_commit=False)
def get_db():
    with Session() as db:
        try:
            yield db
            db.commit()
            from app import notifications
            import logging
            for args in db.info.pop('notifications', []):
                try: notifications.notifier.send(*args)
                except Exception: logging.getLogger(__name__).warning('Trimiterea notificării a eșuat.')
        except Exception:
            db.rollback()
            raise
