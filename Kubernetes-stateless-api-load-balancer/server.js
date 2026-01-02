const express = require('express');
const os = require('os');

const app = express();
const PORT = process.env.PORT || 3000;

let requestCount = 0;
const hostname = os.hostname();
const startTime = new Date();

app.get('/', (req, res) => {
  requestCount++;
  res.json({
    message: 'Hello from Kubernetes!',
    pod: hostname,
    requestNumber: requestCount,
    uptime: Math.floor((new Date() - startTime) / 1000) + ' seconds',
    timestamp: new Date().toISOString()
  });
});

app.get('/health', (req, res) => {
  res.status(200).json({
    status: 'healthy',
    pod: hostname,
    uptime: Math.floor((new Date() - startTime) / 1000) + ' seconds'
  });
});

app.get('/ready', (req, res) => {
  res.status(200).json({
    status: 'ready',
    pod: hostname
  });
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
  console.log(`Pod hostname: ${hostname}`);
});
