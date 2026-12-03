ALTER TABLE "consultant_applications"
ALTER COLUMN "cv_url" DROP NOT NULL;

ALTER TABLE "consultant_applications"
ADD COLUMN "resume_key" TEXT;
