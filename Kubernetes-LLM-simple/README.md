# LLM-Simple Kubernetes Deployment

Migration of the docker-compose LLM setup to Kubernetes.

## Prerequisites

- Kubernetes cluster running (minikube, kind, k3s, or cloud provider)
- kubectl configured

### Enable Kubernetes in Docker Desktop

If you're using Docker Desktop:

1. Open **Docker Desktop**
2. Click **Settings** (gear icon)
3. Go to **Kubernetes** tab
4. Check **Enable Kubernetes**
5. Click **Apply & Restart** (may take a few minutes)

Verify it's running:
```bash
kubectl cluster-info
kubectl get nodes
```

You should see a node called `docker-desktop`.

## Architecture

- **Namespace**: `llm-simple` - isolates resources
- **Ollama**: LLM inference backend (ClusterIP service, internal only)
- **Open-WebUI**: Web interface (NodePort service, externally accessible)
- **Storage**: 2 PersistentVolumeClaims for data persistence

## Manifest Files Explained

### `namespace.yaml`
Creates an isolated environment called `llm-simple` to group all resources together. Namespaces prevent naming conflicts and make it easy to manage related resources as a unit.

### `persistent-volumes.yaml`
Defines two storage claims:
- **ollama-pvc** (10Gi): Stores downloaded LLM models and configurations
- **open-webui-pvc** (2Gi): Stores web UI data, chat history, and user settings

These persist data even if pods restart, similar to Docker volumes.

### `ollama-deployment.yaml`
Manages the Ollama LLM backend:
- Runs 1 replica of the ollama container
- Mounts persistent storage to `/root/.ollama`
- Exposes port 11434 for API access
- Automatically restarts if the container crashes

### `ollama-service.yaml`
Creates internal networking for Ollama:
- **Type: ClusterIP** - Only accessible from within the cluster
- Makes Ollama reachable at `http://ollama:11434` by other pods
- Provides stable DNS name even if pods restart on different IPs

### `open-webui-deployment.yaml`
Manages the web interface:
- Runs 1 replica of the Open-WebUI container
- Sets `OLLAMA_BASE_URL` to connect to the Ollama service
- Mounts persistent storage for user data
- Exposes port 8080 internally

### `open-webui-service.yaml`
Exposes the web UI externally:
- **Type: NodePort** - Accessible from outside the cluster
- Maps internal port 8080 to external port 3000
- On Docker Desktop: accessible at `http://localhost:<node-port>`

## Deployment Steps

### 1. Create namespace and storage
```bash
kubectl apply -f namespace.yaml
kubectl apply -f persistent-volumes.yaml
```

### 2. Deploy Ollama backend
```bash
kubectl apply -f ollama-deployment.yaml
kubectl apply -f ollama-service.yaml
```

### 3. Deploy Open-WebUI frontend
```bash
kubectl apply -f open-webui-deployment.yaml
kubectl apply -f open-webui-service.yaml
```

### 4. Access the application
Get the NodePort:
```bash
kubectl get svc -n llm-simple open-webui
```

Access at: `http://<node-ip>:<node-port>`

For minikube:
```bash
minikube service open-webui -n llm-simple
```

## Quick Deploy (All at once)
```bash
kubectl apply -f .
```

## Useful Commands

```bash
# Check pod status
kubectl get pods -n llm-simple

# View logs
kubectl logs -n llm-simple -l app=ollama
kubectl logs -n llm-simple -l app=open-webui

# Check services
kubectl get svc -n llm-simple

# Check storage
kubectl get pvc -n llm-simple

# Delete everything
kubectl delete namespace llm-simple
```

## Key Differences from Docker Compose

| Docker Compose | Kubernetes |
|----------------|------------|
| `depends_on` | Service discovery by name (automatic) |
| Named volumes | PersistentVolumeClaims |
| Port mapping `3000:8080` | Service with NodePort |
| Internal networking | ClusterIP services |
| Single host | Distributed across nodes (if multi-node) |

## Troubleshooting

```bash
# If pods are pending
kubectl describe pod -n llm-simple <pod-name>

# If PVC is pending, check PV availability
kubectl get pv

# Shell into a pod
kubectl exec -it -n llm-simple <pod-name> -- /bin/bash
```
