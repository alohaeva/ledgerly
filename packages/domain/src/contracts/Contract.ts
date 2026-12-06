import { Entity } from "../shared/Entity.js";
import type { Id } from "../shared/Id.js";
import { DomainError } from "../shared/DomainError.js";

export type ContractId = Id<"Contract">;

/** Product kinds from Fowler's revenue recognition example. Recognition rules arrive in M2. */
export type ProductKind = "WordProcessor" | "Spreadsheet" | "Database";

/**
 * M1: deliberately anemic placeholder. `amountMinor` is a bigint of minor units;
 * M2 replaces it with a Money value object (and you'll first break it on purpose with `number`).
 */
export class Contract extends Entity<ContractId> {
  private constructor(
    id: ContractId,
    public readonly product: ProductKind,
    public readonly amountMinor: bigint,
    public readonly signedOn: Date,
  ) {
    super(id);
  }

  static sign(id: ContractId, product: ProductKind, amountMinor: bigint, signedOn: Date): Contract {
    if (amountMinor <= 0n) throw new DomainError("Contract amount must be positive");
    return new Contract(id, product, amountMinor, signedOn);
  }
}
