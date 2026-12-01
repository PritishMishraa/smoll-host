"use client";

import { Button } from "@nextui-org/button";

import { ApiKeyManager } from "@/components/api-key-manager";
import { GithubIcon } from "@/components/icons";
import { authClient } from "@/lib/auth-client";

/**
 * Shows the API key manager when signed in, and a sign-in prompt otherwise.
 * Used on the /cli page, where creating a key is the main call to action.
 */
export function ApiKeyGate() {
	const { data: session, isPending } = authClient.useSession();

	if (isPending) {
		return (
			<div
				className="surface-subtle flex h-20 items-center justify-center rounded-xl"
				role="status"
				aria-label="Checking your session"
			>
				<p className="animate-pulse text-xs text-default-500">Checking session…</p>
			</div>
		);
	}

	if (!session?.user) {
		return (
			<div className="surface-subtle flex flex-col items-start justify-between gap-3 rounded-xl p-3.5 sm:flex-row sm:items-center">
				<div>
					<p className="text-xs font-medium text-foreground">Sign in to create API keys</p>
					<p className="mt-0.5 text-xs text-default-500">
						Keys expire after 90 days and can be revoked anytime.
					</p>
				</div>
				<Button
					size="sm"
					className="h-8 shrink-0 rounded-lg bg-primary px-3 text-xs font-medium text-primary-foreground active:scale-[0.96]"
					startContent={<GithubIcon size={14} />}
					onPress={() => authClient.signIn.social({ provider: "github" })}
				>
					Sign in
				</Button>
			</div>
		);
	}

	return <ApiKeyManager embedded />;
}
