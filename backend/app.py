from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import List

app = FastAPI()


@app.get("/")
def root():
    return {"status": "running"}


@app.get("/health")
def health():
    return {"healthy": True}


app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

class TestRequest(BaseModel):
    tests: List[str]

@app.post("/tests/run")

def run_tests(req: TestRequest):

    return {

        "message": "Test run started",

        "tests_received": req.tests,

        "run_id": "demo-123"

    }