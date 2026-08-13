import { IsEmail, IsEnum, IsOptional, MinLength } from "class-validator";
import { Role } from "@prisma/client";
import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";

export class RegisterDto {
  @ApiProperty()
  @IsEmail({}, { message: "Invalid email format" })
  email!: string;

  @ApiProperty()
  @MinLength(6, { message: "Password must be at least 6 characters" })
  password!: string;

  @ApiPropertyOptional({ enum: Role })
  @IsOptional()
  @IsEnum(Role)
  role?: Role;
}
