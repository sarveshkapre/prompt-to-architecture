import type { ComponentType, SVGProps } from "react";
import Image from "next/image";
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

type IconDefinition =
  | {
      kind: "component";
      component: IconComponent;
    }
  | {
      kind: "asset";
      src: string;
    };

function asset(src: string): IconDefinition {
  return { kind: "asset", src };
}

function component(componentRef: IconComponent): IconDefinition {
  return { kind: "component", component: componentRef };
}

const iconRegistry: Record<string, IconDefinition> = {
  user: component(UserRound),
  browser: component(Globe),
  mobile: component(Blocks),
  server: component(Server),
  database: component(Database),
  cache: component(Workflow),
  queue: component(Waypoints),
  storage: component(HardDrive),
  gateway: component(Cloud),
  firewall: component(Shield),
  observability: component(Activity),
  openai: asset("/icons/vendors/openai.svg"),
  stripe: asset("/icons/vendors/stripe.svg"),
  datadog: asset("/icons/vendors/datadog.svg"),
  cloudflare: asset("/icons/vendors/cloudflare.svg"),
  vercel: asset("/icons/vendors/vercel.svg"),
  kubernetes: asset("/icons/vendors/kubernetes.svg"),
  kafka: component(Bot),
  postgres: asset("/icons/vendors/postgresql.svg"),
  redis: asset("/icons/vendors/redis.svg"),
  slack: asset("/icons/vendors/slack.svg"),
  salesforce: asset("/icons/vendors/salesforce.png"),
  jira: asset("/icons/vendors/jira.svg"),
  github: asset("/icons/vendors/github.svg"),
  "google-drive": asset("/icons/vendors/google-drive.png"),
  "google-calendar": asset("/icons/vendors/google-calendar.png"),
  gmail: asset("/icons/vendors/gmail.png"),
  notion: asset("/icons/vendors/notion.png"),
  whatsapp: asset("/icons/vendors/whatsapp.svg"),
  vpc: component(Layers3),
  "aws.vpc": asset("/icons/aws/vpc.svg"),
  "trust-boundary": component(Braces),
  "aws.alb": asset("/icons/aws/alb.svg"),
  "aws.api-gateway": asset("/icons/aws/api-gateway.svg"),
  "aws.cloudtrail": asset("/icons/aws/cloudtrail.svg"),
  "aws.cloudwatch": asset("/icons/aws/cloudwatch.svg"),
  "aws.eks": asset("/icons/aws/eks.svg"),
  "aws.eventbridge": asset("/icons/aws/eventbridge.svg"),
  "aws.kms": asset("/icons/aws/kms.svg"),
  "aws.lambda": asset("/icons/aws/lambda.svg"),
  "aws.nat-gateway": asset("/icons/aws/nat-gateway.svg"),
  "aws.private-subnet": asset("/icons/aws/private-subnet.svg"),
  "aws.public-subnet": asset("/icons/aws/public-subnet.svg"),
  "aws.rds": asset("/icons/aws/rds.svg"),
  "aws.rds.postgres": asset("/icons/aws/rds.svg"),
  "aws.s3": asset("/icons/aws/s3.svg"),
  "aws.secrets-manager": asset("/icons/aws/secrets-manager.svg"),
  "aws.shield": asset("/icons/aws/shield.svg"),
  "aws.sqs": asset("/icons/aws/sqs.svg"),
  "aws.waf": asset("/icons/aws/waf.svg"),
  azure: component(Cloud),
  gcp: component(Cloud),
  "paloalto.firewall": asset("/icons/vendors/paloaltonetworks.svg"),
  "external-api": component(Bot),
};

export function ArchitectureIcon({
  iconKey,
  className,
}: {
  iconKey?: string;
  className?: string;
}) {
  const icon = (iconKey && iconRegistry[iconKey]) || component(Server);

  if (icon.kind === "asset") {
    return (
      <Image
        src={icon.src}
        alt=""
        aria-hidden="true"
        width={20}
        height={20}
        unoptimized
        className={cn("h-5 w-5 shrink-0 object-contain", className)}
      />
    );
  }

  const Icon = icon.component;
  return <Icon className={cn("h-5 w-5 shrink-0", className)} />;
}
