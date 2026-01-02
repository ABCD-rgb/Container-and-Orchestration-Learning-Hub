# Stateless API with Kubernetes LoadBalancer

A simple REST API demonstrating Kubernetes horizontal scaling, load balancing, and health checks using Express.js and Docker Desktop.

## Project Files

| File | Purpose |
|------|---------|
| `server.js` | Express API server with endpoints for load balancing demo |
| `package.json` | Node.js dependencies and scripts |
| `Dockerfile` | Container image definition for the API |
| `.dockerignore` | Files to exclude from Docker build context |
| `namespace.yaml` | Kubernetes Namespace for resource isolation |
| `deployment.yaml` | Kubernetes Deployment with 3 replicas and health probes |
| `service.yaml` | LoadBalancer Service to expose and distribute traffic |

## API Endpoints

- `GET /` - Returns pod hostname, request count, and uptime
- `GET /health` - Liveness probe endpoint
- `GET /ready` - Readiness probe endpoint

## Prerequisites

- Docker Desktop with Kubernetes enabled OR kubeadm single-node cluster
- kubectl configured to use your cluster context

## Steps to Run

### 1. Build the Docker Image

```bash
docker build -t stateless-api:1.0 .
```

### 2. Deploy to Kubernetes

```bash
kubectl apply -f namespace.yaml
kubectl apply -f deployment.yaml
kubectl apply -f service.yaml
```

### 3. Wait for Pods to be Ready

```bash
kubectl get pods -n stateless-api -l app=stateless-api -w
```

Wait until all 3 pods show `1/1` in the READY column and `Running` status.

### 4. Get the Service URL

```bash
kubectl get service stateless-api-lb -n stateless-api
```

On Docker Desktop, the LoadBalancer will be available at `localhost` on the assigned port (usually port 80).

## Testing Load Balancing

### Test 1: Multiple Requests

Make several requests to see different pods responding:

```bash
for i in {1..10}; do curl http://localhost; echo ""; done
```

You'll notice the `pod` field changes between requests, showing traffic is distributed across replicas.

### Test 2: Watch Request Distribution

```bash
while true; do curl -s http://localhost | jq '.pod'; sleep 1; done
```

This shows which pod handles each request in real-time.

### Test 3: Pod Failure Simulation

Delete one pod to see automatic failover:

```bash
# Get pod name
kubectl get pods -n stateless-api -l app=stateless-api

# Delete one pod
kubectl delete pod <pod-name> -n stateless-api

# Watch it automatically recreate
kubectl get pods -n stateless-api -l app=stateless-api -w
```

Continue making requests - traffic automatically routes to healthy pods.

### Test 4: Health Check Verification

View health probe status:

```bash
kubectl describe pods -n stateless-api -l app=stateless-api | grep -A 10 "Liveness\|Readiness"
```

## Scaling

### Scale Up

```bash
kubectl scale deployment stateless-api -n stateless-api --replicas=5
```

### Scale Down

```bash
kubectl scale deployment stateless-api -n stateless-api --replicas=2
```

Watch the changes:

```bash
kubectl get pods -n stateless-api -l app=stateless-api -w
```

## Monitoring

### View Pod Logs

```bash
# All pods
kubectl logs -n stateless-api -l app=stateless-api --tail=20

# Specific pod
kubectl logs <pod-name> -n stateless-api -f
```

### View Deployment Status

```bash
kubectl rollout status deployment/stateless-api -n stateless-api
```

## Cleanup

```bash
kubectl delete -f service.yaml
kubectl delete -f deployment.yaml
kubectl delete -f namespace.yaml
```

Or delete everything at once:

```bash
kubectl delete namespace stateless-api
```

## Key Concepts Demonstrated

1. **Horizontal Scaling** - Running 3 identical pod replicas
2. **Load Balancing** - Traffic distributed across all healthy pods
3. **Health Checks** - Liveness and readiness probes ensure reliability
4. **Self-Healing** - Pods automatically restart if they fail
5. **Stateless Design** - Each pod is independent and replaceable

## Understanding Port Mapping

You might notice that health probes check port 3000, but the service is accessible on port 80. This is Kubernetes **port mapping** in action:

### Container Port (3000)
- The Express app inside containers listens on port 3000
- Defined in `server.js:3` and `deployment.yaml:22`
- Health probes check containers directly using port 3000

### Service Port (80)
- The LoadBalancer exposes port 80 externally
- Traffic to port 80 gets forwarded to port 3000 inside containers
- Defined in `service.yaml` with `port: 80` and `targetPort: 3000`

### Request Flow

```
Client Request → http://localhost:80 → LoadBalancer Service → Pod :3000
```

### Benefits
- **Flexibility** - Run app on any internal port, expose on standard ports (80/443) externally
- **Health Checks** - Probes verify the actual container port
- **Multiple Services** - Same app can be exposed on different ports with different services

## Notes

- `imagePullPolicy: Never` is used because the image is built locally
- LoadBalancer on Docker Desktop uses localhost, unlike cloud providers
- Each pod maintains its own request counter to demonstrate independent instances
