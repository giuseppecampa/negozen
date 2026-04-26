"use client"

import NextImage from "next/image"
import { ComponentProps, useEffect, useMemo, useRef } from "react"

import { Skeleton } from "@/components/ui/skeleton"
import useBoolean from "@/hooks/use-boolean"
import { cn } from "@/utils/tailwind.utils"

function ImagePlaceholder({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      fill="none"
      viewBox="0 0 1600 1600"
      xmlns="http://www.w3.org/2000/svg"
    >
      <path
        d="M449 879.175C728.566 569.382 898.769 447.437 959.609 513.341C1050.87 612.197 631.232 981.821 708.134 1054.16C785.035 1126.5 1008.84 798.877 1091.31 832.437C1173.79 865.998 973.612 1062.89 1025.22 1095.99C1059.63 1118.06 1101.77 1098.43 1151.63 1037.1"
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="80"
      />
    </svg>
  )
}

type ImageProps = {
  classNameContainer?: string
  classNamePlaceholder?: string
  imageFile?: File | null
  imageUrl?: string | null
} & Omit<ComponentProps<typeof NextImage>, "onError" | "onLoad" | "src">

function Image({
  className,
  classNameContainer,
  classNamePlaceholder,
  imageFile,
  imageUrl,
  ...props
}: ImageProps) {
  const [isImageError, setIsImageError] = useBoolean()
  const [isImageLoading, setIsImageLoading] = useBoolean(true)
  const imgRef = useRef<HTMLImageElement>(null)

  const objectUrl = useMemo(() => (imageFile ? URL.createObjectURL(imageFile) : null), [imageFile])
  const src = objectUrl ?? imageUrl ?? null
  const showPlaceholder = !src || isImageError

  useEffect(() => {
    if (!objectUrl) return undefined
    return () => {
      URL.revokeObjectURL(objectUrl)
    }
  }, [objectUrl])

  useEffect(() => {
    if (!src) return
    setIsImageError.off()
    setIsImageLoading.on()
    if (imgRef.current?.complete && imgRef.current.naturalWidth > 0) {
      setIsImageLoading.off()
    }
  }, [src])

  return (
    <div className={cn("relative block", classNameContainer)}>
      {showPlaceholder ? (
        <ImagePlaceholder className={cn("text-primary!", classNamePlaceholder)} />
      ) : (
        <>
          {isImageLoading && <Skeleton className="absolute inset-0 rounded-none" />}
          <NextImage
            className={cn(
              "object-cover object-center transition-opacity",
              isImageLoading && "opacity-0",
              className
            )}
            onError={() => {
              setIsImageError.on()
              setIsImageLoading.off()
            }}
            onLoad={setIsImageLoading.off}
            ref={imgRef}
            src={src}
            {...props}
          />
        </>
      )}
    </div>
  )
}

export { Image }
