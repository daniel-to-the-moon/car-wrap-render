"""API 数据模型，与 app/src/domain/types.ts 的 ReconstructionJob 保持一致。"""

from enum import StrEnum

from pydantic import BaseModel, Field


class ViewAngle(StrEnum):
    FRONT = "front"
    LEFT = "left"
    REAR = "rear"
    RIGHT = "right"


class JobStatus(StrEnum):
    QUEUED = "queued"
    PROCESSING = "processing"
    SUCCEEDED = "succeeded"
    FAILED = "failed"


class ErrorCode(StrEnum):
    CAR_NOT_FOUND = "CAR_NOT_FOUND"
    POSE_ESTIMATION_FAILED = "POSE_ESTIMATION_FAILED"
    PHOTO_TOO_DARK = "PHOTO_TOO_DARK"
    PHOTO_BLURRY = "PHOTO_BLURRY"
    INTERNAL = "INTERNAL"


class Job(BaseModel):
    job_id: str = Field(serialization_alias="jobId")
    status: JobStatus
    progress: float = Field(ge=0, le=1)
    result_url: str | None = Field(default=None, serialization_alias="resultUrl")
    error_code: ErrorCode | None = Field(default=None, serialization_alias="errorCode")
    retake_views: list[ViewAngle] | None = Field(default=None, serialization_alias="retakeViews")
