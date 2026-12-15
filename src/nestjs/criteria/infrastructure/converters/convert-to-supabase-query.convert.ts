import { SupabaseClient } from '@supabase/supabase-js';
import { SUPABASE_CLIENT, SUPABASE_OPTIONS } from '../../../symbols';
import {
  ConvertToSupabaseQueryCore,
  SupabaseOptionsCore,
} from '../../../../core';
import { Inject, Injectable } from '@nestjs/common';

@Injectable()
export class ConvertToSupabaseQuery extends ConvertToSupabaseQueryCore {
  constructor(
    @Inject(SUPABASE_CLIENT) client: SupabaseClient,
    @Inject(SUPABASE_OPTIONS) protected readonly options: SupabaseOptionsCore,
  ) {
    super(client, options);
  }
}
