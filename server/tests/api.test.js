process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = 'test-secret-unified-mentor';

const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { test, after } = require('node:test');
const assert = require('node:assert/strict');
const request = require('supertest');
const jwt = require('jsonwebtoken');

const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'um-api-test-'));
process.env.DB_PATH = path.join(tmpDir, 'test.db');
process.env.UPLOADS_DIR = path.join(tmpDir, 'uploads');

const app = require('../src/app');
const db = require('../src/db');
const { seedDatabase, DESIGNER_PASSWORD, ADMIN_PASSWORD } = require('../src/seed');

seedDatabase();

after(() => {
  try {
    db.close();
  } catch {
    /* already closed */
  }
  fs.rmSync(tmpDir, { recursive: true, force: true });
});

async function login(email, password = DESIGNER_PASSWORD) {
  const agent = request.agent(app);
  const res = await agent.post('/api/auth/login').send({ email, password });
  assert.equal(res.status, 200, `login failed for ${email}: ${JSON.stringify(res.body)}`);
  return { agent, user: res.body.user };
}

const PNG_1PX = Buffer.from(
  '89504e470d0a1a0a0000000d49484452000000010000000108060000001f15c4890000000d49444154789c6360000000020001e221bc330000000049454e44ae426082',
  'hex'
);

const ctx = {};

test('public health and discovery endpoints respond with seeded data', async () => {
  const health = await request(app).get('/api/health');
  assert.equal(health.status, 200);
  assert.equal(health.body.ok, true);

  const discover = await request(app).get('/api/public/discover');
  assert.equal(discover.status, 200);
  assert.equal(discover.body.stats.designers, 4);
  assert.equal(discover.body.stats.mentors, 5);
  assert.equal(discover.body.stats.portfolios, 8);
  assert.ok(discover.body.featuredMentors.length > 0);
  assert.ok(discover.body.featuredPortfolios.length > 0);
  assert.equal(discover.body.featuredPortfolios[0].designer.name.length > 0, true);
});

test('protected routes reject anonymous users and enforce roles', async () => {
  assert.equal((await request(app).get('/api/portfolio/mine')).status, 401);
  assert.equal((await request(app).get('/api/requests')).status, 401);
  assert.equal((await request(app).get('/api/admin/stats')).status, 401);

  const { agent: designer } = await login('ananya@unifiedmentor.demo');
  assert.equal((await designer.get('/api/admin/stats')).status, 403);
  assert.equal((await designer.get('/api/admin/users')).status, 403);

  const badLogin = await request(app).post('/api/auth/login').send({ email: 'ananya@unifiedmentor.demo', password: 'wrong-password' });
  assert.equal(badLogin.status, 401);
});

test('registration validates fields, creates an account and rejects duplicates', async () => {
  const weak = await request(app).post('/api/auth/register').send({
    role: 'designer',
    name: 'Test Designer',
    email: 'new.designer@example.com',
    password: 'weak',
    title: 'UI/UX Designer',
    domain: 'UI/UX Design',
  });
  assert.equal(weak.status, 422);
  assert.ok(weak.body.fields.password);

  // Only name, email and password are required at sign-up. The other profile
  // fields are optional, so a minimal registration must succeed (no 422).
  const minimalAgent = request.agent(app);
  const minimal = await minimalAgent.post('/api/auth/register').send({
    name: 'Minimal Student',
    email: 'minimal.student@example.com',
    password: 'password123',
  });
  assert.equal(minimal.status, 201);
  assert.equal(minimal.body.user.role, 'designer');
  assert.equal(minimal.body.user.title, 'Design Student');
  assert.equal(minimal.body.user.domain, '');

  // Explicit nulls for optional profile fields are tolerated as well.
  const nulls = await request(app).post('/api/auth/register').send({
    name: 'Null Fields',
    email: 'null.fields@example.com',
    password: 'anotherpass1',
    title: null,
    domain: null,
    skills: null,
    portfolioUrl: null,
    experienceYears: null,
  });
  assert.equal(nulls.status, 201);
  assert.equal(nulls.body.user.role, 'designer');

  const agent = request.agent(app);
  const created = await agent.post('/api/auth/register').send({
    role: 'designer',
    name: 'Test Designer',
    email: 'new.designer@example.com',
    password: 'StrongPass1',
    title: 'UI/UX Designer',
    domain: 'UI/UX Design',
    skills: 'Figma, Research',
    bio: 'Emerging designer building a first portfolio.',
  });
  assert.equal(created.status, 201);
  assert.equal(created.body.user.role, 'designer');
  assert.equal(created.body.user.email, 'new.designer@example.com');
  ctx.newDesigner = { id: created.body.user.id, agent };

  const me = await agent.get('/api/auth/me');
  assert.equal(me.status, 200);
  assert.equal(me.body.user.id, ctx.newDesigner.id);

  const duplicate = await request(app).post('/api/auth/register').send({
    role: 'designer',
    name: 'Someone Else',
    email: 'new.designer@example.com',
    password: 'StrongPass1',
    title: 'Designer',
    domain: 'Branding',
  });
  assert.equal(duplicate.status, 409);
  assert.ok(duplicate.body.fields.email);
});

test('registration is student-only and cannot be escalated by role injection', async () => {
  // A crafted registration asking for admin + mentor fields must still create a plain student.
  const injected = await request(app).post('/api/auth/register').send({
    role: 'admin',
    name: 'Injected Admin',
    email: 'role.inject@example.com',
    password: 'StrongPass1',
    title: 'Product Designer',
    domain: 'UI/UX Design',
    expertise: 'Architecture, Branding',
    company: 'Self declared mentor studio',
    availability: 'open',
  });
  assert.equal(injected.status, 201);
  assert.equal(injected.body.user.role, 'designer');
  assert.deepEqual(injected.body.user.expertise, [], 'mentor expertise must be ignored for student sign-up');
  assert.equal(injected.body.user.company, '', 'mentor company must be ignored for student sign-up');
  assert.equal(injected.body.user.email, 'role.inject@example.com');

  const injectedId = injected.body.user.id;
  const forgedHeader = { Authorization: `Bearer ${jwt.sign({ sub: injectedId, role: 'admin' }, process.env.JWT_SECRET, { expiresIn: '1h' })}` };
  // Even a validly signed token carrying a fake admin role is rejected because the DB role is authoritative.
  const adminAttempt = await request(app).get('/api/admin/users').set(forgedHeader);
  assert.equal(adminAttempt.status, 403);
  const alertAttempt = await request(app).post('/api/alerts').set(forgedHeader).send({ studentId: 1, type: 'selected' });
  assert.equal(alertAttempt.status, 403);
  const me = await request(app).get('/api/auth/me').set(forgedHeader);
  assert.equal(me.status, 200);
  assert.equal(me.body.user.role, 'designer');

  // Role "mentor" is not accepted either: a mentor-shaped payload is stored as an
  // ordinary student and its mentor-only fields are discarded.
  const mentorAttempt = await request(app).post('/api/auth/register').send({
    role: 'mentor',
    name: 'Want To Mentor',
    email: 'want.mentor@example.com',
    password: 'StrongPass1',
    title: 'Design Director',
    expertise: 'UI/UX Design',
    company: 'Self declared studio',
  });
  assert.equal(mentorAttempt.status, 201);
  assert.equal(mentorAttempt.body.user.role, 'designer');
  assert.deepEqual(mentorAttempt.body.user.expertise, []);
  assert.equal(mentorAttempt.body.user.company, '');
  assert.equal(db.prepare('SELECT role FROM users WHERE email = ?').get('want.mentor@example.com').role, 'designer');
});

test('login and session checks reject bypass attempts', async () => {
  const empty = await request(app).post('/api/auth/login').send({});
  assert.equal(empty.status, 422);

  const missing = await request(app).post('/api/auth/login').send({ email: 'nobody@example.com', password: 'StrongPass1' });
  assert.equal(missing.status, 401);

  const wrongAdmin = await request(app).post('/api/auth/login').send({ email: 'admin@unifiedmentor.demo', password: 'not-the-password' });
  assert.equal(wrongAdmin.status, 401);

  const adminWithStudentPassword = await request(app).post('/api/auth/login').send({ email: 'admin@unifiedmentor.demo', password: DESIGNER_PASSWORD });
  assert.equal(adminWithStudentPassword.status, 401);

  const badCookie = await request(app).get('/api/auth/me').set('Cookie', 'um_session=not.a.real.token');
  assert.equal(badCookie.status, 401);

  const forged = jwt.sign({ sub: 1, role: 'admin' }, 'wrong-secret', { expiresIn: '1h' });
  const forgedRes = await request(app).get('/api/auth/me').set('Authorization', `Bearer ${forged}`);
  assert.equal(forgedRes.status, 401);

  const noPassword = await request(app).post('/api/auth/register').send({
    name: 'No Password',
    email: 'nopass@example.com',
    title: 'Designer',
    domain: 'Branding',
  });
  assert.equal(noPassword.status, 422);
  assert.ok(noPassword.body.fields.password);
  assert.equal(db.prepare('SELECT COUNT(*) AS c FROM users WHERE email = ?').get('nopass@example.com').c, 0);
});

test('designers can upload, edit, hide and delete portfolio projects with validation', async () => {
  const { agent: ananya } = await login('ananya@unifiedmentor.demo');
  const mine = await ananya.get('/api/portfolio/mine');
  assert.equal(mine.status, 200);
  assert.equal(mine.body.items.length, 2);
  ctx.ananyaItems = mine.body.items;
  const meditrack = mine.body.items.find((i) => i.title.includes('MediTrack'));
  ctx.meditrackId = meditrack.id;

  const missing = await ananya.post('/api/portfolio').field('title', 'ab').field('category', 'UI/UX Design').field('description', 'short');
  assert.equal(missing.status, 422);
  assert.ok(missing.body.fields.title);
  assert.ok(missing.body.fields.description);

  const fakeImage = await ananya
    .post('/api/portfolio')
    .field('title', 'Fake image project')
    .field('category', 'UI/UX Design')
    .field('description', 'A project with a fake image that should never be stored by the server because the bytes are wrong.')
    .attach('cover', Buffer.from('not an image'), { filename: 'fake.png', contentType: 'image/png' });
  assert.equal(fakeImage.status, 400);

  const created = await ananya
    .post('/api/portfolio')
    .field('title', 'Test project — service blueprint')
    .field('category', 'UI/UX Design')
    .field('description', 'A full case study describing the brief, research synthesis, prototype decisions and measured outcomes for a service design project.')
    .field('role', 'Lead designer')
    .field('tools', 'Figma, Miro, Maze')
    .field('year', '2025')
    .field('duration', '5 weeks')
    .field('projectUrl', 'https://example.com/case-study')
    .field('isPublic', 'true')
    .attach('cover', PNG_1PX, { filename: 'cover.png', contentType: 'image/png' });
  assert.equal(created.status, 201);
  const item = created.body.item;
  assert.equal(item.title, 'Test project — service blueprint');
  assert.equal(item.isPublic, true);
  assert.deepEqual(item.tools, ['Figma', 'Miro', 'Maze']);
  assert.match(item.coverUrl, /^\/uploads\/.+\.png$/);
  ctx.projectId = item.id;
  ctx.projectCover = item.coverUrl;

  const badUrl = await ananya.patch(`/api/portfolio/${item.id}`).send({ projectUrl: 'not-a-url' });
  assert.equal(badUrl.status, 422);
  assert.ok(badUrl.body.fields.projectUrl);

  const patched = await ananya.patch(`/api/portfolio/${item.id}`).send({ isPublic: false, title: 'Test project — revised blueprint' });
  assert.equal(patched.status, 200);
  assert.equal(patched.body.item.isPublic, false);
  assert.equal(patched.body.item.title, 'Test project — revised blueprint');

  const publicBefore = await request(app).get('/api/portfolio/public/1');
  assert.equal(publicBefore.status, 200);
  assert.equal(publicBefore.body.profile.email, undefined, 'public profile must not leak email');
  assert.equal(publicBefore.body.items.some((i) => i.id === item.id), false, 'private project should not be public');

  const { agent: rohan } = await login('rohan@unifiedmentor.demo');
  assert.equal((await rohan.patch(`/api/portfolio/${item.id}`).send({ title: 'Hijacked title' })).status, 403);
  assert.equal((await rohan.delete(`/api/portfolio/${item.id}`)).status, 403);

  const { agent: kavya } = await login('kavya@unifiedmentor.demo');
  assert.equal((await kavya.post('/api/portfolio').send({ title: 'Mentor project' })).status, 403);

  await ananya.patch(`/api/portfolio/${item.id}`).send({ isPublic: true });
  await ananya.delete(`/api/portfolio/${item.id}`);
  const afterDelete = await ananya.get('/api/portfolio/mine');
  assert.equal(afterDelete.body.items.some((i) => i.id === item.id), false);
  assert.equal(fs.existsSync(path.join(process.env.UPLOADS_DIR, path.basename(ctx.projectCover))), false, 'deleted cover file should be removed');
});

test('review request lifecycle: create, accept, give feedback, rate quality and follow up', async () => {
  const { agent: ananya } = await login('ananya@unifiedmentor.demo');
  const { agent: rohan } = await login('rohan@unifiedmentor.demo');
  const { agent: devang } = await login('devang@unifiedmentor.demo');
  const { agent: kavya } = await login('kavya@unifiedmentor.demo');

  const mentors = await request(app).get('/api/mentors');
  assert.equal(mentors.status, 200);
  const devangMentor = mentors.body.mentors.find((m) => m.name === 'Devang Patel');
  const kavyaMentor = mentors.body.mentors.find((m) => m.name === 'Kavya Nair');
  ctx.devangId = devangMentor.id;
  ctx.kavyaId = kavyaMentor.id;

  const invalid = await ananya.post('/api/requests').send({
    mentorId: devangMentor.id,
    title: 'A valid title',
    message: 'too short',
    portfolioItemIds: [ctx.meditrackId],
  });
  assert.equal(invalid.status, 422);
  assert.ok(invalid.body.fields.message);

  const noItems = await ananya.post('/api/requests').send({
    mentorId: devangMentor.id,
    title: 'A valid title',
    message: 'This message is definitely long enough to pass validation rules.',
    portfolioItemIds: [],
  });
  assert.equal(noItems.status, 422);
  assert.ok(noItems.body.fields.portfolioItemIds);

  const mentorCreate = await devang.post('/api/requests').send({
    mentorId: devangMentor.id,
    title: 'Mentor cannot request',
    message: 'This message is definitely long enough to pass validation rules.',
    portfolioItemIds: [ctx.meditrackId],
  });
  assert.equal(mentorCreate.status, 403);

  const created = await ananya.post('/api/requests').send({
    mentorId: devangMentor.id,
    title: 'Test request — MediTrack structure review',
    message: 'I would love feedback on how the case study opens and whether the research section earns its place.',
    focusAreas: ['Case Study Writing', 'Visual Hierarchy'],
    portfolioItemIds: [ctx.meditrackId],
  });
  assert.equal(created.status, 201);
  const req = created.body.request;
  assert.equal(req.status, 'pending');
  assert.equal(req.mentor.name, 'Devang Patel');
  assert.equal(req.items.length, 1);
  ctx.requestId = req.id;

  const otherDesignerView = await rohan.get(`/api/requests/${req.id}`);
  assert.equal(otherDesignerView.status, 404);

  const otherMentorUpdate = await kavya.patch(`/api/requests/${req.id}/status`).send({ status: 'accepted' });
  assert.equal(otherMentorUpdate.status, 403);

  const accepted = await devang.patch(`/api/requests/${req.id}/status`).send({ status: 'accepted' });
  assert.equal(accepted.status, 200);
  assert.equal(accepted.body.request.status, 'accepted');

  const acceptAgain = await devang.patch(`/api/requests/${req.id}/status`).send({ status: 'declined' });
  assert.equal(acceptAgain.status, 409);

  const beforeAcceptFeedback = await devang.post('/api/feedback').send({ requestId: req.id });
  assert.equal(beforeAcceptFeedback.status, 422);

  const feedbackRes = await devang.post('/api/feedback').send({
    requestId: req.id,
    overallRating: 4,
    strengths: 'The problem framing is clear and the opening screen states the user outcome early.',
    comments: 'The middle screens repeat the same wireframe idea instead of building a clear argument about decisions.',
    suggestions: 'Rewrite the opening around problem, role and outcome, then cut the screens to three key decisions.',
    resources: 'Refactoring UI — hierarchy chapters.',
  });
  assert.equal(feedbackRes.status, 201);
  const fb = feedbackRes.body.feedback;
  assert.equal(fb.overallRating, 4);
  assert.equal(fb.request.id, req.id);
  assert.equal(fb.items.length, 1);
  ctx.feedbackId = fb.id;

  const completed = await ananya.get(`/api/requests/${req.id}`);
  assert.equal(completed.body.request.status, 'completed');
  assert.equal(completed.body.request.feedback.id, fb.id);

  const duplicateFeedback = await devang.post('/api/feedback').send({
    requestId: req.id,
    overallRating: 5,
    strengths: 'Duplicated strengths section long enough to pass.',
    comments: 'Duplicated critique section long enough to pass validation rules here.',
    suggestions: 'Duplicated next steps long enough to pass.',
  });
  assert.equal(duplicateFeedback.status, 409);

  const otherRate = await rohan.post(`/api/feedback/${fb.id}/rate`).send({ rating: 5 });
  assert.equal(otherRate.status, 403);

  const badRate = await ananya.post(`/api/feedback/${fb.id}/rate`).send({ rating: 9 });
  assert.equal(badRate.status, 422);

  const rated = await ananya.post(`/api/feedback/${fb.id}/rate`).send({ rating: 5, note: 'Very specific and actionable.' });
  assert.equal(rated.status, 200);
  assert.equal(rated.body.feedback.qualityRating, 5);
  assert.equal(rated.body.feedback.qualityNote, 'Very specific and actionable.');

  const ananyaFeedback = await ananya.get('/api/feedback');
  assert.ok(ananyaFeedback.body.feedback.some((f) => f.id === fb.id));

  const devangProfile = await request(app).get(`/api/mentors/${devangMentor.id}`);
  assert.equal(devangProfile.status, 200);
  assert.ok(devangProfile.body.mentor.stats.completedReviews >= 1);
  assert.equal(devangProfile.body.mentor.stats.avgQuality, 5);

  // Follow-up on the completed request
  const followUp = await ananya.post('/api/requests').send({
    followUpOf: req.id,
    mentorId: devangMentor.id,
    title: 'Follow-up — revised MediTrack opening',
    message: 'I rewrote the opening and cut two screens. Could you check whether the story now leads with the outcome?',
    portfolioItemIds: [ctx.meditrackId],
  });
  assert.equal(followUp.status, 201);
  assert.equal(followUp.body.request.followUpOf, req.id);
  assert.equal(followUp.body.request.mentor.id, devangMentor.id);
  ctx.pendingRequestId = followUp.body.request.id;

  // Cannot follow up on a request that is not completed
  const pendingFollowUp = await ananya.post('/api/requests').send({
    followUpOf: followUp.body.request.id,
    mentorId: devangMentor.id,
    title: 'Premature follow-up',
    message: 'This follow-up should be rejected because the previous request is still pending.',
    portfolioItemIds: [ctx.meditrackId],
  });
  assert.equal(pendingFollowUp.status, 422);

  // Cancelling a pending request
  const toCancel = await ananya.post('/api/requests').send({
    mentorId: ctx.kavyaId,
    title: 'Cancel me — temporary request',
    message: 'This request will be cancelled right away to verify the cancel workflow end to end.',
    portfolioItemIds: [ctx.meditrackId],
  });
  assert.equal(toCancel.status, 201);
  const cancelled = await ananya.patch(`/api/requests/${toCancel.body.request.id}/status`).send({ status: 'cancelled' });
  assert.equal(cancelled.status, 200);
  assert.equal(cancelled.body.request.status, 'cancelled');
  const wrongMentorAccept = await kavya.patch(`/api/requests/${followUp.body.request.id}/status`).send({ status: 'accepted' });
  assert.equal(wrongMentorAccept.status, 403);
});

test('admin can monitor KPIs, moderate content and suspend accounts', async () => {
  const admin = request.agent(app);
  const adminLogin = await admin.post('/api/auth/login').send({ email: 'admin@unifiedmentor.demo', password: ADMIN_PASSWORD });
  assert.equal(adminLogin.status, 200);
  assert.equal(adminLogin.body.user.role, 'admin');

  const stats = await admin.get('/api/admin/stats');
  assert.equal(stats.status, 200);
  assert.ok(stats.body.stats.designers >= 5);
  assert.ok(stats.body.stats.mentors === 5);
  assert.ok(stats.body.stats.totalRequests >= 8);
  assert.ok(stats.body.stats.reviewsCompleted >= 3);
  assert.ok(Array.isArray(stats.body.categoryBreakdown));
  assert.ok(Array.isArray(stats.body.topMentors));
  assert.ok(Array.isArray(stats.body.recentActivity));

  const users = await admin.get('/api/admin/users');
  assert.equal(users.status, 200);
  assert.ok(users.body.users.some((u) => u.role === 'admin'));
  const designerUser = users.body.users.find((u) => u.email === 'ananya@unifiedmentor.demo');
  assert.ok(designerUser.stats.portfolios >= 2);
  assert.ok(designerUser.email);
  assert.ok(users.body.counts.admin >= 1);
  assert.ok(users.body.counts.mentor >= 5);
  assert.ok(users.body.counts.student >= 4);
  const studentsOnly = await admin.get('/api/admin/users?role=student');
  assert.ok(studentsOnly.body.users.length > 0);
  assert.ok(studentsOnly.body.users.every((u) => u.role === 'designer'));

  // Flag the uploaded project through a fresh upload, verify it disappears from public page, then unflag.
  const { agent: ananya } = await login('ananya@unifiedmentor.demo');
  const upload = await ananya
    .post('/api/portfolio')
    .field('title', 'Moderation test project')
    .field('category', 'Graphic Design')
    .field('description', 'A test project created to verify that admin flagging hides the item from the public portfolio page.')
    .field('isPublic', 'true');
  assert.equal(upload.status, 201);
  const projectId = upload.body.item.id;

  const flagRes = await admin.patch(`/api/admin/portfolio/${projectId}`).send({ isFlagged: true, flagReason: 'Test moderation flag.' });
  assert.equal(flagRes.status, 200);
  assert.equal(flagRes.body.item.isFlagged, true);
  assert.equal(flagRes.body.item.flagReason, 'Test moderation flag.');

  const publicWhileFlagged = await request(app).get('/api/portfolio/public/1');
  assert.equal(publicWhileFlagged.body.items.some((i) => i.id === projectId), false);

  const ownerView = await ananya.get('/api/portfolio/mine');
  assert.equal(ownerView.body.items.find((i) => i.id === projectId).isFlagged, true);

  const unflagRes = await admin.patch(`/api/admin/portfolio/${projectId}`).send({ isFlagged: false });
  assert.equal(unflagRes.status, 200);
  assert.equal(unflagRes.body.item.isFlagged, false);

  const hideRes = await admin.patch(`/api/admin/portfolio/${projectId}`).send({ isPublic: false });
  assert.equal(hideRes.status, 200);
  assert.equal(hideRes.body.item.isPublic, false);
  const deleteRes = await admin.delete(`/api/admin/portfolio/${projectId}`);
  assert.equal(deleteRes.status, 200);

  // Hide and restore feedback
  const hidden = await admin.patch(`/api/admin/feedback/${ctx.feedbackId}`).send({ isHidden: true });
  assert.equal(hidden.status, 200);
  const listHidden = await ananya.get('/api/feedback');
  assert.equal(listHidden.body.feedback.some((f) => f.id === ctx.feedbackId), false);
  assert.equal((await ananya.get(`/api/feedback/${ctx.feedbackId}`)).status, 404);
  const adminList = await admin.get('/api/admin/feedback');
  assert.ok(adminList.body.feedback.some((f) => f.id === ctx.feedbackId && f.isHidden === true));

  const restored = await admin.patch(`/api/admin/feedback/${ctx.feedbackId}`).send({ isHidden: false });
  assert.equal(restored.status, 200);
  assert.equal((await ananya.get(`/api/feedback/${ctx.feedbackId}`)).status, 200);

  // Suspend and reactivate an account
  const suspended = await admin.patch(`/api/admin/users/${ctx.newDesigner.id}`).send({ isActive: false });
  assert.equal(suspended.status, 200);
  assert.equal(suspended.body.user.isActive, false);

  const blockedLogin = await request(app)
    .post('/api/auth/login')
    .send({ email: 'new.designer@example.com', password: 'StrongPass1' });
  assert.equal(blockedLogin.status, 403);

  const blockedSession = await ctx.newDesigner.agent.get('/api/auth/me');
  assert.equal(blockedSession.status, 403);

  const reactivated = await admin.patch(`/api/admin/users/${ctx.newDesigner.id}`).send({ isActive: true });
  assert.equal(reactivated.status, 200);
  assert.equal(reactivated.body.user.isActive, true);

  const selfModify = await admin.patch(`/api/admin/users/${adminLogin.body.user.id}`).send({ isActive: false });
  assert.equal(selfModify.status, 400);

  const verifyMentor = await admin.patch(`/api/admin/users/${ctx.devangId}`).send({ isVerified: false });
  assert.equal(verifyMentor.status, 200);
  assert.equal(verifyMentor.body.user.isVerified, false);
  await admin.patch(`/api/admin/users/${ctx.devangId}`).send({ isVerified: true });

  // Role management: admin-only promotion/demotion between student, mentor and admin.
  assert.equal((await admin.patch(`/api/admin/users/${ctx.newDesigner.id}`).send({ role: 'superuser' })).status, 422);
  assert.equal((await admin.patch(`/api/admin/users/${ctx.newDesigner.id}`).send({ role: 'admin' })).status, 200);
  const selfRoleChange = await admin.patch(`/api/admin/users/${adminLogin.body.user.id}`).send({ role: 'designer' });
  assert.equal(selfRoleChange.status, 400);

  const backToStudent = await admin.patch(`/api/admin/users/${ctx.newDesigner.id}`).send({ role: 'designer' });
  assert.equal(backToStudent.status, 200);
  assert.equal(backToStudent.body.user.role, 'designer');
  assert.equal(backToStudent.body.user.isVerified, false);

  const promotedMentor = await admin.patch(`/api/admin/users/${ctx.newDesigner.id}`).send({ role: 'mentor' });
  assert.equal(promotedMentor.status, 200);
  assert.equal(promotedMentor.body.user.role, 'mentor');
  assert.equal(promotedMentor.body.user.isVerified, true);
  const mentorMe = await ctx.newDesigner.agent.get('/api/auth/me');
  assert.equal(mentorMe.body.user.role, 'mentor');
  assert.equal((await ctx.newDesigner.agent.get('/api/requests')).status, 200);
  assert.equal((await ctx.newDesigner.agent.get('/api/admin/users')).status, 403);
  assert.equal(
    (await ctx.newDesigner.agent.post('/api/alerts').send({ studentId: 1, type: 'general', message: 'Hello from a new mentor without a shared request.' })).status,
    403,
    'a mentor cannot alert a student who never requested a review from them'
  );

  const promotedAdmin = await admin.patch(`/api/admin/users/${ctx.newDesigner.id}`).send({ role: 'admin' });
  assert.equal(promotedAdmin.status, 200);
  assert.equal(promotedAdmin.body.user.role, 'admin');
  assert.equal((await ctx.newDesigner.agent.get('/api/admin/users')).status, 200, 'promoted admin gets access without re-login');
  assert.equal(
    (await ctx.newDesigner.agent.patch(`/api/admin/users/${ctx.newDesigner.id}`).send({ role: 'designer' })).status,
    400,
    'admin cannot change their own role'
  );
  const demoted = await admin.patch(`/api/admin/users/${ctx.newDesigner.id}`).send({ role: 'designer' });
  assert.equal(demoted.status, 200);
  assert.equal(demoted.body.user.role, 'designer');
  assert.equal((await ctx.newDesigner.agent.get('/api/admin/users')).status, 403);
  assert.equal((await ctx.newDesigner.agent.patch('/api/admin/users/1').send({ role: 'mentor' })).status, 403);

  // Admins (like mentors) can review student projects: accept a pending request and submit feedback.
  const acceptedByAdmin = await admin.patch(`/api/requests/${ctx.pendingRequestId}/status`).send({ status: 'accepted' });
  assert.equal(acceptedByAdmin.status, 200);
  assert.equal(acceptedByAdmin.body.request.status, 'accepted');
  const adminFeedback = await admin.post('/api/feedback').send({
    requestId: ctx.pendingRequestId,
    overallRating: 5,
    strengths: 'The revised opening leads with the outcome and the story is noticeably easier to follow.',
    comments: 'The middle section could still use one more before-and-after comparison to make the redesign decision concrete.',
    suggestions: 'Add a compact before-and-after screen pair and close with the measured result in the first line of the summary.',
  });
  assert.equal(adminFeedback.status, 201);
  assert.equal(adminFeedback.body.feedback.mentor.id, adminLogin.body.user.id);

  // Student visibility: lists only ever contain the student's own progress.
  const { agent: ananyaViewer } = await login('ananya@unifiedmentor.demo');
  const ownRequests = await ananyaViewer.get('/api/requests');
  assert.ok(ownRequests.body.requests.every((r) => r.designer.id === 1));
  const ownFeedback = await ananyaViewer.get('/api/feedback');
  assert.ok(ownFeedback.body.feedback.every((f) => f.designer.id === 1));
  assert.equal((await ananyaViewer.post('/api/feedback').send({ requestId: ctx.pendingRequestId, overallRating: 5, strengths: 'long enough strengths text', comments: 'long enough critique text for validation rules', suggestions: 'long enough next steps text' })).status, 403);
  assert.equal((await ananyaViewer.post('/api/alerts').send({ studentId: 2, type: 'selected' })).status, 403);
});

test('mentor directory supports search, expertise, availability and sorting', async () => {
  const search = await request(app).get('/api/mentors?search=Kavya');
  assert.equal(search.status, 200);
  assert.equal(search.body.mentors.length, 1);
  assert.equal(search.body.mentors[0].name, 'Kavya Nair');

  const expertise = await request(app).get('/api/mentors?expertise=Architecture');
  assert.ok(expertise.body.mentors.length >= 1);
  assert.ok(expertise.body.mentors.every((m) => m.expertise.includes('Architecture')));

  const sorted = await request(app).get('/api/mentors?sort=experience');
  const years = sorted.body.mentors.map((m) => m.experienceYears);
  assert.deepEqual(years, [...years].sort((a, b) => b - a));

  const missing = await request(app).get('/api/mentors/99999');
  assert.equal(missing.status, 404);

  const closed = await request(app).get('/api/mentors?availability=closed');
  assert.equal(closed.status, 200);
  assert.ok(closed.body.mentors.every((m) => m.availability === 'closed'));
});

test('alerts: mentors and admins notify students; students only see and read their own', async () => {
  const { agent: ananya, user: ananyaUser } = await login('ananya@unifiedmentor.demo');
  const { agent: rohan } = await login('rohan@unifiedmentor.demo');
  const { agent: kavya } = await login('kavya@unifiedmentor.demo');
  const { agent: devang, user: devangUser } = await login('devang@unifiedmentor.demo');
  const admin = request.agent(app);
  const adminLogin = await admin.post('/api/auth/login').send({ email: 'admin@unifiedmentor.demo', password: ADMIN_PASSWORD });
  assert.equal(adminLogin.status, 200);

  assert.equal((await request(app).get('/api/alerts')).status, 401);
  assert.equal((await request(app).post('/api/alerts').send({ studentId: 1, type: 'selected' })).status, 401);

  const seededAnanya = await ananya.get('/api/alerts');
  assert.equal(seededAnanya.status, 200);
  assert.ok(seededAnanya.body.alerts.every((a) => a.student.id === ananyaUser.id));
  assert.ok(seededAnanya.body.alerts.some((a) => a.type === 'enhancement' && a.sender.name === 'Kavya Nair'));
  assert.ok(seededAnanya.body.alerts.some((a) => a.type === 'selected' && a.isRead === true));
  assert.ok(seededAnanya.body.unread >= 1);

  const seededRohan = await rohan.get('/api/alerts');
  assert.equal(seededRohan.status, 200);
  assert.ok(seededRohan.body.alerts.every((a) => a.student.id === 2));

  // Students cannot send alerts
  assert.equal((await ananya.post('/api/alerts').send({ studentId: 2, type: 'selected' })).status, 403);

  // Mentors can alert only students/requests linked to them
  assert.equal(
    (await devang.post('/api/alerts').send({ studentId: 3, type: 'selected', message: 'This student never requested a review from Devang.' })).status,
    403
  );
  assert.equal((await kavya.post('/api/alerts').send({ studentId: 2, requestId: 2, type: 'enhancement' })).status, 403);
  assert.equal((await devang.post('/api/alerts').send({ studentId: 2, requestId: 1, type: 'selected' })).status, 422);

  const devangAlert = await devang.post('/api/alerts').send({
    studentId: 2,
    requestId: 2,
    type: 'enhancement',
    message: 'Please add a climate study and clearer section drawings to Casa Verde.',
  });
  assert.equal(devangAlert.status, 201);
  assert.equal(devangAlert.body.alert.title, 'Enhancement needed on your project');
  assert.equal(devangAlert.body.alert.student.id, 2);
  assert.equal(devangAlert.body.alert.sender.id, devangUser.id);
  assert.equal(devangAlert.body.alert.request.id, 2);
  assert.equal(devangAlert.body.alert.isRead, false);

  // Admins can alert any student; validation and role checks apply
  const adminAlert = await admin.post('/api/alerts').send({ studentId: 1, type: 'selected' });
  assert.equal(adminAlert.status, 201);
  assert.equal(adminAlert.body.alert.title, 'Your project has been selected');
  assert.equal(adminAlert.body.alert.sender.role, 'admin');
  assert.equal(
    adminAlert.body.alert.message,
    'Congratulations! Your project has been selected. Keep an eye on your dashboard for the next steps.'
  );
  assert.equal((await admin.post('/api/alerts').send({ studentId: 5, type: 'general' })).status, 422);
  assert.equal((await admin.post('/api/alerts').send({ studentId: 2, type: 'nonsense' })).status, 422);
  assert.equal((await admin.post('/api/alerts').send({ studentId: 99999, type: 'selected' })).status, 422);
  assert.equal((await admin.post('/api/alerts').send({ studentId: 2, type: 'general', requestId: 1 })).status, 422);

  // Delivery: Rohan sees Devang's alert; Ananya sees the admin alert but not Rohan's
  const rohanAfter = await rohan.get('/api/alerts');
  assert.ok(rohanAfter.body.alerts.some((a) => a.id === devangAlert.body.alert.id));
  assert.equal(rohanAfter.body.alerts.some((a) => a.id === adminAlert.body.alert.id), false);
  const ananyaAfter = await ananya.get('/api/alerts');
  assert.ok(ananyaAfter.body.alerts.some((a) => a.id === adminAlert.body.alert.id));
  assert.equal(ananyaAfter.body.alerts.some((a) => a.id === devangAlert.body.alert.id), false);

  // Only the recipient student can mark an alert read
  assert.equal((await ananya.patch(`/api/alerts/${devangAlert.body.alert.id}/read`)).status, 404);
  assert.equal((await devang.patch(`/api/alerts/${devangAlert.body.alert.id}/read`)).status, 403);
  const read = await rohan.patch(`/api/alerts/${devangAlert.body.alert.id}/read`);
  assert.equal(read.status, 200);
  assert.equal(read.body.alert.isRead, true);

  assert.equal((await rohan.post('/api/alerts/read-all')).status, 200);
  const rohanFinal = await rohan.get('/api/alerts');
  assert.equal(rohanFinal.body.unread, 0);
  assert.ok(rohanFinal.body.alerts.every((a) => a.isRead));

  // Mentors see alerts they sent; admin sees every alert
  const devangSent = await devang.get('/api/alerts');
  assert.ok(devangSent.body.alerts.every((a) => a.sender.id === devangUser.id));
  assert.ok(devangSent.body.alerts.some((a) => a.id === devangAlert.body.alert.id));
  const adminSees = await admin.get('/api/alerts');
  assert.ok(adminSees.body.alerts.some((a) => a.id === devangAlert.body.alert.id));
  assert.ok(adminSees.body.alerts.some((a) => a.id === adminAlert.body.alert.id));
});
