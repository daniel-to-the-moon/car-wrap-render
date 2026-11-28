"""HTTP 入口。当前为骨架：任务存在内存里，重建管线由后续 Issue 实现。"""

import uuid
from typing import Annotated

from fastapi import FastAPI, File, Form, HTTPException, UploadFile

from .models import Job, JobStatus

app = FastAPI(title="car-wrap-render reconstruct", version="0.1.0")

_jobs: dict[str, Job] = {}


@app.get("/healthz")
def healthz() -> dict[str, str]:
    return {"status": "ok"}


@app.post("/v1/jobs", status_code=202, response_model_by_alias=True)
async def create_job(
    car_model_id: Annotated[str, Form(alias="carModelId")],
    front: Annotated[UploadFile, File()],
    left: Annotated[UploadFile, File()],
    rear: Annotated[UploadFile, File()],
    right: Annotated[UploadFile, File()],
) -> Job:
    for photo in (front, left, rear, right):
        if photo.content_type not in ("image/jpeg", "image/png", "image/heic"):
            raise HTTPException(415, f"unsupported content type: {photo.content_type}")
    job = Job(job_id=uuid.uuid4().hex, status=JobStatus.QUEUED, progress=0.0)
    _jobs[job.job_id] = job
    return job


@app.get("/v1/jobs/{job_id}", response_model_by_alias=True)
def get_job(job_id: str) -> Job:
    job = _jobs.get(job_id)
    if job is None:
        raise HTTPException(404, "job not found")
    return job
