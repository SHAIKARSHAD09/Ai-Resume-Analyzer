from pydantic import BaseModel

class UserCreate(BaseModel):
    email: str
    password: str

class UserLogin(BaseModel):
    email: str
    password: str

class JobCreate(BaseModel):
    title: str
    company: str
    status: str

class JobResponse(BaseModel):
    id: int
    title: str
    company: str
    status: str

    class Config:
        from_attributes = True