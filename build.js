// "Design it" boards. Each question has parts, choices and waves of trouble. No AI: every wave is a rule you can read here.
// Waves are [name, what happens, rule, what you learned, part that loses a copy].
// A wave gets n (the player's design) and L (fill in load per part, 1 = full). It returns nothing if the design holds,
// or [part that broke, what happened, how to fix it].
// Capacities are round numbers for reasoning out loud, not benchmarks. Level ids key saved boards, so keep them stable.
const PARTS = {
  users: ['Users', 'Where every request starts.'],
  lb: ['Load balancer', 'Spreads requests across copies of a server and skips dead ones.'],
  server: ['Server', 'Runs your code. One copy handles about 10,000 requests a second.'],
  cache: ['Cache', 'Keeps popular answers in memory. One copy handles about 100,000 a second.'],
  db: ['Database', 'Keeps data safely. One copy handles about 10,000 simple queries a second. One copy takes all the writes; every copy can answer reads.'],
  counter: ['Counter store', 'Very fast shared numbers in memory, like Redis. One copy handles about 50,000 checks a second. Each extra copy takes a share of the users.'],
  queue: ['Queue', 'Holds jobs so the user does not have to wait for them.'],
  worker: ['Worker', 'Takes jobs and does them in the background. One copy writes about 50,000 feeds a second.'],
  photos: ['Photo storage', 'Cheap storage for big files, like S3.'],
  cdn: ['CDN', 'Keeps copies of files close to people all over the world.'],
};
const MANY = { server: 8, db: 6, cache: 5, counter: 5, worker: 8 };
const big = x => Math.round(x).toLocaleString('en');

// Can users reach enough working servers?
function serve(n, L, rps, lost = 0) {
  const c = n.n('server'), direct = n.w('users', 'server'), need = Math.ceil(rps / 1e4) + lost;
  if (!c) return ['users', 'Requests leave, but nobody answers.', 'Add a server and connect it to your users.'];
  if (n.w('users', 'db')) return ['db', 'Anyone on the internet can talk straight to your database.', 'Remove the line between users and the database. Let the server do the talking.'];
  if (!direct && !(n.w('users', 'lb') && n.w('lb', 'server'))) return ['users', 'Requests never reach your server.', n.n('lb') ? 'Connect users to the load balancer, and the load balancer to the server.' : 'Connect users to the server.'];
  if (c > 1 && direct) return ['server', `Everyone lands on the same server. The other ${c - 1} sit idle.`, 'Put a load balancer between users and servers, and remove the direct line.'];
  const up = c - lost;
  if (up < 1) { L.server = 2; return ['server', 'Your only server died, so everything is down.', `Run at least ${need} copies behind a load balancer.`]; }
  L.server = rps / (up * 1e4);
  if (L.server > 1) return ['server', lost ? `The ${up} left had to take over its traffic, and ${up > 1 ? 'they fell over too' : 'it fell over too'}.` : `That is too much for ${up === 1 ? 'one server' : up + ' servers'}.`, `You need ${need} copies behind a load balancer${lost ? ', so one can die at the busiest moment' : ''}.`];
}
// Can the data be read and written? A connected cache answers most reads.
function store(n, L, reads, writes, what, lost = 0, hit = .95, cost = 1) {
  if (!n.n('db')) return ['server', `The server has nowhere to keep ${what}. Restart it and they are gone.`, 'Add a database and connect it to the server.'];
  if (!n.w('server', 'db')) return ['db', 'The database is there, but the server cannot reach it.', 'Connect the server to the database.'];
  const cached = n.w('server', 'cache'), c = n.n('db') - lost;
  if (c < 1) { L.db = 2; return ['db', `Your only database died. ${cached ? 'Cached answers still work, but nothing new can be saved.' : 'Nothing can be read or saved.'}`, 'Run a second copy, so it can take over.']; }
  if (cached) L.cache = reads / (n.n('cache') * 1e5);
  L.db = writes / 1e4 + (cached ? reads * (1 - hit) : reads) * cost / (c * 1e4);
  if (L.db > 1) return ['db', cached ? 'Even the reads your cache missed are too many for it.' : `Every request goes to the database. That is ${big(reads * cost)} reads a second.`, cached ? 'Add another database copy to share the reads.' : `Most people ask for the same things. ${n.n('cache') ? 'Connect the cache to the server' : 'Add a cache next to the server'}${cost > 1 ? '.' : ', or add more database copies.'}`];
}

const BUILDS = [
{ id: 'bitly', design: 'Bitly', name: 'a link shortener', lead: 'Paste a long link, get a short one. Millions of people click it.',
  asked: 'Design a service like Bitly. People paste a long link and get a short one. Anyone who clicks the short link lands on the right page.', nums: ['40,000 clicks a second at the busiest', '500 new links a second', '1 billion links saved'],
  needs: ['A short link always opens the right page.', 'Far more people open links than make them.', 'It stays up when a machine dies.'],
  parts: ['server', 'db', 'cache', 'lb', 'queue'], spot: { users: [50, 9], lb: [22, 32], server: [50, 57], cache: [22, 86], db: [78, 86], queue: [17, 57] },
  opts: { server: [['code', 'How does it make a short code?', [['rand', 'Random, then save it'], ['own', 'Each server counts 1, 2, 3'], ['check', 'Random, database refuses repeats'], ['one', 'All servers share one counter']]]] },
  waves: [
    ['Launch day', '200 clicks a second.', (n, L) => serve(n, L, 200) || store(n, L, 200, 5, 'links'), 'Start with the simplest thing that works: a server, and a database so data survives a restart.'],
    ['A link goes viral', '40,000 clicks a second.', (n, L) => serve(n, L, 4e4) || store(n, L, 4e4, 500, 'links'), 'Copies of a server only help with a load balancer in front. Repeated reads belong in a cache or on database copies.'],
    ['A billion links later', 'Could two links get the same code?', (n, L) => { serve(n, L, 4e4); store(n, L, 4e4, 500, 'links'); const o = n.o('server', 'code');
      if (o === 'rand') return ['server', 'Two people got the same code. Rare per link, but with a billion links saved it happens every day.', 'Tap the server and change how it makes codes, so a repeat is impossible or refused.'];
      if (o === 'own') return ['server', 'Every server counted to 1, 2, 3 by itself, so they all gave out the same codes.', 'Tap the server. Share one counter, or let the database refuse repeats.']; }, 'Rare problems become daily problems at scale. Make a repeat impossible, not just unlikely.'],
    ['A server dies', 'Still 40,000 clicks a second.', (n, L) => serve(n, L, 4e4, 1) || store(n, L, 4e4, 500, 'links'), 'Run one more than you need, because the others must carry the load when one dies.', 'server'],
    ['The database dies', 'At the worst possible time.', (n, L) => serve(n, L, 4e4) || store(n, L, 4e4, 500, 'links', 1), 'Anything you have only one of can take everything down. Look for those first.', 'db'],
  ],
  ask: [['Should the redirect be a 301 or a 302?', 'A 302 is temporary, so browsers come back each time and you can count clicks or change the link. A 301 may be remembered by the browser: less traffic, but you lose the counts.'],
    ['How long should a code be?', 'Seven letters and digits give 62 to the power of 7, about 3.5 trillion codes. Plenty for a billion links.'],
    ['What is the downside of a shared counter?', 'Codes come in order, so people can guess them. Scramble the number before turning it into letters.']] },

{ id: 'limiter', design: 'Rate limiter', name: 'a rate limiter', lead: 'Each user gets 100 requests a minute. Stop the rest, fast.',
  asked: 'Our public API is being overused. Design something that lets each user make 100 requests a minute and turns away the rest.', nums: ['70,000 requests a second at the busiest', '100 requests a minute per user'],
  needs: ['The limit holds no matter which server you hit.', 'Checking it must be quick.', 'The limiter must never take the API down.'],
  parts: ['server', 'lb', 'counter', 'db'], spot: { users: [50, 9], lb: [22, 32], server: [50, 57], counter: [22, 86], db: [78, 86] },
  opts: { server: [['where', 'Where does it keep the counts?', [['off', 'No limit yet'], ['mem', 'In its own memory'], ['counter', 'In the counter store'], ['db', 'In the database']]]],
    counter: [['add', 'How does it add one?', [['two', 'Read it, then write it back'], ['atomic', 'One step that cannot be split']]], ['dead', 'What if it dies?', [['none', 'No plan yet'], ['open', 'Let requests through'], ['closed', 'Block everyone'], ['standby', 'A standby takes over']]]] },
  waves: (() => {
    const count = (n, L, rps) => { const w = n.o('server', 'where'), c = n.n('server');
      if (w === 'off') return ['server', 'One user sent 10,000 requests in a minute and you served every one.', 'Tap the server and choose where it keeps the counts.'];
      if (w === 'mem' && c > 1) return ['server', `Each server counts on its own, so one user got ${c} times the limit.`, 'Keep the counts in one shared, fast place.'];
      if (w === 'mem') return;
      const p = w === 'db' ? 'db' : 'counter', name = p === 'db' ? 'database' : 'counter store';
      if (!n.w('server', p)) return ['server', `It wants to count in the ${name}, but cannot reach one.`, n.n(p) ? `Connect the server to the ${name}.` : `Add a ${name} and connect it to the server.`];
      if (p === 'db') { L.db = rps / 1e4; if (L.db > 1) return ['db', `Every request writes a count: ${big(rps)} writes a second. Extra copies do not help, because one copy takes all the writes.`, 'Counts are small and short-lived. Keep them in memory, in a counter store.']; return; }
      L.counter = rps / (n.n('counter') * 5e4);
      if (L.counter > 1) return ['counter', `${big(rps)} checks a second is too many for ${n.n('counter') === 1 ? 'one copy' : n.n('counter') + ' copies'}.`, `Run ${Math.ceil(rps / 5e4)} copies and split the users between them.`]; };
    const race = n => n.o('server', 'where') === 'counter' && n.o('counter', 'add') === 'two' ? ['counter', 'Two requests both read 99, both wrote 100, and both got in.', 'Tap the counter store. Make read and add one single step.'] : undefined;
    return [
      ['A normal day', '2,000 requests a second.', (n, L) => serve(n, L, 2e3), 'Get the plain request working before you add any rules.'],
      ['One user goes wild', '10,000 requests in a minute from one account.', (n, L) => serve(n, L, 2e3) || count(n, L, 2e3), 'A limiter is just a counter per user that starts over every minute.'],
      ['The API gets popular', '40,000 requests a second.', (n, L) => serve(n, L, 4e4) || count(n, L, 4e4), 'Once you have many servers, anything they must agree on needs one shared place.'],
      ['Two at the same instant', 'Same user, same millisecond, request 100.', (n, L) => serve(n, L, 4e4) || count(n, L, 4e4) || race(n), 'Reading and then writing leaves a gap. One single step closes it.'],
      ['Black Friday', '70,000 requests a second.', (n, L) => serve(n, L, 7e4) || count(n, L, 7e4), 'When one copy is full, split the users between several. That is sharding.'],
      ['A counter store dies', 'What happens to the API?', (n, L) => { const bad = serve(n, L, 7e4) || count(n, L, 7e4), d = n.o('counter', 'dead'); if (bad) return bad;
        if (d === 'none') return ['counter', 'Every check waited for an answer that never came, and the whole API froze.', 'Tap the counter store and choose what happens when it dies.'];
        if (d === 'closed') return ['counter', 'You blocked honest users too. The limiter became the outage.', 'That can be right for logins. Here the API must stay up, so let requests through or keep a standby.']; }, 'Decide in advance what happens when a part dies. Either answer can be right if you can say why.', 'counter'],
    ]; })(),
  ask: [['Which algorithm would you use?', 'Token bucket is a safe pick: tokens refill at a steady rate, short bursts are fine, and you store only two numbers per user.'],
    ['What does a blocked user see?', 'Status 429, with a header saying when to try again.'],
    ['You let requests through when it dies. Is that safe?', 'For a normal API, yes, for a short time. For logins or payments you may prefer to block. Say the trade-off out loud.']] },

{ id: 'feed', design: 'News feed', name: 'a news feed', lead: 'Follow people, then open the app and see their newest posts.',
  asked: 'Design the home feed of a social app. People follow each other, post, and open the app to see the newest posts from everyone they follow.', nums: ['40,000 feeds opened a second', '1,000 new posts a second', '200 followers for most, 50 million for a few'],
  needs: ['Opening the feed feels instant.', 'A new post may take a few seconds to show up.', 'Some people have 50 million followers.'],
  names: { cache: ['Feed cache', 'Keeps a ready-made feed for each person. One copy handles about 100,000 reads or writes a second.'] },
  parts: ['server', 'db', 'lb', 'cache', 'queue', 'worker', 'photos', 'cdn'], spot: { users: [50, 8], lb: [83, 27], server: [50, 49], cdn: [17, 27], photos: [17, 49], db: [20, 76], cache: [54, 89], queue: [83, 49], worker: [83, 71] },
  opts: { worker: [['who', 'When someone posts, whose feed gets it?', [['all', 'Every follower’s'], ['mix', 'Every follower’s, but skip celebrities'], ['none', 'Nobody’s']]]],
    queue: [['ack', 'When is a job crossed off?', [['take', 'When a worker takes it'], ['done', 'When the worker finishes it']]]] },
  waves: (() => {
    const read = (n, L, rps, posts) => serve(n, L, rps) || store(n, L, rps, posts, 'posts', 0, .99, 20);
    const fan = (n, L) => { const bad = read(n, L, 4e4, 1e3); if (bad) return bad;
      if (!n.w('server', 'cache')) return ['server', 'There are no ready-made feeds to update.', 'Add a feed cache next to the server.'];
      if (!n.n('queue') || !n.n('worker')) return ['server', 'Each post updates 200 feeds, and the person posting waits for all of them.', 'Let the server drop a job in a queue, and let workers update the feeds.'];
      if (!n.w('server', 'queue')) return ['queue', 'No jobs arrive in the queue.', 'Connect the server to the queue.'];
      if (!n.w('queue', 'worker')) return ['worker', 'The worker has nothing to do, because it cannot see the queue.', 'Connect the queue to the worker.'];
      if (!n.w('worker', 'cache')) return ['worker', 'The worker has nowhere to write the feeds.', 'Connect the worker to the feed cache.'];
      if (n.o('worker', 'who') === 'none') return ['cache', 'Nobody’s feed was updated, so everyone sees old posts.', 'Tap the worker. It should write new posts into followers’ feeds.'];
      L.worker = 2e5 / (n.n('worker') * 5e4); L.cache = 24e4 / (n.n('cache') * 1e5);
      if (L.worker > 1) return ['worker', '1,000 posts with 200 followers each is 200,000 feed updates a second. The queue keeps growing.', 'Run 4 workers.'];
      if (L.cache > 1) return ['cache', '200,000 updates and 40,000 reads a second all land here.', 'Run 3 copies and split the people between them.']; };
    const star = (n, L) => fan(n, L) || (n.o('worker', 'who') === 'all' ? ['worker', `One post became 50 million jobs. Everyone else’s posts are stuck behind it for ${Math.round(50e6 / (n.n('worker') * 5e4) / 60) || 1} minutes or more.`, 'Tap the worker. Skip celebrities, and add their posts when someone opens the feed.'] : undefined);
    const pics = (n, L) => { const bad = star(n, L); if (bad) return bad;
      if (!n.w('server', 'photos')) return ['server', 'There is no good place for photos. They are huge next to text.', n.n('photos') ? 'Connect the server to photo storage, so uploads have a home.' : 'Add photo storage and connect it to the server.'];
      if (!n.n('cdn')) return ['photos', 'Every photo travels across the world from one place. Feeds load, pictures do not.', 'Add a CDN between your users and photo storage.'];
      if (!n.w('users', 'cdn') || !n.w('cdn', 'photos')) return ['cdn', 'The CDN is not in the path yet.', 'Connect users to the CDN, and the CDN to photo storage.']; };
    return [
      ['Launch day', '200 people open the app each second.', (n, L) => read(n, L, 200, 5), 'With few users, building each feed on the spot is fine. Do not start with the hard version.'],
      ['Everyone opens the app', '40,000 feeds a second. Building one takes about 20 lookups.', (n, L) => read(n, L, 4e4, 100), 'If something is read far more than it changes, prepare it ahead of time.'],
      ['Everyone starts posting', '1,000 posts a second, 200 followers each.', fan, 'Slow work goes in a queue. The user gets an answer now, and workers finish it later.'],
      ['A celebrity posts', '50 million followers.', star, 'One rule rarely fits everyone. Treat the few huge accounts differently.'],
      ['Photos arrive', 'Now every post has a picture.', pics, 'Keep big files out of your servers and database, and serve them from close by.'],
      ['A worker dies halfway', 'It was in the middle of a job.', (n, L) => pics(n, L) || (n.o('queue', 'ack') === 'take' ? ['queue', 'The job was already crossed off, so half the followers never got the post.', 'Tap the queue. Cross a job off only when it is finished.'] : undefined), 'Cross a job off after it is done. It may run twice, so running it twice must do no harm.', 'worker'],
    ]; })(),
  ask: [['A job runs twice after a crash. Is that a problem?', 'Not if adding the same post twice changes nothing. Store post ids in the feed, so a repeat is ignored.'],
    ['What about people who never log in?', 'Do not keep a ready-made feed for them. Build it when they come back.'],
    ['How do you load the next page?', 'Ask for posts older than the last one seen. Page numbers shift when new posts arrive.']] },
];

// Read-only view of a saved board: n = copies, w = connected, o = choice made
const view = (l, b) => ({ n: p => p === 'users' ? 1 : b.parts[p]?.c || 0, w: (x, y) => b.wires.includes([x, y].sort().join()), o: (p, k) => b.parts[p]?.o?.[k] ?? l.opts[p]?.find(o => o[0] === k)?.[2][0][0] });
const wave = (l, b, i) => { const L = {}, bad = l.waves[i][2](view(l, b), L); return { L, bad }; };
const holds = (l, b) => l.waves.every((_, i) => !wave(l, b, i).bad);
// What could go and everything would still hold. A second copy is never called waste: it is there for when the first one dies.
function spare(l, b) {
  const r = [];
  for (const p of Object.keys(b.parts)) {
    const cut = structuredClone(b); delete cut.parts[p]; cut.wires = cut.wires.filter(w => !w.split(',').includes(p));
    if (holds(l, cut)) { r.push([p, 0]); continue; }
    let c = b.parts[p].c; const less = structuredClone(b);
    while (c > 2) { less.parts[p].c = c - 1; if (!holds(l, less)) break; c--; }
    if (c < b.parts[p].c) r.push([p, c]);
  }
  return r;
}
