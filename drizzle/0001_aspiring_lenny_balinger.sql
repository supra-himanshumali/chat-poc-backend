CREATE TABLE "simple_messages" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"sender" text NOT NULL,
	"content" text NOT NULL,
	"room_id" text NOT NULL,
	"created_at" timestamp DEFAULT now()
);
