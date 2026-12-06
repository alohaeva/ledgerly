/** Branded string ids: a ContractId can't be passed where a CustomerId is expected. */
export type Id<Brand extends string> = string & { readonly __brand: Brand };

/** Separated Interface: domain says "I need ids", infra decides how (UUIDv4 now, UUIDv7 in M5). */
export interface IdGenerator {
  next<Brand extends string>(): Id<Brand>;
}
