import {
  BadRequestException,
  Body,
  Controller,
  Get,
  Param,
  Post,
  Query,
  Req,
  Res,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from "@nestjs/common";
import { FileInterceptor } from "@nestjs/platform-express";
import { ApiCookieAuth, ApiConsumes, ApiTags } from "@nestjs/swagger";
import { diskStorage } from "multer";
import { Response } from "express";
import { AuthGuard } from "../common/guards/auth.guard";
import { CurrentUser } from "../common/decorators/current-user.decorator";
import { RequestUser, AuthRequest } from "../common/types/auth-request";
import { DocumentsService } from "./documents.service";
import { CreateDocumentDto } from "./dto/create-document.dto";
import { UploadDocumentDto } from "./dto/upload-document.dto";

const uploadFileFilter = (
  _req: unknown,
  file: Express.Multer.File,
  cb: (error: Error | null, accept: boolean) => void
) => {
  const allowed = ["application/pdf", "image/png", "image/jpeg"];
  if (!allowed.includes(file.mimetype)) {
    return cb(new Error("Unsupported file type"), false);
  }
  cb(null, true);
};

@ApiTags("Documents")
@ApiCookieAuth()
@UseGuards(AuthGuard)
@Controller(["document", "documents"])
export class DocumentsController {
  constructor(private documentsService: DocumentsService) {}

  @Post()
  create(@CurrentUser() user: RequestUser, @Body() dto: CreateDocumentDto) {
    return this.documentsService.create(user.userId, dto);
  }

  @Get()
  findAll(@CurrentUser() user: RequestUser, @Query("page") page?: string, @Query("limit") limit?: string) {
    return this.documentsService.findAll(user.userId, Number(page), Number(limit));
  }

  @Post("upload")
  @ApiConsumes("multipart/form-data")
  @UseInterceptors(
    FileInterceptor("file", {
      storage: diskStorage({
        destination: "uploads/",
        filename: (_req, file, cb) => cb(null, `${Date.now()}-${file.originalname}`),
      }),
      fileFilter: uploadFileFilter,
      limits: { fileSize: 5 * 1024 * 1024 },
    })
  )
  async upload(
    @CurrentUser() user: RequestUser,
    @UploadedFile() file: Express.Multer.File,
    @Body() dto: UploadDocumentDto,
    @Req() req: AuthRequest
  ) {
    if (!file) {
      throw new BadRequestException("No file uploaded");
    }
    return this.documentsService.upload(user.userId, file, dto, req.ip ?? "0.0.0.0", req.headers["user-agent"]);
  }

  @Get(":id")
  findOne(@CurrentUser() user: RequestUser, @Param("id") id: string) {
    return this.documentsService.findOne(user.userId, Number(id));
  }

  @Get(":id/download")
  async download(@CurrentUser() user: RequestUser, @Param("id") id: string, @Res() res: Response) {
    const file = await this.documentsService.getFileForDownload(user.userId, Number(id));
    res.setHeader("Content-Type", file.fileType);
    res.setHeader("Content-Disposition", `inline; filename="${file.fileName}"`);
    res.sendFile(file.absolutePath);
  }
}
