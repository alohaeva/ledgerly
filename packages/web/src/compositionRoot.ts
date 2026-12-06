import { ContractService } from "@ledgerly/app";
import { InMemoryContractRepository, RandomIdGenerator, SystemClock } from "@ledgerly/infra";

/**
 * Composition root: the ONLY place that knows concrete infra classes.
 * Becomes the Plugin/Registry switch in M10 (e.g. PAYMENTS=fake|stripe).
 */
export function buildServices(env: NodeJS.ProcessEnv = process.env) {
  const clock = new SystemClock(env.BUSINESS_TZ ?? "UTC");
  return {
    contracts: new ContractService({
      contracts: new InMemoryContractRepository(),
      ids: new RandomIdGenerator(),
      clock,
    }),
  };
}
export type Services = ReturnType<typeof buildServices>;
