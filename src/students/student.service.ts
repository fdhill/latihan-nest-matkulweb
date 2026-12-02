import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
import { CreateStudentDto } from './dto/create-student.dto.js';
import { UpdateStudentDto } from './dto/update-student.dto.js';

const errorCode = (error: unknown) =>
  typeof error === 'object' && error !== null && 'code' in error
    ? (error as { code?: unknown }).code
    : undefined;

@Injectable()
export class StudentsService {
  constructor(private readonly prisma: PrismaService) {}

  findAll() {
    return this.prisma.student.findMany({ orderBy: { createAt: 'desc' } });
  }

  async findOne(id: string) {
    const student = await this.prisma.student.findUnique({ where: { id } });
    if (!student) {
      throw this.notFound(id);
    }
    return student;
  }

  async create(createStudentDto: CreateStudentDto) {
    try {
      return await this.prisma.student.create({ data: createStudentDto });
    } catch (error) {
      if (errorCode(error) === 'P2002') {
        throw new ConflictException(
          `Email ${createStudentDto.email} sudah terdaftar`,
        );
      }
      throw error;
    }
  }

  async update(id: string, updateStudentDto: UpdateStudentDto) {
    try {
      return await this.prisma.student.update({
        where: { id },
        data: updateStudentDto,
      });
    } catch (error) {
      if (errorCode(error) === 'P2025') {
        throw this.notFound(id);
      }
      if (errorCode(error) === 'P2002') {
        throw new ConflictException(
          `Email ${updateStudentDto.email} sudah terdaftar`,
        );
      }
      throw error;
    }
  }

  async remove(id: string) {
    try {
      return await this.prisma.student.delete({ where: { id } });
    } catch (error) {
      if (errorCode(error) === 'P2025') {
        throw this.notFound(id);
      }
      throw error;
    }
  }

  async getStats() {
    const [total, byMajor] = await Promise.all([
      this.prisma.student.count(),
      this.prisma.student.groupBy({
        by: ['major'],
        _count: { _all: true },
        orderBy: { major: 'asc' },
      }),
    ]);

    return {
      total,
      byMajor: byMajor.map(({ major, _count }) => ({
        major,
        total: _count._all,
      })),
    };
  }

  private notFound(id: string) {
    return new NotFoundException(`Student dengan id ${id} tidak ditemukan`);
  }
}
