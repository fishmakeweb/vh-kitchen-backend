import { Controller, Post, UseInterceptors, UploadedFile, BadRequestException } from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { ApiTags, ApiOperation, ApiResponse, ApiConsumes, ApiBody } from '@nestjs/swagger';
import { UploadService } from '@application/services/upload/upload.service';
import { SuccessResponseDto } from '@api/dto/common/api-response.dto';
import { ResponseService } from '@application/services/response.service';

@ApiTags('upload')
@Controller({ path: 'upload', version: '1' })
export class UploadController {
  constructor(
    private readonly uploadService: UploadService,
    private readonly responseService: ResponseService,
  ) {}

  @Post('image')
  @ApiOperation({ summary: 'Upload an image file (e.g. for products, avatars)' })
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        file: {
          type: 'string',
          format: 'binary',
        },
      },
    },
  })
  @ApiResponse({ status: 201, description: 'File uploaded successfully' })
  @UseInterceptors(
    FileInterceptor('file', {
      limits: {
        fileSize: 5 * 1024 * 1024, // 5MB limit
      },
      fileFilter: (req, file, cb) => {
        if (!file.mimetype.match(/\/(jpg|jpeg|png|gif|webp)$/)) {
          return cb(new BadRequestException('Only image files are allowed!'), false);
        }
        cb(null, true);
      },
    }),
  )
  async uploadImage(
    @UploadedFile() file: Express.Multer.File,
  ): Promise<SuccessResponseDto<{ url: string }>> {
    if (!file) {
      throw new BadRequestException('File is required');
    }
    
    const fileUrl = await this.uploadService.saveFile(file);
    return this.responseService.created({ url: fileUrl }, 'Image uploaded successfully');
  }
}
