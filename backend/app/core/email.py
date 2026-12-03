import html
import logging
import smtplib
from email.message import EmailMessage
from typing import Tuple

from app.core.config import settings

logger = logging.getLogger(__name__)


def is_smtp_configured() -> bool:
    return bool(settings.SMTP_HOST and settings.SMTP_USER and settings.SMTP_PASSWORD)


def send_realtime_email(recipient_email: str, subject: str, body_text: str) -> Tuple[bool, str]:
    """
    Send a real-time email via SMTP to the student's/applicant's email address.
    Returns (sent_ok, status_message). Never raises so DB commits are never blocked
    if SMTP credentials are not yet configured in .env.
    """
    if not is_smtp_configured():
        logger.info("SMTP not configured; email to %s logged in DB only.", recipient_email)
        return False, "SMTP not configured (logged in DB)"

    from_email = settings.SMTP_FROM_EMAIL or settings.SMTP_USER
    msg = EmailMessage()
    msg["Subject"] = subject
    msg["From"] = f"{settings.SMTP_FROM_NAME} <{from_email}>"
    msg["To"] = recipient_email
    msg.set_content(body_text)

    escaped_body = html.escape(body_text).replace("\n", "<br/>")
    html_content = f"""<!DOCTYPE html>
<html>
<body style="font-family: Inter, Arial, sans-serif; background:#f8fafc; padding:24px; color:#0f172a;">
  <div style="max-width:600px; margin:0 auto; background:#ffffff; border-radius:16px; border:1px solid #e2e8f0; overflow:hidden;">
    <div style="background:#0B192C; color:#ffffff; padding:20px 24px;">
      <h2 style="margin:0; font-size:18px;">Zhahi Tech Training</h2>
      <p style="margin:4px 0 0; font-size:12px; color:#93c5fd;">Official Notification</p>
    </div>
    <div style="padding:24px; font-size:14px; line-height:1.6;">
      {escaped_body}
    </div>
    <div style="background:#f1f5f9; padding:14px 24px; font-size:11px; color:#64748b;">
      Zhahi Tech Training, Bungalowmedu, Theni, Tamil Nadu 625531
    </div>
  </div>
</body>
</html>"""
    msg.add_alternative(html_content, subtype="html")

    try:
        if settings.SMTP_PORT == 465:
            with smtplib.SMTP_SSL(settings.SMTP_HOST, settings.SMTP_PORT, timeout=15) as server:
                server.login(settings.SMTP_USER, settings.SMTP_PASSWORD)
                server.send_message(msg)
        else:
            with smtplib.SMTP(settings.SMTP_HOST, settings.SMTP_PORT, timeout=15) as server:
                if settings.SMTP_USE_TLS:
                    server.starttls()
                server.login(settings.SMTP_USER, settings.SMTP_PASSWORD)
                server.send_message(msg)
        logger.info("Real-time email sent to %s (%s)", recipient_email, subject)
        return True, "Sent via SMTP"
    except Exception as exc:
        logger.warning("Failed to send SMTP email to %s: %s", recipient_email, exc)
        return False, f"SMTP error: {exc}"
