import 'dotenv/config';
import { INestApplication } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import request from 'supertest';
import { AppModule } from './../src/app.module.js';

describe('App (e2e)', () => {
  let app: INestApplication;
  const email = `e2e-${Date.now()}@example.ac.id`;
  let id: string;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    await app.init();
  });

  afterAll(async () => {
    if (id) {
      await request(app.getHttpServer()).delete(`/students/${id}`);
    }
    await app.close();
  });

  it('/ (GET)', () => {
    return request(app.getHttpServer())
      .get('/')
      .expect(200)
      .expect('Hello World!');
  });

  it('/students (POST) rejects an invalid email', () => {
    return request(app.getHttpServer())
      .post('/students')
      .send({ name: 'Test', email: 'not-an-email', major: 'TI' })
      .expect(400);
  });

  it('/students (POST) creates a student', async () => {
    const response = await request(app.getHttpServer())
      .post('/students')
      .send({ name: 'E2E Student', email, major: 'Teknik Informatika' })
      .expect(201);

    id = response.body.id;
    expect(id).toBeTruthy();
    expect(response.body.email).toBe(email);
  });

  it('/students (POST) rejects a duplicate email', () => {
    return request(app.getHttpServer())
      .post('/students')
      .send({ name: 'Duplicate', email, major: 'TI' })
      .expect(409);
  });

  it('/students (GET) lists the created student', async () => {
    const response = await request(app.getHttpServer())
      .get('/students')
      .expect(200);

    expect(response.body.some((s: { id: string }) => s.id === id)).toBe(true);
  });

  it('/students/:id (GET) returns one student', async () => {
    const response = await request(app.getHttpServer())
      .get(`/students/${id}`)
      .expect(200);

    expect(response.body.id).toBe(id);
  });

  it('/students/:id (PATCH) updates a student', async () => {
    const response = await request(app.getHttpServer())
      .patch(`/students/${id}`)
      .send({ major: 'Sistem Informasi' })
      .expect(200);

    expect(response.body.major).toBe('Sistem Informasi');
  });

  it('/students/stats (GET) returns counts per major', async () => {
    const response = await request(app.getHttpServer())
      .get('/students/stats')
      .expect(200);

    expect(response.body.total).toBeGreaterThanOrEqual(1);
    expect(response.body.byMajor).toEqual(
      expect.arrayContaining([
        { major: 'Sistem Informasi', total: expect.any(Number) },
      ]),
    );
  });

  it('/students/:id (GET) returns 404 for an unknown id', () => {
    return request(app.getHttpServer()).get('/students/missing').expect(404);
  });

  it('/students/:id (DELETE) deletes a student', async () => {
    await request(app.getHttpServer()).delete(`/students/${id}`).expect(200);
    await request(app.getHttpServer()).get(`/students/${id}`).expect(404);
    id = '';
  });
});
