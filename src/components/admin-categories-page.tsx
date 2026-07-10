"use client";

import { useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import CloseOutlined from "@mui/icons-material/CloseOutlined";
import EditOutlined from "@mui/icons-material/EditOutlined";
import DeleteOutlineOutlined from "@mui/icons-material/DeleteOutlineOutlined";
import AddOutlined from "@mui/icons-material/AddOutlined";
import { ConfirmDialog } from "@/components/ui/workspace";

type CategoryRow = {
  _id: string;
  name: string;
  slug: string;
  description?: string;
  imageUrl?: string;
  status: "active" | "archived";
  sortOrder: number;
};

type EditableFields = Pick<CategoryRow, "name" | "slug" | "description" | "imageUrl" | "status" | "sortOrder">;

const defaultForm: EditableFields = {
  name: "",
  slug: "",
  description: "",
  imageUrl: "",
  status: "active",
  sortOrder: 100,
};

function slugify(text: string) {
  return text.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}

export function AdminCategoriesPage() {
  const [categories, setCategories] = useState<CategoryRow[]>([]);
  const [status, setStatus] = useState<"loading" | "idle" | "error">("loading");
  const [editTarget, setEditTarget] = useState<CategoryRow | null>(null);
  const [form, setForm] = useState<EditableFields>(defaultForm);
  const [busy, setBusy] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<CategoryRow | null>(null);
  const [showCreate, setShowCreate] = useState(false);
  const [slugTouched, setSlugTouched] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);
  const [catUploading, setCatUploading] = useState(false);

  useEffect(() => {
    let ignore = false;
    async function load() {
      setStatus("loading");
      try {
        const res = await fetch("/api/admin/contest-categories", { cache: "no-store" });
        const data = (await res.json()) as { categories?: CategoryRow[]; error?: string };
        if (ignore) return;
        if (!res.ok) { setStatus("error"); return; }
        setCategories(data.categories ?? []);
        setStatus("idle");
      } catch { if (!ignore) setStatus("error"); }
    }
    void load();
    return () => { ignore = true; };
  }, [refreshKey]);

  const totals = useMemo(() => ({
    total: categories.length,
    active: categories.filter((c) => c.status === "active").length,
  }), [categories]);

  function openEdit(cat: CategoryRow) {
    setEditTarget(cat);
    setForm({ name: cat.name, slug: cat.slug, description: cat.description ?? "", imageUrl: cat.imageUrl ?? "", status: cat.status, sortOrder: cat.sortOrder });
    setSlugTouched(false);
  }

  function openCreate() {
    setShowCreate(true);
    setForm(defaultForm);
    setSlugTouched(false);
  }

  function closePanel() {
    setEditTarget(null);
    setShowCreate(false);
  }

  async function handleSave() {
    if (!form.name.trim() || !form.slug.trim()) { toast.error("Name and slug required."); return; }
    setBusy(true);
    try {
      const res = await fetch(editTarget ? `/api/admin/contest-categories/${editTarget._id}` : "/api/admin/contest-categories", {
        method: editTarget ? "PATCH" : "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) { toast.error(data.error ?? "Save failed."); setBusy(false); return; }
      toast.success(editTarget ? "Category updated." : "Category created.");
      setBusy(false);
      closePanel();
      setRefreshKey((k) => k + 1);
    } catch { toast.error("Save failed due to network error."); setBusy(false); }
  }

  async function handleDelete() {
    if (!deleteTarget) return;
    setBusy(true);
    try {
      const res = await fetch(`/api/admin/contest-categories/${deleteTarget._id}`, { method: "DELETE" });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) { toast.error(data.error ?? "Delete failed."); setBusy(false); setDeleteTarget(null); return; }
      toast.success("Category deleted.");
      setBusy(false);
      setDeleteTarget(null);
      setRefreshKey((k) => k + 1);
    } catch { toast.error("Delete failed due to network error."); setBusy(false); setDeleteTarget(null); }
  }

  return (
    <main className="ops-page">
      <div className="page-head">
        <p className="page-head-eyebrow">Contest structure</p>
        <h1>Categories</h1>
        <p className="page-head-desc">Contest categories define the type of talent competition (Music, Dance, Cooking, etc.).</p>
      </div>

      <div className="hero-stats-row">
        <article className="hero-stat card-elevated">
          <span className="hero-stat-label">Total Categories</span>
          <strong className="hero-stat-value">{totals.total}</strong>
          <span className="hero-stat-detail">Defined categories</span>
        </article>
        <article className="hero-stat card-elevated">
          <span className="hero-stat-label">Active</span>
          <strong className="hero-stat-value" style={{ color: "var(--success)" }}>{totals.active}</strong>
          <span className="hero-stat-detail">Currently published</span>
        </article>
      </div>

      <div className="workspace-actionbar" style={{ justifyContent: "flex-end", padding: "0 0 12px", border: "none", background: "none" }}>
        <button className="form-button" style={{ minHeight: 42, fontSize: 14, gap: 8 }} onClick={openCreate}>
          <AddOutlined style={{ fontSize: 18 }} /> New Category
        </button>
      </div>

      <div className="table-wrap">
        <table className="table-inner">
          <thead>
            <tr>
              <th>Name</th>
              <th>Slug</th>
              <th>Status</th>
              <th>Sort</th>
              <th style={{ width: 100 }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {status === "loading" ? (
              Array.from({ length: 3 }).map((_, i) => (
                <tr key={i}>
                  <td><span className="skeleton-bar" style={{ width: "40%", height: 16, display: "inline-block" }} /></td>
                  <td><span className="skeleton-bar" style={{ width: "30%", height: 16, display: "inline-block" }} /></td>
                  <td><span className="skeleton-bar" style={{ width: 50, height: 22, display: "inline-block" }} /></td>
                  <td><span className="skeleton-bar" style={{ width: 30, height: 16, display: "inline-block" }} /></td>
                  <td><span className="skeleton-bar" style={{ width: 70, height: 28, display: "inline-block" }} /></td>
                </tr>
              ))
            ) : null}
            {status === "error" ? (
              <tr><td colSpan={5} style={{ textAlign: "center", padding: 24, color: "var(--text-secondary)" }}>Unable to load categories.</td></tr>
            ) : null}
            {status === "idle" && categories.length === 0 ? (
              <tr><td colSpan={5} style={{ textAlign: "center", padding: 32, color: "var(--text-secondary)" }}>No categories yet. Create one to get started.</td></tr>
            ) : null}
            {categories.map((cat, idx) => (
              <tr key={cat._id} style={{ animation: `fadeSlideIn 0.2s ease ${idx * 0.04}s both` }}>
                <td>
                  <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                    {cat.imageUrl ? (
                      <img src={cat.imageUrl} alt="" style={{ width: 36, height: 36, borderRadius: 6, objectFit: "cover" }} />
                    ) : null}
                    <div>
                      <strong>{cat.name}</strong>
                      {cat.description ? (
                        <div style={{ fontSize: 12, color: "var(--text-muted)", marginTop: 2 }}>{cat.description}</div>
                      ) : null}
                    </div>
                  </div>
                </td>
                <td style={{ fontFamily: "var(--font-mono)", fontSize: 13, color: "var(--text-secondary)" }}>{cat.slug}</td>
                <td>
                  <span className={`pill-soft ${cat.status === "active" ? "pill-soft-success" : "pill-soft-neutral"}`}>
                    {cat.status}
                  </span>
                </td>
                <td style={{ fontSize: 13, color: "var(--text-muted)" }}>{cat.sortOrder}</td>
                <td>
                  <div style={{ display: "flex", gap: 6 }}>
                    <button className="btn-compact" type="button" onClick={() => openEdit(cat)} title="Edit">
                      <EditOutlined style={{ fontSize: 16 }} />
                    </button>
                    <button className="btn-compact btn-compact-danger" type="button" onClick={() => setDeleteTarget(cat)} title="Delete">
                      <DeleteOutlineOutlined style={{ fontSize: 16 }} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {(editTarget || showCreate) ? (
        <>
          <aside className="side-panel" style={{
            position: "fixed", top: 0, right: 0, bottom: 0, width: "min(500px, 100vw)",
            zIndex: 80, overflowY: "auto", borderRadius: 0, border: "none",
            borderLeft: "1px solid var(--glass-border)",
          }}>
            <div style={{
              display: "flex", justifyContent: "space-between", alignItems: "center",
              padding: "24px 28px", borderBottom: "1px solid var(--glass-border)",
            }}>
              <div>
                <p style={{ margin: 0, fontSize: 11, fontWeight: 800, textTransform: "uppercase", letterSpacing: "0.06em", color: "var(--text-muted)" }}>
                  {editTarget ? "Edit category" : "New category"}
                </p>
                <h2 style={{ margin: "4px 0 0", fontSize: 22, fontWeight: 950, letterSpacing: "-0.01em" }}>
                  {editTarget ? editTarget.name : "Create Category"}
                </h2>
              </div>
              <button className="icon-button" type="button" onClick={closePanel} aria-label="Close" style={{ flex: "0 0 40px", height: 40 }}>
                <CloseOutlined />
              </button>
            </div>

            <div style={{ padding: "28px 28px 24px", display: "grid", gap: 20 }}>
              <div className="input-field">
                <label>Name</label>
                <input className="input-control" value={form.name} onChange={(e) => {
                  setForm((prev) => ({ ...prev, name: e.target.value }));
                  if (!slugTouched) setForm((prev) => ({ ...prev, slug: slugify(e.target.value) }));
                }} placeholder="e.g. Music" />
              </div>
              <div className="input-field">
                <label>Slug</label>
                <input className="input-control" value={form.slug} onChange={(e) => { setSlugTouched(true); setForm((prev) => ({ ...prev, slug: e.target.value })); }} placeholder="e.g. music" style={{ fontFamily: "var(--font-mono)" }} />
              </div>
              <div className="input-field">
                <label>Image</label>
                <input type="file" accept="image/jpeg,image/png,image/webp" className="input-control" disabled={catUploading} style={{ padding: 10, minHeight: 44 }} onChange={async (e) => {
                  const f = e.target.files?.[0]; if (!f) return;
                  setCatUploading(true);
                  try {
                    const fd = new FormData(); fd.set("file", f);
                    const r = await fetch("/api/uploads/category-image", { method: "POST", body: fd });
                    const data = (await r.json()) as { url?: string; error?: string };
                    if (!r.ok || !data.url) { toast.error(data.error ?? "Upload failed"); setCatUploading(false); return; }
                    setForm((prev) => ({ ...prev, imageUrl: data.url }));
                    toast.success("Image uploaded");
                  } catch { toast.error("Image upload failed"); }
                  setCatUploading(false);
                }} />
                {form.imageUrl ? (
                  <div style={{ marginTop: 8, borderRadius: 10, overflow: "hidden", border: "1px solid var(--glass-border)", width: 80, height: 80, background: "var(--surface-2)" }}>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={form.imageUrl} alt="preview" style={{ width: 80, height: 80, objectFit: "cover" }} onError={(e) => { (e.target as HTMLImageElement).style.display = "none"; }} />
                  </div>
                ) : null}
              </div>
              <div className="input-field">
                <label>Description</label>
                <textarea className="input-control" value={form.description ?? ""} onChange={(e) => setForm((prev) => ({ ...prev, description: e.target.value }))} placeholder="Optional description" rows={3} />
              </div>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
                <div className="input-field">
                  <label>Status</label>
                  <select className="input-control" value={form.status} onChange={(e) => setForm((prev) => ({ ...prev, status: e.target.value as "active" | "archived" }))}>
                    <option value="active">Active</option>
                    <option value="archived">Archived</option>
                  </select>
                </div>
                <div className="input-field">
                  <label>Sort Order</label>
                  <input className="input-control" type="number" value={form.sortOrder} onChange={(e) => setForm((prev) => ({ ...prev, sortOrder: Number(e.target.value) }))} min={0} />
                </div>
              </div>
            </div>

            <div style={{ padding: "16px 28px 28px", display: "flex", gap: 10, justifyContent: "flex-end", borderTop: "1px solid var(--glass-border)" }}>
              <button className="ghost-link" type="button" onClick={closePanel} style={{ minHeight: 42, fontSize: 14 }}>Cancel</button>
              <button className="form-button" type="button" onClick={handleSave} disabled={busy} style={{ minHeight: 42, fontSize: 14, padding: "0 28px" }}>
                {busy ? "Saving..." : editTarget ? "Update Category" : "Create Category"}
              </button>
            </div>
          </aside>
          <div style={{ position: "fixed", inset: 0, zIndex: 75, background: "rgba(0,0,0,0.5)", backdropFilter: "blur(4px)" }} onClick={closePanel} />
        </>
      ) : null}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Category?"
        description={`Permanently remove "${deleteTarget?.name}"? Contests using this category will not be affected.`}
        confirmLabel="Delete"
        tone="danger"
        onCancel={() => setDeleteTarget(null)}
        onConfirm={() => { void handleDelete(); }}
      />
    </main>
  );
}
