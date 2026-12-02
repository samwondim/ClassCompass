-- Closes drift between prisma/schema.prisma and the earlier migrations.
-- Production databases were synced with `prisma db push`, so every statement
-- is guarded and is a no-op where the object already exists.

-- User.photo_url
ALTER TABLE "User" ADD COLUMN IF NOT EXISTS "photo_url" TEXT;

-- Course.course_name / verse / section_id
ALTER TABLE "Course" ADD COLUMN IF NOT EXISTS "course_name" TEXT;
ALTER TABLE "Course" ADD COLUMN IF NOT EXISTS "verse" TEXT;
ALTER TABLE "Course" ADD COLUMN IF NOT EXISTS "section_id" TEXT;

-- Schedule.section_id (required): add nullable, backfill, then enforce
ALTER TABLE "Schedule" ADD COLUMN IF NOT EXISTS "section_id" TEXT;

UPDATE "Schedule" s
SET "section_id" = c."section_id"
FROM "Course" c
WHERE s."section_id" IS NULL AND c."course_id" = s."course_id" AND c."section_id" IS NOT NULL;

UPDATE "Schedule" s
SET "section_id" = (
  SELECT ts."section_id" FROM "TeacherSection" ts
  WHERE ts."teacher_id" = s."teacher_id"
  ORDER BY ts."id" LIMIT 1
)
WHERE s."section_id" IS NULL;

ALTER TABLE "Schedule" ALTER COLUMN "section_id" SET NOT NULL;

-- Notification (in-app notification bell)
CREATE TABLE IF NOT EXISTS "Notification" (
    "id" TEXT NOT NULL,
    "user_id" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "message" TEXT NOT NULL,
    "type" TEXT NOT NULL DEFAULT 'info',
    "is_read" BOOLEAN NOT NULL DEFAULT false,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "link" TEXT,

    CONSTRAINT "Notification_pkey" PRIMARY KEY ("id")
);

-- Foreign keys (no IF NOT EXISTS for constraints, so check the catalog)
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'Notification_user_id_fkey') THEN
    ALTER TABLE "Notification" ADD CONSTRAINT "Notification_user_id_fkey"
      FOREIGN KEY ("user_id") REFERENCES "User"("user_id") ON DELETE CASCADE ON UPDATE CASCADE;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'Schedule_section_id_fkey') THEN
    ALTER TABLE "Schedule" ADD CONSTRAINT "Schedule_section_id_fkey"
      FOREIGN KEY ("section_id") REFERENCES "Section"("section_id") ON DELETE CASCADE ON UPDATE CASCADE;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'Course_section_id_fkey') THEN
    ALTER TABLE "Course" ADD CONSTRAINT "Course_section_id_fkey"
      FOREIGN KEY ("section_id") REFERENCES "Section"("section_id") ON DELETE SET NULL ON UPDATE CASCADE;
  END IF;
END $$;
