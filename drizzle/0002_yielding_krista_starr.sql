CREATE TABLE `boss_steps` (
	`account_id` text NOT NULL,
	`task_id` text NOT NULL,
	`step_no` integer NOT NULL,
	`stamp` integer NOT NULL,
	`starter` text NOT NULL,
	PRIMARY KEY(`account_id`, `task_id`, `step_no`),
	FOREIGN KEY (`account_id`) REFERENCES `accounts`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`task_id`) REFERENCES `assignments`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
ALTER TABLE `assignments` ADD `steps` text;