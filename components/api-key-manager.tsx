"use client";

import { Button } from "@nextui-org/button";
import { Input } from "@nextui-org/input";
import clsx from "clsx";
import * as React from "react";
import { toast } from "sonner";

import { authClient } from "@/lib/auth-client";

interface ManagedApiKey {
	id: string;
	name: string | null;
	start: string | null;
	createdAt: Date | string;
	expiresAt: Date | string | null;
	lastRequest: Date | string | null;
}

interface ApiKeyManagerProps {
	className?: string;
	embedded?: boolean;
}

export function ApiKeyManager({ className, embedded = false }: ApiKeyManagerProps) {
	const { data: session } = authClient.useSession();
	const [keys, setKeys] = React.useState<ManagedApiKey[]>([]);
	const [name, setName] = React.useState("CLI");
	const [createdKey, setCreatedKey] = React.useState<string | null>(null);
	const [loading, setLoading] = React.useState(false);
	const [revokingId, setRevokingId] = React.useState<string | null>(null);

	const refreshKeys = React.useCallback(async () => {
		const { data, error } = await authClient.apiKey.list({
			query: {
				limit: 50,
				sortBy: "createdAt",
				sortDirection: "desc",
			},
		});

		if (error) {
			throw new Error(error.message);
		}

		setKeys((data?.apiKeys ?? []) as ManagedApiKey[]);
	}, []);

	React.useEffect(() => {
		if (!session?.user) {
			setKeys([]);
			return;
		}

		void refreshKeys().catch((error) => {
			toast.error(error instanceof Error ? error.message : "Failed to load API keys");
		});
	}, [refreshKeys, session?.user]);

	const createKey = async () => {
		const trimmedName = name.trim();
		if (!trimmedName) {
			toast.error("Give the API key a name");
			return;
		}

		setLoading(true);
		setCreatedKey(null);

		try {
			const { data, error } = await authClient.apiKey.create({
				name: trimmedName,
				expiresIn: 60 * 60 * 24 * 90,
			});

			if (error) {
				throw new Error(error.message);
			}

			if (!data?.key) {
				throw new Error("The API key was not returned");
			}

			setCreatedKey(data.key);
			await refreshKeys();
			toast.success("API key created");
		} catch (error) {
			toast.error(error instanceof Error ? error.message : "Failed to create API key");
		} finally {
			setLoading(false);
		}
	};

	const revokeKey = async (keyId: string) => {
		setRevokingId(keyId);

		try {
			const { error } = await authClient.apiKey.delete({ keyId });

			if (error) {
				throw new Error(error.message);
			}

			await refreshKeys();
			toast.success("API key revoked");
		} catch (error) {
			toast.error(error instanceof Error ? error.message : "Failed to revoke API key");
		} finally {
			setRevokingId(null);
		}
	};

	const copyCreatedKey = async () => {
		if (!createdKey) {
			return;
		}

		await navigator.clipboard.writeText(createdKey);
		toast.success("API key copied");
	};

	if (!session?.user) {
		return null;
	}

	const content = (
		<>
			<div className="flex flex-col gap-2.5 sm:flex-row sm:items-end">
				<Input
					label={embedded ? undefined : "Key name"}
					aria-label="Key name"
					labelPlacement="outside"
					value={name}
					onValueChange={setName}
					placeholder="e.g. Claude Code, CI"
					maxLength={32}
					variant="bordered"
					classNames={{
						inputWrapper: "h-9 rounded-xl border-default-200 bg-default-50/50 shadow-none",
						input: "text-sm",
					}}
				/>
				<Button
					className="h-9 rounded-xl bg-primary px-4 text-xs font-medium text-primary-foreground active:scale-[0.96] sm:shrink-0"
					isLoading={loading}
					onPress={createKey}
				>
					Create key
				</Button>
			</div>

			{createdKey && (
				<div className="mt-3.5 rounded-xl border border-warning-300 bg-warning-50 p-3">
					<p className="text-xs font-medium text-warning-700">
						Copy this key now — it won&apos;t be shown again.
					</p>
					<div className="mt-2 flex flex-col gap-2 sm:flex-row sm:items-center">
						<code className="min-w-0 flex-1 overflow-x-auto rounded-lg bg-background px-2.5 py-1.5 font-mono text-xs">
							{createdKey}
						</code>
						<Button
							size="sm"
							variant="flat"
							className="h-8 rounded-lg px-3 text-xs font-medium active:scale-[0.96]"
							onPress={copyCreatedKey}
						>
							Copy
						</Button>
					</div>
					<code className="mt-2 block overflow-x-auto font-mono text-[11px] text-default-600">
						export SMOLL_HOST_TOKEN=&quot;{createdKey}&quot;
					</code>
				</div>
			)}

			<div className="mt-4 space-y-2">
				{keys.length === 0 ? (
					<div className="rounded-xl border border-dashed border-default-200 px-4 py-8 text-center">
						<p className="text-xs text-default-500">
							No API keys yet. Create one to publish from the CLI or an AI agent.
						</p>
					</div>
				) : (
					keys.map((key) => (
						<div
							key={key.id}
							className="surface-subtle flex flex-col gap-2.5 rounded-xl px-3.5 py-2.5 sm:flex-row sm:items-center sm:justify-between"
						>
							<div className="min-w-0">
								<p className="truncate text-sm font-medium text-foreground">
									{key.name ?? "Unnamed key"}
								</p>
								<p className="mt-0.5 text-xs text-default-400 tabular-nums">
									<code className="font-mono text-default-500">{key.start ?? "smoll_…"}</code>
									{" · "}
									Created {formatDate(key.createdAt)}
									{" · "}
									Expires {key.expiresAt ? formatDate(key.expiresAt) : "never"}
								</p>
							</div>
							<Button
								className="h-8 shrink-0 rounded-lg px-2.5 text-xs font-medium active:scale-[0.96]"
								color="danger"
								isLoading={revokingId === key.id}
								size="sm"
								variant="light"
								onPress={() => revokeKey(key.id)}
							>
								Revoke
							</Button>
						</div>
					))
				)}
			</div>
		</>
	);

	if (embedded) {
		return <div className={clsx("w-full", className)}>{content}</div>;
	}

	return (
		<section className={clsx("w-full", className)} aria-labelledby="api-key-heading">
			<div className="surface-card rounded-2xl p-4">
				{content}
			</div>
		</section>
	);
}

function formatDate(value: Date | string) {
	return new Intl.DateTimeFormat(undefined, {
		dateStyle: "medium",
	}).format(new Date(value));
}
