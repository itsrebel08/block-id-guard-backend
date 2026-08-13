import { IsEnum, IsOptional, IsString } from "class-validator";
import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";
import { SanctionDecisionType } from "@prisma/client";

export class DecideDocumentDto {
  @ApiProperty({ enum: SanctionDecisionType })
  @IsEnum(SanctionDecisionType)
  decision!: SanctionDecisionType;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  reason?: string;
}
