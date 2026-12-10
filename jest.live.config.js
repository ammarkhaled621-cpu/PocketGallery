// Live API tests run in plain Node so they use the real fetch (jest-expo mocks it).
module.exports = {
  testEnvironment: 'node',
  testMatch: ['**/__tests__/**/*.live.test.ts'],
};
