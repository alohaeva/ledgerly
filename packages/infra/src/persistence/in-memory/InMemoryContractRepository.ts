import type { Contract, ContractId, ContractRepository } from "@ledgerly/domain";

/** M1 stand-in. Kept forever: domain/app tests keep using it after Postgres arrives in M3. */
export class InMemoryContractRepository implements ContractRepository {
  private readonly rows = new Map<ContractId, Contract>();
  async findById(id: ContractId) { return this.rows.get(id) ?? null; }
  async save(contract: Contract) { this.rows.set(contract.id, contract); }
}
