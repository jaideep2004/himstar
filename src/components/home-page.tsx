"use client";

import Link from "next/link";
import Image from "next/image";
import { useEffect, useState, type CSSProperties } from "react";
import { PublicHeader } from "@/components/public-header";
import { BannerCarousel } from "@/components/banner-carousel";

type CategoryProp = { name: string; slug: string; imageUrl: string | null };
type ContestProp = { _id: string; title: string; slug: string; bannerUrl: string | null; heroImageUrl: string | null; prizePool: number; entryFee: number; state: string };

const catThemes = [
	{ icon: "♪", accent: "#c084fc", gradient: "linear-gradient(145deg, #2b0f45 0%, #1a1025 100%)" },
	{ icon: "✦", accent: "#60a5fa", gradient: "linear-gradient(145deg, #0f1f45 0%, #101825 100%)" },
	{ icon: "▣", accent: "#f59e0b", gradient: "linear-gradient(145deg, #3a2218 0%, #161210 100%)" },
	{ icon: "◎", accent: "#34d399", gradient: "linear-gradient(145deg, #0f3b2e 0%, #101d18 100%)" },
	{ icon: "⚘", accent: "#f472b6", gradient: "linear-gradient(145deg, #3a1f2e 0%, #161014 100%)" },
	{ icon: "◇", accent: "#fb923c", gradient: "linear-gradient(145deg, #3a2a12 0%, #161410 100%)" },
	{ icon: "⊞", accent: "#a78bfa", gradient: "linear-gradient(145deg, #1f1447 0%, #11101d 100%)" },
	{ icon: "⊡", accent: "#2dd4bf", gradient: "linear-gradient(145deg, #0f3338 0%, #10181a 100%)" },
];

const stats = [
	["[T]", "500+", "Live Contests"],
	["[U]", "50K+", "Active Talents"],
	["[W]", "Rs.2Cr+", "Rewards Distributed"],
	["[G]", "10+", "Countries"],
];

const steps = [
	["01", "/images/user1.png", "Create Your Profile", "Sign up, complete your profile, and get verified."],
	["02", "/images/user2.png", "Join Contests", "Explore contests that match your talent and passion."],
	["03", "/images/user3.png", "Showcase & Compete", "Submit entries, get votes, and impress judges."],
	["04", "/images/user4.png", "Win & Earn", "Win rewards, cash prizes, and build your reputation."],
];

const stateLabels: Record<string, string> = {
	registration_open: "Open for registration",
	running: "Live now",
	completed: "Completed",
	draft: "Coming soon",
	published: "Coming soon",
};

export function HomePage() {
	const [categories, setCategories] = useState<CategoryProp[]>([]);
	const [contests, setContests] = useState<ContestProp[]>([]);

	useEffect(() => {
		async function load() {
			try {
				const [catRes, conRes] = await Promise.all([
					fetch("/api/contest-categories"),
					fetch("/api/contests"),
				]);
				if (catRes.ok) {
					const catData = (await catRes.json()) as { categories?: CategoryProp[] };
					setCategories(catData.categories ?? []);
				}
				if (conRes.ok) {
					const conData = (await conRes.json()) as { contests?: ContestProp[] };
					setContests(
						(conData.contests ?? []).map((c) => ({
							_id: c._id ?? "",
							title: c.title ?? "",
							slug: c.slug ?? "",
							bannerUrl: c.bannerUrl ?? null,
							heroImageUrl: c.heroImageUrl ?? null,
							prizePool: Number(c.prizePool ?? 0),
							entryFee: Number(c.entryFee ?? 0),
							state: c.state ?? "draft",
						})),
					);
				}
		} catch { /* fetch errors silently ignored — data defaults to empty */ }
	}
		void load();
	}, []);

	const premiumContests = contests.filter((c) => c.state === "registration_open" || c.state === "running").slice(0, 6);
	const catDecor = categories.map((c, i) => ({ ...c, ...catThemes[i % catThemes.length] }));
	return (
		<main className='home-page'>
			<PublicHeader />
			<div className='home-shell'>

				<BannerCarousel />

				<section className='home-hero'>
					<div className='home-copy'>
						<p className='eyebrow'>India&apos;s premier talent platform</p>
						<h1>
							Your Talent.{" "}
							<span className='gradient-text'>The World&apos;s Stage.</span>
						</h1>
						<p>
							Join exciting contests, showcase your talent, win rewards, and
							build your legacy with Himstar.
						</p>
						<div className='home-cta-row'>
							<Link className='primary-link' href='/contests'>
								Explore Contests
								<span aria-hidden='true'>-&gt;</span>
							</Link>
							<Link className='secondary-link' href='#how-it-works'>
								How It Works
								<span aria-hidden='true'>[play]</span>
							</Link>
						</div>

						<div className='trust-row'>
							<span>Trusted by 50,000+ talented individuals</span>
							<Image
								src='/images/hpeople.png'
								alt=''
								width={185}
								height={42}
							/>
							<span className='rating-pill'>
								***** <small>4.8/5</small>
							</span>
						</div>

						<div className='featured-row' aria-label='Featured in'>
							<span>Forbes</span>
							<span>YourStory</span>
							<span>Inc42</span>
							<span>BusinessLine</span>
						</div>
					</div>

					<div className='hero-art' aria-label='Talent stage artwork'></div>
				</section>
			</div>

			<section className='home-stats' aria-label='Platform numbers'>
				{stats.map(([icon, value, label]) => (
					<article key={label}>
						<span className='stat-icon' aria-hidden='true'>
							{icon}
						</span>
						<div>
							<strong>{value}</strong>
							<span>{label}</span>
						</div>
					</article>
				))}
			</section>

			<section className='section-heading' id='how-it-works'>
				<p className='eyebrow' style={{ margin: "0 auto" }}>
					Simple steps, endless opportunities
				</p>
				<h2>
					How <span className='gradient-text'>Himstar</span> Works
				</h2>
			</section>

			<section className='home-steps' aria-label='How Himstar works'>
				{steps.map(([index, img, title, detail]) => (
					<article className='step-card glass-card' key={title}>
						<span>{index}</span>
						<div className='step-image-wrap'>
							<Image src={img} alt='' width={80} height={80} className='step-user-img' />
						</div>
						<h3>{title}</h3>
						<p>{detail}</p>
					</article>
				))}
			</section>

			<div className='center-row'>
				<Link className='primary-link' href='/register'>
					Start Your Journey
					<span aria-hidden='true'>-&gt;</span>
				</Link>
			</div>

			<section className='section-heading'>
				<p className='eyebrow' style={{ margin: "0 auto" }}>
					Endless talent, endless possibilities
				</p>
				<h2>Explore Contest Categories</h2>
			</section>

			<section className='category-grid' aria-label='Contest categories'>
				{catDecor.length > 0
					? catDecor.map((cat, i) => (
							<Link
								key={cat.slug}
								href={`/contests?category=${cat.slug}`}
								className='cat-card'
								style={
									{
										"--accent": cat.accent,
										"--grad": cat.gradient,
										animation: `fadeSlideIn 0.4s ease ${i * 0.07}s both`,
									} as CSSProperties
								}
							>
								<span className='cat-card-bg' />
								<span className='cat-card-icon' aria-hidden='true'>
									{cat.icon}
								</span>
								<h3 className='cat-card-title'>{cat.name}</h3>
								<span className='cat-card-arrow'>
									<span>&rarr;</span>
								</span>
							</Link>
						))
					: catThemes.slice(0, 7).map((theme, i) => (
							<article
								key={theme.icon}
								className='cat-card'
								style={
									{
										"--accent": theme.accent,
										"--grad": theme.gradient,
										animation: `fadeSlideIn 0.4s ease ${i * 0.07}s both`,
									} as CSSProperties
								}
							>
								<span className='cat-card-bg' />
								<span className='cat-card-icon' aria-hidden='true'>
									{theme.icon}
								</span>
								<h3 className='cat-card-title'>Discover</h3>
								<span className='cat-card-arrow'>
									<span>&rarr;</span>
								</span>
							</article>
						))}
			</section>

			{premiumContests.length > 0 ? (
				<>
					<section className='section-heading'>
						<p className='eyebrow' style={{ margin: "0 auto" }}>Premium showcases</p>
						<h2>
							Active <span className='gradient-text'>Contests</span>
						</h2>
					</section>
					<section className='contest-showcase' aria-label='Active contests'>
						{premiumContests.map((c, i) => (
							<Link
								key={c._id}
								href={`/contests/${c.slug}`}
								className='contest-card'
								style={{ animation: `fadeSlideIn 0.5s ease ${i * 0.08}s both` }}
							>
								<span className='contest-card-bg' />
								{c.bannerUrl || c.heroImageUrl ? (
									<div className='contest-card-img'>
										<img src={c.bannerUrl ?? c.heroImageUrl!} alt={c.title} />
										<span className='contest-card-shine' />
									</div>
								) : (
									<div className='contest-card-img contest-card-img--empty'>
										<span className='contest-card-shine' />
										<span className='contest-card-fallback-icon'>⊡</span>
									</div>
								)}
								<div className='contest-card-body'>
									<span className='contest-card-state'>{stateLabels[c.state] ?? c.state}</span>
									<h3 className='contest-card-title'>{c.title}</h3>
									<div className='contest-card-footer'>
										<span className='contest-card-prize'>
											<span className='contest-card-rupee'>₹</span>
											{Number(c.prizePool || 0).toLocaleString("en-IN")}
											<small>prize pool</small>
										</span>
										<span className='contest-card-entry'>
											{Number(c.entryFee || 0) > 0 ? `₹${Number(c.entryFee)}` : "Free"}
										</span>
									</div>
								</div>
							</Link>
						))}
					</section>
				</>
			) : null}

			<section className='cta-band'>
				<Link className='app-logo' href='/'>
					{/* eslint-disable-next-line @next/next/no-img-element */}
					<img src='/images/bharatsetu.png' alt='' className='app-logo-mark' />
					Himstar
				</Link>
				<div>
					<h2>Ready to become the <span className='gradient-text'>next Himstar</span>?</h2>
					<p>Join today and take the first step towards your dream. Showcase your talent, compete with the best, and win rewards that celebrate your greatness.</p>
					<Link className='primary-link' href='/register'>
						Start Your Journey
						<span aria-hidden='true'>-&gt;</span>
					</Link>
				</div>
			</section>
		</main>
	);
}
