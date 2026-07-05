"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

type Banner = {
  _id: string;
  title: string;
  imageUrl: string;
  href?: string;
  active: boolean;
};

export function BannerCarousel() {
  const [banners, setBanners] = useState<Banner[]>([]);
  const [current, setCurrent] = useState(0);

  useEffect(() => {
    let ignore = false;
    fetch("/api/public/banners", { cache: "no-store" })
      .then((res) => { if (!res.ok) throw new Error("Failed to fetch banners"); return res.json(); })
      .then((data) => { if (!ignore && data.banners?.length) setBanners(data.banners); })
      .catch(() => {});
    return () => { ignore = true; };
  }, []);

  useEffect(() => {
    if (banners.length < 2) return;
    const timer = setInterval(() => {
      setCurrent((prev) => (prev + 1) % banners.length);
    }, 5000);
    return () => clearInterval(timer);
  }, [banners.length]);

  if (!banners.length) return null;

  const banner = banners[current];

  const inner = (
    <div
      style={{
        width: "100%",
        height: "100%",
        backgroundImage: `url(${banner.imageUrl || ""})`,
        backgroundSize: "cover",
        backgroundPosition: "center",
        display: "flex",
        alignItems: "flex-end",
        padding: "24px 32px",
        borderRadius: "var(--radius-lg)",
      }}
    >
      <h3 style={{ margin: 0, color: "#fff", textShadow: "0 2px 8px rgba(0,0,0,0.6)", fontSize: 20 }}>{banner.title}</h3>
    </div>
  );

  return (
    <section style={{ marginBottom: 24, position: "relative" }}>
      {banner.href ? <Link href={banner.href}>{inner}</Link> : inner}
      {banners.length > 1 && (
        <div style={{ position: "absolute", bottom: 12, right: 16, display: "flex", gap: 6 }}>
          {banners.map((_, i) => (
            <button
              key={i}
              onClick={() => setCurrent(i)}
              style={{
                width: 8,
                height: 8,
                borderRadius: "50%",
                border: "none",
                background: i === current ? "#fff" : "rgba(255,255,255,0.4)",
                cursor: "pointer",
                padding: 0,
              }}
            />
          ))}
        </div>
      )}
    </section>
  );
}
