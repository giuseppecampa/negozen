import { Prisma } from "@/generated/prisma/client"

const items: Prisma.ItemCreateWithoutTenantInput[] = [
  {
    available: true,
    brand: "BULLPADEL",
    category: "Racchette",
    description:
      "Rachette Bullpadel Vertex 04 per il 2025, del giocatore Juan Tello. Forma a diamante, ideale per giocatori potenti.",
    discount: 50,
    effectivePrice: 84.975,
    imagePublicId: "negozen/decathlon/items/file_zm0orm",
    imageUrl:
      "https://res.cloudinary.com/djkutwzd8/image/upload/v1776254663/negozen/decathlon/items/file_zm0orm.webp",
    name: "BULLPADEL VERTEX 04 25",
    price: 169.95,
    vat: 22,
  },
  {
    available: true,
    brand: "ADIDAS",
    category: "Racchette",
    effectivePrice: 399.95,
    imagePublicId: "negozen/decathlon/items/file_wq43jr",
    imageUrl:
      "https://res.cloudinary.com/djkutwzd8/image/upload/v1776501817/negozen/decathlon/items/file_wq43jr.webp",
    name: "ADIDAS METALBONE HRD+",
    price: 399.95,
  },
  {
    available: true,
    brand: "NOX",
    category: "Racchette",
    discount: 57,
    effectivePrice: 77.3785,
    imagePublicId: "negozen/decathlon/items/xxyhf4ftubs7v3vkdjnl",
    imageUrl:
      "https://res.cloudinary.com/djkutwzd8/image/upload/v1772200413/negozen/decathlon/items/xxyhf4ftubs7v3vkdjnl.webp",
    name: "Nox AT Genius Limited EDIZIONE 2023",
    price: 179.95,
  },
  {
    available: true,
    brand: "BULLPADEL",
    category: "Racchette",
    discount: 53,
    effectivePrice: 72.8265,
    imagePublicId: "negozen/decathlon/items/dkk2p3otys7vt22dgyhl",
    imageUrl:
      "https://res.cloudinary.com/djkutwzd8/image/upload/v1772200499/negozen/decathlon/items/dkk2p3otys7vt22dgyhl.webp",
    name: "BULLPADEL HACK 04 2025 - PAQUITO NAVARRO",
    price: 154.95,
  },
  {
    available: false,
    brand: "BULLPADEL",
    category: "Racchette",
    discount: 57,
    effectivePrice: 21.4785,
    imagePublicId: "negozen/decathlon/items/file_hw5xyo",
    imageUrl:
      "https://res.cloudinary.com/djkutwzd8/image/upload/v1776254838/negozen/decathlon/items/file_hw5xyo.webp",
    name: "BULLPADEL XPLO 25",
    price: 49.95,
  },
  {
    available: true,
    brand: "ADIDAS",
    category: "Racchette",
    discount: 58,
    effectivePrice: 71.379,
    imagePublicId: "negozen/decathlon/items/file_xeddvv",
    imageUrl:
      "https://res.cloudinary.com/djkutwzd8/image/upload/v1776254782/negozen/decathlon/items/file_xeddvv.webp",
    name: "ADIDAS ADIPOWER MULTIWEIGHT 3.3",
    price: 169.95,
  },
  {
    available: true,
    brand: "NIKE",
    category: "Scarpe",
    effectivePrice: 179.99,
    imagePublicId: "negozen/decathlon/items/kltf4dv3c5j17d17exvi",
    imageUrl:
      "https://res.cloudinary.com/djkutwzd8/image/upload/v1772363245/negozen/decathlon/items/kltf4dv3c5j17d17exvi.avif",
    name: "NIKE STRUCTURE PLUS",
    price: 179.99,
  },
  {
    available: true,
    brand: "NIKE",
    category: "Scarpe",
    discount: 30,
    effectivePrice: 93.093,
    imagePublicId: "negozen/decathlon/items/q54c4dt4ip5vft2fmp3e",
    imageUrl:
      "https://res.cloudinary.com/djkutwzd8/image/upload/v1772363245/negozen/decathlon/items/q54c4dt4ip5vft2fmp3e.avif",
    name: 'AIR JORDAN 1 RETRO HIGH OG "BLACK TOE"',
    price: 132.99,
  },
]

export const decathlon = {
  data: {
    address: "Via Dei Platani 45, Ragusa 97100 (RG)",
    email: "giu.campagnolo@gmail.com",
    isActive: true,
    isApprovalRequired: true,
    logoUrl: "https://res.cloudinary.com/djkutwzd8/image/upload/v1776250046/decatlhon_logo.webp",
    name: "Decathlon",
    openingHours: "Lun-Ven: 09:00-18:00",
    phoneNumber1: "+39 444444",
    phoneNumber2: "+39 444445",
    slug: "decathlon",
  },
  items,
  seedItems: true,
}
