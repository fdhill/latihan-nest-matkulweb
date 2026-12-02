import { ConflictException, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
import { StudentsService } from './student.service.js';

const student = {
  id: 'stu-1',
  name: 'Test Student',
  email: 'test@example.ac.id',
  major: 'Teknik Informatika',
  createAt: new Date(),
  updateAt: new Date(),
};

const prisma = {
  student: {
    findMany: vi.fn(),
    findUnique: vi.fn(),
    create: vi.fn(),
    update: vi.fn(),
    delete: vi.fn(),
    count: vi.fn(),
    groupBy: vi.fn(),
  },
};

describe('StudentsService', () => {
  let service: StudentsService;

  beforeEach(() => {
    vi.clearAllMocks();
    service = new StudentsService(prisma as unknown as PrismaService);
  });

  it('returns a student by id', async () => {
    prisma.student.findUnique.mockResolvedValue(student);

    await expect(service.findOne('stu-1')).resolves.toEqual(student);
  });

  it('throws 404 for an unknown id', async () => {
    prisma.student.findUnique.mockResolvedValue(null);

    await expect(service.findOne('missing')).rejects.toBeInstanceOf(
      NotFoundException,
    );
  });

  it('maps a duplicate email to 409', async () => {
    prisma.student.create.mockRejectedValue({ code: 'P2002' });

    await expect(
      service.create({
        name: 'Test Student',
        email: 'test@example.ac.id',
        major: 'Teknik Informatika',
      }),
    ).rejects.toBeInstanceOf(ConflictException);
  });

  it('maps a missing row on update/remove to 404', async () => {
    prisma.student.update.mockRejectedValue({ code: 'P2025' });
    prisma.student.delete.mockRejectedValue({ code: 'P2025' });

    await expect(service.update('missing', {})).rejects.toBeInstanceOf(
      NotFoundException,
    );
    await expect(service.remove('missing')).rejects.toBeInstanceOf(
      NotFoundException,
    );
  });

  it('aggregates stats per major', async () => {
    prisma.student.count.mockResolvedValue(2);
    prisma.student.groupBy.mockResolvedValue([
      { major: 'Teknik Informatika', _count: { _all: 2 } },
    ]);

    await expect(service.getStats()).resolves.toEqual({
      total: 2,
      byMajor: [{ major: 'Teknik Informatika', total: 2 }],
    });
  });
});
