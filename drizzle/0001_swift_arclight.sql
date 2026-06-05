CREATE TABLE "friends" (
	"id" text PRIMARY KEY NOT NULL,
	"userId" text NOT NULL,
	"friendId" text NOT NULL,
	"status" text DEFAULT 'pending',
	"createdAt" timestamp DEFAULT now() NOT NULL,
	"updatedAt" timestamp DEFAULT now() NOT NULL
);
