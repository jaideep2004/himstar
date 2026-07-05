import { describe, expect, it } from "vitest";
import { cmsPageSchema } from "./schemas";

describe("cms schemas", () => {
  it("defaults page status to draft", () => {
    expect(
      cmsPageSchema.parse({
        slug: "terms",
        title: "Terms",
        body: "Terms body",
      }).status,
    ).toBe("draft");
  });
});

