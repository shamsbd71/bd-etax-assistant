import test from 'node:test';
import assert from 'node:assert/strict';
import { netWealthSurchargeRate, carAdvanceTax, environmentalSurcharge, motorCars } from '../src/rules.js';
import { carryForward, spouseCheck } from '../src/crosscheck.js';

const CR = 10000000;

test('net wealth surcharge bands', () => {
  assert.equal(netWealthSurchargeRate(4 * CR), 0);
  assert.equal(netWealthSurchargeRate(4 * CR + 1), 0.10);
  assert.equal(netWealthSurchargeRate(1 * CR, 2), 0.10);
  assert.equal(netWealthSurchargeRate(1 * CR, 1, 8001), 0.10);
  assert.equal(netWealthSurchargeRate(10 * CR + 1), 0.20);
  assert.equal(netWealthSurchargeRate(20 * CR + 1), 0.30);
  assert.equal(netWealthSurchargeRate(50 * CR + 1), 0.35);
});

test('car advance tax', () => {
  assert.equal(carAdvanceTax({ type: 'Motorcycle', cc: 150 }), 0);
  assert.equal(carAdvanceTax({ type: 'Car', cc: 1500 }), 25000);
  assert.equal(carAdvanceTax({ type: 'Car', cc: 1501 }), 50000);
  assert.equal(carAdvanceTax({ type: 'Jeep', cc: 2700 }), 200000);
  assert.equal(carAdvanceTax({ type: 'Jeep', cc: 5000 }), 500000);
  assert.equal(carAdvanceTax({ type: 'Microbus', cc: 2000 }), 40000);
  assert.equal(carAdvanceTax({ type: 'Double-cabin pickup', cc: 2500 }), 40000);
  assert.equal(carAdvanceTax({ type: 'Car', kw: 250 }), 50000);
});

test('environmental surcharge leaves out the lowest-rate car, electric cars and motorcycles', () => {
  const one = [{ type: 'Car', cc: 1500 }, { type: 'Motorcycle', cc: 150 }];
  assert.equal(motorCars(one).length, 1);
  assert.equal(environmentalSurcharge(one), 0);
  assert.equal(environmentalSurcharge([{ type: 'Car', cc: 1500 }, { type: 'Car', cc: 2700 }]), 150000);
  assert.equal(environmentalSurcharge([{ type: 'Car', cc: 1500 }, { type: 'Car', cc: 1800 }, { type: 'Car', cc: 4000 }]), 400000);
  assert.equal(environmentalSurcharge([{ type: 'Car', kw: 150 }, { type: 'Car', cc: 1800 }]), 50000);
});

test('carry-forward', () => {
  assert.equal(carryForward({ wealth: { openingNetWealth: 100, lastYear: { netWealth: 100, assets: 120, liabilities: 20 } } }).length, 0);
  assert.match(carryForward({ wealth: { openingNetWealth: 90, lastYear: { netWealth: 100, assets: 100 } } })[0], /must start from/);
  assert.match(carryForward({ wealth: { openingNetWealth: 100, lastYear: { netWealth: 100, assets: 70 } } })[0], /carries into this year/);
  assert.match(carryForward({ wealth: { openingNetWealth: 100 } })[0], /not checked/);
});

test('spouse cross-check', () => {
  const giver = { wealth: { otherOutflows: [{ amount: 500, spouse: true }, { amount: 70 }] }, assets: { gold: [{ quantity: 5, unit: 'Bhori' }] } };
  const taker = { wealth: { otherReceipts: [{ amount: 500, spouse: true }] }, assets: {} };
  assert.deepEqual(spouseCheck(giver, taker), []);
  taker.wealth.otherReceipts[0].amount = 400;
  assert.match(spouseCheck(giver, taker)[0], /Gift from first to second/);
  assert.match(spouseCheck(taker, giver)[0], /Gift from second to first/);
  taker.wealth.otherReceipts[0].amount = 500;
  taker.assets.gold = [{ quantity: 5, unit: 'Bhori' }];
  assert.match(spouseCheck(giver, taker)[0], /Gold is listed in both/);
  const lender = { assets: { loansGiven: [{ amount: 300, spouse: true }] } };
  assert.match(spouseCheck(lender, { liabilities: [] })[0], /Loan from first to second/);
});
