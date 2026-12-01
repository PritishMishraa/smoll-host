"use client"

import * as React from "react"
import Dropzone, {
    type DropzoneProps,
    type FileRejection,
} from "react-dropzone"
import { toast } from "sonner"

import { cn, formatBytes } from "@/lib/utlis"
import { useControllableState } from "@/hooks/use-controllable-state"
import { UploadIcon } from "./icons"

interface FileUploaderProps extends React.HTMLAttributes<HTMLDivElement> {
    value?: File[]
    onValueChange?: React.Dispatch<React.SetStateAction<File[]>>
    onUpload?: (files: File[]) => Promise<void>
    progresses?: Record<string, number>
    accept?: DropzoneProps["accept"]
    maxSize?: DropzoneProps["maxSize"]
    maxFiles?: DropzoneProps["maxFiles"]
    multiple?: boolean
    disabled?: boolean
    disabledLabel?: string
    inlineError?: string | null
    autoFocus?: boolean
}

export function FileUploader(props: FileUploaderProps) {
    const {
        value: valueProp,
        onValueChange,
        onUpload,
        progresses,
        accept = {
            "text/html": [".html", ".htm"],
        },
        maxSize = 1024 * 1024 * 2,
        maxFiles = 1,
        multiple = false,
        disabled = false,
        disabledLabel = "HTML selected",
        inlineError,
        autoFocus = false,
        className,
        ...dropzoneProps
    } = props

    const instructionsId = React.useId()
    const errorId = React.useId()

    const [files, setFiles] = useControllableState({
        prop: valueProp,
        onChange: onValueChange,
    })

    const onDrop = React.useCallback(
        (acceptedFiles: File[], rejectedFiles: FileRejection[]) => {
            if (!multiple && maxFiles === 1 && acceptedFiles.length > 1) {
                toast.error("Cannot upload more than 1 file at a time")
                return
            }

            if (acceptedFiles.length === 0) {
                rejectedFiles.forEach(({ file, errors }) => {
                    const reason = errors[0]?.code === "file-too-large"
                        ? `File too large (${formatBytes(file.size)}). Max is ${formatBytes(maxSize)}.`
                        : errors[0]?.code === "file-invalid-type"
                            ? "We only accept .html and .htm files."
                            : `File ${file.name} was rejected`
                    toast.error(reason)
                })
                return
            }

            if ((multiple || maxFiles > 1) && (files?.length ?? 0) + acceptedFiles.length > maxFiles) {
                toast.error(`Cannot upload more than ${maxFiles} files`)
                return
            }

            const newFiles = acceptedFiles.map((file) =>
                Object.assign(file, {
                    preview: URL.createObjectURL(file),
                })
            )

            const updatedFiles = !multiple && maxFiles === 1
                ? newFiles.slice(0, 1)
                : files
                    ? [...files, ...newFiles]
                    : newFiles

            setFiles(updatedFiles)

            if (rejectedFiles.length > 0) {
                rejectedFiles.forEach(({ file, errors }) => {
                    const reason = errors[0]?.code === "file-too-large"
                        ? `File too large (${formatBytes(file.size)}). Max is ${formatBytes(maxSize)}.`
                        : errors[0]?.code === "file-invalid-type"
                            ? "We only accept .html and .htm files."
                            : `File ${file.name} was rejected`
                    toast.error(reason)
                })
            }

            if (
                onUpload &&
                updatedFiles.length > 0 &&
                updatedFiles.length <= maxFiles
            ) {
                const target =
                    updatedFiles.length > 0 ? `${updatedFiles.length} files` : `file`

                toast.promise(onUpload(updatedFiles), {
                    loading: `Uploading ${target}...`,
                    success: () => {
                        setFiles([])
                        return `${target} uploaded`
                    },
                    error: `Failed to upload ${target}`,
                })
            }
        },
        [files, maxFiles, multiple, onUpload, setFiles, maxSize]
    )

    const isDisabled = disabled
    const selectedFile = files && files.length > 0 ? files[0] : null
    const descriptionIds = inlineError ? `${instructionsId} ${errorId}` : instructionsId

    return (
        <div className="relative flex flex-col gap-3 overflow-hidden">
            <Dropzone
                onDrop={onDrop}
                accept={accept}
                maxSize={maxSize}
                maxFiles={maxFiles}
                multiple={maxFiles > 1 || multiple}
                disabled={isDisabled}
                autoFocus={autoFocus && !isDisabled}
            >
                {({ getRootProps, getInputProps, isDragActive }) => (
                    <div
                        {...getRootProps({
                            "aria-describedby": descriptionIds,
                            "aria-label": selectedFile
                                ? `Replace ${selectedFile.name}`
                                : maxFiles > 1
                                    ? "Choose files to upload"
                                    : "Choose an HTML file to upload",
                            role: "button",
                        })}
                        className={cn(
                            "group relative grid w-full cursor-pointer place-items-center rounded-xl border border-dashed border-default-300 bg-default-100/50 px-5 py-7 text-center transition-[border-color,background-color] duration-150 hover:border-secondary/60 hover:bg-secondary/[0.06]",
                            "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-secondary focus-visible:ring-offset-2 focus-visible:ring-offset-background",
                            isDragActive && "border-secondary bg-secondary/10",
                            isDisabled && "cursor-not-allowed opacity-60",
                            selectedFile && "border-success/50 bg-success/[0.06]",
                            className
                        )}
                        {...dropzoneProps}
                    >
                        <input {...getInputProps({ "aria-label": "Upload HTML file" })} />
                        {selectedFile ? (
                            <div className="flex flex-col items-center justify-center gap-2.5">
                                <div className="flex size-10 items-center justify-center rounded-full bg-success/15 text-success">
                                    <svg
                                        className="size-5"
                                        fill="none"
                                        viewBox="0 0 24 24"
                                        stroke="currentColor"
                                        strokeWidth={2}
                                    >
                                        <path
                                            strokeLinecap="round"
                                            strokeLinejoin="round"
                                            d="M5 13l4 4L19 7"
                                        />
                                    </svg>
                                </div>
                                <div className="space-y-0.5">
                                    <p className="text-sm font-medium text-foreground">
                                        {selectedFile.name}
                                    </p>
                                    <p id={instructionsId} className="text-xs text-default-500 tabular-nums">
                                        {formatBytes(selectedFile.size)} · Click or drop to replace
                                    </p>
                                </div>
                            </div>
                        ) : isDragActive ? (
                            <div className="flex flex-col items-center justify-center gap-2.5">
                                <div className="flex size-10 items-center justify-center rounded-full bg-secondary/15 text-secondary">
                                    <UploadIcon className="size-5" aria-hidden="true" />
                                </div>
                                <p id={instructionsId} className="text-sm font-medium text-foreground">
                                    {maxFiles > 1 ? "Drop files here" : "Drop HTML file here"}
                                </p>
                            </div>
                        ) : (
                            <div className="flex flex-col items-center justify-center gap-2.5">
                                <div className="flex size-10 items-center justify-center rounded-full bg-default-200/70 text-default-500 transition-colors group-hover:bg-secondary/15 group-hover:text-secondary">
                                    <UploadIcon
                                        className={cn("size-5", isDisabled && "text-success")}
                                        aria-hidden="true"
                                    />
                                </div>
                                <div className="space-y-0.5">
                                    {isDisabled ? (
                                        <p id={instructionsId} className="text-sm font-medium text-default-600">
                                            {disabledLabel}
                                        </p>
                                    ) : (
                                        <>
                                            <p className="text-sm font-medium text-foreground">
                                                {maxFiles > 1
                                                    ? "Drop files here, or click to browse"
                                                    : "Drop .html file here, or click to browse"}
                                            </p>
                                            <p id={instructionsId} className="text-xs text-default-500">
                                                {maxFiles > 1
                                                    ? `Up to ${maxFiles === Infinity ? "multiple" : maxFiles} files (${formatBytes(maxSize)} each)`
                                                    : `Single .html or .htm file, up to ${formatBytes(maxSize)}`}
                                            </p>
                                        </>
                                    )}
                                </div>
                            </div>
                        )}
                    </div>
                )}
            </Dropzone>

            {inlineError && (
                <div id={errorId} className="flex items-center gap-2 rounded-lg bg-danger-50 px-3 py-2 text-xs text-danger">
                    <svg className="size-4 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                    <span>{inlineError}</span>
                </div>
            )}
        </div>
    )
}
