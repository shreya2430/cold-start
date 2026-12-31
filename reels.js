// Short animated explainers. hook is the opening line, spoken over the finished picture. Each step is [caption, what changes]; changes add up from step to step.
// add: new parts, w: new lines, cut: lines removed, drop: parts removed, c: number of copies,
// bad: part in trouble, dead: one copy down, only: lines that carry traffic in this step (all of them if left out)
const REELS = [
{ id: 'million', hook: 'How do you go from one user to a million?', name: '1 to 1 million users', bg: '#1f6485', on: '#fff', spot: { users: [50, 11], lb: [50, 36], server: [50, 61], cache: [22, 87], db: [78, 87] }, steps: [
  ['You start tiny: one user, one server.', { add: 'users server', w: 'users-server' }],
  ['But when that server restarts, everything is gone.', { bad: 'server' }],
  ['So you give the data its own home, a database.', { add: 'db', w: 'server-db' }],
  ['Then a crowd shows up, and one server cannot keep up.', { bad: 'server' }],
  ['So you add more, and a load balancer shares out the work.', { add: 'lb', cut: 'users-server', w: 'users-lb lb-server', c: { server: 3 } }],
  ['Now one can die, and nobody even notices.', { dead: 'server' }],
  ['But every server keeps asking the database the same things.', { bad: 'db' }],
  ['So you put a cache beside it, to remember the popular answers.', { add: 'cache', w: 'server-cache' }],
  ['And you keep a second database ready, just in case.', { c: { db: 2 } }],
  ['That is the whole game: find the weak spot, fix it, and say why.', {}]] },
{ id: 'cache', hook: 'Why is everyone always talking about caching?', name: 'Caching', bg: '#f3d27a', on: '#17364a', spot: { server: [50, 24], cache: [22, 72], db: [78, 72] }, steps: [
  ['Because your app asks the database the same thing a thousand times.', { add: 'server db', w: 'server-db' }],
  ['The answer never changes, but the database is worn out.', { bad: 'db' }],
  ['So you put a cache next to the server, which keeps answers in memory.', { add: 'cache', w: 'server-cache' }],
  ['The first time, the answer is not there, so you ask the database and save it.', {}],
  ['Every time after that, the cache answers, and the database rests.', { only: 'server-cache' }],
  ['But then the price changes, and the cache still shows the old one.', { bad: 'cache', only: 'server-cache' }],
  ['So answers expire after a while, or you delete them when the data changes.', {}],
  ['In the interview, say what you cache, for how long, and what happens if it dies.', {}]] },
{ id: 'split', hook: 'Your database is full. Copies, or shards?', name: 'Copies or shards?', bg: '#f08a5c', on: '#17364a', names: { s1: 'Names A to M', s2: 'Names N to Z' }, spot: { server: [50, 24], db: [50, 72], s1: [22, 72], s2: [78, 72] }, steps: [
  ['Right now, every read and every write lands on one database.', { add: 'server db', w: 'server-db' }],
  ['If reads are the problem, add copies. Each one has all the data.', { c: { db: 3 } }],
  ['Writes still go to the main one, and it passes them on.', {}],
  ['That takes a moment, so your new post may be missing for a second.', {}],
  ['But if writes are the problem, copies do not help at all.', { bad: 'db' }],
  ['So you split the data, and each shard holds only a part of it.', { drop: 'db', add: 's1 s2', w: 'server-s1 server-s2' }],
  ['Just be careful: one shard full of famous people will overload.', { bad: 's1' }],
  ['So remember: copies for reads, shards for writes and size.', {}]] },
{ id: 'queue', hook: 'Why does a big upload never freeze the app?', name: 'Queues and workers', bg: '#85c7de', on: '#17364a', spot: { users: [24, 16], server: [24, 48], queue: [76, 48], worker: [76, 82] }, steps: [
  ['Say you upload a video, and the server starts converting it.', { add: 'users server', w: 'users-server' }],
  ['Now you are stuck waiting, and so is the server.', { bad: 'server' }],
  ['So instead, the server drops a job in a queue,', { add: 'queue', w: 'server-queue' }],
  ['and answers you right away: got it, working on it.', { only: 'users-server' }],
  ['Behind the scenes, a worker picks up the job and does the slow part.', { add: 'worker', w: 'queue-worker', only: 'queue-worker' }],
  ['On a busy day the jobs pile up, but nothing gets lost.', { bad: 'queue' }],
  ['You just add more workers, and the line gets shorter.', { c: { worker: 4 } }],
  ['And if a worker dies halfway, its job goes back in line.', { dead: 'worker' }],
  ['So a job can run twice. Make sure that does no harm.', {}]] },
{ id: 'bitly', hook: 'How does a tiny link know where to go?', name: 'Design Bitly', build: 1, bg: '#1f6485', on: '#fff', spot: { users: [50, 11], lb: [50, 36], server: [50, 61], cache: [22, 87], db: [78, 87] }, steps: [
  ['Someone clicks a short link, and it reaches your server.', { add: 'users server', w: 'users-server' }],
  ['The server looks up the code in a database, and sends them to the long link.', { add: 'db', w: 'server-db' }],
  ['To make a new one, you pick a short code and save the pair.', {}],
  ['Two links must never share a code, so the database refuses repeats.', { only: 'server-db' }],
  ['Then one link goes viral: forty thousand clicks a second.', { bad: 'server' }],
  ['So you add more servers, with a load balancer in front.', { add: 'lb', cut: 'users-server', w: 'users-lb lb-server', c: { server: 5 } }],
  ['They all want the same link, so you keep it in a cache.', { add: 'cache', w: 'server-cache' }],
  ['And if the database dies, a second copy takes over.', { c: { db: 2 }, dead: 'db' }],
  ['Now build it yourself, and say why each part is there.', {}]] },
{ id: 'limiter', hook: 'How do you stop one user from flooding your API?', name: 'Design a rate limiter', build: 1, bg: '#f08a5c', on: '#17364a', spot: { users: [22, 14], lb: [22, 48], server: [76, 48], counter: [76, 82] }, steps: [
  ['You set a rule: a hundred requests a minute for each user.', { add: 'users server', w: 'users-server' }],
  ['At first it is easy, because one server can count in its own memory.', {}],
  ['But then you run four servers, each counting alone, so one user gets four hundred.', { add: 'lb', cut: 'users-server', w: 'users-lb lb-server', c: { server: 4 }, bad: 'server' }],
  ['So all of them share one fast counter store.', { add: 'counter', w: 'server-counter' }],
  ['Now two requests read ninety-nine at the same instant, and both get in.', { bad: 'counter' }],
  ['The fix is to read and add in one single step.', {}],
  ['When traffic explodes, you split the users across two counter stores.', { c: { counter: 2 } }],
  ['And if one dies, do you let requests through, or block everyone?', { dead: 'counter' }],
  ['A normal API lets them through, a login page may block. Just say why.', {}]] },
{ id: 'feed', hook: 'How does your feed open so fast?', name: 'Design a news feed', build: 1, bg: '#f3d27a', on: '#17364a', spot: { users: [50, 13], cdn: [17, 13], photos: [17, 47], server: [50, 47], queue: [83, 47], worker: [83, 81], cache: [50, 81], db: [17, 81] }, steps: [
  ['You open the app, and it needs the newest posts from your friends.', { add: 'users server db', w: 'users-server server-db' }],
  ['Asking the database about two hundred friends every time is too slow.', { bad: 'db' }],
  ['So you keep a ready-made feed for each person, in a cache.', { add: 'cache', w: 'server-cache' }],
  ['When you post, two hundred feeds need it, so the server drops a job in a queue,', { add: 'queue', w: 'server-queue' }],
  ['and a worker updates the feeds while you get on with your day.', { add: 'worker', w: 'queue-worker worker-cache' }],
  ['But then a celebrity posts to fifty million people, and the line jams.', { bad: 'queue' }],
  ['So you skip celebrities, and add their posts when someone opens the app.', {}],
  ['Photos are heavy, so they live apart, and a CDN serves them from close by.', { add: 'photos cdn', w: 'server-photos cdn-photos users-cdn' }],
  ['Most feeds are prepared early, celebrities come late. That trade-off is the answer.', {}]] },
];

// Reels open on the finished picture, then build it from nothing
REELS.forEach(r => r.steps.unshift([r.hook, { intro: true }]));

// Icons, drawn for this app on a 48 by 48 grid
const cyl = (c, d) => `<path d="M8 12v24c0 4 7 7 16 7s16-3 16-7V12z" fill="${c}"/><ellipse cx="24" cy="12" rx="16" ry="7" fill="${d}"/><path d="M8 20c0 4 7 7 16 7s16-3 16-7M8 28c0 4 7 7 16 7s16-3 16-7" fill="none" stroke="${d}" stroke-width="2.5"/>`;
const ICON = {
  users: '<rect x="4" y="7" width="40" height="27" rx="4" fill="#c6dbf0"/><rect x="8" y="11" width="32" height="19" rx="2" fill="#1f6485"/><circle cx="24" cy="18" r="4" fill="#fff"/><path d="M16 30c0-5 4-7 8-7s8 2 8 7z" fill="#fff"/><path d="M19 34h10l2 7H17z" fill="#c6dbf0"/>',
  lb: '<rect x="5" y="5" width="38" height="38" rx="9" fill="#12a594"/><path d="M12 24h8M20 24c6 0 5-10 12-10M20 24c6 0 5 10 12 10M20 24h12" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round"/><path d="M31 10l6 4-6 4zM31 20l6 4-6 4zM31 30l6 4-6 4z" fill="#fff"/>',
  server: '<rect x="6" y="6" width="36" height="11" rx="3" fill="#2fa866"/><rect x="6" y="19" width="36" height="11" rx="3" fill="#2fa866"/><rect x="6" y="32" width="36" height="11" rx="3" fill="#2fa866"/><path d="M22 11.500h14M22 24.500h14M22 37.500h14" stroke="#fff" stroke-width="2.500" stroke-linecap="round" opacity=".7"/><circle cx="13" cy="11.500" r="2.400" fill="#fff"/><circle cx="13" cy="24.500" r="2.400" fill="#fff"/><circle cx="13" cy="37.500" r="2.400" fill="#fff"/>',
  cache: '<rect x="5" y="5" width="38" height="38" rx="9" fill="#e5484d"/><path d="M27 9L14 27h9l-2 12 13-18h-9z" fill="#f3d27a"/>',
  counter: '<rect x="5" y="5" width="38" height="38" rx="9" fill="#e5484d"/><path d="M11 24h12M17 18v12M29 18l5-3v18" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>',
  db: cyl('#3b6cf6', '#aed1e6'), s1: cyl('#3b6cf6', '#aed1e6'), s2: cyl('#8a5cf6', '#d2c0ff'),
  queue: '<rect x="2" y="12" width="44" height="24" rx="12" fill="#f3d27a"/><path d="M10 18h7v12h-7zM20.500 18h7v12h-7zM31 18h7v12h-7z" fill="#17364a"/>',
  worker: '<path d="M21 4h6l1 5 4 2 5-3 4 4-3 5 2 4 5 1v6l-5 1-2 4 3 5-4 4-5-3-4 2-1 5h-6l-1-5-4-2-5 3-4-4 3-5-2-4-5-1v-6l5-1 2-4-3-5 4-4 5 3 4-2z" transform="translate(0 -1)" fill="#ff8f3f"/><circle cx="24" cy="24" r="7" fill="#17364a"/>',
  photos: '<rect x="4" y="8" width="40" height="32" rx="5" fill="#d56bd0"/><circle cx="15" cy="18" r="4" fill="#fff"/><path d="M8 36l11-12 7 7 6-6 8 11z" fill="#fff"/>',
  cdn: '<circle cx="24" cy="24" r="19" fill="#38b6e8"/><path d="M5 24h38M24 5c-11 11-11 27 0 38M24 5c11 11 11 27 0 38M9 14h30M9 34h30" fill="none" stroke="#fff" stroke-width="2.500"/>',
};
const icon = p => `<svg class="ic" viewBox="0 0 48 48" aria-hidden="true">${ICON[p]}</svg>`;
