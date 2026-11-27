from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from uuid import UUID
from app.db.database import get_db
from app.modules.auth.models import User
from app.api.dependencies import get_current_user
from app.modules.notifications import schemas, services

router = APIRouter()

@router.get("/", response_model=schemas.NotificationList)
def get_notifications(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    notifs = services.get_user_notifications(db, current_user.id)
    unread = services.get_unread_count(db, current_user.id)
    return schemas.NotificationList(
        notifications=[schemas.NotificationResponse.model_validate(n) for n in notifs],
        unread_count=unread,
    )

@router.put("/{notif_id}/read")
def mark_read(
    notif_id: UUID,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    notif = services.mark_as_read(db, notif_id, current_user.id)
    if not notif:
        raise HTTPException(status_code=404, detail="Notification not found")
    return {"message": "Marked as read"}

@router.put("/read-all")
def mark_all_read(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    count = services.mark_all_read(db, current_user.id)
    return {"message": f"{count} notifications marked as read"}
