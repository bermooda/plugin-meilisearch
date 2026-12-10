import assert from 'node:assert/strict';
import { afterEach, beforeEach, describe, it, mock } from 'node:test';

import { dbProvider } from '#/core/search/index.server';

import { meilisearchProvider } from './index.server.js';

const DB_RESULT = {
  products: [{ id: 'db-product' }],
  total: 1,
  facets: {
    categories: [],
    price: { min: 0, max: 0 },
    attributes: [],
    availability: { inStock: 1, total: 1 },
  },
};

/** @param {object} response */
function stubFetch(response) {
  const fetch = mock.fn(async () => response);
  globalThis.fetch = /** @type {any} */ (fetch);
  return fetch;
}

describe('meilisearch provider', () => {
  const originalEnv = { ...process.env };
  const originalFetch = globalThis.fetch;

  beforeEach(() => {
    process.env = { ...originalEnv };
    dbProvider.search.mock.resetCalls();
    dbProvider.search.mock.mockImplementation(async () => DB_RESULT);
  });

  afterEach(() => {
    process.env = originalEnv;
    globalThis.fetch = originalFetch;
  });

  it('falls back to the database provider when Meilisearch is not configured', async () => {
    delete process.env.MEILISEARCH_HOST;
    delete process.env.MEILISEARCH_API_KEY;

    const params = { query: 'shirt', page: 1, limit: 12 };
    const result = await meilisearchProvider.search(params);

    assert.equal(dbProvider.search.mock.callCount(), 1);
    assert.deepEqual(dbProvider.search.mock.calls[0].arguments, [params]);
    assert.equal(result.products[0].id, 'db-product');
  });

  it('maps Meilisearch hits into the shared search response shape', async () => {
    process.env.MEILISEARCH_HOST = 'https://search.example.com';
    process.env.MEILISEARCH_API_KEY = 'test-key';

    const fetch = stubFetch({
      ok: true,
      status: 200,
      json: async () => ({
        hits: [
          {
            id: 'product_1',
            slug: 'linen-shirt',
            title: 'Linen Shirt',
            variants: [{ id: 'variant_1' }],
            media: [{ url: '/shirt.jpg' }],
          },
        ],
        totalHits: 1,
        facetDistribution: { inStock: { true: 1 } },
      }),
    });

    const result = await meilisearchProvider.search({
      query: 'shirt',
      filters: {
        categoryId: 'cat_1',
        inStock: true,
        priceMin: 1000,
        priceMax: 5000,
      },
      sort: 'price_asc',
      page: 2,
      limit: 12,
    });

    assert.equal(fetch.mock.callCount(), 1);
    const [url, init] = fetch.mock.calls[0].arguments;
    assert.equal(url, 'https://search.example.com/indexes/products/search');
    assert.equal(init.method, 'POST');
    assert.equal(init.headers.Authorization, 'Bearer test-key');
    assert.equal(
      init.body,
      JSON.stringify({
        q: 'shirt',
        filter:
          'categoryIds = "cat_1" AND inStock = true AND priceCents >= 1000 AND priceCents <= 5000',
        sort: ['priceCents:asc'],
        hitsPerPage: 12,
        page: 2,
        facets: ['categoryIds', 'inStock'],
      })
    );
    assert.deepEqual(result, {
      products: [
        {
          id: 'product_1',
          slug: 'linen-shirt',
          title: 'Linen Shirt',
          variants: [{ id: 'variant_1' }],
          media: [{ url: '/shirt.jpg' }],
        },
      ],
      total: 1,
      facets: {
        categories: [],
        price: { min: 0, max: 0 },
        attributes: [],
        availability: { inStock: 1, total: 1 },
      },
    });
    assert.equal(dbProvider.search.mock.callCount(), 0);
  });

  it('falls back to the database provider when the Meilisearch request fails', async () => {
    process.env.MEILISEARCH_HOST = 'https://search.example.com';
    process.env.MEILISEARCH_API_KEY = 'test-key';

    stubFetch({
      ok: false,
      status: 500,
      text: async () => 'upstream failure',
    });

    const params = { query: 'jacket' };
    const result = await meilisearchProvider.search(params);

    assert.deepEqual(dbProvider.search.mock.calls[0].arguments, [params]);
    assert.equal(result.products[0].id, 'db-product');
  });
});
