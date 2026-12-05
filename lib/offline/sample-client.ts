import snapshot from "./snapshot.json";

/**
 * Read-only, in-memory stand-in for the part of the Supabase query builder that the
 * public pages use, backed by a bundled snapshot of fictional sample data.
 */
type Row = Record<string, any>;

const tables = snapshot as unknown as Record<string, Row[]>;

class SampleQuery implements PromiseLike<any> {
  private filters: Array<(r: Row) => boolean> = [];
  private orders: Array<{ column: string; ascending: boolean }> = [];
  private window: [number, number] | null = null;
  private max: number | null = null;
  private one: "single" | "maybeSingle" | null = null;
  private headOnly = false;

  constructor(private rows: Row[]) {}

  select(_columns?: string, options?: { count?: string; head?: boolean }) {
    this.headOnly = Boolean(options?.head);
    return this;
  }
  eq(column: string, value: unknown) {
    this.filters.push((r) => r[column] === value);
    return this;
  }
  is(column: string, value: null) {
    this.filters.push((r) => (r[column] ?? null) === value);
    return this;
  }
  not(column: string, _operator: "is", value: null) {
    this.filters.push((r) => (r[column] ?? null) !== value);
    return this;
  }
  in(column: string, values: unknown[]) {
    this.filters.push((r) => values.includes(r[column]));
    return this;
  }
  gte(column: string, value: number) {
    this.filters.push((r) => Number(r[column]) >= value);
    return this;
  }
  ilike(column: string, pattern: string) {
    const needle = pattern.replace(/%/g, "").toLowerCase();
    this.filters.push((r) => String(r[column] ?? "").toLowerCase().includes(needle));
    return this;
  }
  /** Simple keyword match: every word must appear in the title, summary or tags. */
  textSearch(_column: string, query: string) {
    const words = query.toLowerCase().split(/[\s&]+/).filter(Boolean).map((w) => w.replace(/s$/, ""));
    this.filters.push((r) => {
      const text = [r.title, r.short_description, ...(r.tags ?? [])].join(" ").toLowerCase();
      return words.every((w) => text.includes(w));
    });
    return this;
  }
  order(column: string, options?: { ascending?: boolean }) {
    this.orders.push({ column, ascending: options?.ascending ?? true });
    return this;
  }
  range(from: number, to: number) {
    this.window = [from, to];
    return this;
  }
  limit(count: number) {
    this.max = count;
    return this;
  }
  single() {
    this.one = "single";
    return this;
  }
  maybeSingle() {
    this.one = "maybeSingle";
    return this;
  }

  private run() {
    let result = this.rows.filter((r) => this.filters.every((f) => f(r)));
    result.sort((a, b) => {
      for (const { column, ascending } of this.orders) {
        const x = a[column];
        const y = b[column];
        if (x === y) continue;
        const diff = typeof x === "number" && typeof y === "number" ? x - y : String(x).localeCompare(String(y));
        return ascending ? diff : -diff;
      }
      return 0;
    });
    const count = result.length;
    if (this.window) result = result.slice(this.window[0], this.window[1] + 1);
    if (this.max != null) result = result.slice(0, this.max);
    if (this.headOnly) return { data: null, error: null, count };
    if (this.one) {
      const row = result[0] ?? null;
      const error = !row && this.one === "single" ? { message: "No rows" } : null;
      return { data: row, error, count };
    }
    return { data: result, error: null, count };
  }

  then<A = any, B = never>(
    onFulfilled?: ((value: any) => A | PromiseLike<A>) | null,
    onRejected?: ((reason: unknown) => B | PromiseLike<B>) | null
  ): PromiseLike<A | B> {
    return Promise.resolve(this.run()).then(onFulfilled, onRejected);
  }
}

export const sampleClient = {
  from: (table: string) => new SampleQuery(tables[table] ?? []),
};
