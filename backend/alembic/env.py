from sqlalchemy.engine import make_url
from app.config import settings
if make_url(settings().database_url).get_backend_name() == 'mysql':
    raise RuntimeError('Baza MySQL existentă nu folosește migrările PostgreSQL. Importă schema MySQL furnizată de proiect.')

from alembic import context
from app.database import engine, Base
import app.models
with engine.connect() as connection:
    context.configure(connection=connection,target_metadata=Base.metadata)
    with context.begin_transaction(): context.run_migrations()
