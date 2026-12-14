-- جدولة إرسال الألعاب والاختبارات مسبقاً
-- يضيف وقت بداية ظهور (availableFrom) ووقت إغلاق اختياري (availableUntil)
-- لكل مشاركة لعبة أو اختبار. القيم الفارغة = يظهر فوراً وبلا نهاية (السلوك القديم).
-- نفّذ هذا الملف مرة واحدة على قاعدة البيانات قبل نشر التحديث:
--   npm run db:share-scheduling
-- أو انسخه في محرر SQL في لوحة Supabase.

ALTER TABLE "game_shares" ADD COLUMN IF NOT EXISTS "availableFrom" TIMESTAMP(3);
ALTER TABLE "game_shares" ADD COLUMN IF NOT EXISTS "availableUntil" TIMESTAMP(3);

ALTER TABLE "test_shares" ADD COLUMN IF NOT EXISTS "availableFrom" TIMESTAMP(3);
ALTER TABLE "test_shares" ADD COLUMN IF NOT EXISTS "availableUntil" TIMESTAMP(3);
