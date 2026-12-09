"use client";

import Link from "next/link";
import { useState } from "react";
import { CoverArt, coverGround } from "./cover-art";
import { Icon } from "./icons";
import { RESTAURANTS, searchRestaurants } from "@/lib/restaurants/catalog";
import { SAMPLE_MENUS } from "@/lib/menu/samples";

export function RestaurantSearch() {
  const [query, setQuery] = useState("");
  const restaurants = searchRestaurants(query);
  return (
    <section id="restaurants" aria-labelledby="restaurants-h" className="page mt-6 scroll-mt-28 md:mt-10">
      <div className="panel p-5 md:p-10">
        <div className="grid gap-5 md:grid-cols-[minmax(0,1fr)_minmax(280px,440px)] md:items-end md:gap-10">
          <div className="grid justify-items-start gap-3">
            <span className="tag">Champaign–Urbana · {RESTAURANTS.length} restaurants</span>
            <h2 id="restaurants-h" className="text-[30px] font-bold leading-[1.05] tracking-[-0.035em] md:text-[44px]">
              Find a restaurant menu
            </h2>
            <p id="restaurant-coverage" className="max-w-[52ch] text-[15.5px] text-sub">
              Choose a menu and every dish gets ranked for your taste.
            </p>
          </div>
          <div>
            <label htmlFor="restaurant-search" className="label mb-1.5 block">
              Restaurant, city or cuisine
            </label>
            <div className="relative">
              <span className="pointer-events-none absolute inset-y-0 left-4 flex items-center text-sub">
                <Icon name="search" size={19} />
              </span>
              <input
                id="restaurant-search"
                type="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                aria-describedby="restaurant-coverage"
                autoComplete="off"
                placeholder="Try Watson’s or Urbana"
                className="field min-h-[54px] rounded-full bg-surf pl-11"
              />
            </div>
          </div>
        </div>
        <p role="status" className="sr-only">
          {restaurants.length} supported restaurant{restaurants.length === 1 ? "" : "s"} found.
        </p>
        {restaurants.length > 0 ? (
          <ul className="mt-6 grid gap-3 md:grid-cols-2">
            {restaurants.map((restaurant) => (
              <li key={restaurant.id} className="flex flex-wrap items-center justify-between gap-4 rounded-3xl bg-surf p-5">
                <div className="min-w-[min(100%,15rem)] flex-1">
                  <h3 className="text-[18px] font-semibold leading-snug tracking-[-0.01em]">{restaurant.name}</h3>
                  <p className="mt-0.5 text-[13.5px] text-sub">{restaurant.address}</p>
                  <p className="mt-1 text-[14px] text-sub">{restaurant.summary}</p>
                </div>
                <Link href={`/restaurants/${restaurant.id}`} prefetch={false} className="btn btn-primary btn-sm">
                  Rank the menu<span className="sr-only"> at {restaurant.name}</span> <Icon name="forward" size={16} />
                </Link>
              </li>
            ))}
          </ul>
        ) : (
          <div className="mt-6 rounded-3xl bg-surf p-6">
            <h3 className="text-[18px] font-semibold">That restaurant isn’t in Dishwise yet</h3>
            <p className="mt-1 text-[15px] text-sub">You can still rank its dishes. Scan the menu or paste the text from its website.</p>
            <div className="mt-4 flex flex-wrap gap-3">
              <Link href="/scan" className="btn btn-primary">
                Scan a menu
              </Link>
              <Link href="/scan?mode=type" className="btn btn-secondary">
                Paste a menu
              </Link>
              <button type="button" onClick={() => setQuery("")} className="btn btn-secondary">
                Clear search
              </button>
            </div>
          </div>
        )}
        <div className="mt-8 border-t border-line pt-6">
          <p className="text-[14.5px] font-semibold">Not in town? Try a sample menu</p>
          <ul className="mt-3 flex flex-wrap gap-2">
            {SAMPLE_MENUS.map((m) => (
              <li key={m.id}>
                <Link href={`/m/${m.id}`} className="flex min-h-11 items-center gap-2 rounded-full border border-line bg-card py-1 pl-1 pr-4 text-[14.5px] font-semibold transition-colors hover:border-ink/40">
                  <span className="grid h-9 w-9 place-items-center overflow-hidden rounded-full" style={{ background: coverGround(m.cuisine) }}>
                    <CoverArt cuisine={m.cuisine} className="h-7 w-auto" />
                  </span>
                  {m.title}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
