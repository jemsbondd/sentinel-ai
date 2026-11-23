FROM python:3.12-slim
ENV PYTHONDONTWRITEBYTECODE=1 PYTHONUNBUFFERED=1
WORKDIR /app
COPY requirements.txt .
RUN python -m pip install --no-cache-dir pip==26.3 \
    && python -m pip install --no-cache-dir -r requirements.txt
COPY --chown=10001:10001 sentinel_api ./sentinel_api
USER 10001:10001
EXPOSE 8000
CMD ["sh", "-c", "python -m sentinel_api.accounts migrate && exec uvicorn sentinel_api.main:app --host 0.0.0.0 --port 8000"]
