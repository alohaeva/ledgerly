import {
  Contract,
  type Clock,
  type ContractId,
  type ContractRepository,
  type IdGenerator,
  type ProductKind,
} from "@ledgerly/domain";

export interface SignContractCommand {
  product: ProductKind;
  amountMinor: bigint;
}

export interface ContractServiceDeps {
  contracts: ContractRepository;
  ids: IdGenerator;
  clock: Clock;
}

/**
 * Seed of the Service Layer (PoEAA p.133). In M2 this becomes the single entry point
 * shared by REST, CLI and the queue worker; transactions get wrapped here in M4.
 * Deps arrive as one object: erasable TS has no parameter properties, and named deps read better.
 */
export class ContractService {
  readonly #deps: ContractServiceDeps;

  constructor(deps: ContractServiceDeps) {
    this.#deps = deps;
  }

  async sign(cmd: SignContractCommand): Promise<ContractId> {
    const { contracts, ids, clock } = this.#deps;
    const contract = Contract.sign(ids.next<"Contract">(), cmd.product, cmd.amountMinor, clock.today());
    await contracts.save(contract);
    return contract.id;
  }

  get(id: ContractId): Promise<Contract | null> {
    return this.#deps.contracts.findById(id);
  }
}
