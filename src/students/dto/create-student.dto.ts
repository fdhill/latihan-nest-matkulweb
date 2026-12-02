import { IsEmail, IsString, MaxLength, MinLength } from 'class-validator';

export class CreateStudentDto {
  @IsString()
  @MaxLength(200, { message: 'Nama maximal harus 200 karakter' })
  @MinLength(3, { message: 'Nama minimal harus 3 karakter' })
  name: string;

  @IsEmail({}, { message: 'Harus email' })
  @MaxLength(200, { message: 'Email maximal harus 200 karakter' })
  @MinLength(3, { message: 'Email minimal harus 3 karakter' })
  email: string;

  @IsString()
  @MinLength(0, { message: 'Major minimal harus 0 karakter' })
  @MaxLength(200, { message: 'Major maximal harus 200 karakter' })
  major: string;
}
