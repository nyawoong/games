import test from 'node:test';
import assert from 'node:assert/strict';
import { earnedEvolutionChances, evolutionCost } from '../src/data/evolution.ts';

test('3, 7, 12, 17, 22 ... cumulative kill thresholds', () => {
  for (const [kills, expected] of [[0,0],[2,0],[3,1],[6,1],[7,2],[11,2],[12,3],[16,3],[17,4],[22,5],[27,6],[50,10]]) {
    assert.equal(earnedEvolutionChances(kills), expected);
  }
});
test('unused chances survive new kills and spending one does not reset kills', () => {
  let kills = 3, spent = 0;
  assert.equal(earnedEvolutionChances(kills) - spent, 1);
  kills += 9;
  assert.equal(earnedEvolutionChances(kills) - spent, 3);
  spent++;
  assert.equal(earnedEvolutionChances(kills) - spent, 2);
  kills += 5;
  assert.equal(earnedEvolutionChances(kills) - spent, 3);
  assert.equal(evolutionCost, 3);
});
