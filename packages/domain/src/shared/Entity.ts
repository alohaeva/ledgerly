/**
 * Layer Supertype (PoEAA p.475) for every entity in the domain layer.
 * Holds what all entities share: an identity and identity-based equality.
 * Evolves in M4 (dirty tracking hooks for Unit of Work) and M7 (version for optimistic lock).
 */
export abstract class Entity<TId extends string> {
  readonly id: TId;

  protected constructor(id: TId) {
    this.id = id;
  }

  equals(other: Entity<TId> | null | undefined): boolean {
    if (other == null) return false;
    if (other.constructor !== this.constructor) return false;
    return other.id === this.id;
  }
}
