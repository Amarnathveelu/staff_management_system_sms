from typing import Any, List, Optional
from fastapi import APIRouter, Depends, HTTPException, UploadFile, File
from sqlalchemy.orm import Session

from app.db.database import get_db
from app.modules.students import schemas, services
from app.modules.auth.models import User
from app.api.dependencies import get_current_user, require_permissions

router = APIRouter()


@router.get("/", response_model=List[schemas.StudentResponse])
def read_students(
    skip: int = 0,
    limit: int = 200,
    search: Optional[str] = None,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
) -> Any:
    return services.get_students(db, search=search, skip=skip, limit=limit)


@router.get("/by-status/{status}", response_model=List[schemas.StudentResponse])
def read_students_by_status(
    *,
    status: str,
    skip: int = 0,
    limit: int = 200,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
) -> Any:
    valid_statuses = ["Current", "Cancelled", "Backlog", "Completed"]
    if status not in valid_statuses:
        raise HTTPException(status_code=400, detail=f"Invalid status. Must be one of: {', '.join(valid_statuses)}")
    return services.get_students_by_status(db, status=status, skip=skip, limit=limit)


@router.post("/", response_model=schemas.StudentResponse)
def create_student(
    *,
    db: Session = Depends(get_db),
    student_in: schemas.StudentCreate,
    current_user: User = Depends(require_permissions(["students.create"]))
) -> Any:
    """Create new student and their associated user account."""
    student = services.create_student(db, student_in=student_in)
    return student


@router.get("/{id}", response_model=schemas.StudentResponse)
def read_student(
    *,
    db: Session = Depends(get_db),
    id: str,
    current_user: User = Depends(get_current_user)
) -> Any:
    """Get student by ID."""
    student = services.get_student(db, student_id=id)
    if not student:
        raise HTTPException(status_code=404, detail="Student not found")
    return student


@router.put("/{id}", response_model=schemas.StudentResponse)
def update_student(
    *,
    db: Session = Depends(get_db),
    id: str,
    student_in: schemas.StudentUpdate,
    current_user: User = Depends(get_current_user)
) -> Any:
    """Update a student record."""
    student = services.get_student(db, student_id=id)
    if not student:
        raise HTTPException(status_code=404, detail="Student not found")
    return services.update_student(db, db_student=student, student_in=student_in)


@router.delete("/{id}")
def delete_student(
    *,
    db: Session = Depends(get_db),
    id: str,
    current_user: User = Depends(require_permissions(["*"]))
) -> Any:
    """Delete a student."""
    success = services.delete_student(db, student_id=id)
    if not success:
        raise HTTPException(status_code=404, detail="Student not found")
    return {"message": "Student successfully deleted"}


@router.get("/count/total")
def count_students(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
) -> Any:
    """Return total number of students."""
    from app.modules.students.models import Student
    total = db.query(Student).count()
    return {"total": total}


@router.get("/{id}/attendance-summary")
def get_student_attendance_summary(
    *,
    db: Session = Depends(get_db),
    id: str,
    current_user: User = Depends(get_current_user)
) -> Any:
    """Return attendance summary for a student."""
    from app.modules.attendance.models import Attendance
    import uuid as _uuid
    try:
        sid = _uuid.UUID(id)
    except ValueError:
        raise HTTPException(status_code=422, detail="Invalid student ID")

    total = db.query(Attendance).filter(Attendance.student_id == sid).count()
    present = db.query(Attendance).filter(Attendance.student_id == sid, Attendance.status == "PRESENT").count()
    absent = db.query(Attendance).filter(Attendance.student_id == sid, Attendance.status == "ABSENT").count()
    late = db.query(Attendance).filter(Attendance.student_id == sid, Attendance.status == "LATE").count()
    percentage = round((present / total * 100) if total > 0 else 0, 1)

    return {
        "total_classes": total,
        "present": present,
        "absent": absent,
        "late": late,
        "percentage": percentage,
    }


# ── Column name aliases for flexible matching ──
_COL_MAP = {
    "s.no": None,  # skip
    "name": "name",
    "course": "course_name",
    "course_name": "course_name",
    "doj": "joining_date",
    "joining_date": "joining_date",
    "date_of_joining": "joining_date",
    "gmail": "email",
    "email": "email",
    "batch": "batch",
    "timing": "time",
    "time": "time",
    "mode": "mode",
    "major": "__extra__",
    "duration": "__extra__",
    "institution": "institute_name",
    "institute_name": "institute_name",
    "college": "institute_name",
    "year of passing": "year_of_completion",
    "year_of_completion": "year_of_completion",
    "year_of_passing": "year_of_completion",
    "dob": "date_of_birth",
    "date_of_birth": "date_of_birth",
    "github": "__extra__",
    "linkedin": "__extra__",
    "linkedln": "__extra__",
    "project count": "__extra__",
    "project_count": "__extra__",
    "english class taken": "english",
    "english": "english",
    "mobile_no": "mobile_no",
    "mobile number": "mobile_no",
    "contact": "mobile_no",
    "phone": "mobile_no",
    "address": "address",
    "status": "status",
    "payment_type": "payment_type",
    "total_fees": "total_fees",
    "paid_fees": "paid_fees",
    "work_experience": "work_experience",
    "qualification": "qualification",
    "certificate_no": "certificate_no",
    "issue_date": "issue_date",
    "collected_date": "collected_date",
}


def _parse_date_val(val):
    from datetime import date as date_cls
    if val is None:
        return None
    if isinstance(val, date_cls):
        return val
    if isinstance(val, str):
        val = val.strip()
        for fmt in ("%Y-%m-%d", "%d/%m/%Y", "%d-%m-%Y", "%d/%m/%y", "%d-%m-%y"):
            try:
                from datetime import datetime
                dt = datetime.strptime(val, fmt)
                return dt.date()
            except ValueError:
                continue
    return None


@router.post("/bulk-upload")
def bulk_upload_students(
    *,
    db: Session = Depends(get_db),
    file: UploadFile = File(...),
    current_user: User = Depends(require_permissions(["*"]))
):
    import io
    from openpyxl import load_workbook

    if not file.filename.endswith(('.xlsx', '.xls')):
        raise HTTPException(status_code=400, detail="Only Excel files (.xlsx) are supported")

    try:
        contents = file.file.read()
        wb = load_workbook(io.BytesIO(contents))
        ws = wb.active
    except Exception:
        raise HTTPException(status_code=400, detail="Failed to read Excel file")

    raw_headers = [str(cell.value or '').strip() for cell in ws[1]]
    headers_lower = [h.lower().strip() for h in raw_headers]

    # Map headers to Student fields
    field_map = {}  # col_index -> Student field name or "extra"
    extra_fields = {}  # col_index -> original header name (for extra data)
    for i, h in enumerate(headers_lower):
        mapped = _COL_MAP.get(h)
        if mapped is None:
            continue  # skip column (e.g. S.No)
        if mapped == "__extra__":
            extra_fields[i] = raw_headers[i]
        else:
            field_map[i] = mapped

    name_col = next((i for i, f in field_map.items() if f == "name"), None)
    email_col = next((i for i, f in field_map.items() if f == "email"), None)

    created = 0
    errors = []

    for row_idx, row in enumerate(ws.iter_rows(min_row=2, values_only=True), start=2):
        try:
            name_val = str(row[name_col]).strip() if name_col is not None and row[name_col] is not None else ""
            email_val = str(row[email_col]).strip() if email_col is not None and row[email_col] is not None else ""
            if not name_val or not email_val:
                errors.append(f"Row {row_idx}: name and email are required")
                continue

            # Build student data from mapped columns
            student_data = {"name": name_val, "email": email_val}
            extras = {}
            for ci, field in field_map.items():
                val = row[ci] if ci < len(row) else None
                if val is not None:
                    student_data[field] = val
            for ci, header_name in extra_fields.items():
                val = row[ci] if ci < len(row) else None
                if val is not None:
                    extras[header_name] = str(val)

            # Parse dates
            dob = student_data.get("date_of_birth")
            if isinstance(dob, str):
                for fmt in ("%Y-%m-%d", "%d/%m/%Y", "%d-%m-%Y", "%d/%m/%y", "%d-%m-%y"):
                    try:
                        from datetime import datetime
                        dob = datetime.strptime(dob.strip(), fmt).date()
                        break
                    except ValueError:
                        continue
                if isinstance(dob, str):
                    dob = None  # couldn't parse
            if dob is None:
                dob = __import__("datetime").date(2000, 1, 1)

            join_date = student_data.get("joining_date")
            if isinstance(join_date, str):
                for fmt in ("%Y-%m-%d", "%d/%m/%Y", "%d-%m-%Y", "%d/%m/%y", "%d-%m-%y"):
                    try:
                        from datetime import datetime
                        join_date = datetime.strptime(join_date.strip(), fmt).date()
                        break
                    except ValueError:
                        continue
                if isinstance(join_date, str):
                    join_date = None
            if join_date is None:
                join_date = __import__("datetime").date.today()

            mobile = str(student_data.get("mobile_no", "") or "")
            batch = str(student_data.get("batch", "") or "")
            mode = str(student_data.get("mode", "") or "")
            course = str(student_data.get("course_name", "") or "")
            institute = str(student_data.get("institute_name", "") or "")
            time_val = str(student_data.get("time", "") or "")
            english = str(student_data.get("english", "") or "")
            status = str(student_data.get("status", "Current") or "Current")
            yr_of_comp = student_data.get("year_of_completion")
            if yr_of_comp is not None:
                try:
                    yr_of_comp = int(yr_of_comp)
                except (ValueError, TypeError):
                    yr_of_comp = None

            from app.modules.students.schemas import StudentCreate
            student_in = StudentCreate(
                name=name_val,
                date_of_birth=dob,
                mobile_no=mobile,
                email=email_val,
                address=str(student_data.get("address", "") or ""),
                joining_date=join_date,
                batch=batch,
                mode=mode,
                course_name=course,
                institute_name=institute or None,
                time=time_val or None,
                english=english or None,
                status=status,
                year_of_completion=yr_of_comp,
                payment_type=str(student_data.get("payment_type", "monthly") or "monthly"),
                total_fees=float(student_data.get("total_fees", 0) or 0),
                paid_fees=float(student_data.get("paid_fees", 0) or 0),
                proof=extras if extras else None,
            )
            services.create_student(db, student_in=student_in)
            created += 1
        except HTTPException as he:
            errors.append(f"Row {row_idx}: {he.detail}")
        except Exception as e:
            errors.append(f"Row {row_idx}: {str(e)}")

    if created > 0:
        from app.modules.notifications.services import notify_admins
        notify_admins(
            db,
            title="📁 Bulk Students Uploaded",
            message=f"Successfully imported {created} students via Excel upload ({len(errors)} errors)",
            notif_type="enrollment"
        )

    return {"created": created, "errors": errors, "total_rows": ws.max_row - 1}
