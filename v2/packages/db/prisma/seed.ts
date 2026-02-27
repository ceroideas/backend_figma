import { PrismaClient } from "@prisma/client";
import { hash } from "bcryptjs";
import { randomUUID } from "crypto";
import { createLogger, generateSlug } from "@ztris/shared";

const prisma = new PrismaClient();
const log = createLogger("db:seed");

async function main() {
  log.info("Seeding database...");

  // Create admin user
  const adminPassword = await hash("admin123", 12);
  const admin = await prisma.user.upsert({
    where: { email: "miguel@anlak.es" },
    update: {},
    create: {
      id: randomUUID(),
      name: "Miguel",
      email: "miguel@anlak.es",
      password: adminPassword,
      isAdmin: true,
      isEnabled: true,
      emailVerifiedAt: new Date(),
    },
  });
  log.info(`Admin user created: ${admin.email}`);

  // Create demo project
  const projectId = randomUUID();
  const project = await prisma.project.create({
    data: {
      id: projectId,
      slug: generateSlug("Demo Financial Model", projectId),
      userId: admin.id,
      name: "Demo Financial Model",
      yearFrom: 2024,
      yearTo: 2028,
      sceneryNames: ["Base", "Optimistic", "Pessimistic"],
      defaultYear: 2024,
      defaultGrowthPercentage: 5,
    },
  });

  // Create tier-0 (root) node
  const revenue = await prisma.node.create({
    data: {
      id: randomUUID(),
      projectId: project.id,
      tier: 0,
      name: "Total Revenue",
      description: "Total Revenue",
      type: "VARIABLE",
      formula: [], // Will be updated after children are created
    },
  });

  // Create tier-1 nodes
  const productSales = await prisma.node.create({
    data: {
      id: randomUUID(),
      projectId: project.id,
      parentNodeId: revenue.id,
      tier: 1,
      name: "Product Sales",
      description: "Product Sales",
      type: "CONSTANT",
      unit: "1000",
      distributionShape: [{ name: "Normal", mean: 1000, stDev: 100 }],
    },
  });

  const serviceFees = await prisma.node.create({
    data: {
      id: randomUUID(),
      projectId: project.id,
      parentNodeId: revenue.id,
      tier: 1,
      name: "Service Fees",
      description: "Service Fees",
      type: "CONSTANT",
      unit: "500",
      distributionShape: [{ name: "Uniform", min: 400, max: 600 }],
    },
  });

  // Update root formula
  await prisma.node.update({
    where: { id: revenue.id },
    data: { formula: [productSales.id, "+", serviceFees.id] },
  });

  // Create sceneries for all nodes
  const scenarios = ["Base", "Optimistic", "Pessimistic"];
  const nodes = [revenue, productSales, serviceFees];

  for (const node of nodes) {
    for (const scenario of scenarios) {
      const years: Record<string, number> = {};
      const baseValue = node.type === "CONSTANT" ? parseFloat(node.unit ?? "0") : 0;

      for (let y = 2024; y <= 2028; y++) {
        const multiplier =
          scenario === "Optimistic" ? 1.1 : scenario === "Pessimistic" ? 0.9 : 1;
        years[String(y)] = baseValue * multiplier * (1 + (y - 2024) * 0.05);
      }

      await prisma.scenery.create({
        data: {
          id: randomUUID(),
          nodeId: node.id,
          name: scenario,
          years,
        },
      });
    }
  }

  log.info(`Demo project created: ${project.name}`);
  log.info("Seeding complete.");
}

main()
  .catch((e) => {
    log.error("Seed failed", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
