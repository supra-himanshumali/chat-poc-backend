DROP TABLE "simple_messages" CASCADE;--> statement-breakpoint
ALTER TABLE "messages" ADD COLUMN "content" text NOT NULL;--> statement-breakpoint
ALTER TABLE "messages" ADD COLUMN "created_at" timestamp DEFAULT now();--> statement-breakpoint
ALTER TABLE "messages" DROP COLUMN "ciphertext";--> statement-breakpoint
ALTER TABLE "messages" DROP COLUMN "iv";--> statement-breakpoint
ALTER TABLE "messages" DROP COLUMN "key_id";--> statement-breakpoint
ALTER TABLE "messages" DROP COLUMN "sent_at";