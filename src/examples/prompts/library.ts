import type { DiagramType } from "@/types/architecture";

export interface ExamplePrompt {
  id: string;
  title: string;
  description: string;
  prompt: string;
  tags: string[];
  diagramType: DiagramType;
}

export const EXAMPLE_PROMPTS: ExamplePrompt[] = [
  {
    id: "enterprise-ai-support",
    title: "Enterprise AI Support",
    description:
      "Cloudflare, Vercel, API Gateway, EKS, SQS, EventBridge, PostgreSQL, Redis, OpenAI, Slack, Salesforce, Jira, Stripe, Datadog.",
    diagramType: "saas-app",
    tags: ["AWS", "Enterprise", "AI", "Security"],
    prompt: `Generate a modern, production-grade AWS-focused architecture diagram for a multi-tenant enterprise AI customer support and workflow automation SaaS platform.

Customers use it to chat with an AI support assistant, search enterprise knowledge bases, summarize tickets, automate workflows, escalate to humans, and integrate with third-party tools like Slack, Salesforce, Jira, email, and payments.

Show these layers clearly with trust boundaries, subnet boundaries, and directional arrows:
- Users and channels: browser users, mobile users, support agents/admin dashboard, website chat widget, Slack, email webhook, and WhatsApp webhook
- Edge and frontend: Cloudflare for DNS/CDN/WAF/bot protection/rate limiting in front of Vercel hosting a separate marketing site and authenticated product app
- Identity and auth: enterprise SSO/SAML/OAuth provider, JWT/session validation, RBAC, and service-to-service auth
- AWS networking and security: one VPC, public and private subnets across multiple AZs, API Gateway, NAT gateway, Palo Alto VM-Series egress inspection, IAM and security groups
- Application services on EKS: auth-service, chat-service, ticket-service, workflow-service, ingestion-service, notification-service, billing-service, admin-service
- AI and orchestration: chat orchestration, prompt management, conversation memory, RAG retrieval, guardrails/policy checks, workflow tool calling, fallback to human escalation
- Data and storage: PostgreSQL, Redis, S3, vector search using pgvector or a realistic equivalent, centralized audit/event storage
- Async systems: SQS, EventBridge, workers for ingestion, summarization, webhooks, notifications, and reporting
- External systems: OpenAI API, Salesforce, Slack, Jira, email provider, Stripe, Datadog

Show these important flows:
- browser -> Cloudflare -> Vercel app -> API Gateway -> backend services
- chat request -> retrieval -> Redis/Postgres/vector search -> OpenAI -> response
- upload -> S3 -> queue/event -> worker -> embeddings/vector index update
- AI escalation -> ticket-service -> agent dashboard
- webhook ingress into the ingestion/API layer

Use left-to-right layout, orthogonal connectors, public/edge/frontend/private/data/external boundaries, and label key protocols like HTTPS, webhook, async events, internal RPC, DB queries, cache lookups, and TLS. Prefer conservative assumptions and mark them explicitly.`,
  },
  {
    id: "enterprise-ai-agent-platform",
    title: "Enterprise AI Agent Platform",
    description:
      "Cloudflare, Vercel, API Gateway, EKS, Lambda, approvals, MCP gateway, secure connectors, PostgreSQL, Redis, OpenAI, GitHub, Drive, Notion, Jira, Salesforce, Datadog.",
    diagramType: "saas-app",
    tags: ["Agents", "AWS", "Enterprise", "Approvals"],
    prompt: `Generate a state-of-the-art, production-grade, AWS-focused architecture diagram for a multi-tenant enterprise AI agent platform used by large companies to automate internal workflows, assist employees, and securely interact with enterprise systems.

Users use this platform to chat with AI agents, search internal knowledge bases, summarize documents, create reports, trigger workflows, query systems like Jira, Salesforce, Slack, Google Drive, GitHub, and Notion, run multi-step agent tasks with approvals, and execute tool calls safely inside enterprise policy boundaries.

Show these major areas clearly with a left-to-right layout, trust boundaries, subnet boundaries, and directional arrows:
- Users and clients: enterprise employees on web, mobile users, admin/security admins, and separate surfaces for marketing site, authenticated app, and admin console
- Edge and frontend: Cloudflare in front of Vercel for DNS, CDN, WAF, bot protection, DDoS protection, rate limiting, and edge caching
- Identity and access: enterprise SSO / SAML / OAuth / OIDC, session handling, JWT validation, RBAC, service auth, tenant isolation, and API key support
- AWS networking and security: one main VPC, public ingress subnet, private control plane subnet, private execution subnet, private data subnet, NAT gateway, Palo Alto VM-Series egress inspection, IAM, security groups, KMS, and Secrets Manager
- Core services: auth-service, workspace-service, agent-service, conversation-service, workflow-service, connector-service, policy-service, approval-service, audit-service, billing-service, admin-service, notification-service
- Agent layer: agent orchestrator, prompt and policy layer, conversation memory, retrieval / RAG, tool registry, MCP or tool gateway, execution planner, human approval checkpoints, read-only and write-capable execution paths, moderation and guardrails
- Execution plane: short-lived Lambda tasks, isolated long-running runners, browser automation workers, document processing workers, queue-driven execution
- Data layer: PostgreSQL, Redis, S3, semantic retrieval using pgvector or a realistic equivalent, and audit or event storage
- Async systems: SQS and EventBridge for connector sync, document ingestion, embeddings generation, report generation, notification fanout, scheduled jobs, webhook processing, and approval handling
- External systems: OpenAI API, Slack, Jira, Salesforce, GitHub, Google Drive, Notion, email provider, and calendar provider
- Security and observability: policy engine, approval checkpoints, audit logging, abuse prevention, prompt injection defenses, Datadog, and centralized operational visibility

Show these flows:
- browser -> Cloudflare -> Vercel app -> API Gateway -> conversation-service -> agent orchestrator -> retrieval / memory / policy -> OpenAI API -> streaming response back to user
- tool execution from agent request -> policy-service -> approval-service if needed -> MCP / tool gateway -> sandbox runner / connector-service -> external SaaS system -> result back to orchestrator
- document ingestion from upload -> API -> S3 -> queue / event -> document worker -> embeddings or index update
- connector sync from webhook or scheduled sync -> API or worker -> queue -> connector-service -> Postgres / retrieval index / audit logs
- sensitive write action -> policy evaluation -> optional human approval -> isolated execution -> audit logging -> final status back to UI
- admin oversight from admin console -> audit-service / policy-service / connector-service

Use orthogonal connectors, clear separation between public edge, frontend, control plane, execution plane, data plane, security plane, and external integrations. Label important protocols like HTTPS, SSE or WebSocket, internal RPC, DB queries, cache lookups, async events, and webhook ingestion. Prefer conservative assumptions and mark them explicitly.`,
  },
  {
    id: "saas-aws",
    title: "SaaS on AWS",
    description: "Cloudflare, ALB, EKS, Redis, Postgres, S3, Kafka, Stripe, OpenAI, Datadog.",
    diagramType: "saas-app",
    tags: ["AWS", "Kubernetes", "Security", "Observability"],
    prompt:
      "Generate a production architecture diagram for a SaaS web app. End users go through Cloudflare and WAF into an AWS ALB, then into EKS in private subnets. Services include auth-service, billing-service, chat-service. Redis for cache, Postgres for primary DB, S3 for object storage, Kafka for async events. External dependencies: Stripe, OpenAI API, Datadog. Show IAM/service auth, TLS, and private/public boundaries.",
  },
  {
    id: "rag-chatbot",
    title: "RAG Chatbot",
    description: "Frontend, API gateway, retrieval service, vector DB, object storage, OpenAI.",
    diagramType: "ai-rag",
    tags: ["RAG", "Vector DB", "OpenAI", "Workers"],
    prompt:
      "Design an architecture diagram for a RAG chatbot. Users use a browser app that talks to an API gateway. Requests go to a chat orchestrator service, retrieval service, and ingestion worker. Use a vector database for embeddings, Postgres for metadata, S3 for documents, Redis for session cache, and OpenAI for embeddings and generation. Include observability and async document ingestion.",
  },
  {
    id: "zero-trust",
    title: "Zero Trust Network",
    description: "Identity-aware access, Palo Alto firewall, segmented internal apps, SIEM.",
    diagramType: "enterprise-network",
    tags: ["Security", "Palo Alto", "VPN", "SIEM"],
    prompt:
      "Create a zero-trust enterprise network diagram. Employees and contractors enter through an identity provider and device trust checks, then through a Palo Alto firewall into segmented internal applications. Include VPN, admin bastion, SIEM, endpoint telemetry, and a private database tier. Highlight trust boundaries and control plane flows.",
  },
  {
    id: "mobile-backend",
    title: "Mobile Backend",
    description: "Mobile clients, API gateway, auth, notifications, metrics, queues.",
    diagramType: "saas-app",
    tags: ["Mobile", "Gateway", "Queues", "Observability"],
    prompt:
      "Generate a mobile backend architecture with iOS and Android apps connecting through an API gateway and auth service to user, feed, and notification services. Use Postgres, Redis, Kafka, push notification providers, and Datadog. Show public and private boundaries and label sync versus async traffic.",
  },
  {
    id: "ecommerce",
    title: "E-commerce Platform",
    description: "Storefront, checkout, catalog, inventory, payments, analytics.",
    diagramType: "microservices",
    tags: ["Commerce", "Payments", "Queues", "Search"],
    prompt:
      "Design an e-commerce platform architecture. Customers access a storefront via CDN and WAF, then requests go to API gateway, catalog, checkout, inventory, and order services. Use Elasticsearch, Postgres, Redis, Kafka, Stripe, and a warehouse ERP integration. Show private subnets, async event flows, and monitoring.",
  },
  {
    id: "event-driven",
    title: "Event-Driven Microservices",
    description: "Command APIs, Kafka event bus, workers, read models, metrics.",
    diagramType: "microservices",
    tags: ["Kafka", "CQRS", "Workers", "Replay"],
    prompt:
      "Generate an event-driven microservices diagram with users calling command APIs through an API gateway, services publishing domain events to Kafka, downstream workers building read models, and analytics systems consuming streams. Include retry queues, schema registry, observability, and security boundaries.",
  },
  {
    id: "security-monitoring",
    title: "Security Monitoring Pipeline",
    description: "Telemetry collection, enrichers, detections, SIEM, alerting.",
    diagramType: "security",
    tags: ["SIEM", "Detections", "Queues", "Firewalls"],
    prompt:
      "Create a security monitoring architecture that ingests logs from firewalls, endpoints, and cloud audit trails into a collection layer, enriches them with threat intel, routes them through queues into a SIEM, and sends alerts to responders. Include data retention storage, observability, and isolation boundaries.",
  },
  {
    id: "data-platform",
    title: "Data Platform",
    description: "Ingestion, lakehouse, transformations, serving, BI tools.",
    diagramType: "data-platform",
    tags: ["Pipelines", "Warehouse", "Serving", "BI"],
    prompt:
      "Diagram a modern data platform with application events, CDC, and batch uploads feeding ingestion services, landing in object storage, then running through transformation jobs into a warehouse and serving layer. Include orchestration, data quality checks, lineage, and BI tools.",
  },
  {
    id: "azure-enterprise",
    title: "Azure Enterprise App",
    description: "Front Door, AKS, App Gateway, SQL, Redis, monitoring.",
    diagramType: "cloud-infra",
    tags: ["Azure", "AKS", "Redis", "SQL"],
    prompt:
      "Generate an Azure enterprise application architecture. Users come through Azure Front Door and Web Application Firewall into Application Gateway and AKS. Services use Azure SQL, Redis, Service Bus, Blob Storage, and Azure Monitor. Show private/public segmentation and service-to-service auth.",
  },
  {
    id: "gcp-platform",
    title: "GCP Service Platform",
    description: "Global LB, GKE, Cloud SQL, Pub/Sub, Cloud Storage, logging.",
    diagramType: "cloud-infra",
    tags: ["GCP", "GKE", "Pub/Sub", "Cloud SQL"],
    prompt:
      "Create a GCP architecture for a service platform with users entering through Cloud CDN and global load balancer into GKE services. Include Cloud SQL for Postgres, Memorystore Redis, Pub/Sub, Cloud Storage, and Cloud Logging. Highlight external APIs and observability flows.",
  },
];
