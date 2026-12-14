import { test } from 'node:test';
import assert from 'node:assert/strict';
import { subscribeToNewsletter } from '../src/lib/resendContacts.ts';

test('new membership is counted only after a successful provider response', async () => {
  process.env.RESEND_SEGMENT_ID = 'news';
  const result = (data, error = null) => Promise.resolve({data, error});
  const client = {contacts: {
    get: () => result(null), create: () => result({id:'new'}),
    update: () => result({id:'old'}),
    segments: {list: () => result({data: [{id:'news'}], has_more:false}), add: () => result({id:'added'})}
  }};
  const run = () => subscribeToNewsletter(client, 'example@example.org');
  assert.equal((await run()).newlySubscribed,true);
  client.contacts.get = () => result({id:'old',unsubscribed:false});
  assert.equal((await run()).newlySubscribed,false);
  client.contacts.segments.list = () => result({data: [],has_more:false});
  assert.equal((await run()).newlySubscribed,true);
  client.contacts.segments.add = () => result(null, {message:'failed'});
  assert.equal((await run()).newlySubscribed,false);
  assert.ok((await run()).error);
  delete process.env.RESEND_SEGMENT_ID;
  process.env.RESEND_AUDIENCE_ID = 'audience';
  assert.equal((await run()).newlySubscribed,false);
  client.contacts.get = () => result({id:'old',unsubscribed:true});
  assert.equal((await run()).newlySubscribed,true);
});
