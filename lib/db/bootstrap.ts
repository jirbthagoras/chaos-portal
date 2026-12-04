import "server-only";
import { seedDatabase } from "./seed";

const globalForBootstrap = globalThis as unknown as {
  __dbBootstrap?: Promise<{ seeded: boolean }>;
};

export function bootstrapDb() {
  if (!globalForBootstrap.__dbBootstrap) {
    globalForBootstrap.__dbBootstrap = seedDatabase().catch((error) => {
      console.error("Database bootstrap failed", error);
      return { seeded: false };
    });
  }
  return globalForBootstrap.__dbBootstrap;
}
