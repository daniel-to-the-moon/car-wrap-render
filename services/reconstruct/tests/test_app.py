from fastapi.testclient import TestClient

from reconstruct.app import app

client = TestClient(app)


def _photos(content_type: str = "image/jpeg") -> dict[str, tuple[str, bytes, str]]:
    views = ("front", "left", "rear", "right")
    return {v: (f"{v}.jpg", b"\xff\xd8\xff", content_type) for v in views}


def test_healthz() -> None:
    assert client.get("/healthz").json() == {"status": "ok"}


def test_create_and_get_job() -> None:
    res = client.post("/v1/jobs", data={"carModelId": "demo-sedan"}, files=_photos())
    assert res.status_code == 202
    job = res.json()
    assert job["status"] == "queued"
    assert client.get(f"/v1/jobs/{job['jobId']}").json()["jobId"] == job["jobId"]


def test_rejects_missing_view() -> None:
    files = _photos()
    del files["rear"]
    res = client.post("/v1/jobs", data={"carModelId": "demo-sedan"}, files=files)
    assert res.status_code == 422


def test_rejects_non_image() -> None:
    res = client.post("/v1/jobs", data={"carModelId": "demo-sedan"}, files=_photos("text/plain"))
    assert res.status_code == 415


def test_unknown_job() -> None:
    assert client.get("/v1/jobs/nope").status_code == 404
