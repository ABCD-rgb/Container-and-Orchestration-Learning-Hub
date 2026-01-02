# Container & Orchestration Learning Hub

A collection of Docker and Kubernetes learning projects demonstrating containerization, orchestration, load balancing, and distributed systems concepts.

## Repository Structure

```
Container-and-Orchestration-Learning-Hub/
├── LLM-simple/                              # Docker Compose LLM setup
├── Kubernetes-LLM-simple/                   # Kubernetes LLM deployment
├── Nginx-website/                           # Containerized static website
└── Kubernetes-stateless-api-load-balancer/  # K8s load balancing demo
```

## Projects Overview

### 1. LLM-simple
**Description:** Simple local LLM deployment using Docker Compose with Ollama and Open-WebUI.

**Tech Stack:** Docker Compose, Ollama, Open-WebUI

**Files:**
- `docker-compose.yml` - Service definitions for Ollama backend and Open-WebUI frontend

**Core Concepts:**
- **Container Orchestration with Docker Compose** - Multi-container application management
- **Service Dependencies** - Using `depends_on` to control startup order
- **Named Volumes** - Persistent data storage for models and user data
- **Internal Networking** - Service-to-service communication via service names
- **Port Mapping** - Exposing container ports to host system
- **Environment Variables** - Configuration through `OLLAMA_BASE_URL`
- **LLM Deployment** - Running large language models locally

---

### 2. Kubernetes-LLM-simple
**Description:** Migration of LLM-simple to Kubernetes, demonstrating production-ready orchestration patterns.

**Tech Stack:** Kubernetes, Ollama, Open-WebUI, Docker Desktop K8s

**Files:**
- `namespace.yaml` - Resource isolation
- `persistent-volumes.yaml` - Storage claims (10Gi for models, 2Gi for UI data)
- `ollama-deployment.yaml` - Backend deployment with 1 replica
- `ollama-service.yaml` - ClusterIP service for internal access
- `open-webui-deployment.yaml` - Frontend deployment
- `open-webui-service.yaml` - NodePort service for external access
- `README.md` - Deployment guide
- `LEARNING-SUMMARY.md` - Detailed learning notes and comparisons

**Core Concepts:**
- **Kubernetes Namespaces** - Resource isolation and organization
- **Deployments** - Declarative pod management and lifecycle control
- **ReplicaSets** - Maintaining desired number of pod replicas
- **Services (ClusterIP)** - Internal service-to-service communication
- **Services (NodePort)** - External cluster access
- **PersistentVolumeClaims (PVC)** - Persistent storage abstraction
- **Service Discovery** - DNS-based pod communication
- **Declarative Configuration** - YAML manifests for desired state
- **Self-Healing** - Automatic pod restart on failure
- **Volume Mounts** - Attaching persistent storage to pods
- **Environment Variables in Pods** - Configuration management
- **Labels and Selectors** - Resource identification and selection
- **Port Mapping in K8s** - Service ports vs container ports

**Key Learnings:**
- Docker Compose vs Kubernetes trade-offs
- When to use which orchestration tool
- How Kubernetes separates "how to run" (Deployment) from "how to reach" (Service)

---

### 3. Nginx-website
**Description:** Containerized static website with optimized Nginx configuration.

**Tech Stack:** Nginx, Docker, HTML

**Files:**
- `Dockerfile` - Multi-stage build for Nginx container
- `nginx.conf` - Custom server configuration
- `index.html` - Static website content
- `.dockerignore` - Build context optimization

**Core Concepts:**
- **Containerization Basics** - Building Docker images
- **Nginx Web Server** - Static file serving
- **Custom Nginx Configuration** - Server blocks and directives
- **Gzip Compression** - Reducing bandwidth usage
- **Static Asset Caching** - Browser cache control headers
- **Docker Best Practices** - Minimal base images (alpine)
- **File Permissions in Containers** - Security considerations
- **Port Exposure** - Publishing container ports
- **Single-Process Containers** - One service per container principle

---

### 4. Kubernetes-stateless-api-load-balancer
**Description:** Production-grade stateless REST API demonstrating horizontal scaling and load balancing in Kubernetes.

**Tech Stack:** Express.js, Node.js, Kubernetes, Docker

**Files:**
- `server.js` - Express API with health check endpoints
- `package.json` - Node.js dependencies
- `Dockerfile` - Container image definition
- `.dockerignore` - Build optimization
- `namespace.yaml` - Isolated environment
- `deployment.yaml` - 3-replica deployment with health probes
- `service.yaml` - LoadBalancer service configuration
- `README.md` - Comprehensive deployment and testing guide

**API Endpoints:**
- `GET /` - Returns pod hostname, request count, and uptime
- `GET /health` - Liveness probe endpoint
- `GET /ready` - Readiness probe endpoint

**Core Concepts:**
- **Horizontal Scaling** - Running multiple identical pod replicas
- **Load Balancing** - Automatic traffic distribution across pods
- **Liveness Probes** - Detecting and restarting unhealthy pods
- **Readiness Probes** - Controlling when pods receive traffic
- **Self-Healing Architecture** - Automatic recovery from failures
- **Stateless Application Design** - Independent, replaceable pods
- **Service Types (LoadBalancer)** - External traffic routing
- **Pod Lifecycle Management** - Graceful startup and shutdown
- **Container Health Checks** - HTTP-based health verification
- **Port Mapping in Services** - External port 80 to container port 3000
- **Rolling Updates** - Zero-downtime deployments
- **Request Routing** - Round-robin load distribution
- **Pod Identity** - Hostname-based instance identification
- **Resource Labels** - Pod organization and selection
- **ImagePullPolicy** - Local image usage vs registry pulls

---

## Learning Path

### Beginner
1. **Nginx-website** - Start with basic containerization
2. **LLM-simple** - Learn Docker Compose multi-container apps

### Intermediate
3. **Kubernetes-LLM-simple** - Migrate from Compose to Kubernetes
4. Read `LEARNING-SUMMARY.md` for detailed comparisons

### Advanced
5. **Kubernetes-stateless-api-load-balancer** - Master scaling and load balancing

---

## Common Concepts Across Projects

### Containerization
- Creating Docker images
- Managing container lifecycle
- Volume management for persistence
- Networking between containers

### Orchestration
- **Docker Compose**: Single-host, development-focused
- **Kubernetes**: Multi-node, production-ready

### Networking
- Port mapping (host:container)
- Service discovery
- Load balancing
- Internal vs external access

### Storage
- Docker volumes vs Kubernetes PVCs
- Persistent vs ephemeral storage
- Data persistence across restarts

### High Availability
- Multiple replicas
- Health checks
- Self-healing
- Zero-downtime updates

---

## Prerequisites

### For Docker Projects
- Docker installed
- Docker Compose (for LLM-simple)

### For Kubernetes Projects
- Docker Desktop with Kubernetes enabled, OR
- Minikube, Kind, K3s, or cloud cluster
- kubectl CLI configured

---

## Docker vs Kubernetes Quick Reference

| Feature | Docker Compose | Kubernetes |
|---------|---------------|------------|
| **Best For** | Local development, simple apps | Production, distributed systems |
| **Learning Curve** | Gentle | Steep |
| **Configuration** | Single YAML file | Multiple manifest files |
| **Scaling** | Manual | Automatic (HPA) |
| **Load Balancing** | Limited | Built-in |
| **Self-Healing** | No | Yes |
| **Multi-Node** | No | Yes |
| **Resource Limits** | Basic | Advanced |
| **Health Checks** | Basic | Liveness + Readiness |
| **Updates** | Restart required | Rolling updates |
| **Storage** | Named volumes | PVCs + PVs |
| **Networking** | Bridge network | Advanced CNI |

---

## Useful Commands

### Docker
```bash
# Build image
docker build -t image-name:tag .

# Run container
docker run -d -p 8080:80 image-name:tag

# View logs
docker logs container-id

# Stop/remove
docker stop container-id
docker rm container-id
```

### Docker Compose
```bash
# Start services
docker-compose up -d

# View logs
docker-compose logs service-name

# Stop services
docker-compose down

# Rebuild
docker-compose up -d --build
```

### Kubernetes
```bash
# Apply manifests
kubectl apply -f file.yaml
kubectl apply -f .

# Get resources
kubectl get pods -n namespace
kubectl get svc -n namespace
kubectl get deployments -n namespace

# Describe resources
kubectl describe pod pod-name -n namespace

# View logs
kubectl logs pod-name -n namespace
kubectl logs -l app=label -n namespace

# Scale deployment
kubectl scale deployment name --replicas=5 -n namespace

# Delete resources
kubectl delete -f file.yaml
kubectl delete namespace namespace-name

# Port forwarding
kubectl port-forward svc/service-name 8080:80 -n namespace
```

---

## Key Takeaways

### Container Fundamentals
- Containers package applications with dependencies
- Images are immutable, containers are ephemeral
- Volumes provide persistence

### Orchestration Benefits
- Automated deployment and scaling
- Self-healing and high availability
- Declarative configuration
- Service discovery and load balancing

### Production Readiness
- Health checks ensure reliability
- Multiple replicas provide redundancy
- LoadBalancer services handle traffic
- Namespaces organize resources

### When to Use What
- **Nginx-website**: Static sites, simple web serving
- **LLM-simple**: Quick local LLM deployment
- **Kubernetes-LLM-simple**: Learning K8s, production LLM hosting
- **stateless-api-load-balancer**: Scalable APIs, microservices

---

## Next Steps

### Expand Your Knowledge
1. **ConfigMaps & Secrets** - Externalize configuration
2. **Ingress Controllers** - Advanced routing (replace NodePort/LoadBalancer)
3. **StatefulSets** - For databases and stateful apps
4. **Helm Charts** - Package manager for Kubernetes
5. **Monitoring** - Prometheus + Grafana
6. **CI/CD** - GitLab/GitHub Actions + ArgoCD
7. **Service Mesh** - Istio or Linkerd
8. **Auto-scaling** - HPA (Horizontal Pod Autoscaler)

### Practice Projects
- Deploy a multi-tier application (frontend, backend, database)
- Implement blue-green deployments
- Set up a monitoring stack
- Create a CI/CD pipeline

---

## Resources

### Official Documentation
- [Docker Docs](https://docs.docker.com/)
- [Kubernetes Docs](https://kubernetes.io/docs/)
- [Nginx Docs](https://nginx.org/en/docs/)
- [Express.js](https://expressjs.com/)

### Learning Platforms
- [Kubernetes Tutorials](https://kubernetes.io/docs/tutorials/)
- [Docker Getting Started](https://docs.docker.com/get-started/)
- [Play with Kubernetes](https://labs.play-with-k8s.com/)

---

## Project Status

| Project | Status | Complexity | Production Ready |
|---------|--------|------------|------------------|
| LLM-simple | Complete | Low | No (Dev only) |
| Kubernetes-LLM-simple | Complete | Medium | Yes (needs tweaks) |
| Nginx-website | Complete | Low | Yes |
| stateless-api-load-balancer | Complete | Medium | Yes |

---

## License

These are educational projects for learning containerization and orchestration.

## Contributing

Feel free to extend these projects with:
- Additional health check configurations
- Monitoring integrations
- Advanced networking examples
- Security hardening
- Performance optimizations

---

**Happy Learning!**
