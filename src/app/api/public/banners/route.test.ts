import { describe, expect, it, vi } from "vitest";

const mockBanners = [
  { _id: "1", title: "Active", imageUrl: "https://img.test/1.jpg", active: true, updatedAt: new Date() },
  { _id: "2", title: "Inactive", imageUrl: "https://img.test/2.jpg", active: false, updatedAt: new Date() },
];

vi.mock("@/domains/cms/repositories/cms-repository", () => ({
  listCmsBanners: vi.fn(() => Promise.resolve(mockBanners)),
}));

describe("GET /api/public/banners", () => {
  it("returns only active banners", async () => {
    const { GET } = await import("./route");
    const response = await GET();
    const body = await response.json();
    expect(response.status).toBe(200);
    expect(body.banners).toHaveLength(1);
    expect(body.banners[0].title).toBe("Active");
  });
});
