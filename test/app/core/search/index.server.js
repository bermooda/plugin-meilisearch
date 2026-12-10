// Stand-in for the shop's `#/core/search/index.server`.
import { mock } from 'node:test';

export const dbProvider = {
  search: mock.fn(async () => ({ products: [], total: 0 })),
};
