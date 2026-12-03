import uuid
from datetime import date, datetime
from typing import Any, List, Optional
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from sqlalchemy import func

from app.db.database import get_db
from app.modules.auth.models import User, Role
from app.modules.staff.models import Staff
from app.modules.internships.models import (
    InternshipProgram,
    Intern,
    InternTask,
    InternProject,
    InternDailyReport,
    InternWeeklyReport,
    InternEvaluation,
    InternMeeting,
    InternAttendance,
)
from app.api.dependencies import get_current_user, require_roles
from app.core.security import get_password_hash

router = APIRouter()

# ─────────────────────────────────────────────────────────────
# 1. Programs Management (Admin / Staff)
# ─────────────────────────────────────────────────────────────

@router.get("/programs")
def get_programs(
    db: Session = Depends(get_db),
    current_user: User = Depends(require_roles(["SuperAdmin", "Staff"])),
):
    programs = db.query(InternshipProgram).all()
    results = []
    for p in programs:
        intern_count = db.query(Intern).filter(Intern.program_id == p.id).count()
        results.append({
            "id": p.id,
            "title": p.title,
            "description": p.description,
            "department": p.department,
            "duration": p.duration,
            "start_date": str(p.start_date),
            "end_date": str(p.end_date),
            "internship_type": p.internship_type,
            "is_active": p.is_active,
            "intern_count": intern_count,
        })
    return results


@router.post("/programs")
def create_program(
    data: dict,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_roles(["SuperAdmin", "Staff"])),
):
    title = data.get("title")
    department = data.get("department")
    duration = data.get("duration", "3 Months")
    start_date_str = data.get("start_date")
    end_date_str = data.get("end_date")

    if not title or not department or not start_date_str or not end_date_str:
        raise HTTPException(status_code=400, detail="Title, department, and start/end dates are required")

    program = InternshipProgram(
        title=title,
        description=data.get("description"),
        department=department,
        duration=duration,
        start_date=datetime.strptime(start_date_str, "%Y-%m-%d").date(),
        end_date=datetime.strptime(end_date_str, "%Y-%m-%d").date(),
        internship_type=data.get("internship_type", "Full-time"),
        is_active=True,
    )
    db.add(program)
    db.commit()
    db.refresh(program)
    return {"message": "Internship program created successfully!", "id": program.id}


@router.put("/programs/{program_id}")
def update_program(
    program_id: int,
    data: dict,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_roles(["SuperAdmin", "Staff"])),
):
    program = db.query(InternshipProgram).filter(InternshipProgram.id == program_id).first()
    if not program:
        raise HTTPException(status_code=404, detail="Program not found")

    if "title" in data and data["title"]:
        program.title = data["title"]
    if "department" in data and data["department"]:
        program.department = data["department"]
    if "description" in data:
        program.description = data["description"]
    if "duration" in data and data["duration"]:
        program.duration = data["duration"]
    if "internship_type" in data and data["internship_type"]:
        program.internship_type = data["internship_type"]
    if "start_date" in data and data["start_date"]:
        program.start_date = datetime.strptime(str(data["start_date"]), "%Y-%m-%d").date()
    if "end_date" in data and data["end_date"]:
        program.end_date = datetime.strptime(str(data["end_date"]), "%Y-%m-%d").date()

    db.commit()
    db.refresh(program)
    return {"message": "Program updated successfully", "id": program.id}


@router.delete("/programs/{program_id}")
def delete_program(
    program_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_roles(["SuperAdmin", "Staff"])),
):
    program = db.query(InternshipProgram).filter(InternshipProgram.id == program_id).first()
    if not program:
        raise HTTPException(status_code=404, detail="Program not found")

    # Unlink any interns from this program
    db.query(Intern).filter(Intern.program_id == program_id).update({Intern.program_id: None})
    db.delete(program)
    db.commit()
    return {"message": "Program deleted successfully"}


# ─────────────────────────────────────────────────────────────
# 2. Interns Directory & Registration (Admin / Mentor)
# ─────────────────────────────────────────────────────────────

@router.get("/interns")
def get_all_interns(
    search: Optional[str] = None,
    program_id: Optional[int] = None,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_roles(["SuperAdmin", "Staff"])),
):
    query = db.query(Intern)
    if program_id:
        query = query.filter(Intern.program_id == program_id)
    if search:
        s = f"%{search.lower()}%"
        query = query.filter(
            (Intern.name.ilike(s)) | (Intern.email.ilike(s)) | (Intern.intern_id.ilike(s))
        )
    interns = query.order_by(Intern.created_at.desc()).all()

    output = []
    for i in interns:
        mentor_name = "Unassigned"
        if i.mentor and i.mentor.user:
            mentor_name = f"{i.mentor.user.first_name} {i.mentor.user.last_name}"
        
        # Calculate task progress
        tot_tasks = len(i.tasks)
        comp_tasks = sum(1 for t in i.tasks if t.status in ["COMPLETED", "APPROVED"])
        progress = round((comp_tasks / tot_tasks * 100) if tot_tasks > 0 else 0, 1)

        output.append({
            "id": str(i.id),
            "intern_id": i.intern_id,
            "name": i.name,
            "email": i.email,
            "mobile_no": i.mobile_no,
            "department": i.department,
            "mode": i.mode or "Training mode",
            "venue": i.venue,
            "batch_id": str(i.batch_id) if i.batch_id else None,
            "batch_name": i.batch.name if i.batch else None,
            "program_title": i.program.title if i.program else "General Internship",
            "program_id": i.program_id,
            "mentor_id": str(i.mentor_id) if i.mentor_id else None,
            "mentor_name": mentor_name,
            "start_date": str(i.start_date),
            "end_date": str(i.end_date),
            "status": i.status,
            "total_tasks": tot_tasks,
            "completed_tasks": comp_tasks,
            "progress": progress,
        })
    return output


@router.post("/interns")
def register_intern(
    data: dict,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_roles(["SuperAdmin", "Staff"])),
):
    name = data.get("name")
    email = data.get("email")
    mobile_no = data.get("mobile_no")
    program_id = data.get("program_id")
    mentor_id_str = data.get("mentor_id")
    department = data.get("department", "Engineering")
    mode = data.get("mode") or "Training mode"
    start_date_str = data.get("start_date")
    end_date_str = data.get("end_date")

    if not name or not email or not start_date_str or not end_date_str:
        raise HTTPException(status_code=400, detail="Name, email, and dates are required")

    existing_user = db.query(User).filter(User.email == email).first()
    if existing_user and existing_user.role and existing_user.role.name == "Intern":
        raise HTTPException(status_code=400, detail="An intern with this email already exists")

    intern_role = db.query(Role).filter(Role.name == "Intern").first()
    if not intern_role:
        intern_role = Role(name="Intern", permissions=["intern:access", "read:self"])
        db.add(intern_role)
        db.commit()

    if not existing_user:
        user = User(
            email=email,
            hashed_password=get_password_hash("intern123"),
            first_name=name.split(" ")[0],
            last_name=" ".join(name.split(" ")[1:]) if len(name.split(" ")) > 1 else "",
            role_id=intern_role.id,
            is_active=True
        )
        db.add(user)
        db.commit()
        db.refresh(user)
    else:
        user = existing_user

    # Generate intern ID: INT-YEAR-COUNT
    year = date.today().year
    count = db.query(Intern).count() + 1
    gen_id = f"INT-{year}-{count:03d}"

    mentor_uuid = None
    if mentor_id_str:
        try:
            mentor_uuid = uuid.UUID(mentor_id_str)
        except ValueError:
            mentor_uuid = None

    intern = Intern(
        user_id=user.id,
        intern_id=gen_id,
        program_id=program_id,
        mentor_id=mentor_uuid,
        name=name,
        email=email,
        mobile_no=mobile_no,
        department=department,
        mode=mode,
        start_date=datetime.strptime(start_date_str, "%Y-%m-%d").date(),
        end_date=datetime.strptime(end_date_str, "%Y-%m-%d").date(),
        status="ACTIVE"
    )
    db.add(intern)
    db.commit()
    db.refresh(intern)

    return {
        "message": "Intern registered successfully!",
        "intern_id": intern.intern_id,
        "email": intern.email,
        "default_password": "intern123"
    }


@router.put("/interns/{intern_id}")
def update_intern(
    intern_id: uuid.UUID,
    data: dict,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_roles(["SuperAdmin", "Staff"])),
):
    intern = db.query(Intern).filter(Intern.id == intern_id).first()
    if not intern:
        raise HTTPException(status_code=404, detail="Intern not found")

    if "name" in data and data["name"]:
        intern.name = data["name"]
        if intern.user:
            intern.user.first_name = data["name"].split(" ")[0]
            intern.user.last_name = " ".join(data["name"].split(" ")[1:]) if len(data["name"].split(" ")) > 1 else ""
    if "mobile_no" in data:
        intern.mobile_no = data["mobile_no"]
    if "department" in data:
        intern.department = data["department"]
    if "mode" in data and data["mode"]:
        intern.mode = data["mode"]
    if "venue" in data:
        intern.venue = data["venue"] or None
    if "batch_id" in data:
        if data["batch_id"]:
            try:
                intern.batch_id = uuid.UUID(str(data["batch_id"]))
            except ValueError:
                intern.batch_id = None
        else:
            intern.batch_id = None
    if "status" in data and data["status"]:
        intern.status = data["status"]
    if "program_id" in data:
        intern.program_id = data["program_id"] or None
    if "mentor_id" in data:
        if data["mentor_id"]:
            try:
                intern.mentor_id = uuid.UUID(str(data["mentor_id"]))
            except ValueError:
                intern.mentor_id = None
        else:
            intern.mentor_id = None
    if "start_date" in data and data["start_date"]:
        intern.start_date = datetime.strptime(str(data["start_date"]), "%Y-%m-%d").date()
    if "end_date" in data and data["end_date"]:
        intern.end_date = datetime.strptime(str(data["end_date"]), "%Y-%m-%d").date()

    db.commit()
    db.refresh(intern)
    return {"message": "Intern updated successfully", "id": str(intern.id)}


@router.delete("/interns/{intern_id}")
def delete_intern(
    intern_id: uuid.UUID,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_roles(["SuperAdmin", "Staff"])),
):
    intern = db.query(Intern).filter(Intern.id == intern_id).first()
    if not intern:
        raise HTTPException(status_code=404, detail="Intern not found")

    if intern.user:
        intern.user.is_active = False
        db.add(intern.user)

    db.delete(intern)
    db.commit()
    return {"message": "Intern deleted successfully"}


# ─────────────────────────────────────────────────────────────
# 3. Tasks Management (Admin / Mentor assign tasks)
# ─────────────────────────────────────────────────────────────

@router.get("/tasks")
def get_all_tasks(
    intern_id: Optional[str] = None,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_roles(["SuperAdmin", "Staff"])),
):
    query = db.query(InternTask)
    if intern_id:
        try:
            query = query.filter(InternTask.intern_id == uuid.UUID(intern_id))
        except ValueError:
            pass
    tasks = query.order_by(InternTask.created_at.desc()).all()
    return [
        {
            "id": str(t.id),
            "intern_id": str(t.intern_id),
            "intern_name": t.intern.name if t.intern else "Unknown",
            "title": t.title,
            "description": t.description,
            "priority": t.priority,
            "due_date": str(t.due_date) if t.due_date else None,
            "status": t.status,
            "submission_link": t.submission_link,
            "submission_notes": t.submission_notes,
            "mentor_remarks": t.mentor_remarks,
            "created_at": str(t.created_at.date()),
        }
        for t in tasks
    ]


@router.post("/tasks")
def create_intern_task(
    data: dict,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_roles(["SuperAdmin", "Staff"])),
):
    intern_id_str = data.get("intern_id")
    title = data.get("title")
    description = data.get("description")
    priority = data.get("priority", "MEDIUM")
    due_date_str = data.get("due_date")

    if not intern_id_str or not title:
        raise HTTPException(status_code=400, detail="Intern ID and task title are required")

    task = InternTask(
        intern_id=uuid.UUID(intern_id_str),
        title=title,
        description=description,
        priority=priority,
        due_date=datetime.strptime(due_date_str, "%Y-%m-%d").date() if due_date_str else None,
        assigned_by=current_user.id,
        status="ASSIGNED"
    )
    db.add(task)
    db.commit()
    db.refresh(task)
    return {"message": "Task assigned to intern successfully!", "id": str(task.id)}


@router.put("/tasks/{task_id}/review")
def review_intern_task(
    task_id: str,
    data: dict,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_roles(["SuperAdmin", "Staff"])),
):
    task = db.query(InternTask).filter(InternTask.id == uuid.UUID(task_id)).first()
    if not task:
        raise HTTPException(status_code=404, detail="Task not found")

    status_val = data.get("status")
    remarks = data.get("remarks")

    if status_val:
        task.status = status_val
    if remarks:
        task.mentor_remarks = remarks
    db.commit()
    return {"message": "Task review updated successfully!"}


@router.put("/tasks/{task_id}")
def update_intern_task(
    task_id: str,
    data: dict,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_roles(["SuperAdmin", "Staff"])),
):
    task = db.query(InternTask).filter(InternTask.id == uuid.UUID(task_id)).first()
    if not task:
        raise HTTPException(status_code=404, detail="Task not found")

    if "title" in data and data["title"]:
        task.title = data["title"]
    if "description" in data:
        task.description = data["description"]
    if "priority" in data and data["priority"]:
        task.priority = data["priority"]
    if "status" in data and data["status"]:
        task.status = data["status"]
    if "due_date" in data:
        task.due_date = datetime.strptime(str(data["due_date"]), "%Y-%m-%d").date() if data["due_date"] else None
    if "mentor_remarks" in data:
        task.mentor_remarks = data["mentor_remarks"]

    db.commit()
    return {"message": "Task updated successfully!", "id": str(task.id)}


@router.delete("/tasks/{task_id}")
def delete_intern_task(
    task_id: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_roles(["SuperAdmin", "Staff"])),
):
    task = db.query(InternTask).filter(InternTask.id == uuid.UUID(task_id)).first()
    if not task:
        raise HTTPException(status_code=404, detail="Task not found")

    db.delete(task)
    db.commit()
    return {"message": "Task deleted successfully"}


# ─────────────────────────────────────────────────────────────
# 4. Reports Review (Daily & Weekly)
# ─────────────────────────────────────────────────────────────

@router.get("/reports/daily")
def get_daily_reports(
    db: Session = Depends(get_db),
    current_user: User = Depends(require_roles(["SuperAdmin", "Staff"])),
):
    reports = db.query(InternDailyReport).order_by(InternDailyReport.report_date.desc()).all()
    return [
        {
            "id": str(r.id),
            "intern_name": r.intern.name if r.intern else "Intern",
            "report_date": str(r.report_date),
            "tasks_completed": r.tasks_completed,
            "work_description": r.work_description,
            "challenges": r.challenges,
            "next_day_plan": r.next_day_plan,
            "status": r.status,
            "mentor_remarks": r.mentor_remarks,
        }
        for r in reports
    ]


@router.get("/reports/weekly")
def get_weekly_reports(
    db: Session = Depends(get_db),
    current_user: User = Depends(require_roles(["SuperAdmin", "Staff"])),
):
    reports = db.query(InternWeeklyReport).order_by(InternWeeklyReport.created_at.desc()).all()
    return [
        {
            "id": str(r.id),
            "intern_name": r.intern.name if r.intern else "Intern",
            "week_number": r.week_number,
            "summary": r.summary,
            "completed_tasks": r.completed_tasks,
            "pending_tasks": r.pending_tasks,
            "progress": r.progress,
            "learning_outcomes": r.learning_outcomes,
            "status": r.status,
            "mentor_feedback": r.mentor_feedback,
        }
        for r in reports
    ]


# ─────────────────────────────────────────────────────────────
# 5. Intern Evaluation (Performance Scoring)
# ─────────────────────────────────────────────────────────────

@router.post("/evaluations")
def submit_intern_evaluation(
    data: dict,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_roles(["SuperAdmin", "Staff"])),
):
    intern_id_str = data.get("intern_id")
    tech = float(data.get("technical_score", 0))
    comm = float(data.get("communication_score", 0))
    prob = float(data.get("problem_solving_score", 0))
    rep = float(data.get("report_submission_score", 0))
    overall = round((tech + comm + prob + rep) / 4, 1)

    eval_obj = InternEvaluation(
        intern_id=uuid.UUID(intern_id_str),
        technical_score=tech,
        communication_score=comm,
        problem_solving_score=prob,
        report_submission_score=rep,
        overall_score=overall,
        remarks=data.get("remarks")
    )
    db.add(eval_obj)
    db.commit()
    return {"message": "Evaluation submitted successfully!", "overall_score": overall}
