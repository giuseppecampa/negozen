import { v2 as cloudinary, UploadApiResponse } from "cloudinary"

export async function cloudinaryUpload(file: File, folder?: string) {
  const arrayBuffer = await file.arrayBuffer()
  const buffer = Buffer.from(arrayBuffer)
  return new Promise<UploadApiResponse>((resolve, reject) => {
    cloudinary.uploader
      .upload_stream(
        { folder, upload_preset: process.env.NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET },
        (error, result) => {
          if (result) resolve(result)
          else reject(error)
        }
      )
      .end(buffer)
  })
}

export async function cloudinaryDelete(publicId: string) {
  try {
    await cloudinary.uploader.destroy(publicId)
  } catch (error) {
    console.error(error)
  }
}
