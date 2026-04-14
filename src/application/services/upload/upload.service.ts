import { Injectable, Logger, InternalServerErrorException } from '@nestjs/common';
import { S3Client, PutObjectCommand } from '@aws-sdk/client-s3';
import * as path from 'path';

@Injectable()
export class UploadService {
  private readonly logger = new Logger(UploadService.name);
  private s3Client: S3Client;
  private readonly bucketName: string;

  constructor() {
    this.bucketName = process.env.AWS_S3_BUCKET_NAME || 'my-app-bucket';
    this.s3Client = new S3Client({
      region: process.env.AWS_REGION || 'ap-southeast-1',
      credentials: {
        accessKeyId: process.env.AWS_ACCESS_KEY_ID || 'dummy',
        secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY || 'dummy',
      },
    });
  }

  async saveFile(file: Express.Multer.File): Promise<string> {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
    const extension = path.extname(file.originalname);
    const filename = `${file.fieldname}-${uniqueSuffix}${extension}`;

    const command = new PutObjectCommand({
      Bucket: this.bucketName,
      Key: `uploads/${filename}`,
      Body: file.buffer,
      ContentType: file.mimetype,
      ACL: 'public-read',
    });

    try {
      await this.s3Client.send(command);
      // Generate the public S3 URL (assuming standard AWS domain structure)
      const region = process.env.AWS_REGION || 'ap-southeast-1';
      return `https://${this.bucketName}.s3.${region}.amazonaws.com/uploads/${filename}`;
    } catch (err: any) {
      this.logger.error(`Failed to upload file to S3: ${err.message}`, err.stack);
      throw new InternalServerErrorException('Could not upload file to S3');
    }
  }
}
