/** Separated Interface (PoEAA p.476). Declared here, implemented in @ledgerly/infra. */
export interface Clock {
  now(): Date;
}
