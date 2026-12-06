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

/**
 * Seed of the Service Layer (PoEAA p.133). In M2 this becomes the single entry point
 * shared by REST, CLI and the queue worker; transactions get wrapped here in M4.
 */
export class ContractService {
  constructor(
    private readonly contracts: ContractRepository,
    private readonly ids: IdGenerator,
    private readonly clock: Clock,
  ) {}

  async sign(cmd: SignContractCommand): Promise<ContractId> {
    const contract = Contract.sign(this.ids.next<"Contract">(), cmd.product, cmd.amountMinor, this.clock.now());
    await this.contracts.save(contract);
    return contract.id;
  }

  get(id: ContractId): Promise<Contract | null> {
    return this.contracts.findById(id);
  }
}
