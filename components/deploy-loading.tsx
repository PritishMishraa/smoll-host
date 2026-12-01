"use client";

import * as React from "react";
import { motion } from "framer-motion";

interface DeployLoadingProps {
  domain: string;
}

const steps = [
  { key: "validate", label: "Validating subdomain" },
  { key: "upload", label: "Uploading HTML" },
  { key: "save", label: "Registering route" },
  { key: "cache", label: "Purging edge cache" },
];

export function DeployLoading({ domain }: DeployLoadingProps) {
  const [completed, setCompleted] = React.useState<string[]>([]);
  const [current, setCurrent] = React.useState(0);

  React.useEffect(() => {
    const timers: ReturnType<typeof setTimeout>[] = [];

    steps.forEach((_, index) => {
      const timer = setTimeout(() => {
        setCurrent(index);
        if (index > 0) {
          setCompleted((prev) => [...prev, steps[index - 1].key]);
        }
      }, index * 700);
      timers.push(timer);
    });

    return () => timers.forEach(clearTimeout);
  }, []);

  const progress = Math.min(
    100,
    Math.round((completed.length / steps.length) * 100)
  );

  return (
    <div className="flex w-full flex-col gap-5 py-2">
      <div className="flex items-baseline justify-between gap-2">
        <div>
          <h3 className="text-base font-semibold text-foreground">Deploying site</h3>
          <p className="mt-0.5 truncate text-xs text-default-500 font-mono">{domain}</p>
        </div>
        <span className="text-xs font-medium text-default-500 tabular-nums">{progress}%</span>
      </div>

      <div className="h-1.5 w-full overflow-hidden rounded-full bg-default-200">
        <motion.div
          className="h-full rounded-full bg-secondary"
          initial={{ width: 0 }}
          animate={{ width: `${progress}%` }}
          transition={{ duration: 0.4, ease: "easeOut" }}
        />
      </div>

      <div className="space-y-2.5 pt-1">
        {steps.map((step, index) => {
          const isDone = completed.includes(step.key);
          const isActive = index === current && !isDone;

          return (
            <div key={step.key} className="flex items-center gap-3 text-sm">
              <div className="flex size-4 items-center justify-center">
                {isDone ? (
                  <svg
                    className="size-4 text-success"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    strokeWidth={2.2}
                  >
                    <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                  </svg>
                ) : isActive ? (
                  <motion.div
                    className="size-3.5 rounded-full border-2 border-secondary border-t-transparent"
                    animate={{ rotate: 360 }}
                    transition={{
                      duration: 0.9,
                      repeat: Infinity,
                      ease: "linear",
                    }}
                  />
                ) : (
                  <div className="size-1.5 rounded-full bg-default-300" />
                )}
              </div>
              <span
                className={
                  isDone
                    ? "text-xs text-default-600"
                    : isActive
                      ? "text-xs font-medium text-foreground"
                      : "text-xs text-default-400"
                }
              >
                {step.label}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
