version: '3'

services:
  backend:
    build: .
    env_file:
      - .env
    container_name: career_forge
    ports:
      - "8000:8000"
    environment:
      UVICORN_WS_PING_INTERVAL: 30
      UVICORN_WS_PING_TIMEOUT: 90
      UVICORN_LIMIT_MAX_REQUEST_SIZE: 3145728
      REDIS_HOST: redis         # <- connect to redis container
      REDIS_PORT: 6379
      REDIS_DB: 0
    networks:
      - monitor
    depends_on:
      - redis
      - prometheus

  redis:
    image: redis:7
    container_name: redis_compose
    ports:
      - "6379:6379"
    networks:
      - monitor

  prometheus:
    image: prom/prometheus
    container_name: prometheus
    ports:
      - "9090:9090"
    volumes:
      - ./prometheus.yml:/etc/prometheus/prometheus.yml
    networks:
      - monitor

  grafana:
    image: grafana/grafana
    container_name: grafana
    ports:
      - "3000:3000"
    environment:
      - GF_SECURITY_ADMIN_PASSWORD=admin
    depends_on:
      - prometheus
    volumes:
      - grafana_data:/var/lib/grafana
    networks:
      - monitor

volumes:
  grafana_data:

networks:
  monitor:
    driver: bridge
