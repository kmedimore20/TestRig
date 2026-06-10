# TestPlatform

## Development

This project has two parts:
- backend: FastAPI app in `backend/app.py`
- frontend: static UI in `web/`

### Run both at once

Use the development helper script:

```bash
./run.sh
```

Then open:

- frontend: http://localhost:8080
- backend API: http://localhost:8000

### Run just one part

Backend only:

```bash
uvicorn backend.app:app --reload --port 8000
```

Frontend only (from project root):

```bash
cd web && python3 -m http.server 8080
```

### Docker-based development

The current `docker/docker-compose.yml` runs both services with local file mounts, so you can continue editing files and see changes immediately.

```bash
docker compose -f docker/docker-compose.yml up --build
```

