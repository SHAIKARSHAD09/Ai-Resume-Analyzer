from fastapi import FastAPI, Depends, HTTPException
from sqlalchemy.orm import Session
from app import models, schemas, database, auth
from app.routes import jobs
from fastapi.security import OAuth2PasswordRequestForm
from fastapi import Form
from app.routes import resume
from fastapi.middleware.cors import CORSMiddleware

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # for dev
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)
app.include_router(jobs.router)

app.include_router(resume.router)
models.Base.metadata.create_all(bind=database.engine)

def get_db():
    db = database.SessionLocal()
    try:
        yield db
    finally:
        db.close()

@app.post("/signup")
def signup(user: schemas.UserCreate, db: Session = Depends(get_db)):
    try:
        existing = db.query(models.User).filter(models.User.email == user.email).first()
        if existing:
            raise HTTPException(status_code=400, detail="Email already exists")

        hashed = auth.hash_password(user.password)
        new_user = models.User(email=user.email, password=hashed)

        db.add(new_user)
        db.commit()
        db.refresh(new_user)

        return {"message": "User created"}

    except Exception as e:
        print("ERROR:", e)
        raise HTTPException(status_code=500, detail="Something went wrong")

@app.post("/login")
def login(form_data: OAuth2PasswordRequestForm = Depends(), db: Session = Depends(get_db)):
    db_user = db.query(models.User).filter(models.User.email == form_data.username).first()

    if not db_user or not auth.verify_password(form_data.password, db_user.password):
        raise HTTPException(status_code=401, detail="Invalid credentials")

    token = auth.create_token({"sub": db_user.email})

    return {
        "access_token": token,
        "token_type": "bearer"
    }

# @app.post("/login")
# def login(user: schemas.UserLogin, db: Session = Depends(get_db)):
#     db_user = db.query(models.User).filter(models.User.email == user.email).first()

#     if not db_user or not auth.verify_password(user.password, db_user.password):
#         raise HTTPException(status_code=401, detail="Invalid credentials")

#     token = auth.create_token({"sub": db_user.email})

#     return {"access_token": token}