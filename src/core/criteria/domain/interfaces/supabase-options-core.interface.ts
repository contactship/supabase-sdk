export interface SupabaseOptionsCore {
  databaseUrl: string;
  databaseKey: string;
  tables?: string[];
  /**
   * The `fetch` the Supabase client sends every request with (`global.fetch` of `createClient`),
   * for a wrapper that retries, logs or adds headers. Without it the client uses the global
   * `fetch`, as before 1.1.0.
   */
  fetch?: typeof fetch;
}
