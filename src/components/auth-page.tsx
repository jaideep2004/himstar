"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState, type FormEvent } from "react";
import EmailOutlined from "@mui/icons-material/EmailOutlined";
import Facebook from "@mui/icons-material/Facebook";
import Google from "@mui/icons-material/Google";
import GroupsOutlined from "@mui/icons-material/GroupsOutlined";
import LanguageOutlined from "@mui/icons-material/LanguageOutlined";
import LockOutlined from "@mui/icons-material/LockOutlined";
import PersonOutlineOutlined from "@mui/icons-material/PersonOutlineOutlined";
import PhoneIphoneOutlined from "@mui/icons-material/PhoneIphoneOutlined";
import ShieldOutlined from "@mui/icons-material/ShieldOutlined";
import StarOutlineOutlined from "@mui/icons-material/StarOutlineOutlined";
import VisibilityOffOutlined from "@mui/icons-material/VisibilityOffOutlined";
import VisibilityOutlined from "@mui/icons-material/VisibilityOutlined";
import { getRoleDashboardPath } from "@/domains/auth/services/role-redirect";
import { ThemeToggle } from "@/components/theme-toggle";

type LocationOption = {
  name: string;
  iso2?: string;
  state_code?: string;
};

type ContestCategory = {
  name: string;
  slug: string;
};

const benefits = [
  [<StarOutlineOutlined key="contest" />, "Exciting Contests", "Participate in contests across different categories."],
  [<ShieldOutlined key="reward" />, "Win Rewards", "Cash prizes, exclusive perks, and much more."],
  [<GroupsOutlined key="legacy" />, "Build Your Legacy", "Climb the leaderboard and become an inspiration."],
];

export function AuthPage({ mode }: { mode: "login" | "register" }) {
  const isRegister = mode === "register";
  const router = useRouter();
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle");
  const [message, setMessage] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [countries, setCountries] = useState<LocationOption[]>([]);
  const [states, setStates] = useState<LocationOption[]>([]);
  const [cities, setCities] = useState<LocationOption[]>([]);
  const [categories, setCategories] = useState<ContestCategory[]>([]);
  const [countryCode, setCountryCode] = useState("");
  const [stateCode, setStateCode] = useState("");

  useEffect(() => {
    if (!isRegister) {
      return;
    }

    let ignore = false;

    async function loadRegisterData() {
      const [countryResponse, categoryResponse] = await Promise.all([
        fetch("/api/locations/countries", { cache: "force-cache" }),
        fetch("/api/contest-categories", { cache: "no-store" }),
      ]);
      if (ignore) {
        return;
      }
      if (countryResponse.ok) {
        const data = (await countryResponse.json()) as { countries?: LocationOption[] };
        setCountries(data.countries ?? []);
      }
      if (categoryResponse.ok) {
        const data = (await categoryResponse.json()) as { categories?: ContestCategory[] };
        setCategories(data.categories ?? []);
      }
    }

    void loadRegisterData();

    return () => {
      ignore = true;
    };
  }, [isRegister]);

  useEffect(() => {
    if (!countryCode) {
      return;
    }

    let ignore = false;

    async function loadStates() {
      const response = await fetch(`/api/locations/states?countryCode=${countryCode}`, { cache: "force-cache" });
      const data = (await response.json()) as { states?: LocationOption[] };
      if (!ignore && response.ok) {
        setStates(data.states ?? []);
        setStateCode("");
        setCities([]);
      }
    }

    void loadStates();
    return () => {
      ignore = true;
    };
  }, [countryCode]);

  useEffect(() => {
    if (!countryCode || !stateCode) {
      return;
    }

    let ignore = false;

    async function loadCities() {
      const response = await fetch(`/api/locations/cities?countryCode=${countryCode}&stateCode=${stateCode}`, { cache: "force-cache" });
      const data = (await response.json()) as { cities?: LocationOption[] };
      if (!ignore && response.ok) {
        setCities(data.cities ?? []);
      }
    }

    void loadCities();
    return () => {
      ignore = true;
    };
  }, [countryCode, stateCode]);

  const countryName = useMemo(
    () => countries.find((country) => country.iso2 === countryCode)?.name ?? "",
    [countries, countryCode],
  );
  const stateName = useMemo(
    () => states.find((state) => (state.iso2 ?? state.state_code) === stateCode)?.name ?? "",
    [states, stateCode],
  );

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setStatus("loading");
    setMessage("");

    const form = new FormData(event.currentTarget);
    const payload = isRegister
      ? {
          name: String(form.get("name") ?? ""),
          phone: String(form.get("phone") ?? ""),
          email: String(form.get("email") ?? ""),
          age: Number(form.get("age") ?? 0),
          address: {
            countryCode,
            countryName,
            stateCode,
            stateName,
            cityName: String(form.get("cityName") ?? ""),
            line1: String(form.get("addressLine1") ?? "") || undefined,
          },
          contestCategoryInterested: String(form.get("contestCategoryInterested") ?? ""),
          password: String(form.get("password") ?? ""),
          role: "participant",
          ref: new URLSearchParams(window.location.search).get("ref") || undefined,
        }
      : {
          email: String(form.get("email") ?? ""),
          password: String(form.get("password") ?? ""),
        };

    const response = await fetch(isRegister ? "/api/auth/register" : "/api/auth/login", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(payload),
    });
    const data = (await response.json()) as {
      error?: string;
      user?: { role?: string };
    };

    if (!response.ok) {
      setStatus("error");
      setMessage(data.error ?? "Authentication failed. Check credentials and try again.");
      return;
    }

    setStatus("success");
    setMessage(isRegister ? "Account created. Redirecting…" : "Login complete. Redirecting…");
    router.push(getRoleDashboardPath(data.user?.role));
  }

  return (
    <main className="auth-page">
      <section className="auth-shell">
        <aside className="auth-brand-panel">
          <Link className="app-logo" href="/">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/images/bharatsetu.png" alt="" className="app-logo-mark" />
            Himstar
          </Link>

          <div className="auth-brand-copy">
            <h1>
              Where Talent Meets Opportunity.{" "}
              <span className="gradient-text">You Become a Star.</span>
            </h1>
            <p>
              Join contests, showcase your talent, win rewards, and build your legacy
              with Himstar.
            </p>
          </div>

          <div className="auth-benefits">
            {benefits.map(([icon, title, detail]) => (
              <article className="auth-benefit" key={String(title)}>
                <span aria-hidden="true">{icon}</span>
                <div>
                  <h3>{title}</h3>
                  <p>{detail}</p>
                </div>
              </article>
            ))}
          </div>

          <div className="auth-stage" aria-hidden="true">
            <span className="giant-star">*</span>
          </div>
        </aside>

        <section className="auth-card" aria-label={isRegister ? "Sign Up" : "Login"}>
          <div className="auth-topline">
            <ThemeToggle />
            <span className="language-pill">
              <LanguageOutlined aria-hidden="true" /> English
            </span>
          </div>

          <h2>{isRegister ? "Create Account" : "Welcome Back"}</h2>
          <p>
            {isRegister
              ? "Sign up to begin your Himstar journey."
              : "Log in to continue your Himstar journey."}
          </p>

          <div className="auth-tabs" aria-hidden="true">
            <span className="auth-tab auth-tab-active">Email / Phone</span>
            <span className="auth-tab">Username</span>
          </div>

          <form className={`auth-form ${isRegister ? "auth-form-register" : ""}`} onSubmit={handleSubmit}>
            {isRegister ? (
              <>
                <label>
                  Full name
                  <div className="auth-field">
                    <PersonOutlineOutlined aria-hidden="true" />
                    <input name="name" autoComplete="name" placeholder="Enter your name…" required />
                  </div>
                </label>
                <label>
                  Phone Number
                  <div className="auth-field">
                    <PhoneIphoneOutlined aria-hidden="true" />
                    <input name="phone" type="tel" autoComplete="tel" placeholder="+91 98765 43210…" required />
                  </div>
                </label>
                <label>
                  Age
                  <div className="auth-field">
                    <PersonOutlineOutlined aria-hidden="true" />
                    <input name="age" type="number" min="1" max="120" placeholder="18" required />
                  </div>
                </label>
                <label>
                  Interested category
                  <div className="auth-field">
                    <StarOutlineOutlined aria-hidden="true" />
                    <select name="contestCategoryInterested" required defaultValue="">
                      <option value="" disabled>
                        Select category
                      </option>
                      {categories.map((category) => (
                        <option value={category.slug} key={category.slug}>
                          {category.name}
                        </option>
                      ))}
                    </select>
                  </div>
                </label>
                <label>
                  Country
                  <div className="auth-field">
                    <LanguageOutlined aria-hidden="true" />
                    <select
                      value={countryCode}
                      onChange={(event) => {
                        setCountryCode(event.target.value);
                        setStates([]);
                        setStateCode("");
                        setCities([]);
                      }}
                      required
                    >
                      <option value="" disabled>
                        Select country
                      </option>
                      {countries.map((country) => (
                        <option value={country.iso2} key={country.iso2 ?? country.name}>
                          {country.name}
                        </option>
                      ))}
                    </select>
                  </div>
                </label>
                <label>
                  State
                  <div className="auth-field">
                    <LanguageOutlined aria-hidden="true" />
                    <select
                      value={stateCode}
                      onChange={(event) => {
                        setStateCode(event.target.value);
                        setCities([]);
                      }}
                      required
                      disabled={!countryCode}
                    >
                      <option value="" disabled>
                        Select state
                      </option>
                      {states.map((state) => {
                        const value = state.iso2 ?? state.state_code ?? state.name;
                        return (
                          <option value={value} key={value}>
                            {state.name}
                          </option>
                        );
                      })}
                    </select>
                  </div>
                </label>
                <label>
                  City
                  <div className="auth-field">
                    <LanguageOutlined aria-hidden="true" />
                    <select name="cityName" required disabled={!stateCode} defaultValue="">
                      <option value="" disabled>
                        Select city
                      </option>
                      {cities.map((city) => (
                        <option value={city.name} key={city.name}>
                          {city.name}
                        </option>
                      ))}
                    </select>
                  </div>
                </label>
                <label className="auth-wide-field">
                  Address
                  <div className="auth-field">
                    <LanguageOutlined aria-hidden="true" />
                    <input name="addressLine1" autoComplete="street-address" placeholder="House / street / area" />
                  </div>
                </label>
              </>
            ) : null}

            <label>
              Email
              <div className="auth-field">
                <EmailOutlined aria-hidden="true" />
                <input
                  name="email"
                  type="email"
                  autoComplete="email"
                  spellCheck={false}
                  placeholder="you@himstar.in…"
                  required
                />
              </div>
            </label>

            <label>
              Password
              <div className="auth-field">
                <LockOutlined aria-hidden="true" />
                <input
                  name="password"
                  type={showPassword ? "text" : "password"}
                  autoComplete={isRegister ? "new-password" : "current-password"}
                  placeholder="Enter your password…"
                  required
                />
                <button
                  className="password-toggle"
                  type="button"
                  aria-label={showPassword ? "Hide Password" : "Show Password"}
                  onClick={() => setShowPassword((value) => !value)}
                >
                  {showPassword ? <VisibilityOffOutlined /> : <VisibilityOutlined />}
                </button>
              </div>
            </label>

            {message ? (
              <p className={`auth-message auth-message-${status} auth-wide-field`} aria-live="polite">
                {message}
              </p>
            ) : null}

            {!isRegister ? (
              <Link className="ghost-link auth-forgot-link auth-wide-field" href="/forgot-password">
                Forgot Password?
              </Link>
            ) : null}

            <button className="form-button auth-wide-field" type="submit" disabled={status === "loading"}>
              {status === "loading" ? "Please wait…" : isRegister ? "Sign Up" : "Log In"}
              <span aria-hidden="true">-&gt;</span>
            </button>
          </form>

          <div className="social-row" aria-label="Social login">
            <a href="/api/auth/google/start">
              <Google aria-hidden="true" />
              <span>Google</span>
            </a>
            <a href="/api/auth/google/start">
              <StarOutlineOutlined aria-hidden="true" />
              <span>Apple</span>
            </a>
            <a href="/api/auth/google/start">
              <Facebook aria-hidden="true" />
              <span>Facebook</span>
            </a>
          </div>

          <div className="auth-links">
            <Link href={isRegister ? "/login" : "/register"}>
              {isRegister ? "Already have an account? Log In" : "Don't have an account? Sign Up"}
            </Link>
          </div>
        </section>
      </section>

      <section className="auth-footer">
        <article>
          <ShieldOutlined aria-hidden="true" />
          <div>
            <strong>Secure & Trusted</strong>
            <span>Your data is protected.</span>
          </div>
        </article>
        <article>
          <StarOutlineOutlined aria-hidden="true" />
          <div>
            <strong>Fair & Transparent</strong>
            <span>Real judging and real results.</span>
          </div>
        </article>
        <article>
          <LanguageOutlined aria-hidden="true" />
          <div>
            <strong>Global Platform</strong>
            <span>Opportunities from around the world.</span>
          </div>
        </article>
        <article>
          <GroupsOutlined aria-hidden="true" />
          <div>
            <strong>24/7 Support</strong>
            <span>We are here to help you.</span>
          </div>
        </article>
      </section>
    </main>
  );
}
