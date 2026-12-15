CREATE TABLE `class_arrivals` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`account_id` text NOT NULL,
	`stamp` integer NOT NULL,
	`kind` text NOT NULL,
	FOREIGN KEY (`account_id`) REFERENCES `accounts`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE TABLE `signup_tickets` (
	`id` text PRIMARY KEY NOT NULL,
	`login` text NOT NULL,
	`proof` text NOT NULL,
	`expires` integer NOT NULL
);
