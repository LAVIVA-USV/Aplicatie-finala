from fastapi import Request
from fastapi.responses import JSONResponse
MESSAGES = {'VALIDATION_ERROR':'Datele introduse nu sunt valide.', 'INVALID_CREDENTIALS':'Email sau parolă incorectă.', 'TOO_MANY_ATTEMPTS':'Prea multe încercări. Reîncercați mai târziu.', 'FORBIDDEN':'Nu aveți permisiunea necesară.', 'NOT_FOUND':'Resursa nu există.', 'DURATION_INVALID':'Durata trebuie să fie între 30 de minute și 4 ore.', 'IN_THE_PAST':'Intervalul este în trecut.', 'TOO_FAR_AHEAD':'Rezervările se fac cu maximum 14 zile înainte.', 'OUTSIDE_HOURS':'Intervalul este în afara programului.', 'CAPACITY_EXCEEDED':'Capacitatea disponibilă este depășită.', 'SLOT_TAKEN':'Sala este deja rezervată.', 'USER_OVERLAP':'Aveți deja o rezervare în acest interval.', 'ROOM_IN_MAINTENANCE':'Sala este în mentenanță.', 'MAINTENANCE_OVERLAP':'Mentenanțele nu se pot suprapune.', 'BOOKING_LIMIT_REACHED':'Aveți deja 3 rezervări active.', 'CANCEL_TOO_LATE':'Anularea se face cu minimum 2 ore înainte.', 'INVALID_STATE':'Operația nu este permisă în starea curentă.', 'HOLD_EXPIRED':'Termenul de confirmare a expirat.', 'ADMIN_CANCEL_NOT_ALLOWED':'Anularea pentru această mentenanță nu este permisă.'}
CATALOGS = {'ro': MESSAGES}
class DomainError(Exception):
    def __init__(self, code, details=None):
        self.code, self.details = code, details or {}
        self.status = {'INVALID_CREDENTIALS':401,'FORBIDDEN':403,'NOT_FOUND':404,'TOO_MANY_ATTEMPTS':429,'HOLD_EXPIRED':410,'ADMIN_CANCEL_NOT_ALLOWED':403}.get(code, 422 if code in ['VALIDATION_ERROR','DURATION_INVALID','IN_THE_PAST','TOO_FAR_AHEAD','OUTSIDE_HOURS','CAPACITY_EXCEEDED'] else 409)
def response(request: Request, exc: DomainError):
    lang = request.headers.get('Accept-Language','ro').split(',')[0].split('-')[0]
    return JSONResponse(status_code=exc.status, content={'code':exc.code,'message':CATALOGS.get(lang,MESSAGES)[exc.code],'details':exc.details})
