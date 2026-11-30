# DevOps and Deployment Plan

<<<<<<< HEAD
**Project technologies:** GitHub, Laravel 13, React.js + TypeScript, Flutter, PostgreSQL 16, Redis queue and Docker.  
**CI/CD:** GitHub Actions.

## 1. Environments

Recommended environments:
- Local development using Docker Compose.
=======
**Source-plan technologies:** Docker, Kubernetes, GitHub Actions, Datadog and AWS Canada.

## 1. Environments

Recommended:
- Local development.
>>>>>>> c716af6bb17f6c409f62f8abbaef8cc861720718
- Shared development integration.
- Staging / pre-production.
- Production.

Use separate databases, storage buckets, credentials and payment-provider accounts for each environment. Production personal data must not be copied into lower environments unless properly anonymized and approved.

<<<<<<< HEAD
## 2. Repository and project structure

A monorepo can be used if it matches the existing repository and team workflow. A possible layout is:

```text
aliauction/
  backend/             # Laravel 13 application
  frontend/            # React.js + TypeScript web application
  mobile/               # Flutter application
  infrastructure/       # Docker and deployment configuration
  docs/                 # Product and engineering documentation
  .github/workflows/    # GitHub Actions pipelines
  compose.yaml          # local development orchestration
```

Do not move or rename an existing repository structure without checking the current project first. Keep secrets out of GitHub; use repository/environment secrets or a dedicated secrets manager.

## 3. Docker services

Local Docker Compose should provide the services required by the application, typically:
- Laravel PHP application/runtime.
- Web server/reverse proxy if not included in the app container.
- PostgreSQL 16.
- Redis.
- Laravel queue worker using the same backend image with a worker command.
- Laravel scheduler process or documented scheduler invocation.
- Optional mail catcher and object-storage emulator for development/testing.

React development server may run as a separate container or locally, according to the current repository. Flutter tooling may run on the developer host or in a dedicated build environment; Android/iOS SDK requirements should be documented separately.

Containers should:
- Run as non-root where practical.
=======
## 2. Containerization

Create separate container images or process targets for:
- Next.js web application.
- Node.js API.
- Socket.io gateway (may share API process initially).
- Background worker.
- Scheduled job runner.

Containers should:
- Run as non-root.
>>>>>>> c716af6bb17f6c409f62f8abbaef8cc861720718
- Use pinned dependencies and reproducible builds.
- Include health checks.
- Handle graceful shutdown.
- Receive configuration through environment/secrets management.
- Avoid storing persistent user data inside the container filesystem.

<<<<<<< HEAD
## 4. GitHub Actions CI/CD pipeline

Use GitHub pull requests and branch protection for review. Suggested CI steps:
1. Checkout repository and configure the supported PHP toolchain, the frontend build toolchain required by the existing React project, and Flutter toolchains as needed. Node.js, if required by the React build tooling, is only a build-time dependency and is not the backend runtime.
2. Install PHP dependencies with Composer lockfile and frontend dependencies with the committed lockfile.
3. Run Laravel Pint or the approved PHP formatter and static analysis (for example PHPStan/Larastan if adopted).
4. Run Laravel unit/feature tests.
5. Run React lint, TypeScript checks and frontend tests/build.
6. Run Flutter analyze and Flutter tests.
7. Run integration tests against ephemeral PostgreSQL 16 and Redis services.
8. Run dependency and container security scans.
9. Build and tag immutable Docker images.
10. Deploy to staging and run smoke tests.
11. Require authorized approval for production deployment.
12. Deploy with health checks and a documented rollback/forward-fix strategy.

Database migrations must be reviewed and deployed in a backward-compatible sequence. Do not run destructive production migrations automatically without a reviewed release plan and verified backup.

## 5. Production deployment baseline

Choose hosting after confirming operational needs, budget and Canadian data-residency requirements. The deployment must support:
- Laravel HTTP application containers.
- Independently scalable Redis queue workers.
- A controlled Laravel scheduler.
- PostgreSQL 16 with automated backups and restore capability.
- Redis configured for queue reliability and availability.
- Object storage for listing media and generated documents.
- CDN for public media and web assets.
- HTTPS, secrets management and encryption key management.
- Centralized logs, metrics, tracing and alerts.

AWS Canada `ca-central-1` may be evaluated if it remains the approved hosting target, but it is not a required application framework. Verify service availability and data residency before selection.

## 6. Queue operations

- Configure Laravel `QUEUE_CONNECTION=redis` in environments using Redis queues.
- Run queue workers as supervised processes/containers.
- Define job retry, backoff, timeout and maximum-attempt policies.
- Monitor queue depth, job age, failed jobs and worker restarts.
- Use Laravel Horizon if the team chooses to adopt it for Redis queue visibility and management; it is an optional supporting tool, not a core required stack item.
- Ensure critical jobs are idempotent and use durable database/outbox patterns where loss of an event would affect financial or auction state.
- Run scheduled tasks through one controlled scheduler mechanism.

## 7. Kubernetes

Kubernetes is not part of the required baseline. Start with Docker and a hosting platform the team can operate safely. Consider Kubernetes only when scale, deployment complexity or availability requirements justify its operational cost.

## 8. Observability

Monitor:
- Laravel API request rate, latency and error rate.
- PostgreSQL connections, slow queries, locks and transaction failures.
- Redis availability, memory, queue depth and queue latency.
- Failed jobs and dead-letter/failed-job count.
- Auction bid acceptance/rejection and contention.
- Auction close job delay/failure.
- Payment webhook lag and reconciliation mismatch.
- Real-time connections and event delivery if broadcasting is enabled.
- Container health and resource saturation.

Create alerts for payment failures, auction-close failures, queue backlog, database saturation and security events. The monitoring vendor is a deployment decision; Datadog is optional, not a mandatory stack component.

## 9. Backups, recovery and release
=======
## 3. CI/CD pipeline

Suggested pipeline:
1. Install dependencies using lockfiles.
2. Format and lint.
3. Run type checks.
4. Run unit tests.
5. Run integration tests with ephemeral PostgreSQL/Redis.
6. Run security and dependency scans.
7. Build container images.
8. Scan images.
9. Push immutable image tags.
10. Deploy to staging.
11. Run smoke and end-to-end tests.
12. Require approval for production deployment.
13. Deploy with health checks and rollback/forward-fix strategy.

Database migrations must be reviewed and deployed in a backward-compatible sequence.

## 4. AWS deployment baseline

The business plan identifies AWS Canada `ca-central-1`, including EC2, S3, CloudFront and RDS.

Proposed components:
- VPC and private networking.
- Load balancer / ingress.
- Container runtime or Kubernetes cluster.
- Managed PostgreSQL.
- Managed Redis-compatible cache.
- S3 buckets for media and backups.
- CloudFront/CDN.
- Secrets manager and KMS.
- Cloud monitoring/logging.
- Backup and disaster-recovery setup.

Confirm service availability and region/data residency for each component before choosing the final topology.

## 5. Kubernetes adoption

Kubernetes is part of the source plan's proposed DevOps stack. Use it only when the team can operate it securely.

Production readiness includes:
- Resource requests and limits.
- Liveness/readiness/startup probes.
- Pod disruption budgets.
- Horizontal scaling policy.
- Network policies.
- Secrets integration.
- Ingress and TLS.
- Cluster upgrades and patching.
- Centralized logs and metrics.
- Backup strategy for stateful services.
- Incident and rollback runbooks.

Do not run PostgreSQL or Redis in Kubernetes without a deliberate stateful operations strategy; managed services may reduce operational burden.

## 6. Observability

The source names Datadog. Monitor:
- API request rate, latency and error rate.
- GraphQL operation latency and complexity.
- Active socket connections and event delivery.
- Bid acceptance/rejection and contention.
- Auction close job delay/failure.
- Payment webhook lag and reconciliation mismatch.
- Worker queue depth and dead-letter count.
- Database connections, slow queries and locks.
- Cache hit rate.
- Search indexing lag.
- Container health and resource saturation.

Create alerts for payment failures, auction-close failures, unusually high bid rejection rates, queue backlog, database saturation and security events.

## 7. Backups and recovery
>>>>>>> c716af6bb17f6c409f62f8abbaef8cc861720718

Define with the business owner:
- Recovery Point Objective (RPO).
- Recovery Time Objective (RTO).
- Backup frequency and retention.
<<<<<<< HEAD
- Isolated backup strategy.
=======
- Cross-account or isolated backup strategy.
>>>>>>> c716af6bb17f6c409f62f8abbaef8cc861720718
- Encryption and access control.
- Restore-test frequency.
- Disaster-recovery owner and runbook.

<<<<<<< HEAD
Use feature flags for high-risk capabilities, keep schema changes backward compatible, monitor after releases and maintain incident communication procedures. A backup is not reliable until restoration has been tested.
=======
A backup is not considered reliable until restoration has been tested.

## 8. Release and rollback

- Use feature flags for high-risk capabilities.
- Deploy progressively where possible.
- Keep schema changes backward compatible.
- Monitor after release.
- Roll back application images when safe.
- Prefer forward fixes for irreversible data migrations.
- Maintain an incident communication process.
>>>>>>> c716af6bb17f6c409f62f8abbaef8cc861720718
