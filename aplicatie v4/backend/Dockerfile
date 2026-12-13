FROM python:3.14-slim
WORKDIR /backend
COPY backend/requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt
COPY backend/ .
COPY frontend/ /frontend/
RUN useradd --uid 10001 --create-home backend
USER backend
CMD ["sh", "-c", "uvicorn app.main:app --host 0.0.0.0 --port 8000"]
