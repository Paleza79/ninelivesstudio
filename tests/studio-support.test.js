import test from 'node:test';
import assert from 'node:assert/strict';
import { attendantEstimate, lightingOptions } from '../src/lib/studioSupport.js';
import { buildBookingMessage } from '../src/lib/whatsappBooking.js';
test('attendant is 20/hour with a two-hour minimum', () => {
  assert.equal(attendantEstimate(1),40);
  assert.equal(attendantEstimate(2),40);
  assert.equal(attendantEstimate(4),80);
  assert.throws(()=>attendantEstimate(0));
});
test('enquiry preserves each lighting option and mandatory attendant', () => {
  for (const lighting of lightingOptions) {
    const message=buildBookingMessage({service:'studio',name:'Test',date:'2026-12-07',time:'10:00',hours:'3',people:'2',lighting,idea:'Portrait',notes:'',publicLiability:'no'});
    assert.ok(message.includes(`Lighting: ${lighting}`));
    assert.ok(message.includes('Required studio attendant: AUD 60 + GST'));
    assert.ok(message.includes('AUD 30–50/hour + GST'));
    assert.ok(message.includes('confirmed quote'));
  }
});
test('insured hire does not include a mandatory attendant estimate',()=>{
  const message=buildBookingMessage({service:'studio',name:'Test',date:'2026-12-07',time:'10:00',hours:'2',people:'2',lighting:'I will bring my own lighting',idea:'Portrait',notes:'',publicLiability:'yes'});
  assert.ok(!message.includes('Required studio attendant:'));
});
