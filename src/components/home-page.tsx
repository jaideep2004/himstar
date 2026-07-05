import Link from "next/link";
import Image from "next/image";
import type { CSSProperties } from "react";
import { ThemeToggle } from "@/components/theme-toggle";
import { BannerCarousel } from "@/components/banner-carousel";

const stats = [
	["[T]", "500+", "Live Contests"],
	["[U]", "50K+", "Active Talents"],
	["[W]", "Rs.2Cr+", "Rewards Distributed"],
	["[G]", "10+", "Countries"],
];

const steps = [
	[
		"01",
		"[+]",
		"Create Your Profile",
		"Sign up, complete your profile, and get verified.",
	],
	[
		"02",
		"[*]",
		"Join Contests",
		"Explore contests that match your talent and passion.",
	],
	[
		"03",
		"[^]",
		"Showcase & Compete",
		"Submit entries, get votes, and impress judges.",
	],
	[
		"04",
		"[$]",
		"Win & Earn",
		"Win rewards, cash prizes, and build your reputation.",
	],
];

const categories = [
	["Singing", "120+ Contests", "linear-gradient(145deg, #2b0f45, #10131d)"],
	["Dancing", "95+ Contests", "linear-gradient(145deg, #1f1447, #111827)"],
	[
		"Art & Painting",
		"70+ Contests",
		"linear-gradient(145deg, #3a2218, #10131d)",
	],
	["Photography", "60+ Contests", "linear-gradient(145deg, #102f3b, #10131d)"],
	["Writing", "80+ Contests", "linear-gradient(145deg, #2d2414, #10131d)"],
	["Fashion", "50+ Contests", "linear-gradient(145deg, #401331, #10131d)"],
	[
		"Other Talents",
		"100+ Contests",
		"linear-gradient(145deg, #172032, #10131d)",
	],
];

export function HomePage() {
	return (
		<main className='home-page'>
			<div className='home-shell'>
				<header className='home-nav' aria-label='Primary'>
					<Link className='app-logo' href='/'>
						<span className='app-logo-mark' aria-hidden='true'>
							*
						</span>
						Himstar
					</Link>
					<nav>
						<Link className='nav-link' href='/contests'>
							Contests
						</Link>
						<Link className='nav-link' href='/contests'>
							Talent
						</Link>
						<Link className='nav-link' href='/leaderboard'>
							Leaderboard
						</Link>
						<Link className='nav-link' href='#how-it-works'>
							How It Works
						</Link>
						<Link className='nav-link' href='/participant/wallet'>
							Rewards
						</Link>
					</nav>
					<div className='home-actions'>
						<ThemeToggle />
						<Link className='secondary-link' href='/login'>
							Log In
						</Link>
						<Link className='nav-cta' href='/register'>
							Sign Up
						</Link>
					</div>
				</header>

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
				{steps.map(([index, icon, title, detail]) => (
					<article className='step-card glass-card' key={title}>
						<span>{index}</span>
						<div className='step-icon' aria-hidden='true'>
							{icon}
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
				{categories.map(([title, count, tone]) => (
					<article
						className='category-card glass-card'
						key={title}
						style={{ "--tone": tone } as CSSProperties}>
						<span className='mini-icon' aria-hidden='true'>
							[*]
						</span>
						<h3>{title}</h3>
						<small>{count}</small>
					</article>
				))}
			</section>

			<section className='cta-band glass-card'>
				<Link className='app-logo' href='/'>
					<span className='app-logo-mark' aria-hidden='true'>
						*
					</span>
					Himstar
				</Link>
				<div>
					<h2>Ready to become the next Himstar?</h2>
					<p>Join today and take the first step towards your dream.</p>
					<Link className='primary-link' href='/register'>
						Sign Up Now
						<span aria-hidden='true'>-&gt;</span>
					</Link>
				</div>
			</section>
		</main>
	);
}
