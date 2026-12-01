"use client";

import { Button } from "@nextui-org/button";

import { GithubIcon } from "@/components/icons";
import { authClient } from "@/lib/auth-client";

export function AuthButton() {
	const { data: session, isPending } = authClient.useSession();
	const user = session?.user;
	const displayName = user?.name ?? user?.email ?? "Account";
	const avatarInitial = displayName.charAt(0).toUpperCase();

	if (user) {
		return (
			<Button
				className="h-9 rounded-full bg-content1 px-1.5 pr-3 text-xs font-medium text-foreground shadow-sm ring-1 ring-black/[0.08] transition-[transform,background-color] active:scale-[0.96] hover:bg-content2 dark:ring-white/[0.1]"
				isDisabled={isPending}
				variant="flat"
				onPress={() => authClient.signOut()}
			>
				<span className="flex min-w-0 items-center gap-2">
					<span className="grid size-6 shrink-0 place-items-center overflow-hidden rounded-full bg-default-200 text-[11px] font-semibold text-foreground outline outline-1 -outline-offset-1 outline-black/10 dark:outline-white/10">
						{user.image ? (
							// eslint-disable-next-line @next/next/no-img-element
							<img
								alt=""
								className="size-full object-cover"
								src={user.image}
							/>
						) : (
							avatarInitial
						)}
					</span>
					<span className="hidden max-w-24 truncate sm:inline">{displayName}</span>
					<span className="text-default-400">Sign out</span>
				</span>
			</Button>
		);
	}

	return (
		<Button
			className="h-9 rounded-full bg-primary px-3.5 text-xs font-medium text-primary-foreground transition-transform active:scale-[0.96]"
			isLoading={isPending}
			startContent={!isPending ? <GithubIcon size={16} /> : null}
			onPress={() => authClient.signIn.social({ provider: "github" })}
		>
			Sign in
		</Button>
	);
}
