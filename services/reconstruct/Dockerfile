FROM python:3.12-slim
WORKDIR /srv
COPY pyproject.toml ./
COPY src ./src
RUN pip install --no-cache-dir .
EXPOSE 8080
CMD ["uvicorn", "reconstruct.app:app", "--host", "0.0.0.0", "--port", "8080"]
