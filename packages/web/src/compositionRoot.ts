import { ContractService } from "@ledgerly/app";
import { InMemoryContractRepository, RandomIdGenerator, SystemClock } from "@ledgerly/infra";

/**
 * Composition root: the ONLY place that knows concrete infra classes.
 * Becomes the Plugin/Registry switch in M10 (e.g. PAYMENTS=fake|stripe).
 */
export function buildServices() {
  return {
    contracts: new ContractService(new InMemoryContractRepository(), new RandomIdGenerator(), new SystemClock()),
  };
}
export type Services = ReturnType<typeof buildServices>;
