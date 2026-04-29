export function znum(value?: string | number) {
  if (value === undefined) {
    return undefined
  }
  if (typeof value === "string") {
    return value.trim().replace(",", ".") || undefined
  }
  return value.toString()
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

export async function convertImageToWebp(file: File, maxSide = 1024): Promise<File> {
  const bitmap = await createImageBitmap(file)
  const scale = Math.min(1, maxSide / Math.max(bitmap.width, bitmap.height))
  const width = Math.round(bitmap.width * scale)
  const height = Math.round(bitmap.height * scale)

  const canvas = document.createElement("canvas")
  canvas.width = width
  canvas.height = height
  const ctx = canvas.getContext("2d")
  if (!ctx) {
    throw new Error("Canvas 2D context non disponibile")
  }
  ctx.drawImage(bitmap, 0, 0, width, height)
  bitmap.close()

  const blob = await new Promise<Blob | null>((resolve) =>
    canvas.toBlob(resolve, "image/webp", 0.9)
  )
  if (!blob) {
    throw new Error("Conversione immagine fallita")
  }

  const baseName = file.name.replace(/\.[^.]+$/, "")
  return new File([blob], `${baseName}.webp`, { type: "image/webp" })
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
