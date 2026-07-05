"use client";

/* eslint-disable @next/next/no-img-element */
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState, type ChangeEvent, type CSSProperties, type FormEvent } from "react";
import { toast } from "sonner";

type ContestForm = {
  title: string;
  slug: string;
  description: string;
  category: string;
  entryFee: number;
  prizePool: number;
  ageMin: string;
  ageMax: string;
  slotsLimit: string;
  defaultVoteWeight: number;
  defaultJudgeWeight: number;
  defaultHimstarVoteWeight: number;
  judgeEnabled: boolean;
  judgeIds: string;
  registrationStart: string;
  registrationEnd: string;
  contestStart: string;
  contestEnd: string;
  rules: string;
  terms: string;
  bannerUrl: string;
  heroImageUrl: string;
};

type RoundDraft = {
  clientId: string;
  roundNumber: number;
  title: string;
  startAt: string;
  endAt: string;
  voteWeight: number;
  judgeWeight: number;
  himstarVoteWeight: number;
  eliminationType: "top_n" | "percentage" | "manual";
  eliminationValue: string;
};

type ContestResponse = Partial<ContestForm> & {
  _id?: string;
  state?: string;
  ageMin?: number;
  ageMax?: number;
  slotsLimit?: number;
  judgeIds?: string[];
  rules?: string[];
  defaultHimstarVoteWeight?: number;
};

type RoundResponse = {
  _id?: string;
  roundNumber: number;
  title: string;
  state: string;
  startAt: string;
  endAt: string;
  voteWeight: number;
  judgeWeight: number;
  himstarVoteWeight?: number;
  eliminationRule?: { type: "top_n" | "percentage" | "manual"; value?: number };
};

type ContestCategory = {
  _id?: string;
  name: string;
  slug: string;
  imageUrl?: string;
};

const steps = ["Contest Setup", "Timeline", "Rounds & Scoring", "Judges", "Rewards", "Review"] as const;

function slugify(value: string) {
  return value.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 80);
}

function dateValue(daysFromNow: number) {
  const date = new Date();
  date.setDate(date.getDate() + daysFromNow);
  return date.toISOString().slice(0, 16);
}

function toInputDate(value?: string | Date) {
  if (!value) return "";
  return new Date(value).toISOString().slice(0, 16);
}

function newRound(index: number, contestStart = dateValue(8), contestEnd = dateValue(30)): RoundDraft {
  return {
    clientId: `round-${Date.now()}-${Math.random().toString(16).slice(2)}`,
    roundNumber: index,
    title: `Round ${index}`,
    startAt: contestStart,
    endAt: contestEnd,
    voteWeight: 70,
    judgeWeight: 20,
    himstarVoteWeight: 10,
    eliminationType: "top_n",
    eliminationValue: "",
  };
}

const initialForm: ContestForm = {
  title: "",
  slug: "",
  description: "",
  category: "video",
  entryFee: 499,
  prizePool: 250000,
  ageMin: "",
  ageMax: "",
  slotsLimit: "",
  defaultVoteWeight: 70,
  defaultJudgeWeight: 20,
  defaultHimstarVoteWeight: 10,
  judgeEnabled: true,
  judgeIds: "",
  registrationStart: dateValue(1),
  registrationEnd: dateValue(7),
  contestStart: dateValue(8),
  contestEnd: dateValue(30),
  rules: "Original work only\nRespect copyright and community rules\nAdmin decision is final",
  terms: "",
  bannerUrl: "",
  heroImageUrl: "",
};

export function ContestEditorPage({ contestId }: { contestId?: string }) {
  const router = useRouter();
  const [step, setStep] = useState(0);
  const [form, setForm] = useState<ContestForm>(initialForm);
  const [rounds, setRounds] = useState<RoundDraft[]>([newRound(1)]);
  const [existingRounds, setExistingRounds] = useState<RoundResponse[]>([]);
  const [rewardRules, setRewardRules] = useState<Array<{ _id?: string; title: string; rankFrom: number; rankTo: number; amount: number; rewardType: string; status: string; itemName?: string; goodieImageUrl?: string }>>([]);
  const [pendingRewards, setPendingRewards] = useState<Array<{ _id?: string; title: string; rankFrom: number; rankTo: number; amount: number; rewardType: string; status?: string; itemName?: string; goodieImageUrl?: string }>>([]);
  const [categories, setCategories] = useState<ContestCategory[]>([]);
  const [judges, setJudges] = useState<Array<{ id: string; name: string; email: string }>>([]);
  const [slugTouched, setSlugTouched] = useState(Boolean(contestId));
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle");
  const [message, setMessage] = useState("");
  const [showCategoryModal, setShowCategoryModal] = useState(false);
  const [newCatName, setNewCatName] = useState("");
  const [newCatSlug, setNewCatSlug] = useState("");
  const [newCatDesc, setNewCatDesc] = useState("");
  const [newCatImage, setNewCatImage] = useState("");
  const [catUploading, setCatUploading] = useState(false);

  const isEdit = Boolean(contestId);
  const totalWeight = form.defaultVoteWeight + form.defaultJudgeWeight + form.defaultHimstarVoteWeight;

  useEffect(() => {
    let ignore = false;
    async function loadCategories() {
      const response = await fetch("/api/contest-categories", { cache: "no-store" });
      const data = (await response.json()) as { categories?: ContestCategory[] };
      if (!ignore && response.ok) setCategories(data.categories ?? []);
    }
    async function loadJudges() {
      const response = await fetch("/api/admin/users?role=judge", { cache: "no-store" });
      const data = (await response.json()) as { users?: Array<{ id: string; name: string; email: string }> };
      if (!ignore && response.ok) setJudges(data.users ?? []);
    }
    void loadCategories();
    void loadJudges();
    return () => { ignore = true; };
  }, []);

  useEffect(() => {
    if (!isEdit && categories.length > 0 && !categories.some((category) => category.slug === form.category)) {
      updateField("category", categories[0].slug);
    }
  }, [categories, form.category, isEdit]);

  useEffect(() => {
    if (!contestId) return;
    let ignore = false;
    async function loadContest() {
      setStatus("loading");
      const [contestResponse, roundsResponse] = await Promise.all([
        fetch(`/api/admin/contests/${contestId}`, { cache: "no-store" }),
        fetch(`/api/admin/contests/${contestId}/rounds`, { cache: "no-store" }),
      ]);
      const contestData = (await contestResponse.json()) as { contest?: ContestResponse | null; error?: string };
      const roundsData = (await roundsResponse.json()) as { rounds?: RoundResponse[] };
      if (ignore) return;
      if (!contestResponse.ok || !contestData.contest) {
        setStatus("error"); setMessage(contestData.error ?? "Unable to load contest."); return;
      }
      const c = contestData.contest;
      setForm((current) => {
        const patch: ContestForm = { ...current };
        patch.title = c.title ?? "";
        patch.slug = c.slug ?? "";
        patch.description = c.description ?? "";
        patch.category = c.category ?? "video";
        patch.entryFee = Number(c.entryFee ?? 0);
        patch.prizePool = Number(c.prizePool ?? 0);
        patch.ageMin = c.ageMin ? String(c.ageMin) : "";
        patch.ageMax = c.ageMax ? String(c.ageMax) : "";
        patch.slotsLimit = c.slotsLimit ? String(c.slotsLimit) : "";
        patch.defaultVoteWeight = Number(c.defaultVoteWeight ?? 70);
        patch.defaultJudgeWeight = Number(c.defaultJudgeWeight ?? 20);
        patch.defaultHimstarVoteWeight = Number(c.defaultHimstarVoteWeight ?? 10);
        patch.judgeEnabled = c.judgeEnabled ?? true;
        patch.judgeIds = Array.isArray(c.judgeIds) ? c.judgeIds.join(", ") : "";
        patch.registrationStart = toInputDate(c.registrationStart);
        patch.registrationEnd = toInputDate(c.registrationEnd);
        patch.contestStart = toInputDate(c.contestStart);
        patch.contestEnd = toInputDate(c.contestEnd);
        patch.rules = Array.isArray(c.rules) ? c.rules.join("\n") : "";
        patch.terms = c.terms ?? "";
        patch.bannerUrl = c.bannerUrl ?? "";
        patch.heroImageUrl = c.heroImageUrl ?? "";
        return patch;
      });
      setExistingRounds(roundsData.rounds ?? []);
      setRounds([]);
      try {
        const rewardResponse = await fetch(`/api/admin/reward-rules`, { cache: "no-store" });
        const rewardData = (await rewardResponse.json()) as { rules?: Array<{ _id?: string; title: string; rankFrom: number; rankTo: number; amount: number; rewardType: string; status: string; contestId?: string; itemName?: string; goodieImageUrl?: string }> };
        if (rewardResponse.ok) setRewardRules((rewardData.rules ?? []).filter((r) => r.contestId === contestId));
      } catch {}
      setStatus("idle");
    }
    void loadContest();
    return () => { ignore = true; };
  }, [contestId]);

  const completion = useMemo(() => {
    const checks = [
      Boolean(form.title && form.slug && form.description),
      Boolean(form.entryFee >= 0 && form.prizePool >= 0),
      Boolean(form.registrationStart && form.registrationEnd && form.contestStart && form.contestEnd),
      existingRounds.length + rounds.length > 0,
      totalWeight === 100,
    ];
    return Math.round((checks.filter(Boolean).length / checks.length) * 100);
  }, [existingRounds.length, form, rounds.length, totalWeight]);

  function updateField<K extends keyof ContestForm>(key: K, value: ContestForm[K]) {
    setForm((current) => ({ ...current, [key]: value }));
  }

  function updateRound(clientId: string, patch: Partial<RoundDraft>) {
    setRounds((current) => current.map((round) => (round.clientId === clientId ? { ...round, ...patch } : round)));
  }

  async function uploadContestImage(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;
    setStatus("loading");
    setMessage("");
    const imageForm = new FormData();
    imageForm.set("file", file);
    const response = await fetch("/api/uploads/contest-image", { method: "POST", body: imageForm });
    const data = (await response.json()) as { url?: string; error?: string };
    if (!response.ok || !data.url) { setStatus("error"); setMessage(data.error ?? "Image upload failed."); toast.error(data.error ?? "Image upload failed."); return; }
    const fullUrl = `${window.location.origin}${data.url}`;
    setForm((current) => ({ ...current, bannerUrl: fullUrl, heroImageUrl: fullUrl }));
    setStatus("idle");
    toast.success("Contest banner uploaded.");
  }

  function buildPayload() {
    return {
      title: form.title, slug: form.slug, description: form.description, category: form.category,
      entryFee: Number(form.entryFee), prizePool: Number(form.prizePool),
      ageMin: form.ageMin ? Number(form.ageMin) : undefined,
      ageMax: form.ageMax ? Number(form.ageMax) : undefined,
      slotsLimit: form.slotsLimit ? Number(form.slotsLimit) : undefined,
      defaultVoteWeight: Number(form.defaultVoteWeight), defaultJudgeWeight: Number(form.defaultJudgeWeight),
      defaultHimstarVoteWeight: Number(form.defaultHimstarVoteWeight),
      judgeEnabled: form.judgeEnabled,
      judgeIds: form.judgeIds.split(",").map((id) => id.trim()).filter(Boolean),
      registrationStart: form.registrationStart, registrationEnd: form.registrationEnd,
      contestStart: form.contestStart, contestEnd: form.contestEnd,
      rules: form.rules.split("\n").map((rule) => rule.trim()).filter(Boolean),
      terms: form.terms || undefined, bannerUrl: form.bannerUrl || undefined, heroImageUrl: form.heroImageUrl || undefined,
    };
  }

  function buildRoundPayload(round: RoundDraft) {
    return {
      roundNumber: Number(round.roundNumber), title: round.title, startAt: round.startAt, endAt: round.endAt,
      voteWeight: Number(round.voteWeight), judgeWeight: Number(round.judgeWeight), himstarVoteWeight: Number(round.himstarVoteWeight),
      eliminationRule: { type: round.eliminationType, value: round.eliminationValue ? Number(round.eliminationValue) : undefined },
    };
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setStatus("loading");
    setMessage("");
    const response = await fetch(isEdit ? `/api/admin/contests/${contestId}` : "/api/admin/contests", {
      method: isEdit ? "PATCH" : "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(buildPayload()),
    });
    const data = (await response.json()) as { id?: string; contest?: { _id?: string }; error?: string };
    if (!response.ok) { setStatus("error"); setMessage(data.error ?? "Contest save failed."); toast.error(data.error ?? "Contest save failed."); return; }
    const savedId = contestId ?? data.id ?? data.contest?._id;
    if (savedId) {
      for (const round of rounds) {
        const roundResponse = await fetch(`/api/admin/contests/${savedId}/rounds`, {
          method: "POST", headers: { "content-type": "application/json" },
          body: JSON.stringify(buildRoundPayload(round)),
        });
        const roundData = (await roundResponse.json()) as { error?: string };
        if (!roundResponse.ok) { setStatus("error"); setMessage(roundData.error ?? `Round ${round.roundNumber} save failed.`); toast.error(roundData.error ?? `Round ${round.roundNumber} save failed.`); return; }
      }
    }
    if (savedId && !isEdit && pendingRewards.length > 0) {
      for (const rule of pendingRewards) {
        await fetch("/api/admin/reward-rules", {
          method: "POST", headers: { "content-type": "application/json" },
          body: JSON.stringify({ ...rule, scope: "contest", contestId: savedId, status: "active" }),
        });
      }
    }
    setStatus("success");
    setMessage(isEdit ? "Contest updated." : "Contest created.");
    toast.success(isEdit ? "Contest updated." : "Contest created.");
    router.push("/admin/contests");
  }

  function SectionLabel({ label, desc }: { label: string; desc: string }) {
    return (
      <div style={{ gridColumn: "1 / -1", marginBottom: 4 }}>
        <h3 style={{ margin: "0 0 2px", fontSize: 15, fontWeight: 950 }}>{label}</h3>
        <p style={{ margin: 0, fontSize: 13, color: "var(--text-secondary)" }}>{desc}</p>
      </div>
    );
  }

  function renderStep0() {
    return (<>
      <div className="builder-section" style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 18 }}>
        <SectionLabel label="Contest identity" desc="Strong contest name, public URL, category, and display image." />
        <div className="input-field" style={{ gridColumn: "1 / -1" }}>
          <label>Contest title</label>
          <input value={form.title} onChange={(event) => { const nextTitle = event.target.value; updateField("title", nextTitle); if (!slugTouched) updateField("slug", slugify(nextTitle)); }} className="input-control" required />
        </div>
        <div className="input-field">
          <label>Slug</label>
          <input value={form.slug} onChange={(event) => { setSlugTouched(true); updateField("slug", slugify(event.target.value)); }} className="input-control" required />
        </div>
        <div className="input-field">
          <label>Category</label>
          <div style={{ display: "flex", gap: 8, alignItems: "stretch" }}>
            <select value={form.category} onChange={(event) => {
              if (event.target.value === "__new__") { setShowCategoryModal(true); return; }
              updateField("category", event.target.value);
            }} className="input-control" style={{ flex: 1 }}>
              {categories.length === 0 ? <option value="video">Video</option> : null}
              {categories.map((cat) => <option value={cat.slug} key={cat.slug}>{cat.name}</option>)}
              <option value="__new__" style={{ color: "var(--primary-light)", fontWeight: 700 }}>+ Create category</option>
            </select>
          </div>
        </div>
        <div className="input-field" style={{ gridColumn: "1 / -1" }}>
          <label>Description</label>
          <textarea value={form.description} onChange={(event) => updateField("description", event.target.value)} className="input-control" style={{ minHeight: 100 }} required />
        </div>
        <div className="input-field" style={{ gridColumn: "1 / -1" }}>
          <label>Contest image (banner)</label>
          <input accept="image/jpeg,image/png,image/webp" type="file" onChange={(event) => void uploadContestImage(event)} className="input-control" style={{ padding: 10, minHeight: 44 }} />
        </div>
        <div className="input-field" style={{ gridColumn: "1 / -1" }}>
          <label>Or paste image URL</label>
          <input value={form.bannerUrl} onChange={(event) => { updateField("bannerUrl", event.target.value); updateField("heroImageUrl", event.target.value); }} placeholder="https://example.com/banner.jpg" className="input-control" />
        </div>
        {form.bannerUrl ? (
          <BannerPreview key={form.bannerUrl} url={form.bannerUrl} />
        ) : null}
      </div>
      {showCategoryModal ? (
        <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.6)", display: "grid", placeItems: "center", zIndex: 1000 }} onClick={() => setShowCategoryModal(false)}>
          <div style={{ background: "var(--card-bg,#1a1a2e)", borderRadius: 12, padding: 28, width: "min(420px,90vw)", maxHeight: "80vh", overflowY: "auto", border: "1px solid var(--glass-border)" }} onClick={(e) => e.stopPropagation()}>
            <h3 style={{ margin: "0 0 18px", fontSize: 17, fontWeight: 800,color:"white" }}>Create category</h3>
            <div style={{ display: "grid", gap: 14 }}>
              <div className="input-field">
                <label>Name</label>
                <input value={newCatName} onChange={(e) => { const v = e.target.value; setNewCatName(v); setNewCatSlug(slugify(v)); }} className="input-control" placeholder="Dance" />
              </div>
              <div className="input-field">
                <label>Slug</label>
                <input value={newCatSlug} onChange={(e) => setNewCatSlug(e.target.value)} className="input-control" placeholder="dance" />
              </div>
              <div className="input-field">
                <label>Description</label>
                <textarea value={newCatDesc} onChange={(e) => setNewCatDesc(e.target.value)} className="input-control" style={{ minHeight: 60 }} placeholder="Optional" />
              </div>
              <div className="input-field">
                <label>Image</label>
                <input type="file" accept="image/jpeg,image/png,image/webp" onChange={async (e) => {
                  const f = e.target.files?.[0]; if (!f) return;
                  setCatUploading(true);
                  const fd = new FormData(); fd.set("file", f);
                  const r = await fetch("/api/uploads/category-image", { method: "POST", body: fd });
                  const d = (await r.json()) as { url?: string; error?: string };
                  if (r.ok && d.url) { setNewCatImage(d.url); }
                  else toast.error(d.error ?? "Upload failed.");
                  setCatUploading(false);
                }} className="input-control" style={{ padding: 10, minHeight: 44 }} />
                {newCatImage ? <img src={newCatImage} alt="" style={{ width: "100%", maxHeight: 120, objectFit: "cover", borderRadius: "var(--radius-sm)", marginTop: 8 }} /> : null}
                {catUploading ? <p className="mini-muted" style={{ marginTop: 6 }}>Uploading...</p> : null}
              </div>
            </div>
            <div style={{ display: "flex", gap: 10, marginTop: 20, justifyContent: "flex-end" }}>
              <button className="btn-compact" type="button" onClick={() => setShowCategoryModal(false)} style={{ minHeight: 40 }}>Cancel</button>
              <button className="btn-compact btn-compact-primary" type="button" disabled={!newCatName || !newCatSlug || catUploading} onClick={async () => {
                const body: Record<string, unknown> = { name: newCatName, slug: newCatSlug, status: "active", sortOrder: categories.length + 1 };
                if (newCatDesc) body.description = newCatDesc;
                if (newCatImage) body.imageUrl = newCatImage;
                const r = await fetch("/api/admin/contest-categories", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) });
                const d = (await r.json()) as { error?: string; id?: string };
                if (!r.ok) { toast.error(d.error ?? "Failed."); return; }
                toast.success("Category created.");
                const catRes = await fetch("/api/contest-categories", { cache: "no-store" });
                const catData = (await catRes.json()) as { categories?: ContestCategory[] };
                if (catRes.ok) { setCategories(catData.categories ?? []); }
                updateField("category", newCatSlug);
                setShowCategoryModal(false); setNewCatName(""); setNewCatSlug(""); setNewCatDesc(""); setNewCatImage("");
              }} style={{ minHeight: 40 }}>Create</button>
            </div>
          </div>
        </div>
      ) : null}
    </>);
  }

  function renderStep1() {
    return (
      <div className="builder-section" style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 18 }}>
        <SectionLabel label="Timeline" desc="Future dates only. Registration closes before contest starts." />
        <div className="input-field">
          <label>Registration start</label>
          <input min={dateValue(0)} type="datetime-local" value={form.registrationStart} onChange={(event) => updateField("registrationStart", event.target.value)} className="input-control" />
        </div>
        <div className="input-field">
          <label>Registration end</label>
          <input min={form.registrationStart || dateValue(0)} type="datetime-local" value={form.registrationEnd} onChange={(event) => updateField("registrationEnd", event.target.value)} className="input-control" />
        </div>
        <div className="input-field">
          <label>Contest start</label>
          <input min={form.registrationEnd || dateValue(0)} type="datetime-local" value={form.contestStart} onChange={(event) => updateField("contestStart", event.target.value)} className="input-control" />
        </div>
        <div className="input-field">
          <label>Contest end</label>
          <input min={form.contestStart || dateValue(0)} type="datetime-local" value={form.contestEnd} onChange={(event) => updateField("contestEnd", event.target.value)} className="input-control" />
        </div>
      </div>
    );
  }

  function renderStep2() {
    return (
      <div className="builder-section" style={{ display: "grid", gridTemplateColumns: "1fr", gap: 18 }}>
        <SectionLabel label="Rounds & scoring" desc="Add non-overlapping phases with scoring weights." />
        {existingRounds.map((round) => (
          <article className="round-card" key={round._id ?? round.title} style={{ display: "flex", alignItems: "center", gap: 14, padding: "14px 18px", border: "1px solid var(--glass-border)", borderRadius: "var(--radius-sm)" }}>
            <strong style={{ flex: 1, fontSize: 14 }}>{round.title}</strong>
            <span className={`pill pill-${round.state}`} style={{ fontSize: 11 }}>{round.state}</span>
            <small style={{ color: "var(--text-muted)", fontSize: 12 }}>Round {round.roundNumber} &middot; Public {round.voteWeight}% / Judge {round.judgeWeight}% / Himstar {round.himstarVoteWeight ?? 0}%</small>
            {round._id ? (
              <button className="btn-compact btn-compact-danger" type="button" style={{ fontSize: 11, minHeight: 30, padding: "0 10px" }} onClick={async () => {
                const res = await fetch(`/api/admin/contests/${contestId}/rounds/${round._id}`, { method: "DELETE" });
                const data = (await res.json()) as { error?: string };
                if (!res.ok) { toast.error(data.error ?? "Failed to delete round."); return; }
                toast.success("Round deleted.");
                setExistingRounds((current) => current.filter((r) => r._id !== round._id));
              }}>Delete</button>
            ) : null}
          </article>
        ))}
        {rounds.map((round) => (
          <article className="round-editor" key={round.clientId} style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14, padding: 18, border: "1px solid var(--glass-border)", borderRadius: "var(--radius-md)", background: "rgba(255,255,255,0.02)", minWidth: 0, overflow: "hidden" }}>
            <div className="input-field">
              <label>Round number</label>
              <input min="1" type="number" value={round.roundNumber} onChange={(event) => updateRound(round.clientId, { roundNumber: Number(event.target.value) })} className="input-control" />
            </div>
            <div className="input-field">
              <label>Title</label>
              <input value={round.title} onChange={(event) => updateRound(round.clientId, { title: event.target.value })} className="input-control" />
            </div>
            <div className="input-field">
              <label>Start</label>
              <input min={form.contestStart || dateValue(0)} type="datetime-local" value={round.startAt} onChange={(event) => updateRound(round.clientId, { startAt: event.target.value })} className="input-control" />
            </div>
            <div className="input-field">
              <label>End</label>
              <input min={round.startAt || form.contestStart || dateValue(0)} type="datetime-local" value={round.endAt} onChange={(event) => updateRound(round.clientId, { endAt: event.target.value })} className="input-control" />
            </div>
            <div className="input-field">
              <label>Public vote %</label>
              <input min="0" max="100" type="number" value={round.voteWeight} onChange={(event) => updateRound(round.clientId, { voteWeight: Number(event.target.value) })} className="input-control" />
            </div>
            <div className="input-field">
              <label>Judge %</label>
              <input min="0" max="100" type="number" value={round.judgeWeight} onChange={(event) => updateRound(round.clientId, { judgeWeight: Number(event.target.value) })} className="input-control" />
            </div>
            <div className="input-field">
              <label>Himstar %</label>
              <input min="0" max="100" type="number" value={round.himstarVoteWeight} onChange={(event) => updateRound(round.clientId, { himstarVoteWeight: Number(event.target.value) })} className="input-control" />
            </div>
            <div className="input-field">
              <label>Elimination type</label>
              <select value={round.eliminationType} onChange={(event) => updateRound(round.clientId, { eliminationType: event.target.value as RoundDraft["eliminationType"] })} className="input-control">
                <option value="top_n">Top N</option>
                <option value="percentage">Percentage</option>
                <option value="manual">Manual</option>
              </select>
            </div>
            {round.eliminationType !== "manual" ? (
              <div className="input-field" style={{ gridColumn: "1 / -1" }}>
                <label>Elimination value</label>
                <input min="1" type="number" value={round.eliminationValue} onChange={(event) => updateRound(round.clientId, { eliminationValue: event.target.value })} className="input-control" />
              </div>
            ) : null}
            <div style={{ gridColumn: "1 / -1", display: "flex", justifyContent: "flex-end" }}>
              <button className="btn-compact btn-compact-danger" type="button" style={{ fontSize: 12, minHeight: 34 }} onClick={() => setRounds((current) => current.filter((r) => r.clientId !== round.clientId))}>
                Remove round
              </button>
            </div>
          </article>
        ))}
        <button className="secondary-link" type="button" onClick={() => setRounds((current) => [...current, newRound(existingRounds.length + current.length + 1, form.contestStart, form.contestEnd)])} style={{ justifySelf: "start", gridColumn: "1 / -1", whiteSpace: "nowrap" }}>
          + Add round
        </button>
        {rounds.length > 3 ? <p className="mini-muted" style={{ marginTop: -8 }}>Scroll down to see all rounds</p> : null}
      </div>
    );
  }

  function renderStep3() {
    return (
      <div className="builder-section" style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 18 }}>
        <SectionLabel label="Entry & scoring" desc="Entry fee, prize pool, age limits, slots, and scoring weights." />
        <div className="input-field">
          <label>Entry fee (₹)</label>
          <input min="0" type="number" value={form.entryFee} onChange={(event) => updateField("entryFee", Number(event.target.value))} className="input-control" />
        </div>
        <div className="input-field">
          <label>Prize pool (₹)</label>
          <input min="0" type="number" value={form.prizePool} onChange={(event) => updateField("prizePool", Number(event.target.value))} className="input-control" />
        </div>
        <div className="input-field">
          <label>Minimum age</label>
          <input min="1" type="number" value={form.ageMin} onChange={(event) => updateField("ageMin", event.target.value)} className="input-control" />
        </div>
        <div className="input-field">
          <label>Maximum age</label>
          <input min="1" type="number" value={form.ageMax} onChange={(event) => updateField("ageMax", event.target.value)} className="input-control" />
        </div>
        <div className="input-field">
          <label>Slots limit</label>
          <input min="1" type="number" value={form.slotsLimit} onChange={(event) => updateField("slotsLimit", event.target.value)} className="input-control" />
        </div>
        <div className="input-field">
          <label><label style={{ display: "flex", alignItems: "center", gap: 10, cursor: "pointer" }}><input checked={form.judgeEnabled} type="checkbox" onChange={(event) => updateField("judgeEnabled", event.target.checked)} /> Enable judging</label></label>
        </div>
        <div style={{ gridColumn: "1 / -1" }}>
          <SectionLabel label="Scoring weights" desc="Must total exactly 100%." />
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 14 }}>
            <div className="input-field">
              <label>Public vote weight (%)</label>
              <input min="0" max="100" type="number" value={form.defaultVoteWeight} onChange={(event) => updateField("defaultVoteWeight", Number(event.target.value))} className="input-control" />
            </div>
            <div className="input-field">
              <label>Judge weight (%)</label>
              <input min="0" max="100" type="number" value={form.defaultJudgeWeight} onChange={(event) => updateField("defaultJudgeWeight", Number(event.target.value))} className="input-control" />
            </div>
            <div className="input-field">
              <label>Himstar weight (%)</label>
              <input min="0" max="100" type="number" value={form.defaultHimstarVoteWeight} onChange={(event) => updateField("defaultHimstarVoteWeight", Number(event.target.value))} className="input-control" />
            </div>
          </div>
          <p className={`banner-message ${totalWeight === 100 ? "banner-message-success" : "banner-message-error"}`} style={{ marginTop: 10, fontSize: 13 }}>
            Total scoring weight: {totalWeight}% {totalWeight === 100 ? "✓" : `(must be 100%, currently ${100 - totalWeight > 0 ? `short by ${100 - totalWeight}%` : `over by ${totalWeight - 100}%`})`}
          </p>
        </div>
        <div className="input-field" style={{ gridColumn: "1 / -1" }}>
          <label>Select judges</label>
          {judges.length === 0 ? (
            <p className="mini-muted">No judges found. Create judge accounts first.</p>
          ) : (
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(200px, 1fr))", gap: 8, padding: "8px 0" }}>
              {judges.map((judge) => {
                const selected = form.judgeIds.split(",").map((id) => id.trim()).includes(judge.id);
                return (
                  <label key={judge.id} style={{ display: "flex", alignItems: "center", gap: 8, padding: "8px 12px", borderRadius: "var(--radius-sm)", border: "1px solid var(--glass-border)", cursor: "pointer", fontSize: 13, background: selected ? "rgba(139,92,246,0.1)" : "transparent" }}>
                    <input type="checkbox" checked={selected} onChange={() => {
                      const ids = form.judgeIds.split(",").map((id) => id.trim()).filter(Boolean);
                      const next = selected ? ids.filter((id) => id !== judge.id) : [...ids, judge.id];
                      updateField("judgeIds", next.join(", "));
                    }} />
                    <div><strong>{judge.name}</strong><div style={{ fontSize: 11, color: "var(--text-muted)" }}>{judge.email}</div></div>
                  </label>
                );
              })}
            </div>
          )}
        </div>
      </div>
    );
  }

  function renderStep4() {
    const allRules = contestId ? rewardRules : pendingRewards;
    return (
      <div className="builder-section" style={{ display: "grid", gap: 18 }}>
        <SectionLabel label="Rewards" desc="Define rank-wise rewards for this contest. Configure before saving." />
        <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 14 }}>
          <article style={{ padding: 18, border: "1px solid var(--glass-border)", borderRadius: "var(--radius-sm)" }}>
            <span style={{ fontSize: 12, color: "var(--text-muted)" }}>Prize pool</span>
            <strong style={{ display: "block", fontSize: 22, marginTop: 4 }}>₹{Number(form.prizePool).toLocaleString("en-IN")}</strong>
          </article>
          <article style={{ padding: 18, border: "1px solid var(--glass-border)", borderRadius: "var(--radius-sm)" }}>
            <span style={{ fontSize: 12, color: "var(--text-muted)" }}>Reward rules</span>
            <strong style={{ display: "block", fontSize: 22, marginTop: 4 }}>{allRules.length}</strong>
          </article>
          <article style={{ padding: 18, border: "1px solid var(--glass-border)", borderRadius: "var(--radius-sm)" }}>
            <span style={{ fontSize: 12, color: "var(--text-muted)" }}>Payout</span>
            <strong style={{ display: "block", fontSize: 22, marginTop: 4 }}>Wallet ledger</strong>
          </article>
        </div>
        {allRules.length > 0 ? (
          <div className="table-wrap">
            <table className="table-inner">
              <thead><tr><th>Title</th><th>Ranks</th><th>Amount</th><th>Type</th><th>Goodie</th><th>Status</th></tr></thead>
              <tbody>
                {allRules.map((rule, i) => (
                  <tr key={rule._id ?? i}>
                    <td><strong>{rule.title}</strong></td><td>{rule.rankFrom}-{rule.rankTo}</td><td>₹{rule.amount}</td><td>{rule.rewardType}</td>
                    <td>{rule.goodieImageUrl ? <img src={rule.goodieImageUrl} alt="" style={{ width: 32, height: 32, borderRadius: 4, objectFit: "cover" }} /> : rule.itemName ?? "-"}</td>
                    <td><span className={`pill-soft ${(rule.status ?? "active") === "active" ? "pill-soft-success" : "pill-soft-neutral"}`}>{rule.status ?? "pending"}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="mini-muted">No reward rules yet. Add one below.</p>
        )}
        <details style={{ border: "1px solid var(--glass-border)", borderRadius: "var(--radius-sm)", padding: 16 }}>
          <summary style={{ cursor: "pointer", fontWeight: 600, fontSize: 14 }}>Add reward rule</summary>
          <form style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14, marginTop: 14 }} onSubmit={async (e) => {
            e.preventDefault();
            const formData = new FormData(e.currentTarget);
            const rule = {
              title: String(formData.get("title") ?? ""),
              rewardType: String(formData.get("rewardType") ?? "cash"),
              amount: Number(formData.get("amount") ?? 0),
              rankFrom: Number(formData.get("rankFrom") ?? 1),
              rankTo: Number(formData.get("rankTo") ?? 1),
              itemName: String(formData.get("itemName") ?? ""),
              goodieImageUrl: String(formData.get("goodieImageUrl") ?? ""),
            };
            if (contestId) {
              const res = await fetch("/api/admin/reward-rules", {
                method: "POST", headers: { "content-type": "application/json" },
                body: JSON.stringify({ ...rule, scope: "contest", contestId, status: "active" }),
              });
              if (!res.ok) { const d = (await res.json()) as { error?: string }; toast.error(d.error ?? "Failed."); return; }
              toast.success("Reward rule added.");
              const rewardResponse = await fetch("/api/admin/reward-rules", { cache: "no-store" });
              const rewardData = (await rewardResponse.json()) as { rules?: Array<{ _id?: string; title: string; rankFrom: number; rankTo: number; amount: number; rewardType: string; status: string; contestId?: string; itemName?: string; goodieImageUrl?: string }> };
              if (rewardResponse.ok) setRewardRules((rewardData.rules ?? []).filter((r) => r.contestId === contestId));
            } else {
              setPendingRewards((prev) => [...prev, { ...rule, goodieImageUrl: String(formData.get("goodieImageUrl") ?? "") }]);
              toast.success("Reward rule added (saved with contest).");
            }
            (e.target as HTMLFormElement).reset();
          }}>
            <div className="input-field" style={{ gridColumn: "1 / -1" }}><label>Title</label><input name="title" required placeholder="Winner prize" className="input-control" /></div>
            <div className="input-field"><label>Reward type</label><select name="rewardType" defaultValue="cash" className="input-control"><option value="cash">Cash</option><option value="goodie">Goodie</option><option value="appliance">Appliance</option><option value="other">Other</option></select></div>
            <div className="input-field"><label>Amount (₹)</label><input name="amount" type="number" min="0" defaultValue="0" required className="input-control" /></div>
            <div className="input-field"><label>Rank from</label><input name="rankFrom" type="number" min="1" defaultValue="1" required className="input-control" /></div>
            <div className="input-field"><label>Rank to</label><input name="rankTo" type="number" min="1" defaultValue="1" required className="input-control" /></div>
            <div className="input-field"><label>Goodie name</label><input name="itemName" placeholder="Trophy, medal..." className="input-control" /></div>
            <div className="input-field"><label>Goodie image</label>
              <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
                <input name="goodieImageUrl" placeholder="Paste URL or upload" className="input-control" style={{ flex: 1 }} />
                <input type="file" accept="image/jpeg,image/png,image/webp" style={{ display: "none" }} id="goodie-upload" onChange={async (ev) => {
                  const f = ev.target.files?.[0]; if (!f) return;
                  const fd = new FormData(); fd.set("file", f);
                  const r = await fetch("/api/uploads/reward-goodie-image", { method: "POST", body: fd });
                  const d = (await r.json()) as { url?: string; error?: string };
                  if (r.ok && d.url) {
                    const input = document.querySelector<HTMLInputElement>("input[name='goodieImageUrl']");
                    if (input) input.value = `${window.location.origin}${d.url}`;
                    toast.success("Goodie image uploaded.");
                  } else toast.error(d.error ?? "Upload failed.");
                }} />
                <button className="btn-compact" type="button" onClick={() => document.getElementById("goodie-upload")?.click()} style={{ minHeight: 40, whiteSpace: "nowrap" }}>Upload</button>
              </div>
            </div>
            <button className="btn-compact btn-compact-primary" type="submit" style={{ gridColumn: "1 / -1", justifySelf: "start" }}>Add rule</button>
          </form>
        </details>
      </div>
    );
  }

  function renderStep5() {
    return (
      <div className="builder-section" style={{ display: "grid", gap: 18 }}>
        <SectionLabel label="Rules & review" desc="Final public terms before saving draft." />
        <div className="input-field">
          <label>Rules</label>
          <textarea value={form.rules} onChange={(event) => updateField("rules", event.target.value)} className="input-control" style={{ minHeight: 120 }} />
        </div>
        <div className="input-field">
          <label>Terms & conditions</label>
          <textarea value={form.terms} onChange={(event) => updateField("terms", event.target.value)} className="input-control" style={{ minHeight: 120 }} />
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 14 }}>
          <article style={{ padding: 14, border: "1px solid var(--glass-border)", borderRadius: "var(--radius-sm)" }}>
            <span style={{ fontSize: 11, color: "var(--text-muted)" }}>Contest</span>
            <strong style={{ display: "block", fontSize: 14, marginTop: 2 }}>{form.title || "Untitled"}</strong>
          </article>
          <article style={{ padding: 14, border: "1px solid var(--glass-border)", borderRadius: "var(--radius-sm)" }}>
            <span style={{ fontSize: 11, color: "var(--text-muted)" }}>Age range</span>
            <strong style={{ display: "block", fontSize: 14, marginTop: 2 }}>{form.ageMin || "-"} to {form.ageMax || "-"}</strong>
          </article>
          <article style={{ padding: 14, border: "1px solid var(--glass-border)", borderRadius: "var(--radius-sm)" }}>
            <span style={{ fontSize: 11, color: "var(--text-muted)" }}>Rounds</span>
            <strong style={{ display: "block", fontSize: 14, marginTop: 2 }}>{existingRounds.length + rounds.length}</strong>
          </article>
          <article style={{ padding: 14, border: "1px solid var(--glass-border)", borderRadius: "var(--radius-sm)" }}>
            <span style={{ fontSize: 11, color: "var(--text-muted)" }}>Weights</span>
            <strong style={{ display: "block", fontSize: 14, marginTop: 2 }}>{form.defaultVoteWeight}/{form.defaultJudgeWeight}/{form.defaultHimstarVoteWeight}</strong>
          </article>
        </div>
      </div>
    );
  }

  return (
    <main className="ops-page contest-builder-page">
      <section className="contest-builder-hero" style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 24, marginBottom: 28, flexWrap: "wrap" }}>
        <div>
          <p className="eyebrow">{isEdit ? "Contest studio" : "New contest"}</p>
          <h1 style={{ margin: "8px 0 4px", fontSize: 28, fontWeight: 950 }}>{isEdit ? "Edit contest" : "Launch contest"}</h1>
          <p style={{ margin: 0, color: "var(--text-secondary)", fontSize: 14 }}>Set story, schedule, scoring, judges, rewards, and review rules before publishing.</p>
        </div>
        <div style={{ textAlign: "center" }}>
          <strong style={{ fontSize: 28, display: "block" }}>{completion}%</strong>
          <span style={{ fontSize: 12, color: "var(--text-muted)" }}>Ready score</span>
          <div className="progress-bar" style={{ width: 120, marginTop: 6, "--value": `${completion}%` } as CSSProperties}><span /></div>
        </div>
      </section>

      <form className="contest-builder-grid" onSubmit={handleSubmit} style={{ display: "grid", gridTemplateColumns: "220px minmax(0, 1fr)", gap: 24, alignItems: "start" }}>
        <aside style={{ display: "grid", gap: 6, position: "sticky", top: 24 }}>
          {steps.map((item, index) => (
            <button className={`builder-step ${step === index ? "builder-step-active" : ""}`} key={item} type="button" onClick={() => setStep(index)}
              style={{ display: "flex", alignItems: "center", gap: 12, padding: "12px 16px", borderRadius: "var(--radius-sm)", border: 0, background: step === index ? "rgba(139,92,246,0.14)" : "transparent", color: step === index ? "var(--primary-light)" : "var(--text-secondary)", fontWeight: 750, fontSize: 14, cursor: "pointer", textAlign: "left" }}>
              <span style={{ display: "grid", width: 28, height: 28, placeItems: "center", borderRadius: 999, background: step === index ? "var(--gradient-primary)" : "rgba(255,255,255,0.06)", color: step === index ? "#fff" : "var(--text-muted)", fontSize: 12, fontWeight: 850 }}>{String(index + 1).padStart(2, "0")}</span>
              {item}
            </button>
          ))}
          <Link className="ghost-link" href="/admin/contests" style={{ marginTop: 12, minHeight: 40, fontSize: 13 }}>Back to contests</Link>
        </aside>

        <section className="builder-panel" style={{ display: "grid", gap: 20 }}>
          <div className="card-elevated" style={{ padding: 28 }}>
            {step === 0 ? renderStep0() : null}
            {step === 1 ? renderStep1() : null}
            {step === 2 ? renderStep2() : null}
            {step === 3 ? renderStep3() : null}
            {step === 4 ? renderStep4() : null}
            {step === 5 ? renderStep5() : null}

            {message ? <p className={`banner-message ${status === "error" ? "banner-message-error" : "banner-message-success"}`} style={{ marginTop: 18 }}>{message}</p> : null}
          </div>

          <footer style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <button className="ghost-link" type="button" disabled={step === 0} onClick={() => setStep((current) => Math.max(0, current - 1))} style={{ opacity: step === 0 ? 0.4 : 1 }}>
              &larr; Previous
            </button>
            <div style={{ display: "flex", gap: 10 }}>
              <button className="btn-compact" type="button" onClick={async () => {
                setStatus("loading");
                const response = await fetch(isEdit ? `/api/admin/contests/${contestId}` : "/api/admin/contests", {
                  method: isEdit ? "PATCH" : "POST",
                  headers: { "content-type": "application/json" },
                  body: JSON.stringify(buildPayload()),
                });
                const data = (await response.json()) as { id?: string; contest?: { _id?: string; state?: string }; error?: string };
                if (!response.ok) { setStatus("error"); setMessage(data.error ?? "Draft save failed."); toast.error(data.error ?? "Draft save failed."); return; }
                const savedId = contestId ?? data.id ?? data.contest?._id;
                if (savedId && !isEdit) { router.push(`/admin/contests/${savedId}/edit`); return; }
                setStatus("idle");
                toast.success("Draft saved.");
              }} style={{ minHeight: 44 }}>
                {status === "loading" ? "Saving..." : "Save draft"}
              </button>
              {step < steps.length - 1 ? (
                <button className="primary-link" type="button" onClick={() => setStep((current) => Math.min(steps.length - 1, current + 1))}>
                  Next &rarr;
                </button>
              ) : (
                <button className="form-button" type="submit" disabled={status === "loading"} style={{ minHeight: 48 }}>
                  {status === "loading" ? "Saving..." : isEdit ? "Publish contest" : "Save & publish"}
                </button>
              )}
            </div>
          </footer>
        </section>
      </form>
    </main>
  );
}

function BannerPreview({ url }: { url: string }) {
  const [failed, setFailed] = useState(false);
  return (
    <figure style={{ gridColumn: "1 / -1", margin: 0, position: "relative" }}>
      <img src={url} alt="Contest banner preview" onError={() => setFailed(true)} onLoad={() => setFailed(false)} style={{ width: "100%", maxHeight: 200, objectFit: "cover", borderRadius: "var(--radius-sm)", background: "var(--glass-bg)", minHeight: 60, outline: failed ? "2px dashed var(--danger)" : undefined }} />
      {failed ? <span style={{ display: "block", marginTop: 6, fontSize: 13, color: "var(--danger)" }}>Could not load this URL. Check that the image is accessible and the link is correct.</span> : null}
      <figcaption style={{ fontSize: 12, color: "var(--text-muted)", marginTop: failed ? 2 : 6, wordBreak: "break-all" }}>{url}</figcaption>
    </figure>
  );
}
