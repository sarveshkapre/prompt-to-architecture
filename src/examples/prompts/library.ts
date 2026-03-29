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
