// functions/upload/getUploadUrl.js
// POST /upload/presigned-url — Generate S3 presigned URL untuk upload file
// Lambda Function Name: habit-tracker-getUploadUrl

import { S3Client, PutObjectCommand } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import { v4 as uuidv4 } from "uuid";
import { success, error, cors } from "../../shared/response.js";
import { getUserId, parseBody } from "../../shared/auth.js";

const s3Client = new S3Client({ region: process.env.AWS_REGION || "us-east-1" });

// Set di Lambda Environment Variables
const BUCKET_NAME = process.env.S3_BUCKET_NAME || "habit-tracker-uploads";
const URL_EXPIRY_SECONDS = 300; // 5 menit

// File types yang diizinkan
const ALLOWED_TYPES = [
  "image/jpeg",
  "image/jpg",
  "image/png",
  "image/webp",
  "image/gif",
];

export const handler = async (event) => {
  if (event.httpMethod === "OPTIONS") return cors();

  try {
    const userId = getUserId(event);
    const body = parseBody(event);

    const { fileName, fileType, context = "general" } = body;

    if (!fileName || !fileType) {
      return error("fileName dan fileType wajib diisi", 400, "MISSING_FIELDS");
    }

    if (!ALLOWED_TYPES.includes(fileType)) {
      return error(
        `Tipe file tidak diizinkan. Gunakan: ${ALLOWED_TYPES.join(", ")}`,
        400,
        "INVALID_FILE_TYPE"
      );
    }

    // Buat key unik: userId/context/uuid-originalname
    const ext = fileName.split(".").pop();
    const uniqueKey = `${userId}/${context}/${uuidv4()}.${ext}`;

    const command = new PutObjectCommand({
      Bucket: BUCKET_NAME,
      Key: uniqueKey,
      ContentType: fileType,
      // Max file size: 5MB
      ContentLengthRange: [1, 5 * 1024 * 1024],
    });

    const uploadUrl = await getSignedUrl(s3Client, command, {
      expiresIn: URL_EXPIRY_SECONDS,
    });

    const fileUrl = `https://${BUCKET_NAME}.s3.amazonaws.com/${uniqueKey}`;

    return success({
      uploadUrl,
      fileUrl,
      key: uniqueKey,
      expiresIn: URL_EXPIRY_SECONDS,
    });
  } catch (err) {
    console.error("getUploadUrl error:", err);
    if (err.message.includes("Unauthorized")) {
      return error(err.message, 401, "UNAUTHORIZED");
    }
    return error("Gagal membuat upload URL", 500);
  }
};
