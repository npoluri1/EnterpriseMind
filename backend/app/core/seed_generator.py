"""Massive seed data generator — produces 1500+ realistic enterprise documents."""

import logging
import uuid
import random
import hashlib
from datetime import datetime, timedelta

logger = logging.getLogger(__name__)

# ── Deterministic seeded RNG for reproducibility ──
rng = random.Random(42)

# ── Shared data pools ──

PROJECTS = [
    ("Payment Platform", "payment", ["stripe", "paypal", "adyen", "square"]),
    ("Auth & Identity", "auth", ["oauth", "saml", "ldap", "okta"]),
    ("Order Management", "order", ["inventory", "fulfillment", "pricing", "cart"]),
    ("Notification Service", "notify", ["email", "sms", "push", "slack"]),
    ("Data Pipeline", "data", ["kafka", "spark", "flink", "airflow"]),
    ("Search Platform", "search", ["elasticsearch", "solr", "meilisearch", "algolia"]),
    ("Analytics Engine", "analytics", ["clickhouse", "druid", "pinot", "bigquery"]),
    ("ML Platform", "ml", ["tensorflow", "pytorch", "mlflow", "kubeflow"]),
    ("Infrastructure", "infra", ["terraform", "pulumi", "ansible", "crossplane"]),
    ("Security & Compliance", "security", ["sonarqube", "snyk", "crowdstrike", "wazuh"]),
    ("API Gateway", "api", ["kong", "apigee", "tyk", "nginx"]),
    ("Content Management", "cms", ["wordpress", "contentful", "strapi", "drupal"]),
    ("Customer Support", "support", ["zendesk", "freshdesk", "intercom", "helpscout"]),
    ("Identity & Access", "iam", ["keycloak", "fusionauth", "auth0", "cognito"]),
    ("Monitoring & Observability", "monitoring", ["datadog", "grafana", "prometheus", "newrelic"]),
]

TEAM_MEMBERS = [
    ("Sarah Chen", "Senior Engineer"), ("Mike Johnson", "Staff Engineer"),
    ("Priya Patel", "Tech Lead"), ("Alex Kim", "Full Stack Engineer"),
    ("James Wilson", "DevOps Engineer"), ("Emma Davis", "Data Engineer"),
    ("Carlos Ruiz", "Backend Engineer"), ("Aisha Mohammed", "Frontend Engineer"),
    ("David Park", "Security Engineer"), ("Lisa Anderson", "QA Lead"),
    ("Tom Brown", "Platform Engineer"), ("Nina Gupta", "ML Engineer"),
    ("Omar Hassan", "SRE"), ("Yuki Tanaka", "Mobile Developer"),
    ("Rachel Green", "Product Manager"), ("Kevin Lee", "Engineering Manager"),
]

TECH_STACKS = [
    ["Node.js", "TypeScript", "Express", "PostgreSQL", "Redis", "Kafka", "Docker"],
    ["Python", "FastAPI", "Celery", "PostgreSQL", "Redis", "RabbitMQ", "Kubernetes"],
    ["Go", "gRPC", "CockroachDB", "NATS", "Consul", "Terraform", "Vault"],
    ["Java", "Spring Boot", "Hibernate", "Oracle", "Elasticsearch", "ActiveMQ", "EKS"],
    ["Rust", "Actix", "ScyllaDB", "Redpanda", "etcd", "Nomad", "Loki"],
    [".NET Core", "C#", "Entity Framework", "SQL Server", "Azure Service Bus", "Redis"],
    ["Ruby", "Rails", "Sidekiq", "MySQL", "Memcached", "Puma", "Heroku"],
    ["Kotlin", "Ktor", "Exposed", "MariaDB", "Pulsar", "Micrometer", "K8s"],
]

SAMPLE_TECH_WORDS = [
    "microservices", "kubernetes", "docker", "serverless", "event-driven",
    "graphql", "restful", "grpc", "websocket", "webhook", "cron-job",
    "batch-processing", "stream-processing", "real-time", "near-real-time",
    "caching", "indexing", "sharding", "replication", "failover",
    "circuit-breaker", "retry-logic", "idempotency", "rate-limiting",
    "auto-scaling", "blue-green", "canary", "feature-flag", "a-b-testing",
]

COMPLIANCE_STANDARDS = ["SOC2", "ISO 27001", "PCI-DSS", "GDPR", "HIPAA", "FedRAMP", "SOX"]

ENVIRONMENTS = ["DEV", "SIT", "UAT", "STAGING", "PROD", "DR"]

DOC_TYPES = ["architecture", "design", "runbook", "api-reference", "meeting-notes",
             "decision-log", "incident-report", "onboarding", "best-practices",
             "performance-review", "security-audit", "migration-plan", "testing-strategy"]

# ── Helper functions ──

def slug(name: str) -> str:
    return name.lower().replace(" ", "-").replace("&", "and")

def rand_date(start_year: int = 2023, end_year: int = 2025) -> str:
    start = datetime(start_year, 1, 1)
    end = datetime(end_year, 12, 31)
    delta = end - start
    rand_days = rng.randint(0, delta.days)
    return (start + timedelta(days=rand_days)).strftime("%Y-%m-%d")

def pick(arr):
    return rng.choice(arr)

def picks(arr, k=3):
    return rng.sample(arr, min(k, len(arr)))

def weighted_bool(weight: float = 0.7) -> bool:
    return rng.random() < weight

# ── Generating Confluence pages (target: ~600) ──

def gen_confluence_pages():
    pages = []
    for project_name, project_slug, gateways in PROJECTS:
        n_pages = rng.randint(20, 45)
        for i in range(n_pages):
            title, content = gen_confluence_page(project_name, project_slug, i)
            pages.append({
                "title": title,
                "content": content,
                "url": f"https://confluence.atlassian.net/wiki/spaces/{project_slug.upper()}/pages/{1000 + rng.randint(1, 9999)}",
                "tags": picks(SAMPLE_TECH_WORDS, k=rng.randint(2, 6)) + [project_slug],
                "space": project_slug.upper(),
                "doc_type": pick(DOC_TYPES),
            })
    return pages

def gen_confluence_page(project: str, slug: str, idx: int) -> tuple[str, str]:
    templates = [
        # Architecture Decision Records
        lambda: (
            f"{project} - Architecture Decision Record #{idx}: {pick(['Service Mesh Adoption', 'Database Sharding Strategy', 'Event Sourcing Migration', 'CQRS Implementation', 'API Versioning Policy', 'Circuit Breaker Pattern', 'Cache Invalidation Strategy', 'Monitoring Stack Selection', 'Container Orchestration Choice', 'Secret Management Approach'])}",
            f"""# {project} - ADR #{idx}

## Status
{pick(['Accepted', 'Proposed', 'Deprecated', 'Superseded'])}
## Date
{rand_date()}

## Context
We need to decide on the {pick(SAMPLE_TECH_WORDS)} approach for the {project} service. This decision impacts {rng.randint(3, 8)} downstream services and {rng.randint(2, 5)} upstream consumers.

## Decision
We will adopt {pick(TECH_STACKS[rng.randint(0, len(TECH_STACKS)-1)])} for the implementation, with {pick(['async', 'sync', 'event-driven', 'hybrid'])} communication between components.

## Consequences
1. **Positive**: Improved {pick(['scalability', 'maintainability', 'performance', 'security', 'reliability'])} 
2. **Positive**: Better {pick(['developer experience', 'operational efficiency', 'testability', 'observability'])}
3. **Negative**: Requires {rng.randint(2, 6)} sprints of migration effort
4. **Negative**: Team needs training on {pick(['Kubernetes', 'Kafka', 'gRPC', 'React', 'TypeScript'])}

## Implementation Notes
- Migration will follow {pick(['strangler fig', 'parallel run', 'big bang', 'feature flag'])} pattern
- Rollback plan: {pick(['feature flags', 'database backup', 'load balancer routing', 'DNS change'])}
- Monitoring: Track {pick(['latency p99', 'error rate', 'throughput', 'resource usage'])} during rollout

## References
- {pick(['RFC 2119', '12-Factor App', 'Google SRE Book', 'Building Microservices', 'DDD by Eric Evans'])}
"""
        ),
        # Detailed Design Documents
        lambda: (
            f"{project} - {pick(['Detailed Design', 'Technical Specification', 'Implementation Plan', 'Component Design', 'System Architecture'])} v{rng.randint(1, 5)}.{rng.randint(0, 9)}",
            f"""# {project} - Technical Design Document

## Overview
The {project} is a {pick(['critical', 'core', 'supporting', 'auxiliary'])} service responsible for {pick(['handling', 'processing', 'managing', 'orchestrating'])} {pick(['financial transactions', 'user authentication', 'order fulfillment', 'data processing', 'notification delivery', 'search indexing'])}

## Architecture Diagram
```
┌─────────────┐     ┌─────────────┐     ┌─────────────┐
│   Client     │────▶│   Gateway   │────▶│   Service   │
└─────────────┘     └─────────────┘     └──────┬──────┘
                                               │
                                        ┌──────▼──────┐
                                        │   Database  │
                                        └─────────────┘
```

## Key Components
### 1. API Layer
- {rng.randint(3, 10)} REST endpoints (OpenAPI 3.1)
- Rate limiting: {rng.randint(100, 10000)} req/min per tenant
- Authentication: {pick(['JWT', 'OAuth 2.0', 'API Key', 'mTLS'])}
- Request validation with {pick(['Zod', 'Joi', 'Yup', 'Pydantic'])} schemas

### 2. Business Logic Layer
- {pick(['Event-driven', 'Request-response', 'CQRS', 'Saga'])} pattern
- Idempotency using {pick(['database unique keys', 'redis locks', 'Kafka exactly-once'])}  
- {rng.randint(3, 8)} workflow steps with {pick(['state machine', 'step function', 'BPMN engine'])} orchestration

### 3. Data Layer
- Primary DB: {pick(['PostgreSQL 15', 'MySQL 8', 'CockroachDB 23', 'YugabyteDB'])} 
- Cache: {pick(['Redis 7 Cluster', 'Memcached', 'Dragonfly'])}
- Queue: {pick(['Kafka 3.5', 'RabbitMQ 3.12', 'Pulsar 3.0', 'AWS SQS'])}
- Search: {pick(['Elasticsearch 8', 'Meilisearch', 'Typesense'])}

### 4. Infrastructure
- Container: {pick(['Docker', 'Podman', 'containerd'])} + {pick(['Kubernetes', 'Nomad', 'ECS'])}
- Service Mesh: {pick(['Istio', 'Linkerd', 'Consul Connect', 'Envoy'])} 
- Observability: {pick(['OpenTelemetry', 'Datadog', 'Grafana Stack', 'Honeycomb'])}
- CI/CD: {pick(['GitHub Actions', 'GitLab CI', 'Jenkins', 'ArgoCD', 'Spinnaker'])}

## Performance Targets
- P50 latency: <{rng.randint(5, 50)}ms
- P99 latency: <{rng.randint(50, 500)}ms
- Throughput: {rng.randint(1000, 100000)} req/s per node
- Availability: {rng.choice(['99.9%', '99.95%', '99.99%', '99.999%'])} 
- RTO: {rng.randint(5, 60)} minutes
- RPO: {rng.randint(1, 15)} minutes

## Dependencies
{[f"- **{n}**: {pick(['Internal API', 'External Service', 'Database', 'Message Queue'])}" for n in picks([p[0] for p in PROJECTS], k=rng.randint(2, 5))]}
"""
        ),
        # Meeting Notes
        lambda: (
            f"{project} Sprint {rng.randint(10, 99)} - {pick(['Planning', 'Retrospective', 'Review', 'Grooming', 'Sprint Demo'])} Notes",
            f"""# {project} - Sprint {rng.randint(10, 99)} {pick(['Planning', 'Retrospective', 'Review'])}

**Date**: {rand_date()}
**Attendees**: {', '.join(p[0] for p in picks(TEAM_MEMBERS, k=rng.randint(4, 10)))}
**Duration**: {rng.randint(30, 120)} min

## Agenda
1. Review previous sprint actions
2. {pick(['Sprint scope discussion', 'Architecture review', 'Incident post-mortem', 'Tech debt prioritization'])}
3. {pick(['Capacity planning', 'Risk assessment', 'Dependency review', 'Release planning'])}
4. Action items

## Key Decisions
- ✅ **Decision**: Adopt {pick(['trunk-based development', 'GitFlow', 'GitHub Flow', 'Feature branches'])} for this project
- ✅ **Decision**: Target {pick(['Kubernetes', 'serverless', 'EC2', 'ECS'])} for deployment
- ⚠️ **Risk**: {pick(['Third-party API rate limits', 'Database migration complexity', 'Team bandwidth constraints', 'Compliance deadline'])} 
- 🔧 **Action**: {pick(['@Sarah Chen', '@Mike Johnson', '@Priya Patel', '@Alex Kim'])} to {pick(['update API documentation', 'write integration tests', 'create migration script', 'review security posture'])} by {rand_date()}

## Action Items
| Action | Owner | Due |
|--------|-------|-----|
| {pick(['Update architecture docs', 'Create POC', 'Write test plan', 'Review PRs', 'Deploy to SIT'])} | {pick(TEAM_MEMBERS)[0]} | {rand_date()} |
| {pick(['Benchmark performance', 'Security review', 'Dependency audit', 'Code cleanup'])} | {pick(TEAM_MEMBERS)[0]} | {rand_date()} |
| {pick(['Document API changes', 'Update runbooks', 'Create dashboards', 'Configure alerts'])} | {pick(TEAM_MEMBERS)[0]} | {rand_date()} |
"""
        ),
        # Runbooks
        lambda: (
            f"{project} - {pick(['Deployment Runbook', 'Incident Response Runbook', 'Scaling Runbook', 'Backup & Recovery Runbook', 'Maintenance Runbook'])}",
            f"""# {project} - {pick(['Deployment', 'Incident Response', 'Scaling', 'Maintenance'])} Runbook

## Overview
This runbook covers {pick(['standard operating procedures', 'emergency response', 'routine maintenance', 'deployment steps'])} for the {project}.

## Pre-requisites
- [ ] Access to {pick(['Kubernetes cluster', 'AWS console', 'Azure portal', 'GCP console'])}
- [ ] VPN connection to {pick(['corporate network', 'production VPC', 'management plane'])}
- [ ] {pick(['kubectl', 'aws-cli', 'az-cli', 'gcloud'])} CLI installed
- [ ] Appropriate {pick(['IAM permissions', 'RBAC roles', 'SSO groups'])} configured

## Step-by-Step

### 1. Verification
```bash
# Check current service status
{pick(['kubectl get pods -n production', 'aws ecs describe-services --cluster prod', 'curl -s https://status.internal/api/health'])}
# Verify dependencies
{pick(['kubectl get svc -n production', 'aws rds describe-db-instances', 'redis-cli ping'])}
```

### 2. {pick(['Deployment', 'Migration', 'Scaling Up', 'Maintenance Mode'])}
```bash
# Apply changes
{pick(['kubectl apply -f prod/ -n production', 'terraform apply -auto-approve', 'helm upgrade --install prod ./chart'])}
# Monitor rollout
{pick(['kubectl rollout status deployment/app -n production', 'aws ecs wait services-stable --cluster prod', 'argocd app sync production'])}
```

### 3. Verification
- [ ] Health check passes: `curl -s https://{slug}.internal/health | jq .status`
- [ ] Metrics dashboard shows {pick(['green signals', 'normal latency', 'zero errors'])}
- [ ] Test transaction completes successfully
- [ ] All {rng.randint(2, 8)} dependent services report healthy

### 4. Rollback Procedure
```bash
# Immediate rollback
{pick(['kubectl rollout undo deployment/app -n production', 'terraform apply -auto-approve previous.tfplan', 'helm rollback prod ./chart 1'])}
```
**Rollback triggers**: {pick(['Error rate > 1%', 'Latency P99 > 500ms', '5xx > 0.1%', 'Any P1 alert'])}  

## Contacts
- **Primary**: {pick(TEAM_MEMBERS)[0]} ({pick(TEAM_MEMBERS)[0]}@enterprisemind.io)
- **Secondary**: {pick(TEAM_MEMBERS)[0]} ({pick(TEAM_MEMBERS)[0]}@enterprisemind.io)  
- **Escalation**: #{pick(['prod-oncall', 'sre-alerts', 'devops-team'])} Slack channel
"""
        ),
        # Security Audit / Compliance
        lambda: (
            f"{project} - {pick(['Security Audit Report', 'Compliance Review', 'Penetration Test Results', 'Risk Assessment', 'Vulnerability Scan'])} - {rand_date()}",
            f"""# {project} - {pick(['Security Audit', 'Compliance Review', 'Penetration Test'])} Report

**Audit Date**: {rand_date()}
**Auditor**: {pick(TEAM_MEMBERS)[0]} (Security Team)
**Scope**: {project} - {pick(['All endpoints', 'Authentication flow', 'Payment processing', 'Data storage', 'API layer'])}

## Executive Summary
{pick(['3 critical', '5 high', '2 medium', '8 low'])} findings identified. Overall security posture is {pick(['good', 'needs improvement', 'concerning', 'excellent'])}.

## Findings

### 🔴 Critical
1. **{pick(['SQL Injection in search endpoint', 'Authentication bypass in /api/admin', 'JWT secret leaked in logs', 'SSRF vulnerability in webhook handler'])}**
   - Impact: {pick(['Data exfiltration', 'Unauthorized access', 'Privilege escalation', 'Remote code execution'])}
   - Fix: {pick(['Input sanitization', 'Auth middleware update', 'Rotate secrets', 'URL allowlist'])}
   - Priority: Immediate (within {rng.randint(24, 72)} hours)

### 🟠 High
1. **{pick(['Insufficient rate limiting', 'Missing CSRF tokens', 'Weak password policy', 'Unencrypted PII in logs'])}**
   - Impact: {pick(['Brute force attacks', 'Cross-site request forgery', 'Credential compromise', 'Compliance violation'])} 
   - Fix: {pick(['Implement rate limiting middleware', 'Add CSRF protection', 'Enforce password complexity', 'Add log scrubbing'])} 
   - Priority: {rng.randint(3, 7)} days

### 🟡 Medium
1. **{pick(['Outdated dependencies', 'Missing security headers', 'Verbose error messages', 'Insufficient audit logging'])}**
   - Impact: {pick(['Known CVEs', 'Information disclosure', 'Attack surface'])}
   - Fix: {pick(['Update dependencies', 'Add HSTS/CSP headers', 'Sanitize error responses', 'Enhance audit trail'])}
   - Priority: Next sprint

## Compliance Status
| Standard | Status | Notes |
|----------|--------|-------|
| {pick(COMPLIANCE_STANDARDS)} | {pick(['Compliant', 'Non-compliant', 'In Progress', 'Not Scoped'])} | {pick(['All controls implemented', 'Remediation plan in place', 'Audit pending', 'Out of scope'])} |
| {pick(COMPLIANCE_STANDARDS)} | {pick(['Compliant', 'Non-compliant', 'In Progress', 'Not Scoped'])} | {pick(['All controls implemented', 'Remediation plan in place', 'Audit pending', 'Out of scope'])} |
"""
        ),
        # Performance Review
        lambda: (
            f"{project} - {pick(['Performance Benchmark', 'Load Test Results', 'Capacity Planning', 'SLA Review', 'Cost Analysis'])} - Q{rng.randint(1, 4)} {rng.randint(2023, 2025)}",
            f"""# {project} - {pick(['Performance Review', 'Load Test Results', 'Capacity Planning'])}

**Period**: Q{rng.randint(1, 4)} {rng.randint(2023, 2025)}
**Environment**: {pick(ENVIRONMENTS)}

## Current Metrics
| Metric | Current | Target | Status |
|--------|---------|--------|--------|
| P50 Latency | {rng.randint(2, 50)}ms | <{rng.randint(5, 30)}ms | {pick(['✅', '⚠️', '❌'])} |
| P99 Latency | {rng.randint(20, 500)}ms | <{rng.randint(50, 200)}ms | {pick(['✅', '⚠️', '❌'])} |
| Throughput | {rng.randint(1000, 50000)} req/s | {rng.randint(5000, 100000)} req/s | {pick(['✅', '⚠️', '❌'])} |
| Error Rate | {rng.uniform(0.01, 2.0):.2f}% | <{rng.uniform(0.1, 0.5):.1f}% | {pick(['✅', '⚠️', '❌'])} |
| CPU Utilization | {rng.randint(30, 90)}% | <{rng.randint(60, 80)}% | {pick(['✅', '⚠️', '❌'])} |
| Memory Usage | {rng.randint(40, 95)}% | <{rng.randint(70, 85)}% | {pick(['✅', '⚠️', '❌'])} |

## Load Test Results ({rng.randint(100, 10000)} concurrent users)
- **Ramp-up**: {rng.randint(30, 300)}s linear ramp
- **Sustain**: {rng.randint(300, 1800)}s at peak load
- **Cooldown**: {rng.randint(30, 120)}s

### Observations
1. System handles normal load {pick(['well', 'adequately', 'with minor issues'])} 
2. {pick(['Database connection pool exhausted at peak', 'CPU bottleneck in auth middleware', 'Memory leak in long-running connections', 'GC pressure causing latency spikes'])}
3. Auto-scaling kicks in at {rng.randint(60, 85)}% CPU after {rng.randint(60, 300)}s

## Recommendations
1. **Short-term**: Increase {pick(['connection pool size', 'cache TTL', 'replica count', 'CPU limits'])} to {rng.randint(2, 10)}
2. **Medium-term**: Implement {pick(['connection pooling', 'lazy loading', 'query optimization', 'circuit breaker'])} 
3. **Long-term**: {pick(['Migrate to async/await', 'Adopt event-driven architecture', 'Shard database', 'Implement CQRS pattern'])}
"""
        ),
        # Migration Plan
        lambda: (
            f"{project} - Migration Plan: {pick(['AWS to GCP', 'Monolith to Microservices', 'VM to Kubernetes', 'On-Prem to Cloud', 'Database Migration', 'Legacy API Migration'])}",
            f"""# {project} - Migration Plan

## Overview
Migrate {project} from {pick(['current monolith', 'legacy system', 'on-premise deployment', 'AWS EC2'])} to {pick(['microservices', 'Kubernetes', 'cloud-native architecture', 'serverless platform'])}.

## Current State
- **Architecture**: {pick(['Monolithic', 'Two-tier', 'N-tier', 'SOA'])}
- **Deployment**: {pick(['Manual SSH', 'Ansible', 'Chef', 'Puppet', 'CloudFormation'])}
- **Database**: {pick(['MySQL 5.7', 'PostgreSQL 12', 'Oracle 19c', 'SQL Server 2019'])}
- **Monitoring**: {pick(['Nagios', 'Zabbix', 'Basic logging', 'Custom scripts'])}
- **CI/CD**: {pick(['Jenkins', 'Manual builds', 'TeamCity', 'Bamboo'])}

## Target State
- **Architecture**: {pick(['Microservices', 'Event-driven', 'Serverless-first', 'Mesh-based'])}
- **Deployment**: {pick(['Kubernetes', 'ECS Fargate', 'Cloud Run', 'Lambda + API Gateway'])}
- **Database**: {pick(['PostgreSQL 15', 'CockroachDB', 'Aurora', 'Cloud Spanner'])}
- **Monitoring**: {pick(['Datadog', 'Grafana + Prometheus', 'New Relic', 'Honeycomb'])}
- **CI/CD**: {pick(['GitHub Actions', 'GitLab CI', 'ArgoCD', 'GitOps workflow'])}

## Migration Phases
### Phase 1: Foundation ({rng.randint(2, 6)} sprints)
- [ ] Set up target infrastructure
- [ ] Create CI/CD pipelines for new environment
- [ ] Establish monitoring and alerting
- [ ] {pick(['Data migration tooling', 'Database replication', 'Reverse proxy setup'])}

### Phase 2: Migration ({rng.randint(4, 12)} sprints)
- [ ] {pick(['Strangler Fig pattern', 'Parallel run', 'Feature flag migration'])} approach
- [ ] Migrate {rng.randint(2, 8)} services per sprint
- [ ] Continuous validation and rollback readiness

### Phase 3: Optimization ({rng.randint(2, 4)} sprints)
- [ ] Performance tuning
- [ ] Cost optimization
- [ ] Decommission legacy systems
- [ ] Runbook updates

## Risk Assessment
| Risk | Likelihood | Impact | Mitigation |
|------|-----------|--------|------------|
| Data loss during migration | {pick(['Low', 'Medium', 'High'])} | Critical | Full backup + dry run |
| Service interruption | {pick(['Low', 'Medium', 'High'])} | High | Blue-green deployment |
| Performance regression | {pick(['Low', 'Medium', 'High'])} | Medium | Load test before cutover |
| Team knowledge gap | {pick(['Low', 'Medium', 'High'])} | Medium | Training + Pair programming |
"""
        ),
    ]
    return pick(templates)()


# ── Generating Jira issues (target: ~500) ──

def gen_jira_issues():
    issues = []
    for project_name, project_slug, _ in PROJECTS:
        prefix = project_slug.upper()[:4]
        n_issues = rng.randint(20, 45)
        for i in range(n_issues):
            title, content, status, priority = gen_jira_issue(project_name, prefix, i)
            issues.append({
                "key": f"{prefix}-{100 + i}",
                "title": title,
                "content": content,
                "status": status,
                "priority": priority,
                "assignee": pick(TEAM_MEMBERS)[0],
                "sprint": f"Sprint {rng.randint(1, 30)}",
                "epic": f"{project_name} Epic {rng.randint(1, 5)}",
            })
    return issues

def gen_jira_issue(project: str, prefix: str, idx: int) -> tuple[str, str, str, str]:
    statuses = ["To Do", "In Progress", "In Review", "Done", "Blocked"]
    weights = [0.15, 0.2, 0.15, 0.4, 0.1]
    status = rng.choices(statuses, weights=weights, k=1)[0]
    priority = rng.choices(["Low", "Medium", "High", "Critical", "Blocker"], weights=[0.1, 0.3, 0.35, 0.15, 0.1], k=1)[0]
    
    # Pre-generate status/priority so all lambdas share them
    jira_status = status
    jira_priority = priority
    
    templates = [
        # Feature/Story
        lambda: (
            f"Implement {pick(['real-time dashboard', 'batch processing pipeline', 'event-driven notification', 'automated scaling rule', 'data export feature', 'health check endpoint', 'audit logging system', 'rate limiting middleware', 'webhook integration', 'caching layer', 'search functionality', 'reporting module'])} for {project}",
            f"""**h2. Description**
As a {pick(['system administrator', 'end user', 'developer', 'operations team', 'compliance officer'])}, I want to have {pick(['a dashboard', 'an API endpoint', 'a notification system', 'an automated process', 'a reporting tool'])} for {pick(['monitoring', 'analyzing', 'configuring', 'managing', 'auditing'])} {pick(['performance metrics', 'user activity', 'system health', 'deployment status', 'data quality'])}.

**h2. Acceptance Criteria**
- [ ] {pick(['API endpoint returns data within 200ms', 'Dashboard loads within 3 seconds', 'Notification delivered within 30 seconds', 'Processing completes within SLA', 'All edge cases handled gracefully'])}
- [ ] {pick(['Error handling implemented with meaningful messages', 'Input validation with proper error codes', 'Rate limiting configured appropriately', 'Audit trail logged for compliance'])}
- [ ] {pick(['Unit tests covering >90% of new code', 'Integration tests for critical paths', 'Load test shows acceptable performance', 'Security review completed'])}
- [ ] {pick(['Documentation updated in Confluence', 'API spec published to developer portal', 'Runbook created for operations', 'Monitoring dashboards configured'])}

**h2. Technical Notes**
- Use {pick(['existing shared library', 'new microservice', 'serverless function', 'Kuberentes cron job'])} for implementation
- {pick(['gRPC', 'REST', 'GraphQL', 'Event-driven'])} communication with downstream services
- Consider {pick(['caching strategy', 'retry logic', 'idempotency requirements', 'data consistency model'])}
- Estimated effort: {rng.randint(2, 21)} story points
""",
            jira_status,
            jira_priority,
        ),
        # Bug
        lambda: (
            f"[Bug] {pick(['Null pointer exception', 'Memory leak', 'Race condition', 'Data inconsistency', 'Performance degradation', 'Authentication failure', 'Payload validation error', 'Connection timeout', 'Rate limit not enforced', 'CORS misconfiguration'])} in {project}",
            f"""**h2. Description**
**Severity**: {pick(['P0 - Critical', 'P1 - High', 'P2 - Medium', 'P3 - Low'])}
**Environment**: {pick(ENVIRONMENTS)}
**Frequency**: {pick(['Always', 'Sometimes', 'Rarely', 'Under specific conditions', 'Since last deployment'])}

**Observed Behavior:**
When {pick(['processing high-volume transactions', 'handling concurrent requests', 'processing malformed input', 'running during peak hours', 'accessing the admin dashboard'])}, the system {pick(['crashes', 'returns 500 errors', 'produces incorrect results', 'slow to < 1 request/second', 'loses data'])}

**Expected Behavior:**
The system should {pick(['handle the load gracefully', 'validate and reject bad input', 'maintain data consistency', 'respond within SLA', 'log and recover from errors'])}.

**Steps to Reproduce:**
1. {pick(['Send 1000 concurrent requests', 'Upload a file > 10MB', 'Submit payload with missing fields', 'Access endpoint without authentication', 'Trigger batch job during peak hours'])}
2. {pick(['Wait for processing to complete', 'Check the response status', 'Verify database state', 'Review application logs', 'Monitor system metrics'])}
3. {pick(['Observe error in logs: "NullReferenceException at line 142"', 'API returns HTTP 500 with no retry', 'Database shows duplicate records', 'Response time exceeds 30 seconds', 'Worker process crashes with OOM'])} 

**Workaround:**
{pick(['Restart the service', 'Clear the cache', 'Revert to previous version', 'Increase resource limits', 'No workaround available'])}
""",
            jira_status,
            jira_priority,
        ),
        # Task
        lambda: (
            f"{pick(['Upgrade', 'Migrate', 'Refactor', 'Optimize', 'Document', 'Test', 'Review', 'Clean up'])} {pick(['dependencies', 'logging framework', 'build pipeline', 'database indexes', 'error handling', 'configuration files', 'monitoring alerts', 'CI/CD scripts', 'API documentation', 'test coverage'])} for {project}",
            f"""**h2. Description**
{pick(['Technical debt', 'Infrastructure improvement', 'Housekeeping', 'Preventive maintenance', 'Compliance requirement'])} task for {project}.

**h2. Scope**
- {pick(['Update all outdated packages to latest major versions', 'Migrate from deprecated API endpoints', 'Refactor legacy code into modern patterns', 'Optimize slow database queries', 'Add comprehensive error handling'])}
- {pick(['Ensure backward compatibility', 'Update unit tests', 'Verify no regression in performance', 'Document breaking changes'])}
- Estimated: {rng.randint(1, 8)} hours

**h2. Definition of Done**
- [ ] {pick(['All tests pass', 'No regression in existing functionality', 'Performance metrics within baseline', 'Code reviewed by at least 1 peer'])}
- [ ] {pick(['Documentation updated', 'Changelog entry added', 'Deployed to SIT for verification'])}
""",
            jira_status,
            jira_priority,
        ),
        # Epic
        lambda: (
            f"Epic: {project} - {pick(['Phase 2', 'Performance Optimization', 'Security Hardening', 'Platform Modernization', 'Cost Reduction Initiative', 'Scale to 10M Users', 'Multi-Region Deployment', 'Compliance Achievement'])}",
            f"""**h2. Epic Description**
This epic covers the {pick(['next phase', 'comprehensive overhaul', 'strategic initiative', 'compliance effort'])} for {project}. This impacts {rng.randint(3, 12)} services and {rng.randint(2, 8)} teams.

**h2. Business Value**
- {pick(['Reduce operational costs by 40%', 'Improve system reliability to 99.99%', 'Reduce time-to-market by 50%', 'Achieve SOC 2 compliance', 'Support 10x user growth'])}
- {pick(['Eliminate technical debt in critical path', 'Improve developer productivity by 30%', 'Enable new revenue streams', 'Meet regulatory deadlines'])}

**h2. Epics & Stories**
- [ ] {prefix}-{100 + rng.randint(0, 10)}: {pick(['Infrastructure setup', 'Core service migration', 'Data migration', 'Testing & validation', 'Production cutover'])}
- [ ] {prefix}-{100 + rng.randint(0, 10)}: {pick(['Monitoring setup', 'Alert configuration', 'Dashboard creation', 'Runbook documentation'])}
- [ ] {prefix}-{100 + rng.randint(0, 10)}: {pick(['Security review', 'Penetration testing', 'Compliance audit', 'Remediation'])}
- [ ] {prefix}-{100 + rng.randint(0, 10)}: {pick(['Documentation', 'Team training', 'Handover', 'Post-mortem'])}
-h2. Timeline
- Start: {rand_date()}
- Target: {rand_date()}
- Milestones: {rng.randint(2, 6)} major releases
""",
            jira_status,
            jira_priority,
        ),
    ]
    return pick(templates)()


# ── Generating Database Schemas (target: ~120) ──

def gen_database_schemas():
    schemas = []
    for project_name, project_slug, _ in PROJECTS:
        n_schemas = rng.randint(5, 15)
        for i in range(n_schemas):
            table_name = pick([
                f"{project_slug}_transactions", f"{project_slug}_events", 
                f"{project_slug}_config", f"{project_slug}_audit_log",
                f"{project_slug}_users", f"{project_slug}_sessions",
                f"{project_slug}_metrics", f"{project_slug}_alerts",
                f"{project_slug}_workflows", f"{project_slug}_integrations",
                f"{project_slug}_templates", f"{project_slug}_notifications",
            ])
            schemas.append({
                "title": f"{table_name} - Database Schema Reference",
                "content": gen_database_schema(project_name, table_name),
                "url": f"https://confluence.atlassian.net/wiki/spaces/DB/pages/{2000 + rng.randint(1, 9999)}",
            })
    return schemas

def gen_database_schema(project: str, table: str) -> str:
    columns = []
    n_cols = rng.randint(6, 20)
    col_types = ["UUID", "VARCHAR(255)", "VARCHAR(100)", "TEXT", "INTEGER", "BIGINT", 
                 "DECIMAL(12,2)", "DECIMAL(10,2)", "BOOLEAN", "JSONB", "TIMESTAMPTZ",
                 "DATE", "TIMESTAMP", "NUMERIC(20,8)", "SMALLINT", "REAL"]
    
    for _ in range(n_cols):
        col_name = pick(["id", "name", "description", "status", "type", "created_at", 
                         "updated_at", "deleted_at", "version", "metadata", "config",
                         "user_id", "tenant_id", "org_id", "project_id", "parent_id",
                         "email", "phone", "address", "amount", "currency", "exchange_rate",
                         "quantity", "price", "total", "discount", "tax", "shipping_cost",
                         "priority", "severity", "category", "tags", "labels",
                         "source", "destination", "reference", "checksum", "signature",
                         "expires_at", "started_at", "completed_at", "failed_at",
                         "retry_count", "max_retries", "timeout_seconds", "payload"])
        
        col_type = pick(col_types)
        constraints = []
        if weighted_bool(0.3): constraints.append("NOT NULL")
        if weighted_bool(0.15): constraints.append("UNIQUE")
        if weighted_bool(0.1): 
            ref_table = pick([f"{project.lower()}_users", f"{project.lower()}_config", "users", "organizations", "tenants"])
            constraints.append(f"REFERENCES {ref_table}(id)")
        default_choices = ["NOW()", "0", "true", "false", "'active'", "'pending'", "gen_random_uuid()"]
        if weighted_bool(0.05): constraints.append(f"DEFAULT {pick(default_choices)}")
        
        columns.append(f"| {col_name} | {col_type} | {' '.join(constraints)} |")

    indexes = []
    n_idx = rng.randint(2, 6)
    for _ in range(n_idx):
        idx_col = pick(["id", "user_id", "status", "created_at", "type", "email", "tenant_id"])
        idx_type = pick(["btree", "hash", "gin", "gist"])
        if weighted_bool(0.3):
            indexes.append(f"- **idx_{table}_{idx_col}** ON {table}({idx_col}) WHERE status != 'deleted'")
        else:
            indexes.append(f"- **idx_{table}_{idx_col}** ON {table}({idx_col}) USING {idx_type}")

    est_rows = rng.choice([100, 1000, 10000, 100000, 500000, 1000000, 5000000, 10000000, 50000000, 100000000])
    est_size_gb = round(est_rows * n_cols * 0.00005, 1)
    
    return f"""# Database Schema: {table}

## Database: {project.lower().replace(' ', '_')}_db
## Schema: public
## Table: {table}

## Columns
| Name | Type | Constraints |
|------|------|-------------|
{chr(10).join(columns)}

## Indexes
{chr(10).join(indexes) if indexes else '- Primary key on id'}

## Estimated Rows: {est_rows:,}
## Estimated Size: {max(est_size_gb, 0.1):.1f} GB

## Notes
- This table is part of the {project} data model
- Partitioned by {pick(['created_at', 'tenant_id', 'region', 'status'])} 
- Retention: {pick(['90 days', '180 days', '365 days', '7 years', 'indefinite'])}
- Backup schedule: {pick(['hourly', 'daily', 'weekly'])} full + {pick(['continuous WAL archiving', 'hourly incremental', 'daily differential'])}
"""


# ── Generating On-Prem Configs (target: ~100) ──

def gen_onprem_configs():
    configs = []
    for project_name, project_slug, _ in PROJECTS:
        for env in ENVIRONMENTS:
            if weighted_bool(0.6):
                configs.append({
                    "title": f"{project_name} - {env} Server Configuration",
                    "content": gen_onprem_config(project_name, project_slug, env),
                    "url": "",
                })
    return configs

def gen_onprem_config(project: str, slug: str, env: str) -> str:
    ips = {"DEV": "192.168.1", "SIT": "192.168.2", "UAT": "10.10.10", 
           "STAGING": "10.20.30", "PROD": "10.0.1", "DR": "10.0.2"}
    ip_prefix = ips.get(env, "10.0.0")
    app_count = rng.randint(1, 6)
    
    services = []
    for s in [f"{slug}-service", f"{slug}-api", f"{slug}-worker", f"{slug}-scheduler"]:
        if weighted_bool(0.7):
            port = rng.randint(3000, 9000)
            services.append(f"- {s} (running) Port {port}")
    
    services_str = "\n".join(services) if services else "- No services deployed"
    
    return f"""Environment: {env}
Project: {project}
Server: {env.lower()}-{slug}-01.company.internal
IP: {ip_prefix}.{rng.randint(10, 250)}
OS: {pick(['Ubuntu 22.04 LTS', 'RHEL 9', 'Debian 12', 'Rocky Linux 9'])} 
Role: {pick(['Application Server', 'Worker Node', 'Database Server', 'Cache Server', 'Load Balancer'])} 
CPU: {pick(['4 cores', '8 cores', '16 cores', '32 cores', '64 cores'])} 
Memory: {pick(['16 GB', '32 GB', '64 GB', '128 GB', '256 GB'])} 
Disk: {pick(['250 GB SSD', '500 GB SSD', '1 TB NVMe', '2 TB NVMe', '4 TB NVMe'])} 

Services:
{services_str}

Config Files:
- /opt/{slug}/config.{env.lower()}.yaml
- /opt/{slug}/.env.{env.lower()}
- /etc/nginx/sites-enabled/{slug}.conf

Dependencies:
- Database: {f'{env.lower()}-db-01.company.internal:5432'}
- Cache: {f'{env.lower()}-redis-01.company.internal:6379'}
- Queue: {f'{env.lower()}-kafka-01.company.internal:9092'}

Monitoring:
- Agent: {pick(['Datadog v7', 'New Relic infra', 'Grafana Agent', 'Telegraf'])} 
- Logs: {pick(['Filebeat → Elasticsearch', 'Vector → Loki', 'Fluentd → Splunk'])}
- Alerts: {pick(['PagerDuty', 'OpsGenie', 'Slack notifications', 'Email alerts'])} 

Tags: Environment={env.lower()}, Project={slug}, ManagedBy=Ansible
"""


# ── Generating Cloud Resources (target: ~150) ──

def gen_cloud_aws():
    resources = []
    for project_name, project_slug, _ in PROJECTS:
        for env in ["production", "development", "staging"]:
            if weighted_bool(0.5):
                resources.append({
                    "title": f"AWS {env.title()} Resources - {project_name}",
                    "content": gen_aws_resource(project_name, project_slug, env),
                    "url": "",
                })
    return resources

def gen_aws_resource(project: str, slug: str, env: str) -> str:
    account_id = rng.choice(["123456789012", "987654321098", "555555555555", "111122223333", "444455556666"])
    region = pick(["us-east-1", "us-west-2", "eu-west-1", "ap-southeast-1", "ap-northeast-1", "eu-central-1"])
    
    ec2_count = rng.randint(1, 5)
    ec2_instances = "\n".join([f"- {env}-{slug}-{chr(97+i)} (i-{uuid.uuid4().hex[:16]}) {pick(['t3.medium', 't3.large', 't3.xlarge', 'm5.large', 'c5.xlarge', 'r5.large'])} running" for i in range(ec2_count)])
    
    return f"""AWS Account: {account_id} ({env})
Region: {region}
Project: {project}

EC2 Instances:
{ec2_instances}

RDS Instances:
- {env}-{slug}-db ({pick(['db.t3.medium', 'db.r6g.large', 'db.r6g.xlarge', 'db.r5.large'])}) PostgreSQL 15 - running
{f'- {env}-{slug}-db-replica ({pick(["db.r6g.large", "db.r6g.xlarge"])}) PostgreSQL 15 - replicating' if weighted_bool(0.5) else ''}

ECS Services:
- {slug}-service ({rng.randint(1, 4)} tasks) Fargate - {pick(['ACTIVE', 'RUNNING'])}
{f'- {slug}-worker ({rng.randint(1, 3)} tasks) Fargate - {pick(["ACTIVE", "RUNNING"])}' if weighted_bool(0.6) else ''}

Lambda Functions:
- {slug}-webhook-handler ({pick(['Node.js 20', 'Python 3.11', 'Go 1.21'])}, {pick(['128MB', '256MB', '512MB', '1024MB'])}, {pick(['30s', '60s', '120s', '300s'])} timeout)
- {slug}-cleanup-job ({pick(['Python 3.11', 'Node.js 20'])}, {pick(['128MB', '256MB'])}, {pick(['300s', '600s', '900s'])} timeout)

S3 Buckets:
- company-{slug}-assets (static files, CDN-enabled)
- company-{slug}-backup (encrypted, lifecycle to Glacier)
- company-{slug}-logs (access logs, retention 90 days)

Tags: Environment={env}, Project={slug}, ManagedBy=Terraform, Team=Platform
"""


def gen_cloud_azure():
    resources = []
    for project_name, project_slug, _ in PROJECTS:
        for env in ["production", "development"]:
            if weighted_bool(0.4):
                resources.append({
                    "title": f"Azure {env.title()} Resources - {project_name}",
                    "content": gen_azure_resource(project_name, project_slug, env),
                    "url": "",
                })
    return resources

def gen_azure_resource(project: str, slug: str, env: str) -> str:
    return f"""Azure Subscription: {slug}-{env} ({uuid.uuid4()})
Location: {pick(['Southeast Asia', 'East US', 'West Europe', 'Australia East'])}

Virtual Machines:
- {env}-{slug}-app-01 (Standard_D{rng.randint(2, 8)}s_v{rng.randint(3, 5)}) - Running
{f'- {env}-{slug}-app-02 (Standard_D{rng.randint(2, 8)}s_v{rng.randint(3, 5)}) - Running' if weighted_bool(0.6) else ''} 
- {env}-{slug}-db-01 (Standard_E{rng.randint(2, 8)}s_v{rng.randint(3, 5)}) - Running

Azure SQL:
- {env}-{slug}-sql-server (S{rng.randint(1, 4)}: {pick(['General Purpose', 'Business Critical', 'Hyperscale'])}) - Online

AKS Cluster:
- {env}-{slug}-aks (Kubernetes v1.{rng.randint(26, 29)}) - {rng.randint(2, 6)} nodes
  - {slug}-service ({rng.randint(1, 4)} pods)
  - {slug}-worker ({rng.randint(1, 3)} pods)

Storage:
- {env}{slug}storage (Standard_{pick(['LRS', 'GRS', 'ZRS'])}) - Blob containers: assets, backups

Tags: Environment={env}, Project={slug}, ManagedBy=Terraform
"""


def gen_cloud_gcp():
    resources = []
    for project_name, project_slug, _ in PROJECTS:
        for env in ["production", "development"]:
            if weighted_bool(0.3):
                resources.append({
                    "title": f"GCP {env.title()} Resources - {project_name}",
                    "content": gen_gcp_resource(project_name, project_slug, env),
                    "url": "",
                })
    return resources

def gen_gcp_resource(project: str, slug: str, env: str) -> str:
    return f"""GCP Project: {slug}-{env}-{rng.randint(100000, 999999)}
Region: {pick(['asia-southeast1', 'us-central1', 'europe-west1'])} 

Compute Engine Instances:
- {env}-{slug}-app-01 (n{rng.randint(1, 2)}-standard-{rng.randint(2, 8)}) - Running
{f'- {env}-{slug}-app-02 (n{rng.randint(1, 2)}-standard-{rng.randint(2, 8)}) - Running' if weighted_bool(0.5) else ''}

GKE Cluster:
- {env}-{slug}-gke (v1.{rng.randint(26, 29)}) - {rng.randint(2, 5)} nodes
  - {slug}-api ({rng.randint(1, 4)} pods)
  - {slug}-worker ({rng.randint(1, 3)} pods)

Cloud SQL:
- {env}-{slug}-postgres (db-custom-{rng.randint(2, 8)}-{rng.randint(7680, 30720)}) - Running

Cloud Run:
- {slug}-notification-service (serverless, max {rng.randint(2, 5)} instances)
{f'- {slug}-webhook ({pick(["serverless", "Cloud Functions"])}, max {rng.randint(2, 5)} instances)' if weighted_bool(0.5) else ''}

Cloud Storage:
- {slug}-{env}-assets (Standard, multi-region)
- {slug}-{env}-backup ({pick(['Nearline', 'Coldline', 'Archive'])}, {pick(['30-day', '90-day', '365-day'])} retention)

Labels: environment={env}, project={slug}, managed-by=terraform
"""


# ── Generating GitHub repos (target: ~100) ──

def gen_github_data():
    data = []
    for project_name, project_slug, _ in PROJECTS:
        n_repos = rng.randint(3, 10)
        for i in range(n_repos):
            data.append({
                "title": f"{project_name} - {pick(['main.ts', 'index.ts', 'server.ts', 'app.py', 'main.go', 'App.java', 'Program.cs'])}",
                "content": gen_github_file(project_name, project_slug, i),
                "url": f"https://github.com/enterprisemind/{project_slug}/blob/main/src/{pick(['main.ts', 'index.ts', 'app.py', 'server.go', 'core.js', 'api.py', 'handler.ts', 'service.ts', 'controller.ts', 'routes.ts'])}",
            })
    return data

def gen_github_file(project: str, slug: str, idx: int) -> str:
    templates = [
        # API handler
        f"""Repository: company/{slug}
File: src/handlers/{slug}_handler.ts

import {{ Router, Request, Response }} from 'express';
import {{ z }} from 'zod';
import {{ {slug}Service }} from '../services/{slug}_service';
import {{ validateRequest }} from '../middleware/validate';
import {{ requireAuth }} from '../middleware/auth';
import {{ rateLimit }} from '../middleware/rate_limit';

const router = Router();

const createSchema = z.object({{
  name: z.string().min(1).max(255),
  description: z.string().optional(),
  config: z.record(z.unknown()).optional(),
}});

export function setup{rng.randint(0, 100)}(router: Router): void {{
  // GET /api/v1/{slug}
  router.get(
    '/api/v1/{slug}',
    requireAuth,
    rateLimit({{ windowMs: 60000, max: 100 }}),
    async (req: Request, res: Response) => {{
      const service = new {slug}Service();
      const results = await service.findAll(req.query);
      res.json({{ data: results, total: results.length }});
    }}
  );

  // POST /api/v1/{slug}
  router.post(
    '/api/v1/{slug}',
    requireAuth,
    validateRequest(createSchema),
    async (req: Request, res: Response) => {{
      const service = new {slug}Service();
      const created = await service.create(req.body);
      res.status(201).json({{ data: created }});
    }}
  );

  // GET /api/v1/{slug}/:id
  router.get(
    '/api/v1/{slug}/:id',
    requireAuth,
    async (req: Request, res: Response) => {{
      const service = new {slug}Service();
      const item = await service.findById(req.params.id);
      if (!item) {{
        return res.status(404).json({{ error: '{project} not found' }});
      }}
      res.json({{ data: item }});
    }}
  );
}}

export default router;

Language: TypeScript
Stars: {rng.randint(10, 500)}
""",
        # Service layer
        f"""Repository: company/{slug}
File: src/services/{slug}_service.ts

import {{ prisma }} from '../lib/prisma';
import {{ logger }} from '../lib/logger';
import {{ metrics }} from '../lib/metrics';
import {{ cache }} from '../lib/cache';

export class {project.replace(' ', '')}Service {{
  private readonly CACHE_TTL = 300; // 5 minutes
  private readonly MAX_RETRIES = 3;

  async findAll(filters: Record<string, unknown>): Promise<any[]> {{
    const cacheKey = `{slug}:all:${{JSON.stringify(filters)}}`;
    const cached = await cache.get(cacheKey);
    if (cached) {{
      metrics.increment('{slug}.cache.hit');
      return JSON.parse(cached);
    }}
    metrics.increment('{slug}.cache.miss');

    const results = await prisma.{slug}.findMany({{
      where: {{
        ...filters,
        deletedAt: null,
      }},
      orderBy: {{ createdAt: 'desc' }},
      take: 100,
    }});

    await cache.set(cacheKey, JSON.stringify(results), this.CACHE_TTL);
    return results;
  }}

  async create(data: any): Promise<any> {{
    const result = await prisma.{slug}.create({{ data }});
    await cache.del(`{slug}:all:*`);
    logger.info('Created {slug} record', {{ id: result.id, ...data }});
    metrics.increment('{slug}.created');
    return result;
  }}

  async findById(id: string): Promise<any | null> {{
    return prisma.{slug}.findUnique({{ where: {{ id }} }});
  }}

  async update(id: string, data: any): Promise<any> {{
    const result = await prisma.{slug}.update({{ where: {{ id }}, data }});
    await cache.del(`{slug}:all:*`);
    await cache.del(`{slug}:${{id}}`);
    logger.info('Updated {slug} record', {{ id }});
    return result;
  }}

  async delete(id: string): Promise<void> {{
    await prisma.{slug}.update({{
      where: {{ id }},
      data: {{ deletedAt: new Date() }},
    }});
    await cache.del(`{slug}:all:*`);
    logger.warn('Soft-deleted {slug} record', {{ id }});
    metrics.increment('{slug}.deleted');
  }}
}}

Language: TypeScript
Stars: {rng.randint(5, 200)}
""",
        # CI/CD pipeline
        f"""Repository: company/{slug}
File: .github/workflows/deploy.yml

name: Deploy {project}

on:
  push:
    branches: [main, develop, 'release/*']
  pull_request:
    branches: [main]
  workflow_dispatch:
    inputs:
      environment:
        description: 'Target environment'
        required: true
        default: 'staging'
        type: choice
        options:
          - development
          - staging
          - production

env:
  AWS_REGION: ap-southeast-1
  ECR_REPOSITORY: {slug}
  KUBERNETES_NAMESPACE: ${{{{ github.ref_name == 'main' && 'production' || 'staging' }}}}

jobs:
  test:
    runs-on: ubuntu-latest
    strategy:
      matrix:
        node-version: [18, 20, 22]

    steps:
      - uses: actions/checkout@v4
      - name: Setup Node.js ${{{{ matrix.node-version }}}}
        uses: actions/setup-node@v4
        with:
          node-version: ${{{{ matrix.node-version }}}}
          cache: 'npm'

      - name: Install dependencies
        run: npm ci --frozen-lockfile

      - name: Lint
        run: npm run lint

      - name: Type check
        run: npm run typecheck

      - name: Run unit tests
        run: npm run test:coverage

      - name: Upload coverage
        uses: actions/upload-artifact@v4
        with:
          name: coverage-${{{{ matrix.node-version }}}}
          path: coverage/

  build:
    needs: test
    runs-on: ubuntu-latest
    if: github.event_name != 'pull_request'

    steps:
      - uses: actions/checkout@v4
      - name: Configure AWS credentials
        uses: aws-actions/configure-aws-credentials@v4
        with:
          aws-access-key-id: ${{{{ secrets.AWS_ACCESS_KEY_ID }}}}
          aws-secret-access-key: ${{{{ secrets.AWS_SECRET_ACCESS_KEY }}}}
          aws-region: ${{{{ env.AWS_REGION }}}}

      - name: Login to Amazon ECR
        id: login-ecr
        uses: aws-actions/amazon-ecr-login@v2

      - name: Build and push Docker image
        uses: docker/build-push-action@v5
        with:
          context: .
          push: true
          tags: |
            ${{{{ steps.login-ecr.outputs.registry }}}}/${{{{ env.ECR_REPOSITORY }}}}:${{{{ github.sha }}}}
            ${{{{ steps.login-ecr.outputs.registry }}}}/${{{{ env.ECR_REPOSITORY }}}}:latest

  deploy:
    needs: build
    runs-on: ubuntu-latest
    if: github.ref == 'refs/heads/main' || github.ref == 'refs/heads/develop'
    environment: ${{{{ github.ref_name == 'main' && 'production' || 'staging' }}}}

    steps:
      - name: Deploy to Kubernetes
        run: |
          aws eks update-kubeconfig --region ${{{{ env.AWS_REGION }}}} --name {slug}-cluster
          kubectl set image deployment/{slug}-service \\
            {slug}-service=${{{{ steps.login-ecr.outputs.registry }}}}/${{{{ env.ECR_REPOSITORY }}}}:${{{{ github.sha }}}} \\
            --namespace ${{{{ env.KUBERNETES_NAMESPACE }}}}
          kubectl rollout status deployment/{slug}-service \\
            --namespace ${{{{ env.KUBERNETES_NAMESPACE }}}} \\
            --timeout=300s

      - name: Run post-deploy checks
        run: |
          curl -sf https://{slug}.internal/health | jq .status
          echo "Deployment complete!"

Language: YAML
Stars: {rng.randint(5, 100)}
""",
        # Dockerfile
        f"""Repository: company/{slug}
File: Dockerfile

# Multi-stage build for {project}
FROM node:20-alpine AS builder

WORKDIR /app
COPY package*.json ./
RUN npm ci --frozen-lockfile --ignore-scripts
COPY . .
RUN npm run build
RUN npm prune --production

FROM node:20-alpine AS runner

RUN addgroup --system --gid 1001 nodejs
RUN adduser --system --uid 1001 appuser

WORKDIR /app

COPY --from=builder /app/dist ./dist
COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/package.json ./

USER appuser

EXPOSE 3000

HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \\
  CMD wget --no-verbose --tries=1 --spider http://localhost:3000/health || exit 1

ENV NODE_ENV=production
ENV PORT=3000

CMD ["node", "dist/main.js"]

Labels:
  org.opencontainers.image.source=https://github.com/enterprisemind/{slug}
  org.opencontainers.image.description={project}
  org.opencontainers.image.licenses=MIT

Language: Dockerfile
Stars: {rng.randint(3, 50)}
""",
    ]
    return pick(templates)


# ── Generating GitLab data (target: ~70) ──

def gen_gitlab_data():
    data = []
    for project_name, project_slug, _ in PROJECTS:
        n_files = rng.randint(2, 6)
        for i in range(n_files):
            data.append({
                "title": f"GitLab: {project_name} - {pick(['.gitlab-ci.yml', 'Dockerfile', 'main.py', 'app.js', 'config.yaml', 'deployment.yaml', 'Chart.yaml', 'values.yaml', 'README.md'])}",
                "content": gen_gitlab_file(project_name, project_slug, i),
                "url": f"https://gitlab.com/platform/{project_slug}/-/blob/main/{pick(['.gitlab-ci.yml', 'src/main.py', 'deploy/deployment.yaml', 'helm/Chart.yaml', 'README.md'])}",
            })
    return data

def gen_gitlab_file(project: str, slug: str, idx: int) -> str:
    return f"""Repository: platform/{slug}
File: .gitlab-ci.yml

# GitLab CI/CD Pipeline for {project}

stages:
  - lint
  - test
  - build
  - deploy

variables:
  DOCKER_DRIVER: overlay2
  DOCKER_TLS_CERTDIR: ""
  CI_REGISTRY_IMAGE: ${{{{CI_REGISTRY}}}}/platform/{slug}

cache:
  key: ${{{{CI_COMMIT_REF_SLUG}}}}-${{{{CI_JOB_NAME}}}}
  paths:
    - node_modules/
    - .npm/

lint:
  stage: lint
  image: node:20-alpine
  script:
    - npm ci --frozen-lockfile
    - npm run lint
    - npm run typecheck
  only:
    - merge_requests
    - main
    - develop

test:
  stage: test
  image: node:20-alpine
  services:
    - postgres:15-alpine
    - redis:7-alpine
  variables:
    DATABASE_URL: "postgres://postgres:password@postgres:5432/test"
    REDIS_URL: "redis://redis:6379"
  script:
    - npm ci --frozen-lockfile
    - npm run test:coverage
  coverage: '/All files\\|\\s*([\\d.]+)%/'
  artifacts:
    reports:
      coverage_report:
        coverage_format: cobertura
        path: coverage/cobertura-coverage.xml

build:
  stage: build
  image: docker:24.0.5
  services:
    - docker:24.0.5-dind
  script:
    - docker build -t ${{{{CI_REGISTRY_IMAGE}}}}:${{{{CI_COMMIT_SHORT_SHA}}}} .
    - docker tag ${{{{CI_REGISTRY_IMAGE}}}}:${{{{CI_COMMIT_SHORT_SHA}}}} ${{{{CI_REGISTRY_IMAGE}}}}:latest
    - docker push ${{{{CI_REGISTRY_IMAGE}}}}:${{{{CI_COMMIT_SHORT_SHA}}}}
    - docker push ${{{{CI_REGISTRY_IMAGE}}}}:latest
  only:
    - main

.deploy_template: &deploy_template
  stage: deploy
  image: alpine/helm:3.14
  script:
    - helm upgrade --install {slug} ./helm \\
        --namespace ${{{{NAMESPACE}}}} \\
        --set image.tag=${{{{CI_COMMIT_SHORT_SHA}}}} \\
        --wait --timeout=5m
  environment:
    name: ${{{{CI_ENVIRONMENT_NAME}}}}

deploy-staging:
  <<: *deploy_template
  variables:
    NAMESPACE: staging
  environment:
    name: staging
  only:
    - develop

deploy-production:
  <<: *deploy_template
  variables:
    NAMESPACE: production
  environment:
    name: production
  only:
    - main
  when: manual

Language: YAML
Stars: {rng.randint(3, 80)}
"""


# ── Main generator entry point ──

async def generate_all_seed_data(
    embeddings,
    vector_store,
    force: bool = False,
    max_docs: int = 1500,
) -> int:
    """Generate and store massive seed data."""
    # Check if data already exists
    collections = await vector_store.list_collections()
    total = sum(collections.values())

    if total > 0 and not force:
        logger.info(f"Vector store already has {total} items, skipping massive seed")
        return 0

    logger.info("Generating massive seed data (1500+ documents)...")

    count = 0
    all_data = {}

    # Confluence pages (target: ~600)
    logger.info("Generating Confluence pages...")
    all_data["confluence"] = gen_confluence_pages()
    logger.info(f"  → {len(all_data['confluence'])} pages generated")

    # Jira issues (target: ~500)
    logger.info("Generating Jira issues...")
    all_data["jira"] = gen_jira_issues()
    logger.info(f"  → {len(all_data['jira'])} issues generated")

    # Database schemas (target: ~120)
    logger.info("Generating database schemas...")
    all_data["database"] = gen_database_schemas()
    logger.info(f"  → {len(all_data['database'])} schemas generated")

    # On-prem configs (target: ~100)
    logger.info("Generating on-prem configurations...")
    all_data["onprem"] = gen_onprem_configs()
    logger.info(f"  → {len(all_data['onprem'])} configs generated")

    # AWS resources (target: ~80)
    logger.info("Generating AWS cloud resources...")
    all_data["cloud_aws"] = gen_cloud_aws()
    logger.info(f"  → {len(all_data['cloud_aws'])} AWS resources generated")

    # Azure resources (target: ~50)
    logger.info("Generating Azure cloud resources...")
    all_data["cloud_azure"] = gen_cloud_azure()
    logger.info(f"  → {len(all_data['cloud_azure'])} Azure resources generated")

    # GCP resources (target: ~40)
    logger.info("Generating GCP cloud resources...")
    all_data["cloud_gcp"] = gen_cloud_gcp()
    logger.info(f"  → {len(all_data['cloud_gcp'])} GCP resources generated")

    # GitHub data (target: ~100)
    logger.info("Generating GitHub repositories...")
    all_data["github"] = gen_github_data()
    logger.info(f"  → {len(all_data['github'])} GitHub entries generated")

    # GitLab data (target: ~70)
    logger.info("Generating GitLab repositories...")
    all_data["gitlab"] = gen_gitlab_data()
    logger.info(f"  → {len(all_data['gitlab'])} GitLab entries generated")

    # Store everything
    for collection, items in all_data.items():
        for item in items:
            try:
                text = f"{item['title']}\n\n{item['content']}"
                embedding = await embeddings.embed_text(text)
                doc_id = str(uuid.uuid4())

                metadata = {
                    "id": doc_id,
                    "title": item["title"],
                    "source_type": collection,
                    "url": item.get("url", ""),
                    "tags": item.get("tags", []),
                }

                await vector_store.store_embedding(
                    collection=collection,
                    embedding=embedding,
                    text=text,
                    metadata=metadata,
                )
                count += 1

                if count % 200 == 0:
                    logger.info(f"  Stored {count} documents so far...")

            except Exception as e:
                logger.warning(f"Failed to store {item.get('title', '?')}: {e}")

    logger.info(f"✅ Massive seed complete: {count} documents stored across {len(all_data)} collections")
    return count
