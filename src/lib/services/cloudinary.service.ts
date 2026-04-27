import "server-only"
import { v2 as cloudinary, UploadApiResponse } from "cloudinary"

cloudinary.config({
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
  cloud_name: process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME,
  secure: true,
})

export async function cloudinaryUpload(file: File, folder: string) {
  const arrayBuffer = await file.arrayBuffer()
  const buffer = Buffer.from(arrayBuffer)
  return new Promise<UploadApiResponse>((resolve, reject) => {
    cloudinary.uploader
      .upload_stream(
        {
          allowed_formats: ["jpg", "jpeg", "png", "webp"],
          folder,
          resource_type: "image",
        },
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
    await cloudinary.uploader.destroy(publicId, { resource_type: "image" })
  } catch (error) {
    console.error("[cloudinary] destroy failed", error)
  }
}
