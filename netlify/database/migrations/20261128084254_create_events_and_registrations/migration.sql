CREATE TABLE "events" (
	"id" serial PRIMARY KEY,
	"title" text NOT NULL,
	"description" text DEFAULT '' NOT NULL,
	"category" text NOT NULL,
	"date" date NOT NULL,
	"time" text NOT NULL,
	"venue" text NOT NULL,
	"seats" integer DEFAULT 0 NOT NULL,
	"color" text,
	"status" text DEFAULT 'published' NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "registrations" (
	"id" serial PRIMARY KEY,
	"event_id" integer NOT NULL,
	"student_name" text NOT NULL,
	"register_number" text NOT NULL,
	"college" text NOT NULL,
	"department" text NOT NULL,
	"year" text NOT NULL,
	"email" text NOT NULL,
	"mobile" text NOT NULL,
	"status" text DEFAULT 'pending' NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE INDEX "events_date_idx" ON "events" ("date");--> statement-breakpoint
CREATE UNIQUE INDEX "registrations_event_email_unique" ON "registrations" ("event_id","email");--> statement-breakpoint
CREATE INDEX "registrations_event_id_idx" ON "registrations" ("event_id");--> statement-breakpoint
ALTER TABLE "registrations" ADD CONSTRAINT "registrations_event_id_events_id_fkey" FOREIGN KEY ("event_id") REFERENCES "events"("id") ON DELETE CASCADE;