CREATE TABLE `contactMessages` (
	`id` int AUTO_INCREMENT NOT NULL,
	`visitorName` varchar(255) NOT NULL,
	`visitorEmail` varchar(320) NOT NULL,
	`subject` varchar(255) NOT NULL,
	`message` text NOT NULL,
	`read` boolean NOT NULL DEFAULT false,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `contactMessages_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `musics` (
	`id` int AUTO_INCREMENT NOT NULL,
	`title` varchar(255) NOT NULL,
	`description` text,
	`tags` text,
	`audioUrl` varchar(512) NOT NULL,
	`audioKey` varchar(512) NOT NULL,
	`coverImageUrl` varchar(512),
	`coverImageKey` varchar(512),
	`duration` int,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `musics_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `ratings` (
	`id` int AUTO_INCREMENT NOT NULL,
	`musicId` int NOT NULL,
	`visitorEmail` varchar(320) NOT NULL,
	`rating` int NOT NULL,
	`comment` text,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `ratings_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
ALTER TABLE `users` ADD `bio` text;--> statement-breakpoint
ALTER TABLE `users` ADD `socialTwitter` varchar(255);--> statement-breakpoint
ALTER TABLE `users` ADD `socialInstagram` varchar(255);--> statement-breakpoint
ALTER TABLE `users` ADD `socialGithub` varchar(255);--> statement-breakpoint
ALTER TABLE `users` ADD `socialLinkedin` varchar(255);