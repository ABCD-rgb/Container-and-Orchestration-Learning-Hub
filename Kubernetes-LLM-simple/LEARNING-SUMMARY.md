# Kubernetes Learning Session Summary
**Date:** 2026-01-02

## Project: Migrated LLM-Simple from Docker Compose to Kubernetes

### What We Built
Migrated a Docker Compose application (Ollama + Open-WebUI) to Kubernetes, creating a complete deployment with 6 manifest files.

---

## Files Created

### 1. `namespace.yaml`
Creates an isolated environment called `llm-simple` to group all resources together. Namespaces prevent naming conflicts and make it easy to manage related resources as a unit.

### 2. `persistent-volumes.yaml`
Defines two storage claims:
- **ollama-pvc** (10Gi): Stores downloaded LLM models and configurations
- **open-webui-pvc** (2Gi): Stores web UI data, chat history, and user settings

These persist data even if pods restart, similar to Docker volumes.

### 3. `ollama-deployment.yaml`
Manages the Ollama LLM backend:
- Runs 1 replica of the ollama container
- Mounts persistent storage to `/root/.ollama`
- Exposes port 11434 for API access
- Automatically restarts if the container crashes

### 4. `ollama-service.yaml`
Creates internal networking for Ollama:
- **Type: ClusterIP** - Only accessible from within the cluster
- Makes Ollama reachable at `http://ollama:11434` by other pods
- Provides stable DNS name even if pods restart on different IPs

### 5. `open-webui-deployment.yaml`
Manages the web interface:
- Runs 1 replica of the Open-WebUI container
- Sets `OLLAMA_BASE_URL` to connect to the Ollama service
- Mounts persistent storage for user data
- Exposes port 8080 internally

### 6. `open-webui-service.yaml`
Exposes the web UI externally:
- **Type: NodePort** - Accessible from outside the cluster
- Maps internal port 8080 to external port 3000
- On Docker Desktop: accessible at `http://localhost:<node-port>`

### 7. `README.md`
Complete deployment guide with Docker Desktop setup instructions and manifest explanations.

---

## Key Kubernetes Concepts Learned

### Core Resources
- **Namespace**: Isolated environment to group related resources
- **Deployment**: Manages how pods run (replicas, restarts, updates)
- **Service**: Provides stable networking to access pods
- **PersistentVolumeClaim (PVC)**: Persistent storage that survives pod restarts

### Deployment vs Service
**Key Insight:** Kubernetes splits what Docker Compose combines.

**Deployment** = "How to run it"
- What container image to use
- How many replicas to run
- What volumes to mount
- Resource limits

**Service** = "How to reach it"
- Networking and DNS
- Port mappings
- Load balancing
- Stable endpoint

### Service Types
1. **ClusterIP** (ollama): Internal only, accessible within cluster
2. **NodePort** (open-webui): Externally accessible via node port
3. **LoadBalancer**: Cloud load balancer (not used in this project)

---

## Docker Compose vs Kubernetes Translation

| Docker Compose | Kubernetes Equivalent |
|----------------|----------------------|
| `services:` | Deployment + Service |
| `volumes:` | PersistentVolumeClaim |
| `depends_on:` | Not needed (automatic service discovery) |
| `ports: 3000:8080` | Service NodePort |
| Service name as hostname | Service name as DNS (same concept!) |
| Single file | Multiple manifest files |

**Original Docker Compose:** 1 file, 23 lines
**Kubernetes:** 6 files, ~120 lines

---

## Deployment Commands Used

### Setup
```bash
# Enable Kubernetes in Docker Desktop (via GUI)
# Verify cluster
kubectl cluster-info
kubectl get nodes
```

### Deploy Application
```bash
cd /home/awehhz/Desktop/Server/Kubernetes
kubectl apply -f .
```

### Check Status
```bash
kubectl get pods -n llm-simple
kubectl get svc -n llm-simple
kubectl get pvc -n llm-simple
```

### Access Application
```bash
# Get NodePort
kubectl get svc -n llm-simple open-webui
# Result: PORT(S) 3000:30318/TCP

# Access at: http://localhost:30318

# Or use port-forwarding for cleaner URL
kubectl port-forward -n llm-simple svc/open-webui 3000:3000
# Access at: http://localhost:3000
```

### Add Models to Ollama
```bash
# Method 1: Exec into pod
kubectl exec -n llm-simple $(kubectl get pod -n llm-simple -l app=ollama -o jsonpath='{.items[0].metadata.name}') -- ollama pull llama3.2

# Method 2: Via Open-WebUI interface (easiest)
# Settings → Models → Download

# Check downloaded models
kubectl exec -n llm-simple $(kubectl get pod -n llm-simple -l app=ollama -o jsonpath='{.items[0].metadata.name}') -- ollama list
```

### Debugging
```bash
# View logs
kubectl logs -n llm-simple -l app=ollama
kubectl logs -n llm-simple -l app=open-webui

# Describe resources
kubectl describe pod -n llm-simple <pod-name>
kubectl describe pvc -n llm-simple

# Shell into pod
kubectl exec -it -n llm-simple <pod-name> -- /bin/bash
```

### Cleanup
```bash
kubectl delete namespace llm-simple
```

---

## Docker Compose vs Kubernetes: Pros & Cons

### Docker Compose
**Pros:**
- Simplicity: Single file, easy to read
- Quick to start: `docker-compose up -d`
- No setup needed
- Familiar syntax
- Development-friendly
- Lower resource usage
- Direct port mapping

**Cons:**
- Single host only
- No auto-scaling
- Manual updates
- Limited health checks
- No rolling updates
- Not production-standard
- Limited observability

### Kubernetes
**Pros:**
- Production-ready
- Scalable: Easy to add replicas
- Self-healing: Auto-restarts failed pods
- Rolling updates: Zero downtime
- Multi-node capable
- Advanced networking
- Resource management (CPU/memory limits)
- Declarative state management
- Rich ecosystem (Helm, operators, monitoring)
- Cloud-portable

**Cons:**
- Complex: More concepts to learn
- Verbose: 6 files vs 1
- Harder to debug
- Control plane overhead
- Setup required
- Steeper learning curve
- NodePort complexity
- Slower iteration for development

---

## Common Tasks Comparison

| Task | Docker Compose | Kubernetes |
|------|----------------|------------|
| **Start** | `docker-compose up -d` | `kubectl apply -f .` |
| **Stop** | `docker-compose down` | `kubectl delete namespace llm-simple` |
| **Restart** | `docker-compose restart ollama` | `kubectl rollout restart deployment ollama -n llm-simple` |
| **Logs** | `docker-compose logs ollama` | `kubectl logs -l app=ollama -n llm-simple` |
| **Scale** | Edit file + restart | `kubectl scale deployment ollama --replicas=3 -n llm-simple` |
| **Update** | `docker-compose pull && up -d` | `kubectl set image deployment/ollama ollama=ollama/ollama:v2` |
| **Access** | `http://localhost:3000` | `http://localhost:30318` or port-forward |

---

## When to Use Which

### Use Docker Compose for:
- Single machine deployments
- Personal projects
- Local development
- Quick prototyping
- Learning Docker basics

### Use Kubernetes for:
- Production deployments
- Multi-node clusters
- Applications that need scaling
- Zero-downtime updates required
- Cloud deployments
- Learning modern DevOps practices

### For LLM-Simple Specifically:
- **Docker Compose** is enough for local personal use
- **Kubernetes** is valuable for learning (which was our goal!)
- Both work, choose based on your needs

---

## Why Kubernetes Exists

Problems Docker Compose doesn't solve:
1. **Multi-node deployments**: Pods can run on different machines
2. **Auto-scaling**: Automatically adjust replicas based on load
3. **Self-healing**: Automatically restart failed containers
4. **Service discovery**: DNS adapts to pod changes automatically
5. **Rolling updates**: Update without downtime
6. **Resource management**: CPU/memory limits per container
7. **High availability**: Keep services running despite failures

---

## Key Takeaways

1. **Separation of Concerns**: Kubernetes separates "how to run" (Deployment) from "how to reach" (Service)

2. **Service Discovery**: Pods can find each other by service name, no hardcoded IPs needed

3. **Declarative Configuration**: You declare desired state, Kubernetes makes it happen

4. **Persistent Storage**: PVCs ensure data survives pod restarts

5. **Networking Layers**:
   - ClusterIP for internal services
   - NodePort for external access
   - Service provides stable DNS

6. **Docker Desktop Kubernetes**: Perfect for learning, single-node cluster on your machine

---

## Next Steps to Continue Learning

1. **Scaling**: Try `kubectl scale deployment ollama --replicas=3`
2. **ConfigMaps**: Externalize configuration
3. **Secrets**: Secure sensitive data
4. **Ingress**: Better routing than NodePort
5. **Helm Charts**: Package manager for Kubernetes
6. **Resource Limits**: Set CPU/memory constraints
7. **Liveness/Readiness Probes**: Better health checks
8. **StatefulSets**: For stateful applications
9. **Jobs/CronJobs**: Batch workloads
10. **Monitoring**: Prometheus + Grafana

---

## Architecture Overview

```
Docker Compose Architecture:
┌─────────────────────────────┐
│   docker-compose.yml        │
├─────────────────────────────┤
│  ┌──────────┐  ┌──────────┐│
│  │  ollama  │  │open-webui││
│  └──────────┘  └──────────┘│
│      ▼              ▼       │
│  [volume]      [volume]     │
└─────────────────────────────┘

Kubernetes Architecture:
┌─────────────────────────────────────┐
│         Namespace: llm-simple       │
├─────────────────────────────────────┤
│  ┌─────────────┐  ┌──────────────┐ │
│  │Deployment   │  │Deployment    │ │
│  │  ollama     │  │ open-webui   │ │
│  └─────────────┘  └──────────────┘ │
│       ▼                  ▼          │
│  ┌─────────────┐  ┌──────────────┐ │
│  │Service      │  │Service       │ │
│  │(ClusterIP)  │  │(NodePort)    │ │
│  └─────────────┘  └──────────────┘ │
│       ▼                  ▼          │
│  ┌─────────────┐  ┌──────────────┐ │
│  │    PVC      │  │    PVC       │ │
│  │  ollama     │  │ open-webui   │ │
│  └─────────────┘  └──────────────┘ │
└─────────────────────────────────────┘
```

---

## Resources & References

### Official Documentation
- Kubernetes Docs: https://kubernetes.io/docs/
- Ollama: https://ollama.ai/
- Open-WebUI: https://github.com/open-webui/open-webui

### Useful kubectl Commands
```bash
# General
kubectl get all -n llm-simple
kubectl describe <resource> <name> -n llm-simple
kubectl explain deployment
kubectl api-resources

# Logs
kubectl logs -f -n llm-simple <pod-name>
kubectl logs --previous -n llm-simple <pod-name>

# Exec
kubectl exec -it -n llm-simple <pod-name> -- sh

# Port Forward
kubectl port-forward -n llm-simple <pod-name> 8080:8080

# Edit
kubectl edit deployment ollama -n llm-simple

# Scale
kubectl scale deployment ollama --replicas=2 -n llm-simple

# Rollout
kubectl rollout status deployment/ollama -n llm-simple
kubectl rollout history deployment/ollama -n llm-simple
kubectl rollout undo deployment/ollama -n llm-simple
```

---

## Summary

Successfully migrated a Docker Compose application to Kubernetes, learning:
- Core Kubernetes concepts (Deployments, Services, PVCs, Namespaces)
- Difference between Docker Compose and Kubernetes
- How to deploy, access, and manage applications in Kubernetes
- Practical kubectl commands for day-to-day operations
- When to use Docker Compose vs Kubernetes

**Achievement Unlocked**: Kubernetes Fundamentals ✓

The migration demonstrated why Kubernetes exists and how it solves distributed systems problems, while also highlighting that Docker Compose is simpler for local development.
