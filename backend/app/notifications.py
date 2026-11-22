from email.message import EmailMessage
from smtplib import SMTP
from typing import Protocol
from app.config import settings
class Notifier(Protocol):
    def send(self, recipients: list[str], subject: str, body: str): ...
class SMTPNotifier:
    def send(self, recipients, subject, body):
        if not recipients: return
        s = settings()
        msg = EmailMessage()
        msg['From'], msg['To'], msg['Subject'] = s.smtp_from, ', '.join(recipients), subject
        msg.set_content(body)
        with SMTP(s.smtp_host,s.smtp_port,timeout=5) as smtp: smtp.send_message(msg)
notifier: Notifier = SMTPNotifier()
