import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {
  FILTER_CATEGORIES,
  buildDownloadJson,
  countPublishedByCategory,
  filterProjects,
  generateNextProjectId,
  getDraftProjectsForCategory,
  getPublishedProjects,
  isValidSafeUrl,
  normalizeProjectRecord,
  validateContactForm,
  validateProjectInput,
} from '../js/portfolio-utils.js';

const projectsJsonPath = path.resolve(process.cwd(), 'data/projects.json');
const projectsData = JSON.parse(fs.readFileSync(projectsJsonPath, 'utf-8'));

test('data/projects.json loads cleanly with published projects and unpublished Tableau draft', () => {
  assert.ok(Array.isArray(projectsData));
  const published = getPublishedProjects(projectsData);
  assert.ok(published.length >= 4, 'Expected at least 4 published projects');

  const tableauPublished = filterProjects(projectsData, 'Tableau');
  assert.equal(tableauPublished.length, 0, 'Tableau project must remain unpublished draft');

  const tableauDrafts = getDraftProjectsForCategory(projectsData, 'Tableau');
  assert.equal(tableauDrafts.length, 1);
  assert.equal(tableauDrafts[0].id, 'tableau-draft-001');
  assert.equal(tableauDrafts[0].title, '');
});

test('category filtering isolates SQL, Python, Power BI, and Excel projects accurately', () => {
  const counts = countPublishedByCategory(projectsData);
  assert.deepEqual(Object.keys(counts), FILTER_CATEGORIES);

  const sql = filterProjects(projectsData, 'SQL');
  assert.ok(sql.length >= 3);
  assert.ok(sql.every((p) => p.category === 'SQL' || p.categories.includes('SQL')));

  const powerBi = filterProjects(projectsData, 'Power BI');
  assert.equal(powerBi.length, 3);
  assert.ok(powerBi.every((p) => p.category === 'Power BI'));

  const python = filterProjects(projectsData, 'Python');
  assert.equal(python.length, 2);
  assert.ok(python.every((p) => p.category === 'Python'));

  const excel = filterProjects(projectsData, 'Excel');
  assert.equal(excel.length, 1);
  assert.equal(excel[0].id, 'project-001');
});

test('isValidSafeUrl accepts valid http(s) and allowed relative asset paths and blocks unsafe schemes', () => {
  assert.equal(isValidSafeUrl('https://github.com/Adityakaushik-mrt', false), true);
  assert.equal(isValidSafeUrl('assets/images/profile.jpg', true), true);
  assert.equal(isValidSafeUrl('assets/images/profile.jpg', false), false);
  assert.equal(isValidSafeUrl('assets/../secrets.txt', true), false);
  assert.equal(isValidSafeUrl('javascript:alert(1)', true), false);
  assert.equal(isValidSafeUrl('data:text/html,<script>', true), false);
});

test('validateProjectInput enforces required title, category, description, and safe URLs', () => {
  const invalid = validateProjectInput({
    title: 'Hi',
    category: 'Unknown',
    description: 'Too short',
    image: 'javascript:alert(1)',
    github_url: 'ftp://bad-url.com',
  });
  assert.equal(invalid.valid, false);
  assert.ok(invalid.errors.title);
  assert.ok(invalid.errors.category);
  assert.ok(invalid.errors.description);
  assert.ok(invalid.errors.image);
  assert.ok(invalid.errors.github_url);

  const valid = validateProjectInput({
    title: 'Retail Tableau Dashboard',
    category: 'Tableau',
    description: 'Executive retail sales dashboard built in Tableau Desktop.',
    technologies: 'Tableau, SQL',
    image: 'assets/images/project-images/tableau-retail.png',
    github_url: 'https://github.com/Adityakaushik-mrt',
    demo_url: 'https://public.tableau.com/app/profile/example',
    published: true,
    featured: true,
  });
  assert.equal(valid.valid, true);
  const nextId = generateNextProjectId(projectsData);
  assert.equal(nextId, 'project-010');
  const record = normalizeProjectRecord(valid.cleaned, nextId);
  assert.equal(record.id, 'project-010');
  assert.ok(record.categories.includes('Tableau'));
  assert.ok(buildDownloadJson([record]).includes('"project-010"'));
});

test('validateContactForm validates required fields and email syntax', () => {
  const empty = validateContactForm({});
  assert.equal(empty.valid, false);
  assert.ok(empty.errors.name);
  assert.ok(empty.errors.email);
  assert.ok(empty.errors.subject);
  assert.ok(empty.errors.message);

  const badEmail = validateContactForm({
    name: 'Recruiter',
    email: 'not-an-email',
    subject: 'Data Analyst Role',
    message: 'Hello Aditya, would love to discuss an opportunity.',
  });
  assert.equal(badEmail.valid, false);
  assert.ok(badEmail.errors.email);

  const ok = validateContactForm({
    name: 'Recruiter',
    email: 'hiring@company.com',
    subject: 'Data Analyst Role',
    message: 'Hello Aditya, would love to discuss an opportunity.',
  });
  assert.equal(ok.valid, true);
});
