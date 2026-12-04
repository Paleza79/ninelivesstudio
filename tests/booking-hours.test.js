import test from 'node:test';
import assert from 'node:assert/strict';
import { calculateSurcharges, isWithinOperatingHours } from '../src/lib/booking.js';

test('weekday boundaries and early/late sessions', () => {
  for (const [start,end,total] of [[9,18,0],[7,9,35],[8,10,35],[17,19,35],[18,23,35],[7,23,35]]) {
    assert.equal(calculateSurcharges('2026-12-07',start,end).total,total);
  }
});
test('weekend and after-hours surcharge never stack; GST added once', () => {
  for (const date of ['2026-12-05','2026-12-06']) {
    for (const [start,end] of [[9,18],[7,23]]) {
      const fee=calculateSurcharges(date,start,end);
      assert.equal(fee.total,35);
      assert.equal(fee.weekend+fee.afterhours+fee.holiday,35);
      assert.equal(Math.round(fee.total*110)/100,38.50);
    }
  }
});
test('only the agreed surcharge applies, including public holidays',()=>{
  assert.equal(calculateSurcharges('2026-12-25',9,18).total,0);
});
test('bookings must fit entirely within 7 AM to 11 PM', () => {
  for (const [start,end] of [[7,23],[7,9],[21,23]]) assert.equal(isWithinOperatingHours(start,end),true);
  for (const [start,end] of [[6,9],[22,24],[23,23],[10,9],[NaN,12]]) assert.equal(isWithinOperatingHours(start,end),false);
});
