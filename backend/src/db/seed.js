import crypto from "node:crypto";

const GROUP_MEETUP_BASE =
  "https://www.meetup.com/aws-sbg-at-nbkr-institute-of-science-and-technology";

function hoursFromNow(hours) {
  return new Date(Date.now() + hours * 3600 * 1000).toISOString();
}

function daysFromNow(days, hourOffset = 0) {
  return new Date(
    Date.now() + (days * 24 + hourOffset) * 3600 * 1000
  ).toISOString();
}

export function seedInitialEvents(db, logger) {
  const row = db.prepare("SELECT COUNT(*) AS count FROM events").get();
  if (row && row.count > 0) {
    return 0;
  }

  const nowIso = new Date().toISOString();
  const demoEvents = [
    {
      id: crypto.randomUUID(),
      slug: "serverless-apis-lambda-api-gateway-lab",
      title: "Serverless Builder Jam: AWS Lambda & API Gateway",
      short_description:
        "Live hands-on lab deploying production-grade serverless REST APIs with Lambda, DynamoDB, and CloudWatch tracing.",
      description:
        "Join our live campus builder jam where participants architect and deploy an end-to-end serverless backend on AWS. We cover IAM least-privilege roles, Lambda cold-start optimization, DynamoDB single-table design, and automated API testing. Bring your laptop and AWS Free Tier account.",
      category: "cloud-lab",
      mode: "hybrid",
      venue: "NBKRIST Innovation Lab · Block C & Live Stream",
      speaker: "B. Manoj Kumar · AWS SBG Lead",
      start_time: hoursFromNow(-1),
      end_time: hoursFromNow(3),
      meetup_url: `${GROUP_MEETUP_BASE}/events/306124801/`,
      banner_url: "",
      tags: JSON.stringify(["Lambda", "API Gateway", "DynamoDB", "Serverless"]),
      capacity: 120,
      is_featured: 1,
      is_published: 1,
    },
    {
      id: crypto.randomUUID(),
      slug: "architecting-resilient-vpcs-ec2-autoscaling",
      title: "Architecting Resilient VPCs & EC2 Auto Scaling",
      short_description:
        "Deep-dive workshop on multi-AZ networking, NAT gateways, Application Load Balancers, and zero-downtime deployments.",
      description:
        "Master AWS networking from first principles. In this structured workshop, we design a three-tier VPC with public/private subnets, configure security groups and NACLs, attach an Application Load Balancer, and simulate an AZ failover using EC2 Auto Scaling groups.",
      category: "workshop",
      mode: "in-person",
      venue: "NBKRIST Central Auditorium",
      speaker: "G. Venkata Eswar Kumar · Technical Programs Lead",
      start_time: daysFromNow(5, 0),
      end_time: daysFromNow(5, 3),
      meetup_url: `${GROUP_MEETUP_BASE}/events/306198412/`,
      banner_url: "",
      tags: JSON.stringify(["VPC", "EC2", "ALB", "Networking"]),
      capacity: 180,
      is_featured: 1,
      is_published: 1,
    },
    {
      id: crypto.randomUUID(),
      slug: "nbkrist-genai-on-amazon-bedrock-hackathon",
      title: "NBKRIST Cloud Sprint: GenAI on Amazon Bedrock",
      short_description:
        "24-hour student build sprint crafting RAG assistants, agentic workflows, and cost-aware AI apps on Amazon Bedrock.",
      description:
        "Form teams of 2-4 builders and ship a real-world generative AI prototype using Amazon Bedrock, S3 Knowledge Bases, and Step Functions. Mentors will guide architecture reviews, prompt guardrails, and live demo pitches.",
      category: "hackathon",
      mode: "in-person",
      venue: "NBKRIST Main Seminar Hall",
      speaker: "AWS SBG Core Mentors & Industry Guests",
      start_time: daysFromNow(14, 0),
      end_time: daysFromNow(15, 0),
      meetup_url: `${GROUP_MEETUP_BASE}/events/306245990/`,
      banner_url: "",
      tags: JSON.stringify(["Bedrock", "GenAI", "S3", "Hackathon"]),
      capacity: 200,
      is_featured: 0,
      is_published: 1,
    },
    {
      id: crypto.randomUUID(),
      slug: "aws-cloud-practitioner-iam-security-study-jam",
      title: "AWS Cloud Foundations & IAM Security Study Jam",
      short_description:
        "Interactive peer study session covering AWS shared responsibility, IAM policies, S3 bucket security, and certification prep.",
      description:
        "Our kickoff study jam introduced 150+ NBKRIST students to core AWS services, IAM role assumption, billing alarms, and practical exam strategies for the AWS Certified Cloud Practitioner.",
      category: "study-jam",
      mode: "online",
      venue: "Online · AWS SBG NBKRIST Virtual Room",
      speaker: "P. Mohan Krishna · Technical Lead",
      start_time: daysFromNow(-10, 0),
      end_time: daysFromNow(-10, 2),
      meetup_url: `${GROUP_MEETUP_BASE}/events/305812104/`,
      banner_url: "",
      tags: JSON.stringify(["IAM", "Security", "Cloud Practitioner"]),
      capacity: 150,
      is_featured: 0,
      is_published: 1,
    },
  ];

  const insert = db.prepare(`
    INSERT INTO events (
      id, slug, title, short_description, description,
      category, mode, venue, speaker,
      start_time, end_time, meetup_url, banner_url,
      tags, capacity, is_featured, is_published,
      created_at, updated_at
    ) VALUES (
      @id, @slug, @title, @short_description, @description,
      @category, @mode, @venue, @speaker,
      @start_time, @end_time, @meetup_url, @banner_url,
      @tags, @capacity, @is_featured, @is_published,
      @created_at, @updated_at
    )
  `);

  db.exec("BEGIN");
  try {
    for (const ev of demoEvents) {
      insert.run({ ...ev, created_at: nowIso, updated_at: nowIso });
    }
    db.exec("COMMIT");
  } catch (err) {
    db.exec("ROLLBACK");
    throw err;
  }

  logger?.info("Seeded initial demo events", { count: demoEvents.length });
  return demoEvents.length;
}
