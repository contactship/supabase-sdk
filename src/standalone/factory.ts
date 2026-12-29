import { SupabaseOptionsCore } from '../core/criteria/domain/interfaces/supabase-options-core.interface';
import { SupabaseBaseClientCore } from '../core/client/supabase-base.client';
import { createSupabaseClient } from '../core/client/create-supabase-client';
import { SupabaseSDK } from './interfaces/supabase-sdk.interface';
import {
  AddNewFilterActionCore,
  BuildPaginationActionCore,
  ConvertToSupabaseQueryCore,
  SupabaseQueryServiceCore,
} from '../core';

export function createSupabaseSDK(options: SupabaseOptionsCore): SupabaseSDK {
  const client = createSupabaseClient(options);

  const baseClient = new SupabaseBaseClientCore(client, options);
  const converter = new ConvertToSupabaseQueryCore(client, options);
  const queryService = new SupabaseQueryServiceCore(converter, baseClient);

  const addNewFilter = new AddNewFilterActionCore();
  const buildPagination = new BuildPaginationActionCore();

  return {
    baseClient,
    queryService,
    converter,
    actions: {
      addNewFilter,
      buildPagination,
    },
    rawClient: client,
  };
}
