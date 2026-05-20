export function zstr(value: unknown) {
  return value ?? ""
}

export function znum(value: unknown) {
  if (value === undefined || value === null) {
    return undefined
  }
  if (typeof value === "string") {
    return value.trim().replace(",", ".") || undefined
  }
  if (typeof value === "number") {
    return value.toString()
  }
  return value
}

export function hasErrors(errors?: ({ message?: string } | undefined)[] | null) {
  return (errors?.filter(Boolean).length ?? 0) > 0
}

export function getImageSize(image: File): Promise<{ height: number; width: number }> {
  return new Promise((resolve, reject) => {
    try {
      const fileReader = new FileReader()
      fileReader.onload = () => {
        const img = new Image()
        img.onload = () => {
          resolve({ height: img.height, width: img.width })
        }
        img.src = fileReader.result as string
      }
      fileReader.readAsDataURL(image)
    } catch (e) {
      reject(e)
    }
  })
}

async function drawScaledCanvas(file: File, maxSide: number): Promise<HTMLCanvasElement> {
  const bitmap = await createImageBitmap(file)
  const scale = Math.min(1, maxSide / Math.max(bitmap.width, bitmap.height))
  const width = Math.round(bitmap.width * scale)
  const height = Math.round(bitmap.height * scale)
  const canvas = document.createElement("canvas")
  canvas.width = width
  canvas.height = height
  const ctx = canvas.getContext("2d")
  if (!ctx) {
    bitmap.close()
    throw new Error("Canvas 2D context not available")
  }
  ctx.drawImage(bitmap, 0, 0, width, height)
  bitmap.close()
  return canvas
}

export async function resizeImageToWebp(file: File, maxSide = 1024): Promise<File> {
  const canvas = await drawScaledCanvas(file, maxSide)
  const blob = await new Promise<Blob | null>((resolve) =>
    canvas.toBlob(resolve, "image/webp", 0.9)
  )
  if (!blob) {
    throw new Error("Image conversion failed")
  }
  const baseName = file.name.replace(/\.[^.]+$/, "")
  return new File([blob], `${baseName}.webp`, { type: "image/webp" })
}

export async function resizeImage(file: File, maxSide = 1024): Promise<File> {
  const canvas = await drawScaledCanvas(file, maxSide)
  const webp = await new Promise<Blob | null>((resolve) =>
    canvas.toBlob(resolve, "image/webp", 0.9)
  )
  const blob =
    webp?.type === "image/webp"
      ? webp
      : await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/jpeg", 0.9))
  if (!blob) {
    throw new Error("Image compression failed")
  }
  const extension = blob.type === "image/webp" ? "webp" : "jpg"
  const baseName = file.name.replace(/\.[^.]+$/, "")
  return new File([blob], `${baseName}.${extension}`, { type: blob.type })
}

export function focusInput(id: string) {
  const el = document.getElementById(id)
  if (el && "focus" in el) {
    requestAnimationFrame(() => {
      ;(el as HTMLElement).focus()
    })
  }
}

export function selectInput(id: string) {
  requestAnimationFrame(() => {
    const el = document.getElementById(id) as HTMLInputElement | null
    if (el) {
      el.setSelectionRange(el.value.length, el.value.length)
    }
  })
}
