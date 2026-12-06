import { Entity } from "../shared/Entity.ts";
import type { Id } from "../shared/Id.ts";
import { DomainError } from "../shared/DomainError.ts";

export type ContractId = Id<"Contract">;

/** Product kinds from Fowler's revenue recognition example. Recognition rules arrive in M2. */
export type ProductKind = "WordProcessor" | "Spreadsheet" | "Database";

/**
 * M1: deliberately anemic placeholder. `amountMinor` is a bigint of minor units;
 * M2 replaces it with a Money value object (and you'll first break it on purpose with `number`).
 * `signedOn` is a PlainDate: a contract is signed on a calendar day, not at an instant (ADR 0004).
 */
export class Contract extends Entity<ContractId> {
  readonly product: ProductKind;
  readonly amountMinor: bigint;
  readonly signedOn: Temporal.PlainDate;

  private constructor(id: ContractId, product: ProductKind, amountMinor: bigint, signedOn: Temporal.PlainDate) {
    super(id);
    this.product = product;
    this.amountMinor = amountMinor;
    this.signedOn = signedOn;
  }

  static sign(id: ContractId, product: ProductKind, amountMinor: bigint, signedOn: Temporal.PlainDate): Contract {
    if (amountMinor <= 0n) throw new DomainError("Contract amount must be positive");
    return new Contract(id, product, amountMinor, signedOn);
  }
}
