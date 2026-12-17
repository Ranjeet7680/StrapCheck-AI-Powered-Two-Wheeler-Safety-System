FROM python:3.11-slim

LABEL org.opencontainers.image.source="https://github.com/Ranjeet7680/StrapCheck-AI-Powered-Two-Wheeler-Safety-System"
LABEL org.opencontainers.image.description="StrapCheck AI FastAPI Backend & Pre-Ride Verification Engine"
LABEL org.opencontainers.image.licenses="MIT"

WORKDIR /app

ENV PYTHONDONTWRITEBYTECODE=1 \
    PYTHONUNBUFFERED=1

COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

COPY app ./app

EXPOSE 8000
CMD ["uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "8000"]
