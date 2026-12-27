import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  await prisma.votingState.upsert({
    where: { id: 1 },
    update: {},
    create: { id: 1, isOpen: false },
  });
  console.log("Voting starts closed. Open it from /admin when ready.");
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(async () => prisma.$disconnect());
