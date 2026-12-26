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

const BUILD_DEPLOY_ARTICLE = `**Hosted by AWS Student Builder Groups – NBKRIST**

Ready to take your first step into cloud development? Join us for an engaging, hands-on technical workshop where we explore how to build a personal portfolio website and deploy it to the cloud using **Amazon Web Services (AWS)**.

In this workshop, you go beyond theoretical concepts and experience the complete journey of a web application — from writing your first lines of front-end code to deploying a live website accessible through the internet.

Whether you're a beginner exploring web development or a student interested in cloud technologies, this session bridges the practical connection between **front-end development, GitHub, and AWS cloud hosting**.

## What You'll Learn

1. **Introduction to Front-End Development** — Understanding HTML, CSS, and JavaScript, exploring website structure, creating a personal portfolio website, and responsive web design.
2. **Git and GitHub** — Introduction to version control, managing GitHub repositories, uploading project source code, and preparing your project for deployment.
3. **Introduction to AWS** — Understanding cloud computing, exploring Amazon Web Services, cloud hosting fundamentals, and **AWS Amplify Hosting**.
4. **Deploying Your Website on AWS** — Connecting GitHub with AWS Amplify, configuring the deployment workflow, building and deploying your portfolio, and accessing it over a public HTTPS URL.
5. **Hands-On Practical Challenge** — Build a personal portfolio website, push your source code to GitHub, connect it to AWS Amplify, and ship it live.

## What Will You Build?

A personal developer portfolio containing:
- **Home & Introduction** section
- **About Me** section
- **Technical Skills** showcase
- **Projects** showcase
- **Contact Information**

## Who Should Attend?

- Students interested in web development
- Beginners exploring AWS and cloud computing
- Aspiring full-stack developers
- Students interested in DevOps and cloud deployment
- Anyone interested in building practical technical projects

> No advanced AWS experience is required. Basic familiarity with computers and curiosity to learn are enough to get started.

## Prerequisites

- A laptop with a stable internet connection
- A GitHub account
- An AWS account for individual deployment (subject to account eligibility)
- Basic HTML & CSS knowledge is helpful but not mandatory

## What You'll Take Away

- Practical understanding of front-end development
- Experience working with GitHub repositories
- Hands-on experience with **AWS Amplify Hosting**
- Clear understanding of the end-to-end website deployment lifecycle
- A live deployed portfolio website on AWS

---

> **Come curious. Build something real. Deploy it on AWS.**
> Organized by **AWS Student Builder Groups – NBKRIST** — *Learn Together. Build Together. Innovate Together.*`;

function getProductionInitialEvents() {
  return [
    {
      id: crypto.randomUUID(),
      slug: "build-deploy-from-front-end-development-to-aws-hosting",
      title: "Build & Deploy: From Front-End Development to AWS Hosting",
      short_description:
        "Hands-on technical workshop with 206 attendees taking a personal developer portfolio from HTML/CSS & GitHub all the way to live HTTPS hosting on AWS Amplify.",
      description: BUILD_DEPLOY_ARTICLE,
      category: "workshop",
      mode: "online",
      venue: "Online Event · AWS SBG NBKRIST",
      speaker:
        "B. Manoj Kumar, N. Praveen Kumar, P. Mohan Krishna & G. Venkata Eswar Kumar",
      // Conducted past workshop: Nov 26 · 7:00 PM – 9:00 PM IST (UTC+5:30)
      start_time: "2025-11-26T13:30:00.000Z",
      end_time: "2025-11-26T15:30:00.000Z",
      meetup_url: `${GROUP_MEETUP_BASE}/events/317579385/`,
      banner_url:
        "https://res.cloudinary.com/wanqtjyl/image/upload/v1798271828/awssbg/events/tm336yvzofjzraxojxkv.jpg",
      banner_public_id: "awssbg/events/tm336yvzofjzraxojxkv",
      tags: JSON.stringify([
        "AWS Amplify",
        "HTML & CSS",
        "GitHub",
        "Cloud Hosting",
        "Web Deployment",
      ]),
      capacity: 206,
      is_featured: 1,
      is_published: 1,
    },
  ];
}

function getTestFixtureEvents() {
  return [
    {
      id: crypto.randomUUID(),
      slug: "serverless-apis-lambda-api-gateway-lab",
      title: "Serverless Builder Jam: AWS Lambda & API Gateway",
      short_description:
        "Live hands-on lab deploying production-grade serverless REST APIs with Lambda, DynamoDB, and CloudWatch tracing.",
      description:
        "Join our live campus builder jam where participants architect and deploy an end-to-end serverless backend on AWS.",
      category: "cloud-lab",
      mode: "hybrid",
      venue: "NBKRIST Innovation Lab · Block C & Live Stream",
      speaker: "B. Manoj Kumar · AWS SBG Lead",
      start_time: hoursFromNow(-1),
      end_time: hoursFromNow(3),
      meetup_url: `${GROUP_MEETUP_BASE}/events/306124801/`,
      banner_url: "",
      banner_public_id: "",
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
        "Master AWS networking from first principles with public/private subnets, security groups, ALB, and EC2 Auto Scaling.",
      category: "workshop",
      mode: "in-person",
      venue: "NBKRIST Central Auditorium",
      speaker: "G. Venkata Eswar Kumar · Technical Programs Lead",
      start_time: daysFromNow(5, 0),
      end_time: daysFromNow(5, 3),
      meetup_url: `${GROUP_MEETUP_BASE}/events/306198412/`,
      banner_url: "",
      banner_public_id: "",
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
        "Form teams of 2-4 builders and ship a real-world generative AI prototype using Amazon Bedrock and S3 Knowledge Bases.",
      category: "hackathon",
      mode: "in-person",
      venue: "NBKRIST Main Seminar Hall",
      speaker: "AWS SBG Core Mentors & Industry Guests",
      start_time: daysFromNow(14, 0),
      end_time: daysFromNow(15, 0),
      meetup_url: `${GROUP_MEETUP_BASE}/events/306245990/`,
      banner_url: "",
      banner_public_id: "",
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
        "Our kickoff study jam introduced 150+ NBKRIST students to core AWS services, IAM role assumption, and exam strategies.",
      category: "study-jam",
      mode: "online",
      venue: "Online · AWS SBG NBKRIST Virtual Room",
      speaker: "P. Mohan Krishna · Technical Lead",
      start_time: daysFromNow(-10, 0),
      end_time: daysFromNow(-10, 2),
      meetup_url: `${GROUP_MEETUP_BASE}/events/305812104/`,
      banner_url: "",
      banner_public_id: "",
      tags: JSON.stringify(["IAM", "Security", "Cloud Practitioner"]),
      capacity: 150,
      is_featured: 0,
      is_published: 1,
    },
  ];
}

export function seedInitialEvents(db, logger, { isTest = false } = {}) {
  // Auto-heal previous 2026-11-26 date if already seeded in an existing SQLite file
  if (!isTest) {
    db.prepare(`
      UPDATE events
      SET start_time = '2025-11-26T13:30:00.000Z',
          end_time = '2025-11-26T15:30:00.000Z',
          updated_at = ?
      WHERE slug = 'build-deploy-from-front-end-development-to-aws-hosting'
        AND start_time = '2026-11-26T13:30:00.000Z'
    `).run(new Date().toISOString());
  }

  const row = db.prepare("SELECT COUNT(*) AS count FROM events").get();
  if (row && row.count > 0) {
    return 0;
  }

  const nowIso = new Date().toISOString();
  const initialEvents = isTest
    ? getTestFixtureEvents()
    : getProductionInitialEvents();

  const insert = db.prepare(`
    INSERT INTO events (
      id, slug, title, short_description, description,
      category, mode, venue, speaker,
      start_time, end_time, meetup_url, banner_url, banner_public_id,
      tags, capacity, is_featured, is_published,
      created_at, updated_at
    ) VALUES (
      @id, @slug, @title, @short_description, @description,
      @category, @mode, @venue, @speaker,
      @start_time, @end_time, @meetup_url, @banner_url, @banner_public_id,
      @tags, @capacity, @is_featured, @is_published,
      @created_at, @updated_at
    )
  `);

  db.exec("BEGIN");
  try {
    for (const ev of initialEvents) {
      insert.run({ ...ev, created_at: nowIso, updated_at: nowIso });
    }
    db.exec("COMMIT");
  } catch (err) {
    db.exec("ROLLBACK");
    throw err;
  }

  logger?.info("Seeded initial events", { count: initialEvents.length });
  return initialEvents.length;
}
