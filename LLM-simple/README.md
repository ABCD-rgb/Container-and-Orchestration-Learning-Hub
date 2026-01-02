# LLM-Simple with Docker Compose

A simple local LLM deployment using Docker Compose, combining Ollama (LLM backend) and Open-WebUI (web interface) for running large language models on your local machine.

## Architecture

```
┌─────────────────────────────────────┐
│      Docker Compose Network         │
├─────────────────────────────────────┤
│  ┌──────────┐      ┌─────────────┐ │
│  │  Ollama  │◄─────┤ Open-WebUI  │ │
│  │  :11434  │      │   :8080     │ │
│  └──────────┘      └─────────────┘ │
│       │                   │         │
│  ┌──────────┐      ┌─────────────┐ │
│  │ ollama   │      │ open-webui  │ │
│  │ volume   │      │  volume     │ │
│  └──────────┘      └─────────────┘ │
└─────────────────────────────────────┘
         │
    localhost:3000
```

## Project File

### `docker-compose.yml`
Defines the multi-container application with two services:

**Ollama Service:**
- Image: `ollama/ollama`
- Purpose: LLM inference backend
- Port: 11434 (exposed for API access)
- Volume: Stores downloaded models and configurations
- Network: Accessible via hostname `ollama` within Docker network

**Open-WebUI Service:**
- Image: `ghcr.io/open-webui/open-webui:main`
- Purpose: Web-based chat interface
- Port: 3000 (mapped from internal 8080)
- Volume: Stores chat history and user data
- Depends on: Ollama service
- Environment: `OLLAMA_BASE_URL=http://ollama:11434`

## Prerequisites

- Docker and Docker Compose installed
- At least 4GB free disk space
- 8GB+ RAM recommended

## Quick Start

```bash
# Start services
docker-compose up -d

# Access the UI
# Open http://localhost:3000

# Download a model (via UI or command line)
docker-compose exec ollama ollama pull llama3.2

# Stop services
docker-compose down
```

## Common Commands

```bash
# Service management
docker-compose up -d              # Start
docker-compose down               # Stop (keeps data)
docker-compose down -v            # Stop and delete all data
docker-compose logs -f            # View logs

# Model management
docker-compose exec ollama ollama list          # List models
docker-compose exec ollama ollama pull mistral  # Download model
docker-compose exec ollama ollama rm llama3.2   # Remove model
```

## Recommended Models

| Model | Size | RAM Needed | Use Case |
|-------|------|------------|----------|
| llama3.2:1b | 1.3GB | 4GB | Testing, simple tasks |
| llama3.2 | 2.0GB | 8GB | General purpose |
| mistral | 4.1GB | 8GB | Coding, reasoning |
| codellama | 3.8GB | 8GB | Code generation |

## Data Persistence

Docker named volumes store all data:
- **ollama volume**: Downloaded models and cache (several GB)
- **open-webui volume**: Chat history, user accounts, settings (<100MB)

Data persists across container restarts. Use `docker-compose down -v` to delete.

## Key Concepts Demonstrated

1. **Docker Compose** - Multi-container orchestration with a single file
2. **Service Dependencies** - `depends_on` ensures Ollama starts before Open-WebUI
3. **Named Volumes** - Persistent storage that survives container restarts
4. **Port Mapping** - Exposing container ports to the host
5. **Environment Variables** - Configuration through `OLLAMA_BASE_URL`
6. **Container Networking** - Services communicate by name (e.g., `http://ollama:11434`)
7. **Service Isolation** - Each service runs in its own container

## Comparison with Kubernetes

| Feature | Docker Compose | Kubernetes Equivalent |
|---------|----------------|----------------------|
| Configuration | `docker-compose.yml` (single file) | Multiple YAML manifests |
| Service definition | `services:` | Deployment + Service |
| Networking | Automatic bridge network | ClusterIP/NodePort services |
| Storage | Named volumes | PersistentVolumeClaim (PVC) |
| Startup order | `depends_on` | Not needed (service discovery) |
| Scaling | Manual edit + restart | `kubectl scale` command |
| Commands | `docker-compose` | `kubectl` |
| Best for | Development, single host | Production, multi-node clusters |

For the Kubernetes version of this project, see `../Kubernetes-LLM-simple/`

## Troubleshooting

**Slow performance:** Use smaller models (llama3.2:1b), ensure 8GB+ RAM, check Docker Desktop resource limits

**Reset everything:** `docker-compose down -v` (deletes all data)

**View logs:** `docker-compose logs -f`

## Resources

- [Ollama Documentation](https://ollama.ai/)
- [Open-WebUI GitHub](https://github.com/open-webui/open-webui)
- [Available Models](https://ollama.ai/library)
