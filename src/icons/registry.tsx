import type { ComponentType, SVGProps } from "react";
import {
  Activity,
  Blocks,
  Bot,
  Braces,
  Cloud,
  Database,
  Globe,
  HardDrive,
  Layers3,
  Server,
  Shield,
  UserRound,
  Waypoints,
  Workflow,
} from "lucide-react";

import { cn } from "@/lib/utils";

type IconComponent = ComponentType<SVGProps<SVGSVGElement>>;

function vendorGlyph(
  color: string,
  label: string,
  shape: "round" | "square" | "pill" = "round",
): IconComponent {
  return function VendorGlyph(props) {
    return (
      <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" {...props}>
        {shape === "round" && <circle cx="12" cy="12" r="9" fill={color} opacity="0.18" />}
        {shape === "square" && (
          <rect x="3" y="3" width="18" height="18" rx="5" fill={color} opacity="0.18" />
        )}
        {shape === "pill" && (
          <rect x="2.5" y="6" width="19" height="12" rx="6" fill={color} opacity="0.18" />
        )}
        <path
          d="M12 4.5C7.857 4.5 4.5 7.857 4.5 12S7.857 19.5 12 19.5 19.5 16.143 19.5 12 16.143 4.5 12 4.5Z"
          stroke={color}
          strokeWidth="1.5"
        />
        <text
          x="12"
          y="14"
          textAnchor="middle"
          fontSize="6.2"
          fontWeight="700"
          fill={color}
          fontFamily="var(--font-sans)"
        >
          {label}
        </text>
      </svg>
    );
  };
}

const OpenAIGlyph: IconComponent = (props) => (
  <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" {...props}>
    <circle cx="12" cy="12" r="9" fill="#10a37f" opacity="0.16" />
    <path
      d="M12 5.2 15.6 7.3 15.6 11.5 12 13.6 8.4 11.5 8.4 7.3 12 5.2Z"
      stroke="#10a37f"
      strokeWidth="1.4"
      strokeLinejoin="round"
    />
    <path
      d="M15.6 7.3 18 11.5 15.6 15.7 12 15.7"
      stroke="#10a37f"
      strokeWidth="1.4"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M8.4 11.5 6 15.7 8.4 19 12 19"
      stroke="#10a37f"
      strokeWidth="1.4"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

const StripeGlyph = vendorGlyph("#635bff", "S", "pill");
const DatadogGlyph = vendorGlyph("#6d28d9", "DD", "round");
const CloudflareGlyph = vendorGlyph("#f97316", "CF", "pill");
const AwsAlbGlyph = vendorGlyph("#f59e0b", "ALB", "square");
const AwsEksGlyph = vendorGlyph("#f59e0b", "EKS", "square");
const AwsRdsPostgresGlyph = vendorGlyph("#f59e0b", "RDS", "square");
const AwsS3Glyph = vendorGlyph("#f59e0b", "S3", "square");
const PaloAltoGlyph = vendorGlyph("#ef4444", "PA", "square");
const AzureGlyph = vendorGlyph("#0284c7", "AZ", "square");
const GcpGlyph = vendorGlyph("#ea4335", "GCP", "square");
const KubernetesGlyph = vendorGlyph("#2563eb", "K8s", "round");
const KafkaGlyph = vendorGlyph("#111827", "K", "round");
const PostgresGlyph = vendorGlyph("#0f4c81", "PG", "round");
const RedisGlyph = vendorGlyph("#dc2626", "R", "round");

const iconRegistry: Record<string, IconComponent> = {
  user: UserRound,
  browser: Globe,
  mobile: Blocks,
  server: Server,
  database: Database,
  cache: Workflow,
  queue: Waypoints,
  storage: HardDrive,
  gateway: Cloud,
  firewall: Shield,
  observability: Activity,
  openai: OpenAIGlyph,
  stripe: StripeGlyph,
  datadog: DatadogGlyph,
  cloudflare: CloudflareGlyph,
  kubernetes: KubernetesGlyph,
  kafka: KafkaGlyph,
  postgres: PostgresGlyph,
  redis: RedisGlyph,
  vpc: Layers3,
  "trust-boundary": Braces,
  "aws.alb": AwsAlbGlyph,
  "aws.eks": AwsEksGlyph,
  "aws.rds.postgres": AwsRdsPostgresGlyph,
  "aws.s3": AwsS3Glyph,
  azure: AzureGlyph,
  gcp: GcpGlyph,
  "paloalto.firewall": PaloAltoGlyph,
  "external-api": Bot,
};

export function ArchitectureIcon({
  iconKey,
  className,
}: {
  iconKey?: string;
  className?: string;
}) {
  const Icon = (iconKey && iconRegistry[iconKey]) || Server;
  return <Icon className={cn("h-5 w-5", className)} />;
}
