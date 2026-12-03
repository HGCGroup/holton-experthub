import "server-only";
import { randomUUID } from "node:crypto";
import {
  DeleteObjectCommand,
  PutObjectCommand,
  S3Client,
} from "@aws-sdk/client-s3";
import type { ResumeExtension } from "./resume";

const RESUME_PREFIX = "expert-resumes/";

let client: S3Client | undefined;

function getStorageConfig() {
  const { S3_ENDPOINT, S3_ACCESS_KEY_ID, S3_SECRET_ACCESS_KEY, S3_BUCKET } =
    process.env;

  if (!S3_ENDPOINT || !S3_ACCESS_KEY_ID || !S3_SECRET_ACCESS_KEY || !S3_BUCKET) {
    throw new Error("S3-compatible storage is not fully configured.");
  }

  client ??= new S3Client({
    region: "auto",
    endpoint: S3_ENDPOINT,
    credentials: {
      accessKeyId: S3_ACCESS_KEY_ID,
      secretAccessKey: S3_SECRET_ACCESS_KEY,
    },
  });

  return { client, bucket: S3_BUCKET, endpoint: S3_ENDPOINT };
}

export async function uploadResume(
  file: File,
  extension: ResumeExtension,
): Promise<string> {
  const { client, bucket } = getStorageConfig();
  const key = `${RESUME_PREFIX}${randomUUID()}.${extension}`;

  await client.send(
    new PutObjectCommand({
      Bucket: bucket,
      Key: key,
      Body: Buffer.from(await file.arrayBuffer()),
      ContentType: file.type,
      ContentDisposition: "attachment",
    }),
  );

  return key;
}

export async function deleteResume(key: string): Promise<void> {
  if (!key.startsWith(RESUME_PREFIX)) {
    throw new Error("Refusing to delete an object outside the resume prefix.");
  }

  const { client, bucket } = getStorageConfig();
  await client.send(new DeleteObjectCommand({ Bucket: bucket, Key: key }));
}

export function getResumeUrl(key: string): string {
  if (!key.startsWith(RESUME_PREFIX)) {
    throw new Error("Invalid resume storage key.");
  }

  const { bucket, endpoint } = getStorageConfig();
  const url = new URL(endpoint);
  url.pathname = `${url.pathname.replace(/\/$/, "")}/${encodeURIComponent(bucket)}/${key.split("/").map(encodeURIComponent).join("/")}`;
  return url.toString();
}
