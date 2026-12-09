"use client";

import Link from "next/link";
import { useMemo } from "react";
import { CoverArt, coverGround } from "@/components/cover-art";
import { Icon, StarIcon } from "@/components/icons";
import { RestaurantSearch } from "@/components/restaurant-search";
import { MatchPill, heldReason } from "@/components/match";
import { useStore } from "@/lib/client/store";
import { DEMO_MENU, demoRecommendation } from "@/lib/reco/demo";
import { commonReasons, topReasons } from "@/lib/reco/reasons";

/** The hero's phone: the real engine ranking a sample menu, for an example taste or yours once set. */
function PhoneDemo() {
  const { profile, profileTouched, feedback, hydrated } = useStore();
  const mine = hydrated && profileTouched;
  const { menu, rec } = useMemo(() => (mine ? demoRecommendation(profile, feedback) : demoRecommendation()), [mine, profile, feedback]);
  const common = commonReasons(rec);
  const held = rec.heldBack[0];
  const top = rec.picks[0];
  return (
    <div className="relative mx-auto w-full max-w-[340px] xl:mr-24">
      {/* Floating callouts (decorative; the phone carries the same facts as text). */}
      {top && (
        <div aria-hidden="true" className="absolute -left-40 top-20 z-10 hidden w-44 -rotate-3 rounded-2xl bg-card p-3 shadow-[var(--float)] xl:block">
          <p className="font-mono text-[10.5px] font-medium uppercase tracking-[0.08em] text-sub">Top pick</p>
          <p className="mt-1 text-[15px] font-semibold leading-tight">{top.dish.name}</p>
          <p className="mt-2 text-[28px] font-bold leading-none tracking-[-0.03em] text-ok">{top.score}</p>
        </div>
      )}
      {held && (
        <div aria-hidden="true" className="absolute -right-44 top-60 z-10 hidden w-48 rotate-2 rounded-2xl bg-card p-3 shadow-[var(--float)] xl:block">
          <p className="flex items-center gap-1.5 font-mono text-[10.5px] font-medium uppercase tracking-[0.08em] text-no">
            <Icon name="alert" size={13} /> Held back
          </p>
          <p className="mt-1 text-[15px] font-semibold leading-tight">{held.dish.name}</p>
          <p className="mt-0.5 text-[12.5px] text-sub">Clashes with what you avoid</p>
        </div>
      )}
      <div aria-hidden="true" className="absolute -bottom-6 left-1/2 z-10 hidden -translate-x-1/2 -rotate-1 items-center gap-2 whitespace-nowrap rounded-full bg-card py-2 pl-3 pr-4 shadow-[var(--float)] xl:flex">
        <span className="flex">
          {[0, 1, 2, 3, 4].map((i) => (
            <StarIcon key={i} filled={i < 4} size={16} />
          ))}
        </span>
        <span className="text-[13px] font-semibold">Rate it, next menu learns</span>
      </div>

      <div className="rounded-[46px] border-[9px] border-[#0d0d12] bg-[#0d0d12] shadow-[0_40px_80px_-40px_rgb(30_24_60/0.55)]">
        <div className="relative overflow-hidden rounded-[37px] bg-card">
          <div className="grid h-36 grid-cols-[auto_1fr] items-end gap-3 px-5 pb-4" style={{ background: coverGround(menu.cuisine) }}>
            <CoverArt cuisine={menu.cuisine} className="h-24 w-auto" />
            <div className="pb-1">
              <p className="text-[18px] font-bold leading-tight tracking-[-0.02em] text-ink">{menu.title}</p>
              <p className="text-[12.5px] font-semibold text-ink/75">Sample menu · {menu.items.length} dishes</p>
            </div>
          </div>
          <div className="grid gap-0.5 px-4 pb-4 pt-3">
            <p className="mb-1 text-[12.5px] leading-snug text-sub">{mine ? "Ranked for your taste" : "Ranked for an example taste: loves pork and mushrooms, mild heat, no shellfish"}</p>
            {rec.picks.slice(0, 3).map((p, i) => (
              <div key={p.dish.key} className="grid grid-cols-[18px_1fr_auto] items-start gap-2.5 border-b border-line py-2.5 last:border-0">
                <span className="pt-0.5 text-[12.5px] font-semibold text-sub">{i + 1}</span>
                <span className="min-w-0">
                  <span className="block text-[14.5px] font-semibold leading-snug">{p.dish.name}</span>
                  <span className="block truncate text-[12.5px] text-ok">{topReasons(p, 2, common).map((r) => r.text).join(" · ") || "A solid choice here"}</span>
                </span>
                <MatchPill r={p} long />
              </div>
            ))}
            {held && (
              <div className="mt-1 flex items-center justify-between gap-2 rounded-2xl bg-no-soft px-3 py-2 text-[12.5px] text-no">
                <span className="flex min-w-0 items-center gap-1.5 font-semibold">
                  <Icon name="alert" size={15} />
                  <span className="truncate">{held.dish.name}</span>
                </span>
                <span className="flex-none">{heldReason(held)}</span>
              </div>
            )}
            <Link href={`/m/${menu.id}`} className="btn btn-primary mt-3 w-full">
              See the whole menu ranked <span aria-hidden="true">→</span>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

function YourMenus() {
  const { menus, hydrated, removeMenu } = useStore();
  if (!hydrated || menus.length === 0) return null;
  return (
    <section aria-labelledby="mine-h" className="page mt-16">
      <h2 id="mine-h" className="text-[28px] font-bold tracking-[-0.03em] md:text-[36px]">
        Your menus
      </h2>
      <ul className="mt-5 grid gap-3 md:grid-cols-2 lg:grid-cols-3">
        {menus.map((m) => (
          <li key={m.id} className="card flex items-center gap-2 pr-2 transition-shadow hover:shadow-[var(--shadow)]">
            <Link href={`/m/${m.id}`} className="flex min-w-0 flex-1 items-center gap-4 rounded-[22px] p-4">
              <span className="grid h-14 w-16 flex-none place-items-center rounded-2xl" style={{ background: coverGround(m.cuisine) }}>
                <CoverArt cuisine={m.cuisine} className="h-12 w-auto" />
              </span>
              <span className="min-w-0">
                <span className="block truncate font-semibold">{m.title}</span>
                <span className="block text-[13.5px] text-sub">
                  {m.items.length} dishes · {m.source === "scan" ? "scanned" : "typed"} {new Date(m.createdAt).toLocaleDateString()}
                </span>
              </span>
            </Link>
            <button type="button" className="grid h-11 w-11 flex-none place-items-center rounded-full text-sub hover:bg-surf hover:text-no" onClick={() => removeMenu(m.id)} aria-label={`Remove ${m.title}`}>
              <Icon name="trash" size={19} />
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}

const STEPS = [
  { tag: "01 · Pick", title: "Pick a menu", body: "Choose a local restaurant, snap a photo, or paste the text. Photos are read on your device and never uploaded." },
  { tag: "02 · Rank", title: "See it ranked", body: "Every dish gets a match score with the reasons behind it. Anything you avoid is held back, never called safe." },
  { tag: "03 · Learn", title: "Rate what you ate", body: "Your ratings tune the next menu. No account needed; sign in only if you want it on every device." },
];

export function Home() {
  return (
    <div>
      <section className="wash -mt-[84px] overflow-x-clip pb-16 pt-[116px] md:-mt-[96px] md:pb-24 md:pt-[150px]">
        <div className="page grid items-center gap-12 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)] lg:gap-8">
          <div className="grid justify-items-start gap-6">
            <p className="flex items-center gap-2.5 rounded-full border border-line bg-card py-1.5 pl-1.5 pr-4 text-[14px] font-medium text-sub">
              <span className="flex" aria-hidden="true">
                {(["japanese", "italian", "indian", "mexican"] as const).map((c, i) => (
                  <span key={c} className="grid h-7 w-7 place-items-center overflow-hidden rounded-full border-2 border-card" style={{ background: coverGround(c), marginLeft: i ? -8 : 0 }}>
                    <CoverArt cuisine={c} className="h-6 w-auto" />
                  </span>
                ))}
              </span>
              Free, no sign-up, works on any menu
            </p>
            <h1 className="text-[44px] font-bold leading-[1.02] tracking-[-0.035em] text-balance md:text-[60px] xl:text-[64px]">
              Every menu, ranked for <span className="grad-text">your taste.</span>
            </h1>
            <p className="max-w-[46ch] text-[17px] leading-relaxed text-sub md:text-[19px]">
              Pick a restaurant or snap a menu. Dishwise scores every dish for what you like, shows why, and holds back anything you avoid.
            </p>
            <div className="flex flex-wrap gap-3">
              <a href="#restaurants" className="btn btn-primary btn-lg">
                <Icon name="search" size={19} />
                Find a restaurant
              </a>
              <Link href="/scan" className="btn btn-secondary btn-lg">
                <Icon name="camera" size={19} />
                Scan a menu
              </Link>
            </div>
            <p className="text-[14.5px] text-sub">
              Or <Link href="/scan?mode=type" className="link">paste a menu</Link> · <Link href={`/m/${DEMO_MENU}`} className="link">try a sample</Link>
            </p>
          </div>
          <PhoneDemo />
        </div>
      </section>

      <RestaurantSearch />

      <YourMenus />

      <section aria-labelledby="how-h" className="page mt-20">
        <h2 id="how-h" className="text-[32px] font-bold leading-[1.05] tracking-[-0.035em] md:text-[48px]">
          Three steps. <span className="text-sub">That&apos;s it.</span>
        </h2>
        <ol className="mt-8 grid gap-4 md:grid-cols-3">
          {STEPS.map((s) => (
            <li key={s.title} className="panel grid content-start gap-3 p-6 md:p-8">
              <span className="tag justify-self-start">{s.tag}</span>
              <span className="mt-2 block text-[22px] font-bold tracking-[-0.02em]">{s.title}</span>
              <span className="block text-[15.5px] leading-relaxed text-sub">{s.body}</span>
            </li>
          ))}
        </ol>
        <Link href="/how" className="link mt-6 inline-block">
          See how the scoring works
        </Link>
      </section>
    </div>
  );
}
