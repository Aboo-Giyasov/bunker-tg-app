import { CardCategory } from "@/types/bunker";

export const CARD_POOL: Record<CardCategory, { title: string; detail: string }[]> = {
  bio: [
    { title: "Erkak, 28 yosh", detail: "Chidamliligi yuqori" },
    { title: "Ayol, 34 yosh", detail: "Tajribali shifokor-assistent" },
    { title: "Erkak, 61 yosh", detail: "Sovuqqon, kam gap" },
  ],
  profession: [
    { title: "Elektrik-muhandis", detail: "Generator va simlarni tiklay oladi" },
    { title: "Agronom", detail: "Yopiq muhitda o‘simlik yetishtiradi" },
    { title: "Tarixchi", detail: "Madaniy merosni biladi" },
  ],
  health: [
    { title: "To‘liq sog‘lom", detail: "Cheklovlarsiz" },
    { title: "Astma (yengil)", detail: "Ingalyator kerak" },
    { title: "Ko‘rish 60%", detail: "Ko‘zoynak bilan ishlaydi" },
  ],
  hobby: [
    { title: "Ovchilik va kamon", detail: "O‘rmonda mo‘ljal oladi" },
    { title: "Shaxmat va tahlil", detail: "Strategik reja tuzadi" },
    { title: "Restavratsiya", detail: "Eski asboblarni tuzatadi" },
  ],
  baggage: [
    { title: "Portativ suv filtri", detail: "1000 litrga yetadi" },
    { title: "Tibbiy sumka", detail: "Antibiotik va bog‘lamlar" },
    { title: "Offline xarita kitobi", detail: "Mintaqa topografiyasi" },
  ],
  fact: [
    { title: "Sobig‘i bor", detail: "Har qanday vaziyatda muzokara qiladi" },
    { title: "Uyqusizlikka chidamli", detail: "Tungi navbatchilikka mos" },
    { title: "Kuchli allergiya", detail: "Ba’zi oziq-ovqatlarni yemaydi" },
  ],
  special: [
    { title: "Veto", detail: "Ovoz berishda 1 kishini saqlab qoladi" },
    { title: "Almashtirish", detail: "Istalgan 1 kartani boshqasiga almashadi" },
    { title: "Tekshiruv", detail: "Boshqa o‘yinchining 1 yopiq kartasini ko‘radi" },
  ],
};
