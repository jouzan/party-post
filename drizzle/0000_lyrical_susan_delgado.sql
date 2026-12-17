CREATE TABLE `parties` (
	`id` text PRIMARY KEY NOT NULL,
	`owner` text NOT NULL,
	`title` text NOT NULL,
	`whenAt` text NOT NULL,
	`place` text NOT NULL,
	`note` text NOT NULL
);
--> statement-breakpoint
CREATE TABLE `replies` (
	`id` text PRIMARY KEY NOT NULL,
	`party` text NOT NULL,
	`name` text NOT NULL,
	`answer` text NOT NULL,
	`message` text NOT NULL,
	FOREIGN KEY (`party`) REFERENCES `parties`(`id`) ON UPDATE no action ON DELETE no action
);
