# Nginx Static Website Container

A containerized static website using Nginx web server with optimized configuration for performance and caching.

## Architecture

```
┌────────────────────────────────────┐
│        Docker Container            │
│  ┌──────────────────────────────┐  │
│  │     Nginx Web Server         │  │
│  │      (Port 80)               │  │
│  └──────────────────────────────┘  │
│              │                      │
│  ┌──────────────────────────────┐  │
│  │  /usr/share/nginx/html/      │  │
│  │    └── index.html            │  │
│  └──────────────────────────────┘  │
│              │                      │
│  ┌──────────────────────────────┐  │
│  │  /etc/nginx/conf.d/          │  │
│  │    └── default.conf          │  │
│  └──────────────────────────────┘  │
└────────────────────────────────────┘
              │
         Host Port
       (e.g., 8080)
```

## Project Files

### `index.html`
The static website content served by Nginx.

### `nginx.conf`
Custom Nginx server configuration with:
- **Gzip compression** - Compresses text files to reduce bandwidth by 70-80%
- **Cache headers** - Sets 1-year cache expiration for static assets (js, css, images)
- **Try-files directive** - Falls back to index.html for SPA routing
- **MIME type optimization** - Compresses specific file types

### `Dockerfile`
Multi-layer Docker image definition:
1. Base: `nginx:alpine` - Minimal Nginx image (~23MB)
2. Removes default Nginx content
3. Copies custom configuration
4. Copies website files
5. Sets proper file permissions (644)
6. Exposes port 80

### `.dockerignore`
Excludes unnecessary files from Docker build context for faster builds.

## Prerequisites

- Docker installed and running
- Basic HTML knowledge (for customizing)

## Quick Start

```bash
# Build the image
docker build -t my-website:1.0 .

# Run the container
docker run -d -p 8080:80 --name my-website-container my-website:1.0

# Access the website
# Open http://localhost:8080
```

## Common Commands

```bash
# Container management
docker start my-website-container           # Start
docker stop my-website-container            # Stop
docker restart my-website-container         # Restart
docker rm my-website-container              # Remove
docker logs -f my-website-container         # View logs

# Rebuild after changes
docker rm -f my-website-container
docker build -t my-website:1.0 .
docker run -d -p 8080:80 --name my-website-container my-website:1.0

# Image management
docker images                               # List images
docker rmi my-website:1.0                   # Remove image
```

## Nginx Configuration

The `nginx.conf` file includes:

**Gzip Compression:**
```nginx
gzip on;
gzip_types text/plain text/css application/javascript text/html;
gzip_min_length 1000;
```

**Static Asset Caching:**
```nginx
location ~* \.(js|css|png|jpg|jpeg|gif|ico|svg)$ {
    expires 1y;
    add_header Cache-Control "public, immutable";
}
```

**SPA Support:**
```nginx
location / {
    try_files $uri $uri/ /index.html;
}
```

## Development Workflow

### Live Reload with Volume Mount

For development without rebuilding:

```bash
docker run -d \
  -p 8080:80 \
  -v $(pwd)/index.html:/usr/share/nginx/html/index.html:ro \
  --name my-website-dev \
  nginx:alpine
```

Edit `index.html` and refresh browser - changes appear immediately!

## Key Concepts Demonstrated

1. **Docker Containerization** - Packaging application with dependencies
2. **Nginx Web Server** - Efficient static file serving
3. **Image Layers** - Understanding Docker build layers and caching
4. **Port Mapping** - Exposing container services to host (8080:80)
5. **Alpine Linux** - Using minimal base images for smaller size (~23MB)
6. **Gzip Compression** - Reducing bandwidth usage
7. **HTTP Caching** - Browser cache optimization for performance
8. **File Permissions** - Security considerations in containers
9. **Container Lifecycle** - Build, run, stop, remove workflow
10. **Immutable Infrastructure** - Containers as disposable, reproducible units

## Comparison with Kubernetes

| Feature | Docker Container | Kubernetes Deployment |
|---------|------------------|----------------------|
| Use Case | Single server, learning | Multi-node, production |
| Scaling | Manual container creation | `kubectl scale` command |
| Load Balancing | External load balancer needed | Built-in Service LoadBalancer |
| High Availability | Single point of failure | Multiple replicas across nodes |
| Self-Healing | Manual restart required | Automatic pod restart |
| Updates | Stop, rebuild, restart | Rolling updates with zero downtime |
| Configuration | Dockerfile + run command | Deployment + Service manifests |
| Best For | Development, simple hosting | Production, high traffic |

For a Kubernetes-based deployment example, see `../Kubernetes-stateless-api-load-balancer/`

## Troubleshooting

**Port already in use:** Change `-p 8080:80` to a different port
**Changes not showing:** Hard refresh browser (Ctrl+Shift+R) or rebuild image
**Container won't start:** Check logs with `docker logs my-website-container`

## Resources

- [Nginx Official Documentation](https://nginx.org/en/docs/)
- [Docker Documentation](https://docs.docker.com/)
- [Alpine Linux](https://alpinelinux.org/)
