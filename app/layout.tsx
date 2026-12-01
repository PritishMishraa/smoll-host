import "@/styles/globals.css";
import { Metadata, Viewport } from "next";
import { siteConfig } from "@/config/site";
import { fontMono, fontSans } from "@/config/fonts";
import { Providers } from "./providers";
import { Navbar } from "@/components/navbar";
import { Link } from "@nextui-org/link";
import clsx from "clsx";
import { Toaster as Sonner } from "sonner";

export const metadata: Metadata = {
	title: {
		default: siteConfig.name,
		template: `%s - ${siteConfig.name}`,
	},
	description: siteConfig.description,
	icons: {
		icon: "/favicon.ico",
	},
};

export const viewport: Viewport = {
	themeColor: [
		{ media: "(prefers-color-scheme: light)", color: "#fafafa" },
		{ media: "(prefers-color-scheme: dark)", color: "#09090b" },
	],
};

export default function RootLayout({
	children,
}: {
	children: React.ReactNode;
}) {
	return (
		<html lang="en" suppressHydrationWarning>
			<head />
			<body
				className={clsx(
					"min-h-dvh bg-background font-sans text-foreground antialiased",
					fontSans.variable,
					fontMono.variable
				)}
			>
				<Providers themeProps={{ attribute: "class", defaultTheme: "dark" }}>
					<div className="app-background flex min-h-dvh flex-col lg:h-dvh lg:overflow-hidden">
						<Navbar />
						<main className="relative z-10 mx-auto flex min-h-0 w-full max-w-6xl flex-1 flex-col px-4 py-4 sm:px-6 lg:py-5">
							{children}
						</main>
						<footer className="relative z-10 flex shrink-0 items-center justify-center gap-4 px-4 py-2.5 text-xs text-default-400">
							<Link
								isExternal
								className="text-xs text-default-400 transition-colors hover:text-foreground"
								href={siteConfig.links.docs}
							>
								Docs
							</Link>
							<span aria-hidden="true" className="text-default-300">·</span>
							<Link
								isExternal
								className="text-xs text-default-400 transition-colors hover:text-foreground"
								href="/openapi.json"
							>
								API Contract
							</Link>
							<span aria-hidden="true" className="text-default-300">·</span>
							<Link
								className="text-xs text-default-400 transition-colors hover:text-foreground"
								href="/about"
							>
								About
							</Link>
						</footer>
					</div>
				</Providers>
				<Sonner position="top-center" richColors />
			</body>
		</html>
	);
}
