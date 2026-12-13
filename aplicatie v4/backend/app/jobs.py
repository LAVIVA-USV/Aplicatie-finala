from apscheduler.schedulers.background import BackgroundScheduler
from app.database import Session
from app.services.core import expire
def expire_job():
    with Session.begin() as db: expire(db)
def scheduler():
    job=BackgroundScheduler(timezone='UTC')
    job.add_job(expire_job,'interval',minutes=1,max_instances=1,coalesce=True)
    return job
