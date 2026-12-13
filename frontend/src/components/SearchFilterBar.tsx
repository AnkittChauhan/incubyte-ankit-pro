import { Search, SlidersHorizontal, X } from "lucide-react";
import { useState, type FormEvent } from "react";
import type { EventSearchFilters } from "../types";

interface SearchFilterBarProps {
  onSearch: (filters: EventSearchFilters) => void;
  onReset: () => void;
  loading?: boolean;
}

const CATEGORIES = ["", "concert", "conference", "sports", "theatre", "workshop"];

export function SearchFilterBar({ onSearch, onReset, loading = false }: SearchFilterBarProps) {
  const [name, setName] = useState("");
  const [venue, setVenue] = useState("");
  const [category, setCategory] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [minPrice, setMinPrice] = useState("");
  const [maxPrice, setMaxPrice] = useState("");
  const [showAdvanced, setShowAdvanced] = useState(false);

  function buildFilters(overrideCategory?: string): EventSearchFilters {
    const activeCat = overrideCategory !== undefined ? overrideCategory : category;
    return {
      name: name || undefined,
      venue: venue || undefined,
      category: activeCat || undefined,
      start_date: startDate || undefined,
      end_date: endDate || undefined,
      min_price: minPrice || undefined,
      max_price: maxPrice || undefined,
    };
  }

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    onSearch(buildFilters());
  }

  function handleQuickCategory(selected: string) {
    setCategory(selected);
    const nextFilters = buildFilters(selected);
    const hasAny = Object.values(nextFilters).some(Boolean);
    if (!hasAny) {
      onReset();
    } else {
      onSearch(nextFilters);
    }
  }

  function handleReset() {
    setName("");
    setVenue("");
    setCategory("");
    setStartDate("");
    setEndDate("");
    setMinPrice("");
    setMaxPrice("");
    onReset();
  }

  return (
    <div className="space-y-3">
      {/* Quick category chips */}
      <div
        className="flex flex-wrap items-center justify-center gap-2 sm:justify-start"
        role="group"
        aria-label="Quick category filter"
      >
        {CATEGORIES.map((cat) => {
          const active = category === cat;
          const label = cat ? cat.charAt(0).toUpperCase() + cat.slice(1) : "All Events";
          return (
            <button
              key={cat || "all"}
              type="button"
              disabled={loading}
              onClick={() => handleQuickCategory(cat)}
              className={`rounded-full px-4 py-1.5 text-xs font-semibold transition-all duration-200 active:scale-[0.97] ${
                active
                  ? "bg-orange-500 text-white shadow-sm"
                  : "border border-orange-200 bg-white text-black/75 hover:border-orange-400 hover:text-orange-600"
              }`}
            >
              {label}
            </button>
          );
        })}
      </div>

      <form
        onSubmit={handleSubmit}
        className="rounded-2xl border-2 border-orange-200/90 bg-white/95 p-4 shadow-lg transition-colors duration-200 hover:border-orange-300 sm:p-5"
      >
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <label htmlFor="filter-name" className="block text-xs font-semibold text-black/70">
              Event name
            </label>
            <input
              id="filter-name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Rock, PyCon"
              className="mt-1 w-full rounded-lg border border-black/15 bg-white px-3 py-2 text-sm text-black outline-none transition focus:border-orange-400 focus:ring-4 focus:ring-orange-400/20"
            />
          </div>

          <div>
            <label htmlFor="filter-venue" className="block text-xs font-semibold text-black/70">
              Venue
            </label>
            <input
              id="filter-venue"
              type="text"
              value={venue}
              onChange={(e) => setVenue(e.target.value)}
              placeholder="e.g. Arena, Hall"
              className="mt-1 w-full rounded-lg border border-black/15 bg-white px-3 py-2 text-sm text-black outline-none transition focus:border-orange-400 focus:ring-4 focus:ring-orange-400/20"
            />
          </div>

          <div>
            <label
              htmlFor="filter-category"
              className="block text-xs font-semibold text-black/70"
            >
              Category
            </label>
            <select
              id="filter-category"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="mt-1 w-full rounded-lg border border-black/15 bg-white px-3 py-2 text-sm text-black outline-none transition focus:border-orange-400 focus:ring-4 focus:ring-orange-400/20"
            >
              {CATEGORIES.map((cat) => (
                <option key={cat || "all"} value={cat}>
                  {cat ? cat.charAt(0).toUpperCase() + cat.slice(1) : "All categories"}
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-end gap-2">
            <button
              type="submit"
              disabled={loading}
              className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-md bg-orange-500 px-4 py-2 text-sm font-semibold text-white transition-colors duration-200 hover:bg-orange-600 active:scale-[0.98] disabled:opacity-60"
            >
              <Search className="h-4 w-4" />
              Search
            </button>
            <button
              type="button"
              onClick={() => setShowAdvanced((prev) => !prev)}
              aria-expanded={showAdvanced}
              title="Date & price filters"
              className={`inline-flex items-center justify-center gap-1 rounded-md border px-3 py-2 text-sm font-medium transition ${
                showAdvanced
                  ? "border-orange-400 bg-orange-50 text-orange-600"
                  : "border-black/15 bg-white text-black/75 hover:border-orange-400 hover:text-orange-600"
              }`}
            >
              <SlidersHorizontal className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={handleReset}
              disabled={loading}
              className="inline-flex items-center justify-center gap-1 rounded-md border border-black/15 bg-white px-3 py-2 text-sm font-semibold text-black/75 transition hover:border-orange-400 hover:text-orange-600 active:scale-[0.98] disabled:opacity-60"
            >
              <X className="h-4 w-4" />
              Reset
            </button>
          </div>
        </div>

        <div
          className={`grid grid-cols-1 gap-3 overflow-hidden transition-all duration-300 sm:grid-cols-2 lg:grid-cols-4 ${
            showAdvanced
              ? "mt-3 max-h-60 border-t border-orange-100 pt-3 opacity-100"
              : "max-h-0 opacity-0"
          }`}
        >
          <div>
            <label
              htmlFor="filter-start-date"
              className="block text-xs font-semibold text-black/70"
            >
              From date
            </label>
            <input
              id="filter-start-date"
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className="mt-1 w-full rounded-lg border border-black/15 bg-white px-3 py-2 text-sm text-black outline-none focus:border-orange-400 focus:ring-4 focus:ring-orange-400/20"
            />
          </div>

          <div>
            <label
              htmlFor="filter-end-date"
              className="block text-xs font-semibold text-black/70"
            >
              To date
            </label>
            <input
              id="filter-end-date"
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              className="mt-1 w-full rounded-lg border border-black/15 bg-white px-3 py-2 text-sm text-black outline-none focus:border-orange-400 focus:ring-4 focus:ring-orange-400/20"
            />
          </div>

          <div>
            <label
              htmlFor="filter-min-price"
              className="block text-xs font-semibold text-black/70"
            >
              Min price
            </label>
            <input
              id="filter-min-price"
              type="number"
              min="0"
              step="0.01"
              value={minPrice}
              onChange={(e) => setMinPrice(e.target.value)}
              placeholder="0"
              className="mt-1 w-full rounded-lg border border-black/15 bg-white px-3 py-2 text-sm text-black outline-none focus:border-orange-400 focus:ring-4 focus:ring-orange-400/20"
            />
          </div>

          <div>
            <label
              htmlFor="filter-max-price"
              className="block text-xs font-semibold text-black/70"
            >
              Max price
            </label>
            <input
              id="filter-max-price"
              type="number"
              min="0"
              step="0.01"
              value={maxPrice}
              onChange={(e) => setMaxPrice(e.target.value)}
              placeholder="500"
              className="mt-1 w-full rounded-lg border border-black/15 bg-white px-3 py-2 text-sm text-black outline-none focus:border-orange-400 focus:ring-4 focus:ring-orange-400/20"
            />
          </div>
        </div>
      </form>
    </div>
  );
}
