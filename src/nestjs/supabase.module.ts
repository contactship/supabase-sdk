import { DynamicModule, Module } from '@nestjs/common';
import { SupabaseOptionsCore } from '../core/criteria/domain/interfaces/supabase-options-core.interface';
import { SUPABASE_CLIENT, SUPABASE_OPTIONS } from './symbols';
import { SupabaseClient } from '@supabase/supabase-js';
import { createSupabaseClient } from '../core/client/create-supabase-client';
import { SupabaseBaseClient } from './clients/supabase-base-client';
import { SupabaseModuleAsyncOptions } from './criteria/domain/interfaces/db-module-async-options.interface';

@Module({})
export class SupabaseModule {
  static forRoot(options: SupabaseOptionsCore): DynamicModule {
    return {
      module: SupabaseModule,
      global: true,
      providers: [
        {
          provide: SUPABASE_CLIENT,
          useFactory: (): SupabaseClient => {
            return createSupabaseClient(options);
          },
        },
        {
          provide: SUPABASE_OPTIONS,
          useValue: options,
        },
        SupabaseBaseClient,
      ],
      exports: [SUPABASE_CLIENT, SUPABASE_OPTIONS, SupabaseBaseClient],
    };
  }

  static forRootAsync(options: SupabaseModuleAsyncOptions): DynamicModule {
    return {
      module: SupabaseModule,
      global: true,
      providers: [
        {
          provide: SUPABASE_OPTIONS,
          useFactory: options.useFactory,
          inject: options.inject || [],
        },
        {
          provide: SUPABASE_CLIENT,
          useFactory: (supabaseOptions: SupabaseOptionsCore): SupabaseClient => {
            return createSupabaseClient(supabaseOptions);
          },
          inject: [SUPABASE_OPTIONS],
        },
        SupabaseBaseClient,
      ],
      exports: [SUPABASE_CLIENT, SUPABASE_OPTIONS, SupabaseBaseClient],
    };
  }
}
