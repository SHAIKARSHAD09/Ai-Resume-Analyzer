from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app import models, schemas, database
from app.auth import get_current_user

router = APIRouter()

def get_db():
    db = database.SessionLocal()
    try:
        yield db
    finally:
        db.close()

# CREATE JOB
@router.post("/jobs")
def create_job(job: schemas.JobCreate, db: Session = Depends(get_db), user: str = Depends(get_current_user)):
    db_user = db.query(models.User).filter(models.User.email == user).first()

    new_job = models.Job(
        title=job.title,
        company=job.company,
        status=job.status,
        user_id=db_user.id
    )

    db.add(new_job)
    db.commit()
    db.refresh(new_job)

    return new_job


# GET ALL JOBS
@router.get("/jobs")
def get_jobs(db: Session = Depends(get_db), user: str = Depends(get_current_user)):
    db_user = db.query(models.User).filter(models.User.email == user).first()

    jobs = db.query(models.Job).filter(models.Job.user_id == db_user.id).all()

    return jobs


# DELETE JOB
@router.delete("/jobs/{job_id}")
def delete_job(job_id: int, db: Session = Depends(get_db), user: str = Depends(get_current_user)):
    db_user = db.query(models.User).filter(models.User.email == user).first()

    job = db.query(models.Job).filter(models.Job.id == job_id, models.Job.user_id == db_user.id).first()

    if not job:
        raise HTTPException(status_code=404, detail="Job not found")

    db.delete(job)
    db.commit()

    return {"message": "Job deleted"}