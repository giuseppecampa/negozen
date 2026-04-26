// Reference: https://blocks.so/file-upload

"use client"

import { Upload, X } from "lucide-react"
import { useTranslations } from "next-intl"
import Image from "next/image"
import { useRef } from "react"

import { Button } from "@/components/ui/button"
import { cn } from "@/utils/tailwind.utils"

type InputFileProps = {
  accept?: string
  className?: string
  id?: string
  multiple?: boolean
  onFilesSelect: (files: FileList | null) => void
  title?: string
}

function InputFile(props: InputFileProps) {
  const t = useTranslations("components.InputFile")
  const { accept, className, id, multiple, onFilesSelect, title = t("title") } = props
  const ref = useRef<HTMLInputElement>(null)
  return (
    <div
      className={cn(
        "border-border flex cursor-pointer flex-col items-center justify-center gap-4 rounded-md border-2 border-dashed p-8 text-center",
        className
      )}
      onClick={() => ref.current?.click()}
      onDragOver={(e) => e.preventDefault()}
      onDrop={(e) => {
        e.preventDefault()
        onFilesSelect(e.dataTransfer.files)
      }}
    >
      <div className="bg-background/80 dark:bg-input/30 mb-2 rounded-full p-3">
        <Upload className="text-muted-foreground h-5 w-5" />
      </div>
      <p className="flex flex-col gap-1 text-sm">
        <span className="text-foreground hidden font-medium md:block">{title}</span>
        <span className="text-muted-foreground">
          <span className="hidden md:contents">{`${t("or")} `}</span>
          <label
            className="text-foreground cursor-pointer font-medium md:lowercase"
            htmlFor={id}
            onClick={(e) => e.stopPropagation()}
          >
            {t("browse")}
          </label>
          <span className="hidden md:contents">{"."}</span>
        </span>
      </p>
      <input
        accept={accept}
        className="hidden"
        id={id}
        multiple={multiple}
        onChange={(e) => onFilesSelect(e.target.files)}
        ref={ref}
        type="file"
      />
    </div>
  )
}

type InputFileChipProps = {
  className?: string
  file: File | null
  onRemove?: () => void
}

function InputFileChip({ className, file, onRemove }: InputFileChipProps) {
  if (file) {
    return (
      <div className={cn("relative flex w-fit! items-center rounded-md", className)}>
        <Image
          alt={file.name}
          className="size-9 overflow-hidden rounded-md object-cover"
          height={48}
          src={URL.createObjectURL(file)}
          width={48}
        />
        <Button
          className="dark:bg-destructive absolute -top-2 -right-2 rounded-full"
          onClick={onRemove}
          size="icon-2xs"
          type="button"
          variant="destructive"
        >
          <X />
        </Button>
      </div>
    )
  }
  return null
}

export { InputFile, InputFileChip }
