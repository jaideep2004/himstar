import { ZodError } from "zod";
import { DomainError } from "./errors";

export function jsonOk<T>(data: T, init?: ResponseInit) {
  return Response.json(data, init);
}

export function jsonError(error: unknown) {
  if (error instanceof ZodError) {
    return Response.json(
      {
        error: error.issues[0]?.message ?? "Invalid request.",
        issues: error.issues,
      },
      { status: 400 },
    );
  }

  if (error instanceof DomainError) {
    return Response.json({ error: error.message }, { status: error.status });
  }

  if (error instanceof Error) {
    return Response.json({ error: error.message }, { status: 500 });
  }

  return Response.json({ error: "Unknown error." }, { status: 500 });
}
