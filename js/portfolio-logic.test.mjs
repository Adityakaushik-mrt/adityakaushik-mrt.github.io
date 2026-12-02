import test from 'node:test';
import assert from 'node:assert/strict';
import {
  DEFAULT_PROJECTS,
  FILTER_CATEGORIES,
  isValidSafeUrl,
  mergeProjects,
  filterProjects,
  countProjectsByCategory,
  validateProjectForm,
  createProjectRecord,
  removeUserProject,
  extractCustomProjects,
  buildExportPayload,
  validateContactForm,
} from './portfolio-logic.js';

test('default projects include all four verified portfolio projects', () => {
  assert.equal(DEFAULT_PROJECTS.length, 4);
  const titles = DEFAULT_PROJECTS.map((p) => p.title);
  assert.ok(titles.some((t) => t.includes("Domino's")));
  assert.ok(titles.some((t) => t.includes('HR Analysis')));
  assert.ok(titles.some((t) => t.includes('Airflight')));
  assert.ok(titles.some((t) => t.includes('Bank Loan')));
  // Airflight has no fabricated preview image
  const airflight = DEFAULT_PROJECTS.find((p) => p.id === 'default-airflight-sql');
  assert.equal(airflight.previewImageUrl, '');
  // Domino's has no fabricated GitHub URL
  const dominos = DEFAULT_PROJECTS.find((p) => p.id === 'default-dominos-sales-excel');
  assert.equal(dominos.githubUrl, '');
});

test('isValidSafeUrl accepts valid http(s) and relative paths and rejects javascript: URLs', () => {
  assert.equal(isValidSafeUrl(''), true);
  assert.equal(isValidSafeUrl('https://github.com/Adityakaushik-mrt'), true);
  assert.equal(isValidSafeUrl('./assets/images/profile.png', true), true);
  assert.equal(isValidSafeUrl('./assets/images/profile.png', false), false);
  assert.equal(isValidSafeUrl('javascript:alert(1)', true), false);
  assert.equal(isValidSafeUrl('data:text/html,<script>alert(1)</script>', true), false);
  assert.equal(isValidSafeUrl('not-a-url', false), false);
});

test('mergeProjects merges stored user projects without duplicating IDs', () => {
  const custom = createProjectRecord(
    {
      title: 'Sales Forecasting in Tableau',
      category: 'Tableau',
      description: 'Interactive regional retail forecasting workbook built in Tableau.',
      previewImageUrl: '',
      githubUrl: 'https://github.com/Adityakaushik-mrt',
      liveDemoUrl: '',
    },
    1700000000000,
    'abc12'
  );

  const duplicateDefault = { ...DEFAULT_PROJECTS[0], isDefault: false };
  const merged = mergeProjects(DEFAULT_PROJECTS, [duplicateDefault, custom, custom]);

  assert.equal(merged.length, 5);
  assert.equal(merged.filter((p) => p.id === custom.id).length, 1);
  assert.equal(merged[0].isDefault, true);
  assert.equal(merged[4].isDefault, false);
});

test('filterProjects and countProjectsByCategory work across all 6 categories', () => {
  assert.deepEqual(FILTER_CATEGORIES, [
    'All',
    'SQL',
    'Power BI',
    'Excel',
    'Python',
    'Tableau',
  ]);

  const counts = countProjectsByCategory(DEFAULT_PROJECTS);
  assert.equal(counts['All'], 4);
  assert.equal(counts['Excel'], 1);
  assert.equal(counts['Python'], 1);
  assert.equal(counts['Power BI'], 1);
  assert.equal(counts['SQL'], 2); // Airflight + Domino's (Excel | SQL)
  assert.equal(counts['Tableau'], 0);

  assert.equal(filterProjects(DEFAULT_PROJECTS, 'Python').length, 1);
  assert.equal(filterProjects(DEFAULT_PROJECTS, 'Tableau').length, 0);
});

test('validateProjectForm enforces required fields and URL safety', () => {
  const invalid = validateProjectForm({
    title: '',
    category: 'Invalid',
    description: 'Short',
    previewImageUrl: 'javascript:alert(1)',
    githubUrl: 'ftp://bad',
    liveDemoUrl: 'not-valid',
  });

  assert.equal(invalid.valid, false);
  assert.ok(invalid.errors.title);
  assert.ok(invalid.errors.category);
  assert.ok(invalid.errors.description);
  assert.ok(invalid.errors.previewImageUrl);
  assert.ok(invalid.errors.githubUrl);
  assert.ok(invalid.errors.liveDemoUrl);

  const valid = validateProjectForm({
    title: 'Retail Tableau Dashboard',
    category: 'Tableau',
    description: 'Tracks regional sales performance and profit margins across stores.',
    previewImageUrl: '',
    githubUrl: 'https://github.com/Adityakaushik-mrt',
    liveDemoUrl: 'https://public.tableau.com/',
  });

  assert.equal(valid.valid, true);
  assert.deepEqual(valid.errors, {});
});

test('removeUserProject deletes custom projects but protects default projects', () => {
  const custom = createProjectRecord(
    {
      title: 'Supply Chain KPIs',
      category: 'Tableau',
      description: 'Tracks delivery lead times and supplier fill rates.',
      previewImageUrl: '',
      githubUrl: '',
      liveDemoUrl: '',
    },
    1700000000001,
    'xyz99'
  );

  const all = mergeProjects(DEFAULT_PROJECTS, [custom]);
  const attemptDefault = removeUserProject(all, DEFAULT_PROJECTS[0].id);
  assert.equal(attemptDefault.removed, false);
  assert.equal(attemptDefault.projects.length, 5);

  const attemptCustom = removeUserProject(all, custom.id);
  assert.equal(attemptCustom.removed, true);
  assert.equal(attemptCustom.projects.length, 4);
  assert.equal(extractCustomProjects(attemptCustom.projects).length, 0);
});

test('buildExportPayload produces valid JSON with all required fields', () => {
  const jsonStr = buildExportPayload(DEFAULT_PROJECTS);
  const parsed = JSON.parse(jsonStr);
  assert.equal(parsed.portfolioOwner, 'Aditya Sharma');
  assert.equal(parsed.totalProjects, 4);
  assert.equal(parsed.projects.length, 4);
  assert.equal(parsed.projects[0].category, 'Excel');
  assert.ok(Array.isArray(parsed.projects[0].kpis));
  assert.equal(parsed.projects[3].kpis.length, 5);
});

test('validateContactForm validates fields and catches honeypot spam', () => {
  const empty = validateContactForm({
    fullName: '',
    email: 'bad-email',
    phoneOrSubject: '',
    message: 'Hi',
    honeypot: '',
  });
  assert.equal(empty.valid, false);
  assert.equal(empty.isSpam, false);
  assert.ok(empty.errors.fullName);
  assert.ok(empty.errors.email);
  assert.ok(empty.errors.phoneOrSubject);
  assert.ok(empty.errors.message);

  const spam = validateContactForm({
    fullName: 'Bot',
    email: 'bot@example.com',
    phoneOrSubject: 'Spam',
    message: 'This is a bot message.',
    honeypot: 'http://spam.example',
  });
  assert.equal(spam.valid, false);
  assert.equal(spam.isSpam, true);

  const good = validateContactForm({
    fullName: 'Priya Verma',
    email: 'priya.verma@example.com',
    phoneOrSubject: 'Data Analyst Opportunity',
    message: 'Hello Aditya, we would like to discuss a Data Analyst role with you.',
    honeypot: '',
  });
  assert.equal(good.valid, true);
  assert.equal(good.isSpam, false);
});
