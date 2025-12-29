# DNS Resolver

Сервис для проверки DNS-резолвинга доменов. Принимает массив доменов, возвращает только failed.

## API

POST /resolve - принимает массив доменов, возвращает только те которые не зарезолвились

GET /health - liveness probe

GET /ready - readiness probe с проверкой DNS

## Переменные окружения

PORT=8080 - порт сервера

HOST=0.0.0.0 - хост

NODE_ENV=production - окружение

DNS_TIMEOUT=5000 - таймаут DNS запроса в мс

DNS_RETRY_ATTEMPTS=3 - количество попыток

DNS_CONCURRENT_LIMIT=50 - сколько доменов проверять параллельно

TZ=Europe/Moscow - timezone

## Локальная разработка

npm install

npm run dev

npm run build

## Docker

Сборка:

docker build -t dns-resolver:v1.0.0 .

Запуск локально:

docker run --rm -p 8080:8080 \
  -e PORT=8080 \
  -e HOST=0.0.0.0 \
  -e NODE_ENV=production \
  -e DNS_TIMEOUT=5000 \
  -e DNS_RETRY_ATTEMPTS=3 \
  -e DNS_CONCURRENT_LIMIT=50 \
  -e TZ=Europe/Moscow \
  dns-resolver:v1.0.0

Тест:

curl -X POST http://localhost:8080/resolve \
  -H "Content-Type: application/json" \
  -d '[
    {"checkingDomain": "google.com", "directive": "google.com"},
    {"checkingDomain": "invalid-domain-12345.local", "directive": "invalid-domain-12345.local"}
  ]'

## Kubernetes

helm install dns-resolver ./k8s --namespace rbelyaev

kubectl get pods -n rbelyaev

kubectl logs -n rbelyaev -l app=dns-resolver
