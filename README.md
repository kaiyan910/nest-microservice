# Microservices

## Monorepo

share same dependencies 

1. create nest application as normal
```bash
> nest new main-app
```
2. generate second app
```bash
> nest g app second-app
```
3. generate common code-based (i.e. a lib) can share among the services
```base
> nest g lib lib
```

## Install NATS by Docker

```bash
> docker run -d --name nats -p 4222:4222 -p 8222:8222 nats:latest \
  --user nats \
  --pass nats \
  -m 8222
```

## Difference between ClientProxy.send() and ClientProxy.emit()

- `send` is using Request-Response model
  - i.e. wait for response, synchronized actions
  - only one handler
- `emit` is using Event model
  - i.e. do not wait for response, asynchronized actions
  - can be subscribed by many listeners

## NATS configuration

```typescript
{
  transport: Transport.NATS,
  options: {
    servers: ["nats://localhost:4222"],
    user: "nats",
    pass: "nats",
  },
},
```

## RabbitMQ Configuration

```typescript
{
  transport: Transport.RMQ,
  options: {
    urls: ["amqp://admin:admin@localhost:5672"],
    queue: "workflows-service",
    // important to set to false avoid auto ack even job failed
    noAck: false,
  },
},
```

## Outbox Pattern with @EventSubscriber()

- see `outbox.entity-subscriber.ts` for details
- listen to the `outbox` table `afterInsert` and trigger an event dispatch 