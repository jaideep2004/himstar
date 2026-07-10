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
  eliminationRule?: { type?: "top_n" | "percentage" | "manual"; value?: number };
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
  const [rewardRules, setRewardRules] = useState<Array<{ _id?: string; title: string; scope?: string; rankFrom: number; rankTo: number; amount: number; rewardType: string; status: string; itemName?: string; goodieImageUrl?: string }>>([]);
  const [pendingRewards, setPendingRewards] = useState<Array<{ _id?: string; title: string; scope?: string; rankFrom: number; rankTo: number; amount: number; rewardType: string; status?: string; itemName?: string; goodieImageUrl?: string }>>([]);
  const [categories, setCategories] = useState<ContestCategory[]>([]);
  const [categoriesLoading, setCategoriesLoading] = useState(true);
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
  const [rewardAddScope, setRewardAddScope] = useState<"contest" | "round">("contest");
  const [rewardAddRoundId, setRewardAddRoundId] = useState("");
  const [rewardAddType, setRewardAddType] = useState("cash");
  const [rewardGoodiePreview, setRewardGoodiePreview] = useState("");

  const isEdit = Boolean(contestId);
  const totalWeight = form.defaultVoteWeight + form.defaultJudgeWeight + form.defaultHimstarVoteWeight;

  useEffect(() => {
    let ignore = false;
    async function loadCategories() {
      try {
        const response = await fetch("/api/contest-categories", { cache: "no-store" });
        const data = (await response.json()) as { categories?: ContestCategory[] };
        if (!ignore && response.ok) {
          setCategories(data.categories ?? []);
        } else if (!ignore) {
          setCategories([]);
        }
      } catch { if (!ignore) setCategories([]); }
      if (!ignore) setCategoriesLoading(false);
    }
    async function loadJudges() {
      try {
        const response = await fetch("/api/admin/users?role=judge", { cache: "no-store" });
        const data = (await response.json()) as { users?: Array<{ id: string; name: string; email: string }> };
        if (!ignore && response.ok) setJudges(data.users ?? []);
      } catch { if (!ignore) setJudges([]); }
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
      try {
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
        } catch { if (!ignore) setRewardRules([]); }
        setStatus("idle");
      } catch { if (!ignore) { setStatus("error"); setMessage("Unable to load contest."); } }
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
    ];
    return Math.round((checks.filter(Boolean).length / checks.length) * 100);
  }, [existingRounds.length, form, rounds.length]);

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
    try {
      const imageForm = new FormData();
      imageForm.set("file", file);
      const response = await fetch("/api/uploads/contest-image", { method: "POST", body: imageForm });
      const data = (await response.json()) as { url?: string; error?: string };
      if (!response.ok || !data.url) { setStatus("error"); setMessage(data.error ?? "Image upload failed."); toast.error(data.error ?? "Image upload failed."); return; }
      setForm((current) => ({ ...current, bannerUrl: data.url!, heroImageUrl: data.url! }));
      setStatus("idle");
      toast.success("Contest banner uploaded.");
    } catch { setStatus("error"); setMessage("Image upload failed."); toast.error("Image upload failed."); }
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
    try {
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
      for (const round of existingRounds) {
        if (!round._id) continue;
        const res = await fetch(`/api/admin/contests/${savedId}/rounds/${round._id}`, {
          method: "PATCH", headers: { "content-type": "application/json" },
          body: JSON.stringify({
            title: round.title,
            roundNumber: round.roundNumber,
            startAt: round.startAt,
            endAt: round.endAt,
            voteWeight: round.voteWeight,
            judgeWeight: round.judgeWeight,
            himstarVoteWeight: round.himstarVoteWeight,
            eliminationRule: round.eliminationRule,
          }),
        });
        const rd = (await res.json()) as { error?: string };
        if (!res.ok) { setStatus("error"); setMessage(rd.error ?? `Round ${round.roundNumber} update failed.`); toast.error(rd.error ?? `Round ${round.roundNumber} update failed.`); return; }
      }
    }
    if (savedId && !isEdit && pendingRewards.length > 0) {
      for (const rule of pendingRewards) {
        const rewardRes = await fetch("/api/admin/reward-rules", {
          method: "POST", headers: { "content-type": "application/json" },
          body: JSON.stringify({ ...rule, scope: "contest", contestId: savedId, status: "active" }),
        });
        const rewardData = (await rewardRes.json()) as { error?: string };
        if (!rewardRes.ok) { setStatus("error"); setMessage(rewardData.error ?? "Reward rule save failed."); toast.error(rewardData.error ?? "Reward rule save failed."); return; }
      }
    }
    setStatus("success");
    setMessage(isEdit ? "Contest updated." : "Contest created.");
    toast.success(isEdit ? "Contest updated." : "Contest created.");
    router.push("/admin/contests");
  } catch { setStatus("error"); setMessage("Contest save failed."); toast.error("Contest save failed."); }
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
        <SectionLabel label="Contest identity" desc="All fields marked * are required. Start with a strong title." />
        <div className="input-field" style={{ gridColumn: "1 / -1" }}>
          <label>Contest title *</label>
          <input value={form.title} onChange={(event) => { const nextTitle = event.target.value; updateField("title", nextTitle); if (!slugTouched) updateField("slug", slugify(nextTitle)); }} className="input-control" required placeholder="e.g. Himstar Music Contest 2026" />
          <span style={{ fontSize: 11, color: "var(--text-muted)", marginTop: 2 }}>Used in URLs, emails, and public pages.</span>
        </div>
        <div className="input-field">
          <label>Slug *</label>
          <input value={form.slug} onChange={(event) => { setSlugTouched(true); updateField("slug", slugify(event.target.value)); }} className="input-control" required placeholder="himstar-music-contest-2026" />
          <span style={{ fontSize: 11, color: "var(--text-muted)", marginTop: 2 }}>Auto-generated from title. Edit if needed.</span>
        </div>
         <div className="input-field">
           <label>Category *</label>
           <div style={{ display: "flex", gap: 8, alignItems: "stretch" }}>
             <select value={form.category} onChange={(event) => {
               if (event.target.value === "__new__") { setShowCategoryModal(true); return; }
               updateField("category", event.target.value);
             }} className="input-control" style={{ flex: 1 }}>
               {categoriesLoading ? (
                 <option value="">Loading categories...</option>
               ) : categories.length === 0 ? (
                 <option value="video">Video</option>
               ) : (
                 categories.map((cat) => <option value={cat.slug} key={cat.slug}>{cat.name}</option>)
               )}
               {!categoriesLoading ? (
                 <option value="__new__" style={{ color: "var(--primary-light)", fontWeight: 700 }}>+ Create category</option>
               ) : null}
             </select>
           </div>
         </div>
        <div className="input-field" style={{ gridColumn: "1 / -1" }}>
          <label>Description *</label>
          <textarea value={form.description} onChange={(event) => updateField("description", event.target.value)} className="input-control" style={{ minHeight: 100 }} required placeholder="Briefly describe what this contest is about. This appears on the public page." />
        </div>
        <div className="input-field" style={{ gridColumn: "1 / -1" }}>
          <label>Contest image (banner)</label>
          <input accept="image/jpeg,image/png,image/webp" type="file" onChange={(event) => void uploadContestImage(event)} className="input-control" style={{ padding: 10, minHeight: 44 }} />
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
                  try {
                    const fd = new FormData(); fd.set("file", f);
                    const r = await fetch("/api/uploads/category-image", { method: "POST", body: fd });
                    const d = (await r.json()) as { url?: string; error?: string };
                    if (r.ok && d.url) { setNewCatImage(d.url); }
                    else toast.error(d.error ?? "Upload failed.");
                  } catch { toast.error("Upload failed."); }
                  setCatUploading(false);
                }} className="input-control" style={{ padding: 10, minHeight: 44 }} />
                {newCatImage ? <img src={newCatImage} alt="" style={{ width: "100%", maxHeight: 120, objectFit: "cover", borderRadius: "var(--radius-sm)", marginTop: 8 }} /> : null}
                {catUploading ? <p className="mini-muted" style={{ marginTop: 6 }}>Uploading...</p> : null}
              </div>
            </div>
            <div style={{ display: "flex", gap: 10, marginTop: 20, justifyContent: "flex-end" }}>
              <button className="btn-compact" type="button" onClick={() => setShowCategoryModal(false)} style={{ minHeight: 40 }}>Cancel</button>
              <button className="btn-compact btn-compact-primary" type="button" disabled={!newCatName || !newCatSlug || catUploading} onClick={async () => {
                try {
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
                } catch { toast.error("Failed to create category."); }
              }} style={{ minHeight: 40 }}>Create</button>
            </div>
          </div>
        </div>
      ) : null}
    </>);
  }

  function applyDuration(days: number) {
    const now = /* @__PURE__ */ new Date();
    const fmt = (d: Date) => d.toISOString().slice(0, 16);
    const regEnd = new Date(now.getTime() + days * 86400000);
    const cStart = new Date(regEnd.getTime() + 86400000);
    const cEnd = new Date(cStart.getTime() + days * 86400000);
    updateField("registrationStart", fmt(now));
    updateField("registrationEnd", fmt(regEnd));
    updateField("contestStart", fmt(cStart));
    updateField("contestEnd", fmt(cEnd));
  }

  function renderStep1() {
    const today = new Date().toISOString().slice(0, 10);
    return (
      <div className="builder-section" style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 18 }}>
        <SectionLabel label="Timeline" desc={"Set contest schedule. Dates auto-fill based on today (" + today + ")."} />
        <div style={{ gridColumn: "1 / -1", display: "flex", gap: 10, alignItems: "center", padding: "10px 14px", borderRadius: "var(--radius-sm)", background: "rgba(139,92,246,0.08)", color: "var(--text-secondary)", fontSize: 13, flexWrap: "wrap" }}>
          <span style={{ fontWeight: 700, color: "var(--primary-light)" }}>Today:</span>
          <span style={{ fontFamily: "var(--font-mono)", fontSize: 12 }}>{new Date().toLocaleString("en-IN", { weekday: "short", day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" })}</span>
          <span style={{ marginLeft: "auto", fontSize: 11, color: "var(--text-muted)" }}>All times are local</span>
        </div>
        <div style={{ gridColumn: "1 / -1", display: "flex", gap: 8, flexWrap: "wrap" }}>
          <span style={{ fontSize: 12, color: "var(--text-muted)", alignSelf: "center" }}>Quick-set duration:</span>
          <button className="btn-compact" type="button" onClick={() => applyDuration(7)} style={{ fontSize: 12 }}>7 days</button>
          <button className="btn-compact" type="button" onClick={() => applyDuration(14)} style={{ fontSize: 12 }}>14 days</button>
          <button className="btn-compact" type="button" onClick={() => applyDuration(30)} style={{ fontSize: 12 }}>30 days</button>
          <button className="btn-compact" type="button" onClick={() => applyDuration(60)} style={{ fontSize: 12 }}>60 days</button>
        </div>
        <div className="input-field">
          <label>Registration opens</label>
          <input min={dateValue(0)} type="datetime-local" value={form.registrationStart} onChange={(event) => updateField("registrationStart", event.target.value)} className="input-control" />
          <span style={{ fontSize: 11, color: "var(--text-muted)", marginTop: 2 }}>When participants can start signing up</span>
        </div>
        <div className="input-field">
          <label>Registration closes</label>
          <input min={form.registrationStart || dateValue(0)} type="datetime-local" value={form.registrationEnd} onChange={(event) => updateField("registrationEnd", event.target.value)} className="input-control" />
          <span style={{ fontSize: 11, color: "var(--text-muted)", marginTop: 2 }}>Deadline to enroll</span>
        </div>
        <div className="input-field">
          <label>Contest starts</label>
          <input min={form.registrationEnd || dateValue(0)} type="datetime-local" value={form.contestStart} onChange={(event) => updateField("contestStart", event.target.value)} className="input-control" />
          <span style={{ fontSize: 11, color: "var(--text-muted)", marginTop: 2 }}>First round begins</span>
        </div>
        <div className="input-field">
          <label>Contest ends</label>
          <input min={form.contestStart || dateValue(0)} type="datetime-local" value={form.contestEnd} onChange={(event) => updateField("contestEnd", event.target.value)} className="input-control" />
          <span style={{ fontSize: 11, color: "var(--text-muted)", marginTop: 2 }}>Final round ends</span>
        </div>
      </div>
    );
  }

  function renderStep2() {
    return (
      <div className="builder-section" style={{ display: "grid", gridTemplateColumns: "1fr", gap: 18 }}>
        <SectionLabel label="Rounds & scoring" desc="Add non-overlapping phases with scoring weights." />
        {existingRounds.map((round) => (
          <article key={round._id ?? round.title} style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14, padding: 18, border: "1px solid var(--glass-border)", borderRadius: "var(--radius-md)", background: "rgba(255,255,255,0.02)", minWidth: 0, overflow: "hidden" }}>
            <div className="input-field">
              <label>Round number</label>
              <input min="1" type="number" value={round.roundNumber} onChange={(e) => setExistingRounds((prev) => prev.map((r) => r._id === round._id ? { ...r, roundNumber: Number(e.target.value) } : r))} className="input-control" />
            </div>
            <div className="input-field">
              <label>Title</label>
              <input value={round.title} onChange={(e) => setExistingRounds((prev) => prev.map((r) => r._id === round._id ? { ...r, title: e.target.value } : r))} className="input-control" />
            </div>
            <div className="input-field">
              <label>Start</label>
              <input min={form.contestStart || dateValue(0)} type="datetime-local" value={toInputDate(round.startAt)} onChange={(e) => setExistingRounds((prev) => prev.map((r) => r._id === round._id ? { ...r, startAt: e.target.value } : r))} className="input-control" />
            </div>
            <div className="input-field">
              <label>End</label>
              <input min={toInputDate(round.startAt) || form.contestStart || dateValue(0)} type="datetime-local" value={toInputDate(round.endAt)} onChange={(e) => setExistingRounds((prev) => prev.map((r) => r._id === round._id ? { ...r, endAt: e.target.value } : r))} className="input-control" />
            </div>
            <div className="input-field">
              <label>Public vote %</label>
              <input min="0" max="100" type="number" value={round.voteWeight} onChange={(e) => setExistingRounds((prev) => prev.map((r) => r._id === round._id ? { ...r, voteWeight: Number(e.target.value) } : r))} className="input-control" />
            </div>
            <div className="input-field">
              <label>Judge %</label>
              <input min="0" max="100" type="number" value={round.judgeWeight} onChange={(e) => setExistingRounds((prev) => prev.map((r) => r._id === round._id ? { ...r, judgeWeight: Number(e.target.value) } : r))} className="input-control" />
            </div>
            <div className="input-field">
              <label>Himstar %</label>
              <input min="0" max="100" type="number" value={round.himstarVoteWeight ?? 0} onChange={(e) => setExistingRounds((prev) => prev.map((r) => r._id === round._id ? { ...r, himstarVoteWeight: Number(e.target.value) } : r))} className="input-control" />
            </div>
            <div className="input-field">
              <label>Elimination type</label>
              <select value={round.eliminationRule?.type ?? "top_n"} onChange={(e) => setExistingRounds((prev) => prev.map((r) => r._id === round._id ? { ...r, eliminationRule: { type: e.target.value as "top_n" | "percentage" | "manual", value: r.eliminationRule?.value } } : r))} className="input-control">
                <option value="top_n">Top N</option>
                <option value="percentage">Percentage</option>
                <option value="manual">Manual</option>
              </select>
            </div>
            {round.eliminationRule?.type !== "manual" ? (
              <div className="input-field" style={{ gridColumn: "1 / -1" }}>
                <label>Elimination value</label>
                <input min="1" type="number" value={round.eliminationRule?.value ?? ""} onChange={(e) => setExistingRounds((prev) => prev.map((r) => r._id === round._id ? { ...r, eliminationRule: { type: r.eliminationRule?.type ?? "top_n", value: Number(e.target.value) } } : r))} className="input-control" />
              </div>
            ) : null}
            <div style={{ gridColumn: "1 / -1", display: "flex", justifyContent: "flex-end", gap: 8 }}>
              {round._id ? (
                <button className="btn-compact btn-compact-danger" type="button" style={{ fontSize: 12, minHeight: 34 }} onClick={async () => {
                  try {
                    const res = await fetch(`/api/admin/contests/${contestId}/rounds/${round._id}`, { method: "DELETE" });
                    const data = (await res.json()) as { error?: string };
                    if (!res.ok) { toast.error(data.error ?? "Failed to delete round."); return; }
                    toast.success("Round deleted.");
                    setExistingRounds((current) => current.filter((r) => r._id !== round._id));
                  } catch { toast.error("Failed to delete round."); }
                }}>Delete round</button>
              ) : null}
            </div>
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
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 10 }}>
            <span style={{ fontSize: 12, color: "var(--text-muted)", alignSelf: "center" }}>Quick preset:</span>
            <button className="btn-compact" type="button" onClick={() => { updateField("defaultVoteWeight", 70); updateField("defaultJudgeWeight", 20); updateField("defaultHimstarVoteWeight", 10); }} style={{ fontSize: 12 }}>70/20/10</button>
            <button className="btn-compact" type="button" onClick={() => { updateField("defaultVoteWeight", 50); updateField("defaultJudgeWeight", 30); updateField("defaultHimstarVoteWeight", 20); }} style={{ fontSize: 12 }}>50/30/20</button>
            <button className="btn-compact" type="button" onClick={() => { updateField("defaultVoteWeight", 34); updateField("defaultJudgeWeight", 33); updateField("defaultHimstarVoteWeight", 33); }} style={{ fontSize: 12 }}>Equal split</button>
          </div>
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

    const allRounds = contestId
      ? existingRounds.map((r) => ({ id: r._id ?? "", label: `${r.title}` }))
      : rounds.map((r) => ({ id: r.clientId, label: `Round ${r.roundNumber}: ${r.title}` }));

    const cashRules = allRules.filter((r) => r.rewardType === "cash");
    const goodieRules = allRules.filter((r) => r.rewardType !== "cash");
    const grouped = allRules.reduce<Record<string, typeof allRules>>((acc, r) => {
      const key = r.scope ?? "contest";
      if (!acc[key]) acc[key] = [];
      acc[key].push(r);
      return acc;
    }, {});

    return (
      <div className="builder-section" style={{ display: "grid", gap: 22 }}>
        <SectionLabel label="Rewards" desc="Define rank-wise prizes. Set contest-wide rewards or assign prizes to specific rounds." />

        <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 16 }}>
          <article style={{ padding: 20, background: "var(--card-bg)", borderRadius: "var(--radius-md)", border: "1px solid var(--glass-border)" }}>
            <span style={{ fontSize: 12, color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: "0.04em" }}>Prize pool</span>
            <strong style={{ display: "block", fontSize: 24, marginTop: 6, color: "var(--text-primary)" }}>₹{Number(form.prizePool).toLocaleString("en-IN")}</strong>
            <span style={{ fontSize: 12, color: "var(--text-muted)" }}>Configured contest budget</span>
          </article>
          <article style={{ padding: 20, background: "var(--card-bg)", borderRadius: "var(--radius-md)", border: "1px solid var(--glass-border)" }}>
            <span style={{ fontSize: 12, color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: "0.04em" }}>Reward rules</span>
            <strong style={{ display: "block", fontSize: 24, marginTop: 6, color: "var(--text-primary)" }}>{allRules.length}</strong>
            <span style={{ fontSize: 12, color: "var(--text-muted)" }}>{cashRules.length} cash &middot; {goodieRules.length} goodies</span>
          </article>
          <article style={{ padding: 20, background: "var(--card-bg)", borderRadius: "var(--radius-md)", border: "1px solid var(--glass-border)" }}>
            <span style={{ fontSize: 12, color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: "0.04em" }}>Coverage</span>
            <strong style={{ display: "block", fontSize: 24, marginTop: 6, color: "var(--text-primary)" }}>
              {Object.keys(grouped).length} scope{Object.keys(grouped).length !== 1 ? "s" : ""}
            </strong>
            <span style={{ fontSize: 12, color: "var(--text-muted)" }}>
              {grouped.contest ? `${grouped.contest.length} contest-wide` : ""}
              {grouped.contest && grouped.round ? " · " : ""}
              {grouped.round ? `${grouped.round.length} round-specific` : ""}
            </span>
          </article>
        </div>

        <div style={{ border: "1px solid var(--glass-border)", borderRadius: "var(--radius-md)", overflow: "hidden" }}>
          <div style={{ padding: "14px 20px", background: "var(--card-bg)", borderBottom: "1px solid var(--glass-border)" }}>
            <h3 style={{ fontSize: 15, fontWeight: 600, margin: 0 }}>Add reward rule</h3>
            <p style={{ fontSize: 13, color: "var(--text-secondary)", margin: "2px 0 0" }}>Choose scope, rank range, and prize type.</p>
          </div>
          <form style={{ padding: 20, display: "grid", gap: 18 }} onSubmit={async (e) => {
            e.preventDefault();
            const formEl = e.currentTarget;
            const formData = new FormData(formEl);
            try {
              const rule: Record<string, unknown> = {
                title: String(formData.get("title") ?? ""),
                rewardType: rewardAddType,
                amount: Number(formData.get("amount") ?? 0),
                rankFrom: Number(formData.get("rankFrom") ?? 1),
                rankTo: Number(formData.get("rankTo") ?? 1),
                itemName: String(formData.get("itemName") ?? ""),
              };
              if (rewardGoodiePreview) rule.goodieImageUrl = rewardGoodiePreview;
              if (contestId) {
                const roundId = rewardAddScope === "round" ? rewardAddRoundId : undefined;
                const res = await fetch("/api/admin/reward-rules", {
                  method: "POST", headers: { "content-type": "application/json" },
                  body: JSON.stringify({ ...rule, scope: rewardAddScope, contestId, roundId, status: "active" }),
                });
                if (!res.ok) { const d = (await res.json()) as { error?: string }; toast.error(d.error ?? "Failed."); return; }
                toast.success("Reward rule added.");
                const rewardResponse = await fetch("/api/admin/reward-rules", { cache: "no-store" });
                const rewardData = (await rewardResponse.json()) as { rules?: Array<{ _id?: string; title: string; rankFrom: number; rankTo: number; amount: number; rewardType: string; status: string; contestId?: string; itemName?: string; goodieImageUrl?: string }> };
                if (rewardResponse.ok) setRewardRules((rewardData.rules ?? []).filter((r) => r.contestId === contestId));
              } else {
                const pendRule: Record<string, unknown> = { ...rule };
                if (rewardGoodiePreview) pendRule.goodieImageUrl = rewardGoodiePreview;
                setPendingRewards((prev) => [...prev, pendRule as typeof prev[number]]);
                toast.success("Reward rule added (saved with contest).");
              }
              formEl.reset();
              setRewardGoodiePreview("");
              setRewardAddRoundId("");
            } catch { toast.error("Failed to add reward rule."); }
          }}>
            <div className="input-field"><label>Title</label><input name="title" required placeholder="e.g. Winner prize, Runner-up gift" className="input-control" /></div>

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
              <div className="input-field">
                <label>Scope</label>
                <div style={{ display: "flex", gap: 8, marginTop: 4 }}>
                  <button type="button" className={`btn-compact ${rewardAddScope === "contest" ? "btn-compact-primary" : ""}`} onClick={() => setRewardAddScope("contest")} style={{ flex: 1 }}>Contest-wide</button>
                  <button type="button" className={`btn-compact ${rewardAddScope === "round" ? "btn-compact-primary" : ""}`} onClick={() => setRewardAddScope("round")} style={{ flex: 1 }}>Round-specific</button>
                </div>
              </div>
              <div className="input-field">
                <label>Reward type</label>
                <select name="rewardType" value={rewardAddType} onChange={(ev) => setRewardAddType(ev.target.value)} className="input-control">
                  <option value="cash">Cash prize</option>
                  <option value="goodie">Goodie / Merch</option>
                  <option value="appliance">Appliance</option>
                  <option value="other">Other</option>
                </select>
              </div>
            </div>

            {rewardAddScope === "round" && allRounds.length > 0 ? (
              <div className="input-field">
                <label>Select round</label>
                <select value={rewardAddRoundId} onChange={(ev) => setRewardAddRoundId(ev.target.value)} className="input-control" required>
                  <option value="">Choose a round...</option>
                  {allRounds.map((r) => <option key={r.id} value={r.id}>{r.label}</option>)}
                </select>
              </div>
            ) : rewardAddScope === "round" && allRounds.length === 0 ? (
              <p style={{ fontSize: 13, color: "var(--text-secondary)", fontStyle: "italic" }}>Add rounds in the previous step before assigning round-specific rewards.</p>
            ) : null}

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 16 }}>
              <div className="input-field">
                <label>Rank from</label>
                <input name="rankFrom" type="number" min="1" defaultValue="1" required className="input-control" />
              </div>
              <div className="input-field">
                <label>Rank to</label>
                <input name="rankTo" type="number" min="1" defaultValue="1" required className="input-control" />
              </div>
              {rewardAddType === "cash" ? (
                <div className="input-field">
                  <label>Amount (₹)</label>
                  <input name="amount" type="number" min="0" defaultValue="0" required className="input-control" />
                </div>
              ) : null}
            </div>

            {rewardAddType !== "cash" ? (
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
                <div className="input-field"><label>Item name</label><input name="itemName" placeholder="Trophy, medal, phone, kit..." className="input-control" /></div>
                <div className="input-field">
                  <label>Item image</label>
                  <div style={{ display: "flex", gap: 8, alignItems: "center", marginTop: 4 }}>
                    <input type="file" accept="image/jpeg,image/png,image/webp" id="goodie-upload" className="input-control" style={{ flex: 1, padding: 10, minHeight: 44 }} onChange={async (ev) => {
                      const f = ev.target.files?.[0]; if (!f) return;
                      try {
                        const fd = new FormData(); fd.set("file", f);
                        const r = await fetch("/api/uploads/reward-goodie-image", { method: "POST", body: fd });
                        const d = (await r.json()) as { url?: string; error?: string };
                        if (r.ok && d.url) {
                          setRewardGoodiePreview(d.url);
                          toast.success("Goodie image uploaded.");
                        } else toast.error(d.error ?? "Upload failed.");
                      } catch { toast.error("Upload failed."); }
                    }} />
                  </div>
                  {rewardGoodiePreview ? (
                    <div style={{ marginTop: 8, display: "flex", alignItems: "center", gap: 10 }}>
                      <img src={rewardGoodiePreview} alt="Preview" style={{ width: 64, height: 64, borderRadius: 8, objectFit: "cover", border: "1px solid var(--glass-border)" }} />
                      <span style={{ fontSize: 12, color: "var(--text-muted)" }}>Image uploaded</span>
                      <button className="btn-compact" type="button" onClick={() => setRewardGoodiePreview("")} style={{ fontSize: 12, minHeight: 30 }}>Remove</button>
                    </div>
                  ) : null}
                </div>
              </div>
            ) : (
              <input name="amount" type="hidden" value="0" />
            )}

            <button className="btn-compact btn-compact-primary" type="submit" style={{ justifySelf: "start" }}>
              Add reward rule
            </button>
          </form>
        </div>

        {allRules.length > 0 ? (
          <div style={{ display: "grid", gap: 20 }}>
            {Object.entries(grouped).map(([scopeKey, scopeRules]) => (
              <div key={scopeKey} style={{ border: "1px solid var(--glass-border)", borderRadius: "var(--radius-md)", overflow: "hidden" }}>
                <div style={{ padding: "12px 18px", background: "var(--card-bg)", borderBottom: "1px solid var(--glass-border)", display: "flex", alignItems: "center", gap: 10 }}>
                  <span className={`pill-soft ${scopeKey === "contest" ? "pill-soft-success" : "pill-soft-primary"}`} style={{ fontSize: 11, textTransform: "uppercase", letterSpacing: "0.04em" }}>
                    {scopeKey === "contest" ? "Contest-wide" : "Round-specific"}
                  </span>
                  <span style={{ fontSize: 13, color: "var(--text-secondary)" }}>{scopeRules.length} rule{scopeRules.length !== 1 ? "s" : ""}</span>
                </div>
                <div className="table-wrap">
                  <table className="table-inner">
                    <thead><tr><th>Title</th><th>Ranks</th><th>Amount</th><th>Type</th><th>Goodie</th><th>Status</th></tr></thead>
                    <tbody>
                      {scopeRules.map((rule, i) => (
                        <tr key={rule._id ?? i}>
                          <td><strong style={{ fontSize: 14 }}>{rule.title}</strong></td>
                          <td>{rule.rankFrom}&ndash;{rule.rankTo}</td>
                          <td><strong>₹{rule.amount.toLocaleString("en-IN")}</strong></td>
                          <td><span className="pill-soft pill-soft-neutral" style={{ fontSize: 11, textTransform: "capitalize" }}>{rule.rewardType}</span></td>
                          <td>{rule.goodieImageUrl ? <img src={rule.goodieImageUrl} alt="" style={{ width: 36, height: 36, borderRadius: 6, objectFit: "cover" }} /> : rule.itemName ?? <span style={{ color: "var(--text-muted)" }}>&mdash;</span>}</td>
                          <td><span className={`pill-soft ${(rule.status ?? "active") === "active" ? "pill-soft-success" : "pill-soft-neutral"}`}>{rule.status ?? "pending"}</span></td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div style={{ padding: 32, textAlign: "center", border: "1px dashed var(--glass-border)", borderRadius: "var(--radius-md)", color: "var(--text-muted)", fontSize: 14 }}>
            No reward rules yet. Use the form above to add contest-wide or round-specific prizes.
          </div>
        )}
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
                try {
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
                } catch { setStatus("error"); setMessage("Draft save failed."); toast.error("Draft save failed."); }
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
