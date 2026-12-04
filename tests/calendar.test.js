import test from 'node:test';
import assert from 'node:assert/strict';
import { spacesForTitle, blocksSpace, privateEventsToSlots } from '../server/calendar.js';
import handler from '../api/calendar.js';
test('titles classify spaces, multiple spaces and unknown events safely', () => {
  assert.deepEqual(spacesForTitle('Cyclorama — client'), ['cyclorama']);
  assert.deepEqual(spacesForTitle('Upstairs + Green Studio'), ['green-studio','upstairs']);
  assert.deepEqual(spacesForTitle('Private appointment'), ['all']);
  assert.equal(blocksSpace(['full-studio'],'upstairs'), false);
  assert.equal(blocksSpace(['full-studio'],'green-studio'), true);
  assert.equal(blocksSpace(['backdrop-paper'],'full-studio'), true);
});
test('Melbourne DST conversion, privacy and midnight splitting', () => {
  const slots = privateEventsToSlots([{summary:'Cyclorama — PRIVATE NAME',description:'PRIVATE EMAIL',start:{dateTime:'2026-12-04T12:00:00Z'},end:{dateTime:'2026-12-04T14:00:00Z'}}], '2026-12');
  assert.deepEqual(slots, [
    {date:'2026-12-04',start:'23:00:00',end:'24:00:00',spaces:['cyclorama']},
    {date:'2026-12-05',start:'00:00:00',end:'01:00:00',spaces:['cyclorama']},
  ]);
  assert.ok(!JSON.stringify(slots).includes('PRIVATE'));
  const winter = privateEventsToSlots([{summary:'Upstairs',start:{dateTime:'2026-07-04T00:00:00Z'},end:{dateTime:'2026-07-04T01:00:00Z'}}], '2026-07');
  assert.equal(winter[0].start, '10:00:00');
});
test('all-day end is exclusive, free and cancelled events ignored', () => {
  const event={summary:'Upstairs',start:{date:'2026-12-04'},end:{date:'2026-12-06'}};
  assert.equal(privateEventsToSlots([event], '2026-12').length, 2);
  assert.deepEqual(privateEventsToSlots([{...event,status:'cancelled'},{...event,transparency:'transparent'}], '2026-12'), []);
});
test('API fails closed without credentials and rejects malformed months', async () => {
  const res={setHeader(){},status(n){this.code=n;return this},json(v){this.body=v;return this}};
  await handler({method:'GET',query:{month:'2026-13'}},res);assert.equal(res.code,400);
  await handler({method:'GET',query:{month:'2026-12'}},res);assert.equal(res.code,503);
  assert.ok(!JSON.stringify(res.body).includes('PRIVATE KEY'));
});
