"use client";

import { Input } from "@nextui-org/input";
import { Button } from "@nextui-org/button";
import { Link } from "@nextui-org/link";
import NextLink from "next/link";
import React from "react";
import { toast } from "sonner";
import { motion } from "framer-motion";
import clsx from "clsx";

import { checkDomain } from "./actions";
import { FileUploader } from "./file-uploader";
import { DomainDashboard } from "./domain-dashboard";
import { DeployLoading } from "./deploy-loading";
import { DeploySuccess } from "./deploy-success";
import { ApiKeyManager } from "./api-key-manager";
import { GithubIcon } from "./icons";
import { authClient } from "@/lib/auth-client";
import { getPublicDomainUrl, siteConfig } from "@/config/site";

const openInNewTab = (url: string) => {
	window.open(url, "_blank", "noopener,noreferrer");
};

type Step = 1 | 2 | 3 | "success";
type WorkspaceTab = "sites" | "keys";

export default function DomainName() {
	const { data: session, isPending } = authClient.useSession();
	const isSignedIn = Boolean(session?.user);
	const [step, setStep] = React.useState<Step>(1);
	const [activeTab, setActiveTab] = React.useState<WorkspaceTab>("sites");
	const [domainValue, setDomainValue] = React.useState("");
	const [isInvalid, setIsInvalid] = React.useState(false);
	const [invalidMessage, setInvalidMessage] = React.useState<string | undefined>(undefined);
	const [fileValue, setFileValue] = React.useState<File[]>([]);
	const [loading, setLoading] = React.useState(false);
	const [refreshKey, setRefreshKey] = React.useState(0);
	const [siteCount, setSiteCount] = React.useState<number | null>(null);
	const [uploadError, setUploadError] = React.useState<string | null>(null);
	const domainInputRef = React.useRef<HTMLInputElement>(null);
	const domainCheckTimeout = React.useRef<ReturnType<typeof setTimeout> | null>(null);
	const domainCheckSequence = React.useRef(0);

	const debouncedCheckDomain = React.useCallback((value: string) => {
		if (domainCheckTimeout.current) {
			clearTimeout(domainCheckTimeout.current);
		}

		const sequence = domainCheckSequence.current + 1;
		domainCheckSequence.current = sequence;

		domainCheckTimeout.current = setTimeout(async () => {
			const trimmed = value.trim().toLowerCase();
			if (!trimmed) {
				if (domainCheckSequence.current === sequence) {
					setIsInvalid(false);
					setInvalidMessage(undefined);
				}
				return;
			}

			const isValidFormat = /^[a-z0-9-]{3,30}$/.test(trimmed);
			if (!isValidFormat) {
				if (domainCheckSequence.current === sequence) {
					setIsInvalid(true);
					if (trimmed.length < 3) {
						setInvalidMessage("Minimum 3 characters.");
					} else if (trimmed.length > 30) {
						setInvalidMessage("Maximum 30 characters.");
					} else {
						setInvalidMessage("Letters, numbers, and hyphens only.");
					}
				}
				return;
			}

			const isValid = await checkDomain(trimmed);

			if (domainCheckSequence.current === sequence) {
				setIsInvalid(!isValid);
				setInvalidMessage(isValid ? undefined : `Taken — try ${trimmed}-2 or ${trimmed}-dev.`);
			}
		}, 300);
	}, []);

	React.useEffect(() => {
		return () => {
			if (domainCheckTimeout.current) {
				clearTimeout(domainCheckTimeout.current);
			}
		};
	}, []);

	React.useEffect(() => {
		if (step !== 1 || !isSignedIn || isPending) {
			return;
		}

		requestAnimationFrame(() => {
			domainInputRef.current?.focus();
		});
	}, [isPending, isSignedIn, step]);

	const handleValueChange = (newValue: string) => {
		if (!isSignedIn) {
			return;
		}

		const sanitized = newValue.toLowerCase().replace(/[^a-z0-9-]/g, "");
		setDomainValue(sanitized);
		setUploadError(null);
		debouncedCheckDomain(sanitized);
	};

	const canProceedFromStep1 = domainValue.length >= 3 && !isInvalid && isSignedIn;
	const isStep1ActionDisabled = !canProceedFromStep1 || loading || isPending;

	const handleUpload = async () => {
		if (!isSignedIn) {
			await authClient.signIn.social({ provider: "github" });
			return;
		}

		if (step === 1) {
			if (canProceedFromStep1) {
				setStep(2);
			} else {
				toast.error("Please enter a valid, available subdomain.");
			}
			return;
		}

		if (step === 2) {
			if (fileValue.length === 0) {
				toast.error("Please select an HTML file first.");
				return;
			}

			setUploadError(null);
			setStep(3);
			setLoading(true);

			try {
				const formData = new FormData();
				formData.set("domain", domainValue.toLowerCase().trim());
				if (fileValue[0]) {
					formData.set("file", fileValue[0]);
				}

				const response = await fetch("/api/domains", {
					method: "POST",
					body: formData,
				});

				if (!response.ok) {
					const payload = await response.json().catch(() => null);
					throw new Error(payload?.error ?? "Failed to create domain");
				}

				setTimeout(() => {
					setStep("success");
					setActiveTab("sites");
					setRefreshKey((value) => value + 1);
					if (fileValue.length > 0) {
						setTimeout(() => {
							openInNewTab(getPublicDomainUrl(domainValue.toLowerCase().trim()));
						}, 1500);
					}
				}, 2800);
			} catch (error) {
				const message = error instanceof Error ? error.message : "Something went wrong";
				setUploadError(message);
				setStep(2);
				toast.error(message);
			} finally {
				setLoading(false);
			}
		}
	};

	const resetFlow = () => {
		setDomainValue("");
		setFileValue([]);
		setIsInvalid(false);
		setInvalidMessage(undefined);
		setUploadError(null);
		setStep(1);
	};

	const focusCreateFlow = () => {
		setStep(1);
		requestAnimationFrame(() => {
			domainInputRef.current?.focus();
		});
	};

	const goBack = () => {
		if (step === 2) {
			setStep(1);
			setUploadError(null);
		}
	};

	if (isPending) {
		return (
			<div className="flex flex-1 items-center justify-center">
				<div className="flex items-center gap-2.5 text-sm text-default-400" role="status">
					<span className="size-2 animate-pulse rounded-full bg-secondary" />
					Loading workspace…
				</div>
			</div>
		);
	}

	if (!isSignedIn) {
		return (
			<div className="my-auto mx-auto flex w-full max-w-lg flex-col items-center py-8 text-center">
				<span className="inline-flex items-center gap-2 rounded-full bg-content1 px-3 py-1 text-xs font-medium text-default-600 shadow-sm ring-1 ring-black/[0.06] dark:ring-white/[0.08]">
					<span className="size-1.5 rounded-full bg-success" />
					Static HTML Hosting
				</span>

				<h1 className="mt-5 text-balance text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
					Your HTML live in 30 seconds.
				</h1>
				<p className="mt-3 max-w-md text-pretty text-sm leading-relaxed text-default-500 sm:text-base">
					Claim a subdomain, drop a single <code className="rounded bg-default-100 px-1.5 py-0.5 font-mono text-xs text-foreground">.html</code> file, or let your terminal and AI agents publish via CLI.
				</p>

				<div className="mt-7 flex flex-wrap items-center justify-center gap-3">
					<Button
						className="h-10 rounded-full bg-primary px-5 text-sm font-medium text-primary-foreground transition-transform active:scale-[0.96]"
						startContent={<GithubIcon size={18} />}
						onPress={() => authClient.signIn.social({ provider: "github" })}
					>
						Sign in with GitHub
					</Button>
					<Button
						as={NextLink}
						href="/cli"
						variant="flat"
						className="h-10 rounded-full px-5 text-sm font-medium text-foreground transition-transform active:scale-[0.96]"
					>
						CLI &amp; Agents →
					</Button>
				</div>
			</div>
		);
	}

	const stepBadge =
		step === 1
			? "Step 1 of 2"
			: step === 2
				? "Step 2 of 2"
				: step === 3
					? "Deploying"
					: "Live";

	return (
		<div className="grid min-h-0 flex-1 grid-cols-1 gap-5 lg:grid-cols-12">
			{/* Left Column: Deploy Studio */}
			<section className="flex min-h-0 flex-col lg:col-span-5" aria-label="Deploy a site">
				<div className="surface-card flex flex-1 flex-col justify-between rounded-2xl p-5">
					<div className="flex items-center justify-between gap-2 border-b border-black/[0.06] pb-3.5 dark:border-white/[0.07]">
						<div>
							<h1 className="text-base font-semibold tracking-tight text-foreground">
								Deploy site
							</h1>
							<p className="text-xs text-default-500">
								Subdomain + single HTML file
							</p>
						</div>
						<span className="rounded-md bg-default-100 px-2 py-1 text-[11px] font-medium text-default-600 tabular-nums">
							{stepBadge}
						</span>
					</div>

					<div className="flex flex-1 flex-col justify-center py-5">
						{step === 1 && (
								<motion.div
									key="step1"
									className="flex w-full flex-col gap-4"
									initial={{ opacity: 0, y: 8 }}
									animate={{ opacity: 1, y: 0 }}
									exit={{ opacity: 0, y: -6 }}
									transition={{ duration: 0.18 }}
								>
									<Input
										ref={domainInputRef}
										label="Subdomain"
										labelPlacement="outside"
										placeholder="my-awesome-site"
										startContent={
											<span className="text-xs text-default-400">https://</span>
										}
										endContent={
											<span className="whitespace-nowrap text-xs text-default-400">
												.{siteConfig.publicHost}
											</span>
										}
										variant="bordered"
										value={domainValue}
										onValueChange={handleValueChange}
										errorMessage={isInvalid && invalidMessage}
										isInvalid={isInvalid}
										color={domainValue && !isInvalid ? "success" : "default"}
										onKeyDown={(event) => {
											if (event.key === "Enter") {
												event.preventDefault();
												void handleUpload();
											}
										}}
										classNames={{
											label: "text-xs font-medium text-default-600",
											inputWrapper: "h-11 rounded-xl border-default-200 bg-default-50/50 shadow-none",
											input: "font-mono text-sm placeholder:font-sans placeholder:text-default-400",
										}}
									/>

									<Button
										isLoading={loading}
										isDisabled={isStep1ActionDisabled}
										className="h-10 w-full rounded-xl bg-primary text-sm font-medium text-primary-foreground transition-transform active:scale-[0.96]"
										onPress={handleUpload}
									>
										Continue
									</Button>
								</motion.div>
							)}

							{step === 2 && (
								<motion.div
									key="step2"
									className="flex w-full flex-col gap-4"
									initial={{ opacity: 0, y: 8 }}
									animate={{ opacity: 1, y: 0 }}
									exit={{ opacity: 0, y: -6 }}
									transition={{ duration: 0.18 }}
								>
									<div className="flex items-center justify-between gap-2 rounded-xl bg-default-100/70 px-3 py-2">
										<span className="truncate font-mono text-xs font-medium text-foreground">
											https://{domainValue}.{siteConfig.publicHost}
										</span>
										<button
											type="button"
											onClick={goBack}
											disabled={loading}
											className="shrink-0 text-xs font-medium text-secondary hover:underline disabled:opacity-50"
										>
											Change
										</button>
									</div>

									<FileUploader
										value={fileValue}
										onValueChange={setFileValue}
										maxSize={16 * 1024 * 1024}
										maxFiles={1}
										inlineError={uploadError}
										autoFocus
									/>

									<div className="flex gap-2.5">
										<Button
											variant="flat"
											className="h-10 rounded-xl px-4 text-sm font-medium active:scale-[0.96]"
											onPress={goBack}
											isDisabled={loading}
										>
											Back
										</Button>
										<Button
											isLoading={loading}
											isDisabled={loading || fileValue.length === 0}
											className="h-10 flex-1 rounded-xl bg-primary text-sm font-medium text-primary-foreground transition-transform active:scale-[0.96]"
											onPress={handleUpload}
										>
											Deploy
										</Button>
									</div>
								</motion.div>
							)}

							{step === 3 && (
								<motion.div
									key="step3"
									className="w-full"
									initial={{ opacity: 0 }}
									animate={{ opacity: 1 }}
									exit={{ opacity: 0 }}
									transition={{ duration: 0.18 }}
								>
									<DeployLoading domain={`${domainValue}.${siteConfig.publicHost}`} />
								</motion.div>
							)}

							{step === "success" && (
								<motion.div
									key="success"
									className="w-full"
									initial={{ opacity: 0 }}
									animate={{ opacity: 1 }}
									transition={{ duration: 0.18 }}
								>
									<DeploySuccess domain={domainValue} onDeployAnother={resetFlow} />
								</motion.div>
							)}
					</div>

					<div className="flex items-center justify-between border-t border-black/[0.06] pt-3 text-[11px] text-default-400 dark:border-white/[0.07]">
						<span>Max 16 MB · Instant HTTPS</span>
						<Link
							as={NextLink}
							href="/cli"
							className="text-[11px] text-default-500 hover:text-foreground"
						>
							Prefer CLI? →
						</Link>
					</div>
				</div>
			</section>

			{/* Right Column: Workspace (Sites & API Keys in dedicated tabs) */}
			<section className="flex min-h-0 flex-col lg:col-span-7" aria-label="Workspace management">
				<div className="surface-card flex min-h-0 flex-1 flex-col overflow-hidden rounded-2xl">
					<div className="flex shrink-0 items-center justify-between gap-3 border-b border-black/[0.06] px-4 py-3 dark:border-white/[0.07]">
						<div
							role="tablist"
							aria-label="Workspace sections"
							className="flex items-center gap-1 rounded-xl bg-default-100/80 p-1"
						>
							<button
								role="tab"
								type="button"
								aria-selected={activeTab === "sites"}
								onClick={() => setActiveTab("sites")}
								className={clsx(
									"flex items-center gap-2 rounded-lg px-3 py-1.5 text-xs font-medium transition-[color,background-color,box-shadow] duration-150",
									activeTab === "sites"
										? "bg-content1 text-foreground shadow-sm"
										: "text-default-500 hover:text-foreground"
								)}
							>
								<span>Sites</span>
								{siteCount !== null && (
									<span className="rounded bg-default-200/70 px-1.5 py-0.5 text-[10px] font-semibold text-default-600 tabular-nums">
										{siteCount}
									</span>
								)}
							</button>
							<button
								role="tab"
								type="button"
								aria-selected={activeTab === "keys"}
								onClick={() => setActiveTab("keys")}
								className={clsx(
									"flex items-center gap-2 rounded-lg px-3 py-1.5 text-xs font-medium transition-[color,background-color,box-shadow] duration-150",
									activeTab === "keys"
										? "bg-content1 text-foreground shadow-sm"
										: "text-default-500 hover:text-foreground"
								)}
							>
								<span>API Keys</span>
							</button>
						</div>

						{activeTab === "sites" && (
							<Button
								size="sm"
								variant="light"
								className="h-8 rounded-lg px-2.5 text-xs text-default-500 hover:text-foreground"
								onPress={() => setRefreshKey((k) => k + 1)}
							>
								Refresh
							</Button>
						)}
					</div>

					<div className="min-h-0 flex-1 overflow-y-auto p-4">
						{activeTab === "sites" ? (
							<DomainDashboard
								refreshKey={refreshKey}
								onCreateSite={focusCreateFlow}
								onCountChange={setSiteCount}
							/>
						) : (
							<ApiKeyManager embedded />
						)}
					</div>
				</div>
			</section>
		</div>
	);
}
