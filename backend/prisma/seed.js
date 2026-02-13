import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

const SERVICES = [
  "api-gateway",
  "auth-service",
  "payment-service",
  "user-service",
  "notification-service",
  "search-service",
  "analytics-service",
  "storage-service",
];
const SEVERITIES = ["SEV1", "SEV2", "SEV3", "SEV4"];
const STATUSES = ["OPEN", "MITIGATED", "RESOLVED"];
const TITLES = [
  "Database connection timeout",
  "High error rate on /checkout",
  "Memory leak in worker pool",
  "SSL certificate expiry",
  "Cache stampede",
  "Rate limit exceeded",
  "Disk space critical",
  "Third-party API down",
  "Deployment rollback required",
  "Authentication failures",
  "Slow query performance",
  "Message queue backlog",
  "CDN cache miss spike",
  "Session store unavailable",
  "Webhook delivery failures",
];

function pick(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}

function randomDate(daysBack) {
  const d = new Date();
  d.setDate(d.getDate() - Math.floor(Math.random() * daysBack));
  return d;
}

async function main() {
  const count = await prisma.incident.count();
  if (count >= 200) {
    console.log("Already seeded with", count, "incidents. Skipping.");
    return;
  }

  const toCreate = 200 - count;
  const data = Array.from({ length: toCreate }, () => ({
    title: pick(TITLES) + ` #${Math.floor(Math.random() * 9999)}`,
    service: pick(SERVICES),
    severity: pick(SEVERITIES),
    status: pick(STATUSES),
    owner: Math.random() > 0.3 ? `engineer-${Math.floor(Math.random() * 20) + 1}` : null,
    summary: Math.random() > 0.2 ? `Summary for incident at ${new Date().toISOString().slice(0, 10)}` : null,
    createdAt: randomDate(60),
  }));

  for (const row of data) {
    await prisma.incident.create({ data: row });
  }
  console.log("Seeded", toCreate, "incidents. Total:", await prisma.incident.count());
}

main()
  .then(() => prisma.$disconnect())
  .catch((e) => {
    console.error(e);
    prisma.$disconnect();
    process.exit(1);
  });
