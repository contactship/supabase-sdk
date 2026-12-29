import { Test } from '@nestjs/testing';
import { SupabaseClient } from '@supabase/supabase-js';
import { createSupabaseClient } from './create-supabase-client';
import { SupabaseModule } from '../../nestjs/supabase.module';
import { SUPABASE_CLIENT } from '../../nestjs/symbols';
import { createSupabaseSDK } from '../../standalone/factory';

const DATABASE_URL = 'https://project.supabase.co';
const DATABASE_KEY = 'service-role-key';

function rows(body: unknown): Response {
  return new Response(JSON.stringify(body), {
    status: 200,
    headers: { 'content-type': 'application/json' },
  });
}

/** A fetch that answers every request with the same row and keeps what it was sent. */
function fakeFetch() {
  return jest.fn<Promise<Response>, Parameters<typeof fetch>>(async () =>
    rows([{ id: 1 }]),
  );
}

function selectThreads(client: SupabaseClient) {
  return client.from('threads').select('id');
}

afterEach(() => jest.restoreAllMocks());

describe('the fetch option', () => {
  it("sends the client's requests through the fetch it is given", async () => {
    const fetch = fakeFetch();
    const client = createSupabaseClient({
      databaseUrl: DATABASE_URL,
      databaseKey: DATABASE_KEY,
      fetch,
    });

    const { data, error } = await selectThreads(client);

    expect(error).toBeNull();
    expect(data).toEqual([{ id: 1 }]);
    expect(fetch).toHaveBeenCalledTimes(1);
    const [input, init] = fetch.mock.calls[0];
    expect(String(input)).toBe(`${DATABASE_URL}/rest/v1/threads?select=id`);
    // supabase-js still adds the key to each request: the option replaces the transport only.
    expect(new Headers(init?.headers).get('apikey')).toBe(DATABASE_KEY);
  });

  it('keeps the global fetch when the option is missing, as before 1.1.0', async () => {
    const globalFetch = jest
      .spyOn(globalThis, 'fetch')
      .mockImplementation(async () => rows([{ id: 2 }]));
    const client = createSupabaseClient({
      databaseUrl: DATABASE_URL,
      databaseKey: DATABASE_KEY,
    });

    const { data } = await selectThreads(client);

    expect(data).toEqual([{ id: 2 }]);
    expect(globalFetch).toHaveBeenCalledTimes(1);
  });

  it('reaches the client of SupabaseModule.forRoot', async () => {
    const fetch = fakeFetch();
    const moduleRef = await Test.createTestingModule({
      imports: [
        SupabaseModule.forRoot({
          databaseUrl: DATABASE_URL,
          databaseKey: DATABASE_KEY,
          fetch,
        }),
      ],
    }).compile();

    await selectThreads(moduleRef.get<SupabaseClient>(SUPABASE_CLIENT));

    expect(fetch).toHaveBeenCalledTimes(1);
  });

  it('reaches the client of SupabaseModule.forRootAsync', async () => {
    const fetch = fakeFetch();
    const moduleRef = await Test.createTestingModule({
      imports: [
        SupabaseModule.forRootAsync({
          useFactory: async () => ({
            databaseUrl: DATABASE_URL,
            databaseKey: DATABASE_KEY,
            fetch,
          }),
        }),
      ],
    }).compile();

    await selectThreads(moduleRef.get<SupabaseClient>(SUPABASE_CLIENT));

    expect(fetch).toHaveBeenCalledTimes(1);
  });

  it('reaches the client of createSupabaseSDK', async () => {
    const fetch = fakeFetch();
    const sdk = createSupabaseSDK({
      databaseUrl: DATABASE_URL,
      databaseKey: DATABASE_KEY,
      fetch,
    });

    await selectThreads(sdk.rawClient);

    expect(fetch).toHaveBeenCalledTimes(1);
  });
});
