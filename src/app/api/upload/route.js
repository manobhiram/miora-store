import { NextResponse } from 'next/server';
import { writeFile, mkdir } from 'fs/promises';
import { join } from 'path';
import { adminMiddleware } from '@/middleware/auth';
import { apiResponse } from '@/utils/helpers';
import { IMAGE_UPLOAD } from '@/utils/constants';

async function handlePOST(request) {
  try {
    const formData = await request.formData();
    const files = formData.getAll('images');
    const type = formData.get('type') || 'product';

    if (!files || files.length === 0) {
      return NextResponse.json(
        apiResponse(false, null, {
          message: 'No files uploaded',
          code: 'NO_FILES'
        }),
        { status: 400 }
      );
    }

    // Validate file count
    if (files.length > IMAGE_UPLOAD.MAX_IMAGES_PER_PRODUCT) {
      return NextResponse.json(
        apiResponse(false, null, {
          message: `Maximum ${IMAGE_UPLOAD.MAX_IMAGES_PER_PRODUCT} images allowed`,
          code: 'TOO_MANY_FILES'
        }),
        { status: 400 }
      );
    }

    const uploadedUrls = [];

    for (const file of files) {
      // Validate file type
      if (!IMAGE_UPLOAD.ALLOWED_TYPES.includes(file.type)) {
        return NextResponse.json(
          apiResponse(false, null, {
            message: `Invalid file type: ${file.type}. Allowed types: JPEG, PNG, WebP`,
            code: 'INVALID_FILE_TYPE'
          }),
          { status: 400 }
        );
      }

      // Validate file size
      if (file.size > IMAGE_UPLOAD.MAX_SIZE) {
        return NextResponse.json(
          apiResponse(false, null, {
            message: 'File size exceeds 5MB limit',
            code: 'FILE_TOO_LARGE'
          }),
          { status: 400 }
        );
      }

      // Generate unique filename
      const bytes = await file.arrayBuffer();
      const buffer = Buffer.from(bytes);

      const timestamp = Date.now();
      const randomString = Math.random().toString(36).substring(2, 8);
      const extension = file.name.split('.').pop();
      const filename = `${timestamp}-${randomString}.${extension}`;

      // Create directory if it doesn't exist
      const uploadDir = join(process.cwd(), 'public', 'uploads', type + 's');
      await mkdir(uploadDir, { recursive: true });

      // Save file
      const filepath = join(uploadDir, filename);
      await writeFile(filepath, buffer);

      // Store URL
      const url = `/uploads/${type}s/${filename}`;
      uploadedUrls.push(url);
    }

    return NextResponse.json(
      apiResponse(true, { urls: uploadedUrls }, null),
      { status: 200 }
    );
  } catch (error) {
    console.error('Upload error:', error);
    return NextResponse.json(
      apiResponse(false, null, {
        message: 'Failed to upload images',
        code: 'UPLOAD_ERROR'
      }),
      { status: 500 }
    );
  }
}

export const POST = adminMiddleware(handlePOST);
