import { createClient, SupabaseClient } from '@supabase/supabase-js';
import { SupabaseOptionsCore } from '../criteria/domain/interfaces/supabase-options-core.interface';

/**
 * Builds the SDK's Supabase client, the same for `SupabaseModule.forRoot`, `forRootAsync` and
 * `createSupabaseSDK`. A `fetch` in the options becomes the client's `global.fetch`; without one
 * the client is created with exactly the arguments it had before 1.1.0.
 */
export function createSupabaseClient(
  options: SupabaseOptionsCore,
): SupabaseClient {
  if (!options.fetch) {
    return createClient(options.databaseUrl, options.databaseKey);
  }
  return createClient(options.databaseUrl, options.databaseKey, {
    global: { fetch: options.fetch },
  });
}
