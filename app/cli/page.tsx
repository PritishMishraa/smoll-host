import { Metadata } from "next";
import { Link } from "@nextui-org/link";

import { ApiKeyGate } from "@/components/api-key-gate";
import { CopyButton } from "@/components/copy-button";
import { siteConfig } from "@/config/site";

export const metadata: Metadata = {
	title: "CLI & agents",
	description:
		"Create API keys, install the smoll CLI, and let your AI agents publish HTML pages.",
};

const APP_ORIGIN = "https://smoll-host.vercel.app";
const INSTALL_COMMAND = `curl -fsSL ${APP_ORIGIN}/install.sh | bash`;
const SET_TOKEN_COMMAND = 'smoll auth set-token "smoll_..."';
const DEPLOY_COMMAND = "smoll deploy ./index.html --site my-docs";

const AGENT_PROMPT = `You can publish self-contained HTML pages to smoll.host with the \`smoll\` CLI. My API key is in the SMOLL_HOST_TOKEN environment variable.

Deploy:
- Run: smoll deploy <file.html> --site <subdomain> --json
- The file must be one self-contained .html document (all CSS and JS inline), max 16 MB.
- Subdomains are 3-30 characters: lowercase letters, numbers, and hyphens. If the name is taken, pick another one and retry.
- Always pass --json, parse stdout as JSON, and check the exit code: 0 means success, 3 means authentication failed (tell me if the token is missing or rejected).

Careful:
- Re-deploying the same --site overwrites the live page. Check what exists first with \`smoll sites list --json\` and ask me before overwriting.
- Only run \`smoll sites delete\` when I explicitly ask.

When a deploy succeeds, reply with the site.url from the JSON output.`;

export default function CliPage() {
	return (
		<section className="grid min-h-0 flex-1 grid-cols-1 gap-5 lg:grid-cols-12">
			{/* Left Column: Setup Steps */}
			<div className="surface-card flex min-h-0 flex-col overflow-hidden rounded-2xl lg:col-span-7">
				<div className="shrink-0 border-b border-black/[0.06] px-5 py-3.5 dark:border-white/[0.07]">
					<h1 className="text-base font-semibold tracking-tight text-foreground">
						CLI &amp; agents
					</h1>
					<p className="text-xs text-default-500">
						Publish self-contained HTML from your terminal, CI, or an AI agent.
					</p>
				</div>

				<ol className="min-h-0 flex-1 space-y-5 overflow-y-auto p-5">
					<Step number={1} heading="Create an API key">
						<ApiKeyGate />
					</Step>

					<Step number={2} heading="Install the CLI">
						<p className="text-xs text-default-500">
							Requires Node.js 20+. Builds from source and installs globally.{" "}
							<Link isExternal className="text-xs" href={`${APP_ORIGIN}/install.sh`}>
								Inspect script
							</Link>
							{" · "}
							<Link
								isExternal
								className="text-xs"
								href={`${siteConfig.links.github}/blob/main/CLI.md`}
							>
								Build manually
							</Link>
						</p>
						<CodeBlock code={INSTALL_COMMAND} toastMessage="Install command copied" />
					</Step>

					<Step number={3} heading="Connect your token">
						<CodeBlock code={SET_TOKEN_COMMAND} toastMessage="Command copied" />
						<p className="text-xs text-default-400">
							For CI or agents, set{" "}
							<code className="rounded bg-default-100 px-1 py-0.5 font-mono text-[11px] text-default-600">
								export SMOLL_HOST_TOKEN=&quot;smoll_...&quot;
							</code>
						</p>
					</Step>

					<Step number={4} heading="Deploy">
						<CodeBlock code={DEPLOY_COMMAND} toastMessage="Command copied" />
						<p className="text-xs text-default-500">
							Live at{" "}
							<code className="rounded bg-default-100 px-1 py-0.5 font-mono text-[11px] text-default-600">
								https://my-docs.{siteConfig.publicHost}
							</code>
							. Pass{" "}
							<code className="rounded bg-default-100 px-1 py-0.5 font-mono text-[11px] text-default-600">
								--json
							</code>{" "}
							for machine-readable output.
						</p>
					</Step>
				</ol>
			</div>

			{/* Right Column: Agent Prompt */}
			<div className="surface-card flex min-h-0 flex-col overflow-hidden rounded-2xl lg:col-span-5">
				<div className="flex shrink-0 items-center justify-between gap-3 border-b border-black/[0.06] px-5 py-3.5 dark:border-white/[0.07]">
					<div>
						<h2 className="text-base font-semibold tracking-tight text-foreground">
							Agent prompt
						</h2>
						<p className="text-xs text-default-500">
							Give this to Claude Code, Cursor, or Codex.
						</p>
					</div>
					<CopyButton text={AGENT_PROMPT} toastMessage="Prompt copied" />
				</div>

				<div className="min-h-0 flex-1 overflow-y-auto p-5">
					<pre className="whitespace-pre-wrap font-mono text-xs leading-relaxed text-default-600">
						{AGENT_PROMPT}
					</pre>
				</div>

				<div className="flex shrink-0 items-center justify-between border-t border-black/[0.06] px-5 py-3 text-xs text-default-400 dark:border-white/[0.07]">
					<Link
						isExternal
						className="text-xs text-default-500 hover:text-foreground"
						href={`${siteConfig.links.github}/blob/main/CLI.md`}
					>
						Full CLI reference →
					</Link>
					<Link
						isExternal
						className="text-xs text-default-500 hover:text-foreground"
						href="/openapi.json"
					>
						openapi.json
					</Link>
				</div>
			</div>
		</section>
	);
}

function Step({
	number,
	heading,
	children,
}: {
	number: number;
	heading: string;
	children: React.ReactNode;
}) {
	return (
		<li className="flex gap-3.5">
			<span
				aria-hidden="true"
				className="mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-full bg-default-100 text-xs font-semibold text-foreground tabular-nums"
			>
				{number}
			</span>
			<div className="flex min-w-0 flex-1 flex-col gap-2">
				<h2 className="text-sm font-semibold leading-6 text-foreground">{heading}</h2>
				{children}
			</div>
		</li>
	);
}

function CodeBlock({ code, toastMessage }: { code: string; toastMessage: string }) {
	return (
		<div className="surface-subtle flex items-center gap-2 rounded-xl py-1.5 pl-3.5 pr-1.5">
			<code className="min-w-0 flex-1 overflow-x-auto whitespace-nowrap font-mono text-xs text-foreground">
				{code}
			</code>
			<CopyButton text={code} toastMessage={toastMessage} />
		</div>
	);
}
