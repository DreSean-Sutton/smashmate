// Shared data for tests. Lives outside __tests__ so Jest doesn't treat it as a test suite.

// Sorted by `fighter`, like the real API response (FighterDetails binary-searches this order)
export const testFighters = [
  { displayName: 'Banjo & Kazooie', fighter: 'banjo', fighterId: 73, rosterId: 1 },
  { displayName: 'Bayonetta', fighter: 'bayonetta', fighterId: 63, rosterId: 2 },
  { displayName: 'Bowser', fighter: 'bowser', fighterId: 14, rosterId: 3 },
];

// Shape App.tsx stores in the fighterArray slice
export const testFighterArray = {
  length: testFighters.length,
  fighterData: Object.fromEntries(testFighters.map(f => [f.fighter, f])),
};

export const testUser = {
  token: 'test-token',
  account: { id: '1', username: 'testuser', email: 'test@example.com' },
};
