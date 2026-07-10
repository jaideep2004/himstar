"use client";

import { useEffect, useState, type FormEvent } from "react";
import EditOutlined from "@mui/icons-material/EditOutlined";

type CmsPage = {
  _id?: string;
  slug: string;
  title: string;
  content: string;
  updatedAt?: string;
};

export function AdminCmsPage() {
  const [pages, setPages] = useState<CmsPage[]>([]);
  const [selectedPage, setSelectedPage] = useState<CmsPage | null>(null);
  const [message, setMessage] = useState("");

  useEffect(() => {
    let ignore = false;
    async function load() {
      try {
        const pgRes = await fetch("/api/admin/cms/pages", { cache: "no-store" });
        if (ignore) return;
        if (pgRes.ok) { setPages((await pgRes.json()).pages ?? []); }
      } catch { if (!ignore) setPages([]); }
    }
    void load();
    return () => { ignore = true; };
  }, []);

  async function savePage(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!selectedPage?.slug) return;
    const form = new FormData(event.currentTarget);
    const res = await fetch("/api/admin/cms/pages", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        slug: selectedPage.slug,
        title: selectedPage.title,
        content: String(form.get("content") ?? ""),
      }),
    });
    const data = (await res.json()) as { ok?: boolean; error?: string };
    if (!res.ok) { setMessage(data.error ?? "Save failed."); return; }
    setMessage("Page saved.");
    try {
      const pgRes = await fetch("/api/admin/cms/pages", { cache: "no-store" });
      if (pgRes.ok) { setPages((await pgRes.json()).pages ?? []); }
    } catch { setPages([]); }
  }

  return (
    <main className="ops-page">
      <div className="page-head">
        <p className="page-head-eyebrow">Content</p>
        <h1>CMS</h1>
        <p className="page-head-desc">Edit static pages and manage homepage banners for the public site.</p>
      </div>

      <div style={{ display: "grid", gap: 28 }}>

        {/* Pages editor */}
        <article className="card-elevated" style={{ padding: 24 }}>
          <h2 className="section-header" style={{ margin: "0 0 16px", fontSize: 18 }}>Static Pages</h2>
          <div className="table-wrap" style={{ marginBottom: 20 }}>
            <table className="table-inner">
              <thead><tr><th>Page</th><th>Updated</th><th>Edit</th></tr></thead>
              <tbody>
                {pages.length === 0 ? <tr><td colSpan={3} style={{ textAlign: "center", padding: 24, color: "var(--text-secondary)" }}>No pages found.</td></tr> : null}
                {pages.map((page) => (
                  <tr key={page._id ?? page.slug}>
                    <td>
                      <strong>{page.title}</strong>
                      <div style={{ fontSize: 12, color: "var(--text-muted)" }}>/{page.slug}</div>
                    </td>
                    <td style={{ fontSize: 13, color: "var(--text-secondary)" }}>{page.updatedAt ? new Date(page.updatedAt).toLocaleDateString() : "-"}</td>
                    <td>
                      <button className="btn-compact btn-compact-neutral" type="button" onClick={() => setSelectedPage(page)} style={{ fontSize: 12 }}>
                        <EditOutlined style={{ fontSize: 14 }} /> Edit
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {selectedPage ? (
            <form onSubmit={savePage}>
              <h3 style={{ fontSize: 15, margin: "0 0 8px" }}>Editing: {selectedPage.title}</h3>
              <textarea name="content" defaultValue={selectedPage.content} className="input-field" style={{ minHeight: 200, resize: "vertical", width: "100%", fontFamily: "monospace", fontSize: 13 }} />
              <div style={{ display: "flex", alignItems: "center", gap: 12, marginTop: 12 }}>
                <button className="btn-compact btn-compact-primary" type="submit">Save</button>
                <button className="btn-compact btn-compact-neutral" type="button" onClick={() => setSelectedPage(null)}>Cancel</button>
                {message ? <span style={{ fontSize: 13, color: "var(--text-secondary)" }}>{message}</span> : null}
              </div>
            </form>
          ) : null}
        </article>
      </div>
    </main>
  );
}
