# ORACLE Flows Deployment to ai-services

## Quick Deploy (copy-paste)

```bash
# 1. SSH to ai-services
ssh root@192.168.0.201

# 2. Create stack directory
mkdir -p /opt/stacks/oracle-flows/data/oracle-flows

# 3. Create the database
docker exec postgres psql -U n8n -c "CREATE DATABASE oracle_flows;"

# 4. Create docker-compose.yml
cat > /opt/stacks/oracle-flows/docker-compose.yml << 'EOF'
version: '3.8'

services:
  oracle-flows:
    image: activepieces/activepieces:0.36.4
    container_name: oracle-flows
    restart: unless-stopped
    ports:
      - "30200:80"
    environment:
      AP_ENGINE_EXECUTABLE_PATH: dist/packages/engine/main.js
      AP_ENVIRONMENT: prod
      AP_FRONTEND_URL: http://192.168.0.201:30200
      AP_WEBHOOK_TIMEOUT_SECONDS: 30
      AP_TRIGGER_DEFAULT_POLL_INTERVAL: 5
      AP_POSTGRES_DATABASE: oracle_flows
      AP_POSTGRES_HOST: postgres
      AP_POSTGRES_PORT: 5432
      AP_POSTGRES_USERNAME: n8n
      AP_POSTGRES_PASSWORD: n8n_secure_password_2025
      AP_POSTGRES_USE_SSL: false
      AP_REDIS_HOST: redis
      AP_REDIS_PORT: 6379
      AP_REDIS_DB: 1
      AP_ENCRYPTION_KEY: oracle-flows-32-char-key-here!
      AP_JWT_SECRET: oracle-flows-jwt-secret-key-2025
      AP_EDITION: ce
      AP_EXECUTION_MODE: UNSANDBOXED
      AP_SANDBOX_RUN_TIME_SECONDS: 600
      AP_MAX_FILE_SIZE_MB: 50
      AP_TELEMETRY_ENABLED: false
      AP_QUEUE_MODE: MEMORY
      ORACLE_API_URL: http://192.168.0.201:30101
    volumes:
      - ./data/oracle-flows:/root/.activepieces
    networks:
      - ai-services
    healthcheck:
      test: ["CMD", "wget", "-q", "--spider", "http://localhost:80/api/v1/health"]
      interval: 30s
      timeout: 10s
      retries: 3

networks:
  ai-services:
    external: true
EOF

# 5. Start ORACLE Flows
cd /opt/stacks/oracle-flows
docker compose up -d

# 6. Check logs
docker logs -f oracle-flows
```

## Access

- **URL**: http://192.168.0.201:30200
- **First visit**: Create admin account
- **Port**: 30200

## Verify Deployment

```bash
# Check container status
docker ps | grep oracle-flows

# Check health
curl http://192.168.0.201:30200/api/v1/health

# View logs
docker logs oracle-flows --tail 50
```

## Post-Deployment

1. Open http://192.168.0.201:30200
2. Create admin account
3. The ORACLE piece will need to be built and installed separately (requires Node.js/pnpm)

## Troubleshooting

```bash
# Restart
docker compose restart oracle-flows

# Full recreate
docker compose down && docker compose up -d

# Check database connection
docker exec postgres psql -U n8n -d oracle_flows -c "SELECT 1;"
```
