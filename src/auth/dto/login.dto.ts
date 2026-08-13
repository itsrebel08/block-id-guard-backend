import { IsEmail, MinLength } from "class-validator";
import { ApiProperty } from "@nestjs/swagger";

export class LoginDto {
  @ApiProperty()
  @IsEmail({}, { message: "Invalid email format" })
  email!: string;

  @ApiProperty()
  @MinLength(1, { message: "Password is required" })
  password!: string;
}
