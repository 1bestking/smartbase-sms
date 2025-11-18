import AWS from 'aws-sdk';
import { v4 as uuidv4 } from 'uuid';
import path from 'path';

// Configure AWS S3
const s3 = new AWS.S3({
  accessKeyId: process.env.AWS_ACCESS_KEY_ID,
  secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
  region: process.env.AWS_REGION || 'us-east-1',
});

const BUCKET_NAME = process.env.AWS_S3_BUCKET || 'smartbase-uploads';
const CDN_URL = process.env.CDN_URL || `https://${BUCKET_NAME}.s3.amazonaws.com`;

interface UploadOptions {
  schoolId: string;
  folder: string;
  file: Express.Multer.File;
  isPublic?: boolean;
}

interface PresignedUrlOptions {
  key: string;
  expiresIn?: number; // seconds
  operation?: 'getObject' | 'putObject';
}

export class FileStorageService {
  // Generate unique file key
  private generateFileKey(schoolId: string, folder: string, filename: string): string {
    const ext = path.extname(filename);
    const uniqueId = uuidv4();
    return `schools/${schoolId}/${folder}/${uniqueId}${ext}`;
  }

  // Upload file to S3
  async uploadFile(options: UploadOptions): Promise<{ key: string; url: string; cdnUrl: string }> {
    const { schoolId, folder, file, isPublic = false } = options;
    const key = this.generateFileKey(schoolId, folder, file.originalname);

    const params: AWS.S3.PutObjectRequest = {
      Bucket: BUCKET_NAME,
      Key: key,
      Body: file.buffer,
      ContentType: file.mimetype,
      ACL: isPublic ? 'public-read' : 'private',
      Metadata: {
        schoolId,
        uploadedAt: new Date().toISOString(),
        originalName: file.originalname,
      },
    };

    await s3.upload(params).promise();

    const url = `https://${BUCKET_NAME}.s3.amazonaws.com/${key}`;
    const cdnUrl = `${CDN_URL}/${key}`;

    return { key, url, cdnUrl };
  }

  // Generate presigned URL for upload/download
  async getPresignedUrl(options: PresignedUrlOptions): Promise<string> {
    const { key, expiresIn = 3600, operation = 'getObject' } = options;

    const params = {
      Bucket: BUCKET_NAME,
      Key: key,
      Expires: expiresIn,
    };

    return s3.getSignedUrlPromise(operation, params);
  }

  // Generate presigned URL for upload
  async getUploadUrl(
    schoolId: string,
    folder: string,
    filename: string,
    contentType: string,
    expiresIn: number = 3600
  ): Promise<{ key: string; uploadUrl: string }> {
    const key = this.generateFileKey(schoolId, folder, filename);

    const params = {
      Bucket: BUCKET_NAME,
      Key: key,
      Expires: expiresIn,
      ContentType: contentType,
      ACL: 'private',
    };

    const uploadUrl = await s3.getSignedUrlPromise('putObject', params);

    return { key, uploadUrl };
  }

  // Delete file from S3
  async deleteFile(key: string): Promise<void> {
    const params: AWS.S3.DeleteObjectRequest = {
      Bucket: BUCKET_NAME,
      Key: key,
    };

    await s3.deleteObject(params).promise();
  }

  // Delete multiple files
  async deleteFiles(keys: string[]): Promise<void> {
    const params: AWS.S3.DeleteObjectsRequest = {
      Bucket: BUCKET_NAME,
      Delete: {
        Objects: keys.map(key => ({ Key: key })),
      },
    };

    await s3.deleteObjects(params).promise();
  }

  // Copy file within S3
  async copyFile(sourceKey: string, destinationKey: string): Promise<void> {
    const params: AWS.S3.CopyObjectRequest = {
      Bucket: BUCKET_NAME,
      CopySource: `${BUCKET_NAME}/${sourceKey}`,
      Key: destinationKey,
    };

    await s3.copyObject(params).promise();
  }

  // Get file metadata
  async getFileMetadata(key: string): Promise<AWS.S3.HeadObjectOutput> {
    const params: AWS.S3.HeadObjectRequest = {
      Bucket: BUCKET_NAME,
      Key: key,
    };

    return s3.headObject(params).promise();
  }

  // List files in a folder
  async listFiles(schoolId: string, folder: string): Promise<AWS.S3.Object[]> {
    const params: AWS.S3.ListObjectsV2Request = {
      Bucket: BUCKET_NAME,
      Prefix: `schools/${schoolId}/${folder}/`,
    };

    const response = await s3.listObjectsV2(params).promise();
    return response.Contents || [];
  }

  // Calculate storage usage for school
  async getStorageUsage(schoolId: string): Promise<{ totalBytes: number; totalGB: number; fileCount: number }> {
    const params: AWS.S3.ListObjectsV2Request = {
      Bucket: BUCKET_NAME,
      Prefix: `schools/${schoolId}/`,
    };

    let totalBytes = 0;
    let fileCount = 0;

    let continuationToken: string | undefined;
    do {
      const response = await s3.listObjectsV2({ ...params, ContinuationToken: continuationToken }).promise();
      
      response.Contents?.forEach(obj => {
        totalBytes += obj.Size || 0;
        fileCount++;
      });

      continuationToken = response.NextContinuationToken;
    } while (continuationToken);

    return {
      totalBytes,
      totalGB: totalBytes / (1024 ** 3), // Convert to GB
      fileCount,
    };
  }

  // Backup: Export all files for a school
  async exportSchoolFiles(schoolId: string): Promise<string[]> {
    const files = await this.listFiles(schoolId, '');
    return files.map(file => file.Key || '');
  }

  // Archive old files (move to glacier)
  async archiveOldFiles(schoolId: string, olderThanDays: number): Promise<number> {
    const files = await this.listFiles(schoolId, '');
    const cutoffDate = new Date();
    cutoffDate.setDate(cutoffDate.getDate() - olderThanDays);

    let archivedCount = 0;

    for (const file of files) {
      if (file.LastModified && file.LastModified < cutoffDate) {
        const params: AWS.S3.CopyObjectRequest = {
          Bucket: BUCKET_NAME,
          CopySource: `${BUCKET_NAME}/${file.Key}`,
          Key: file.Key!,
          StorageClass: 'GLACIER',
        };

        await s3.copyObject(params).promise();
        archivedCount++;
      }
    }

    return archivedCount;
  }
}

export const fileStorage = new FileStorageService();
