import { CardCategory } from "@/types/bunker";

export const CATEGORY_LABELS: Record<CardCategory, string> = {
  bio: "Jins / Yosh",
  profession: "Kasb",
  health: "Salomatlik",
  hobby: "Hobbi",
  baggage: "Bagaj",
  fact: "Fakt",
  special: "Maxsus karta",
};

export const CARD_POOL: Record<CardCategory, { title: string; detail: string }[]> = {
  bio: [
    { title: "Erkak, 28 yosh", detail: "Chidamliligi yuqori" },
    { title: "Ayol, 34 yosh", detail: "Tajribali shifokor-assistent" },
    { title: "Erkak, 61 yosh", detail: "Sovuqqon, kam gap" },
    { title: "Ayol, 23 yosh", detail: "Tezkor reaksiya va moslashuvchanlik" },
  ],
  profession: [
    { title: "Elektrik-muhandis", detail: "Generator va simlarni tiklay oladi" },
    { title: "Agronom", detail: "Yopiq muhitda o‘simlik yetishtiradi" },
    { title: "Tarixchi", detail: "Madaniy merosni biladi" },
    { title: "Jarroh", detail: "Shoshilinch operatsiya qila oladi" },
  ],
  health: [
    { title: "To‘liq sog‘lom", detail: "Cheklovlarsiz" },
    { title: "Astma (yengil)", detail: "Ingalyator kerak" },
    { title: "Ko‘rish 60%", detail: "Ko‘zoynak bilan ishlaydi" },
    { title: "Yuguruvchi yuragi", detail: "Uzoq masofaga chidamli" },
  ],
  hobby: [
    { title: "Ovchilik va kamon", detail: "O‘rmonda mo‘ljal oladi" },
    { title: "Shaxmat va tahlil", detail: "Strategik reja tuzadi" },
    { title: "Restavratsiya", detail: "Eski asboblarni tuzatadi" },
    { title: "Pazandachilik", detail: "Kam mahsulotdan taom tayyorlaydi" },
  ],
  baggage: [
    { title: "Portativ suv filtri", detail: "1000 litrga yetadi" },
    { title: "Tibbiy sumka", detail: "Antibiotik va bog‘lamlar" },
    { title: "Offline xarita kitobi", detail: "Mintaqa topografiyasi" },
    { title: "Quyosh batareyasi", detail: "Kichik qurilmalarni quvvatlaydi" },
  ],
  fact: [
    { title: "Muzokarachi", detail: "Har qanday vaziyatda til topishadi" },
    { title: "Uyqusizlikka chidamli", detail: "Tungi navbatchilikka mos" },
    { title: "Kuchli allergiya", detail: "Ba’zi oziq-ovqatlarni yemaydi" },
    { title: "Bunker sxemasini biladi", detail: "Yashirin yo‘llarni taxmin qiladi" },
  ],
  special: [
    { title: "Veto", detail: "Ovoz berishda 1 kishini saqlab qoladi" },
    { title: "Almashtirish", detail: "Istalgan 1 kartani boshqasiga almashadi" },
    { title: "Tekshiruv", detail: "Boshqa o‘yinchining 1 yopiq kartasini ko‘radi" },
    { title: "Qo‘shimcha ovoz", detail: "Ovozi 2 baravar hisoblanadi" },
  ],
};
