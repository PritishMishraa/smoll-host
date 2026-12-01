"use client";

import {
	Navbar as NextUINavbar,
	NavbarContent,
	NavbarBrand,
	NavbarItem,
} from "@nextui-org/navbar";
import { Link } from "@nextui-org/link";
import NextLink from "next/link";
import { usePathname } from "next/navigation";
import clsx from "clsx";

import { ThemeSwitch } from "@/components/theme-switch";
import { GithubIcon, Logo } from "@/components/icons";
import { AuthButton } from "@/components/auth-button";
import { siteConfig } from "@/config/site";

const navLinks = [
	{ label: "Workspace", href: "/" },
	{ label: "CLI & Agents", href: "/cli" },
];

export const Navbar = () => {
	const pathname = usePathname();

	return (
		<NextUINavbar
			classNames={{
				base: "h-14 shrink-0 border-b border-black/[0.06] bg-background/80 backdrop-blur-md dark:border-white/[0.07]",
				wrapper: "h-14 max-w-6xl px-4 sm:px-6",
			}}
			maxWidth="xl"
			position="sticky"
		>
			<NavbarContent className="gap-5" justify="start">
				<NavbarBrand as="li" className="max-w-fit">
					<NextLink
						className="flex items-center gap-2 text-foreground transition-opacity hover:opacity-80"
						href="/"
					>
						<Logo size={22} />
						<span className="text-sm font-semibold tracking-tight">smoll.host</span>
					</NextLink>
				</NavbarBrand>

				<nav aria-label="Primary" className="flex items-center gap-1 rounded-lg bg-default-100/70 p-1">
					{navLinks.map((item) => {
						const isActive = pathname === item.href;
						return (
							<NextLink
								key={item.href}
								href={item.href}
								className={clsx(
									"rounded-md px-2.5 py-1 text-xs font-medium transition-[color,background-color,box-shadow] duration-150",
									isActive
										? "bg-content1 text-foreground shadow-sm"
										: "text-default-500 hover:text-foreground"
								)}
							>
								{item.label}
							</NextLink>
						);
					})}
				</nav>
			</NavbarContent>

			<NavbarContent className="gap-1.5" justify="end">
				<NavbarItem className="flex items-center">
					<Link
						isExternal
						aria-label="GitHub repository"
						className="flex size-10 items-center justify-center rounded-lg text-default-500 transition-colors hover:bg-default-100 hover:text-foreground"
						href={siteConfig.links.github}
					>
						<GithubIcon size={18} />
					</Link>
				</NavbarItem>
				<NavbarItem className="flex items-center">
					<ThemeSwitch />
				</NavbarItem>
				<NavbarItem className="ml-1">
					<AuthButton />
				</NavbarItem>
			</NavbarContent>
		</NextUINavbar>
	);
};
