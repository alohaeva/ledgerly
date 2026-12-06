import type { Contract, ContractId } from "./Contract.js";

/**
 * Separated Interface for the Repository pattern (PoEAA p.322).
 * Lives in domain so domain/app never import infra. Implementations:
 *   M1 InMemoryContractRepository -> M3 Kysely Data Mapper -> M4 MikroORM (comparison).
 */
export interface ContractRepository {
  findById(id: ContractId): Promise<Contract | null>;
  save(contract: Contract): Promise<void>;
}
