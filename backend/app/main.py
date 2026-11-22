from contextlib import asynccontextmanager
import logging
from fastapi import FastAPI
from fastapi.exceptions import RequestValidationError
from fastapi.middleware.cors import CORSMiddleware
from starlette.exceptions import HTTPException
from sqlalchemy.exc import IntegrityError
from slowapi.errors import RateLimitExceeded
from app.config import settings
from app.errors import DomainError, response
from sqlalchemy.engine import make_url

uses_mysql = make_url(settings().database_url).get_backend_name() == 'mysql'
if uses_mysql:
    from app.routers.mysql_api import router
else:
    from app.routers.api import router
from app.limits import limiter
@asynccontextmanager
async def lifespan(app):
    jobs = None
    if not uses_mysql and settings().scheduler_enabled:
        from app.jobs import scheduler
        jobs = scheduler()
        jobs.start()
    yield
    if jobs is not None and jobs.running:
        jobs.shutdown(wait=False)
app=FastAPI(title='Rezervări laboratoare',lifespan=lifespan)
app.state.limiter=limiter
app.add_middleware(CORSMiddleware,allow_origins=settings().cors_origins.split(','),allow_methods=['GET','POST','PATCH'],allow_headers=['Authorization','Content-Type','Accept-Language'])
app.add_exception_handler(DomainError,response)
@app.exception_handler(RequestValidationError)
def validation(request,exc): return response(request,DomainError('VALIDATION_ERROR'))
@app.exception_handler(HTTPException)
def http_error(request,exc): return response(request,DomainError('NOT_FOUND' if exc.status_code==404 else 'FORBIDDEN'))
@app.exception_handler(RateLimitExceeded)
def rate_error(request,exc): return response(request,DomainError('TOO_MANY_ATTEMPTS'))
@app.exception_handler(IntegrityError)
def integrity(request,exc):
    name=getattr(getattr(exc.orig,'diag',None),'constraint_name','')
    code={'bookings_room_no_overlap':'SLOT_TAKEN','bookings_user_no_overlap':'USER_OVERLAP','maintenance_no_overlap':'MAINTENANCE_OVERLAP'}.get(name,'VALIDATION_ERROR')
    return response(request,DomainError(code))
app.include_router(router)


# Serve the interface after registering all API routes.
from pathlib import Path
from fastapi.staticfiles import StaticFiles

frontend_dir = Path(__file__).resolve().parents[2] / 'frontend'
app.mount('/', StaticFiles(directory=frontend_dir, html=True), name='frontend')
