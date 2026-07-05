export class DomainError extends Error {
  constructor(
    message: string,
    public readonly status = 400,
  ) {
    super(message);
  }
}

export function assertDomain(
  condition: unknown,
  message: string,
  status = 400,
): asserts condition {
  if (!condition) {
    throw new DomainError(message, status);
  }
}

