"use client";

import * as React from "react";
import { motion } from "framer-motion";
import { Button } from "@nextui-org/button";
import { Link } from "@nextui-org/link";
import { getPublicDomainUrl } from "@/config/site";

interface DeploySuccessProps {
  domain: string;
  onDeployAnother: () => void;
}

export function DeploySuccess({ domain, onDeployAnother }: DeploySuccessProps) {
  const [copied, setCopied] = React.useState(false);
  const url = getPublicDomainUrl(domain);

  const copyToClipboard = async () => {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // ignore
    }
  };

  return (
    <motion.div
      className="flex w-full flex-col gap-5 py-1"
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25 }}
    >
      <div className="flex items-center gap-3">
        <motion.div
          className="flex size-10 shrink-0 items-center justify-center rounded-full bg-success/15 text-success"
          initial={{ scale: 0.5, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ type: "spring", duration: 0.3, bounce: 0 }}
        >
          <svg
            className="size-5"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={2.5}
          >
            <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
          </svg>
        </motion.div>
        <div>
          <h3 className="text-base font-semibold text-foreground">Your site is live</h3>
          <p className="text-xs text-default-500">Published just now</p>
        </div>
      </div>

      <div className="surface-subtle rounded-xl p-3.5">
        <p className="text-[11px] font-medium uppercase tracking-wider text-default-400">
          Public URL
        </p>
        <p className="mt-1 break-all font-mono text-sm font-medium text-foreground">
          {url}
        </p>
        <div className="mt-3 flex gap-2">
          <Button
            size="sm"
            variant="flat"
            className="flex-1 rounded-lg text-xs font-medium active:scale-[0.96]"
            onPress={copyToClipboard}
          >
            {copied ? "Copied" : "Copy URL"}
          </Button>
          <Button
            as={Link}
            href={url}
            isExternal
            size="sm"
            className="flex-1 rounded-lg bg-primary text-xs font-medium text-primary-foreground active:scale-[0.96]"
          >
            Open site
          </Button>
        </div>
      </div>

      <Button
        size="sm"
        variant="light"
        className="w-full rounded-lg text-xs text-default-500 hover:text-foreground"
        onPress={onDeployAnother}
      >
        Deploy another site
      </Button>
    </motion.div>
  );
}
