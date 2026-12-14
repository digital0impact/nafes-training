/**
 * بيانات أنواع البراكين - لعبة بركانك الصحيح
 * متوافقة مع مؤشرات نافس: يعدد أشكال البراكين، يعرف كلًا منها، يميز بينها، يذكر مثالًا على كل نوع
 * المصدر: كتاب العلوم للصف الثالث المتوسط (الفصل الدراسي الأول) - درس البراكين
 */
import type { VolcanoTypeData } from "@/types/games"

const IMG = "/images/activities/انواع البراكين"

export const VOLCANO_TYPES: VolcanoTypeData[] = [
  {
    id: "shield",
    name_ar: "درعي",
    definition: "أكبر أنواع البراكين، قاعدته عريضة جداً ومنحدراته لطيفة، يتكون من طبقات متتالية من اللابة البازلتية السائلة.",
    characteristics: [
      "قاعدة عريضة ومنحدرات لطيفة",
      "لابة بازلتية سائلة قليلة السيليكا",
      "ثوران هادئ",
      "يتكون غالباً فوق البقع الساخنة",
    ],
    example_name: "ماونا لوا",
    example_location: "جزر هاواي، الولايات المتحدة",
    extra_examples: ["كيلاويا"],
    difficulty: "easy",
    level: "standard",
    imagePath: `${IMG}/بركان درعي.svg`,
    speed_clue: "هو أكبرها حجماً وثورانه هادئ",
    matchCharacteristic: "قاعدة عريضة ومنحدرات لطيفة",
  },
  {
    id: "cinder_cone",
    name_ar: "مخروطي",
    definition: "بركان صغير الحجم شديد الانحدار، يتكون من تراكم الرماد والقطع الصخرية (المقذوفات) حول الفوهة.",
    characteristics: [
      "صغير الحجم وشديد الانحدار",
      "يتكون من رماد وقطع صخرية متراكمة",
      "ثوران متفجر قصير المدة",
      "لابة غنية بالغازات",
    ],
    example_name: "باريكوتين",
    example_location: "المكسيك",
    extra_examples: [],
    difficulty: "medium",
    level: "standard",
    imagePath: `${IMG}/بركان مخروطي.gif`,
    speed_clue: "يتكون من تراكم الرماد والقطع الصخرية حول الفوهة",
    matchCharacteristic: "صغير الحجم وشديد الانحدار",
  },
  {
    id: "composite",
    name_ar: "مركب",
    definition: "بركان كبير مخروطي الشكل، يتكون من طبقات متبادلة من اللابة والرماد، ثورانه عنيف ومتفجر.",
    characteristics: [
      "طبقات متبادلة من اللابة والرماد",
      "ثوران عنيف متفجر",
      "لابة لزجة غنية بالسيليكا",
      "يتكون غالباً عند حدود التقارب",
    ],
    example_name: "جبل فيزوف",
    example_location: "إيطاليا",
    extra_examples: ["جبل سانت هيلين", "جبل فوجي"],
    difficulty: "medium",
    level: "standard",
    imagePath: `${IMG}/بركان مركب.gif`,
    speed_clue: "يتكون غالباً عند حدود التقارب ولابته لزجة غنية بالسيليكا",
    matchCharacteristic: "طبقات متبادلة من اللابة والرماد",
  },
  {
    id: "fissure",
    name_ar: "ثوران الشقوق",
    definition: "خروج لابة سائلة جداً من شقوق طويلة في القشرة الأرضية دون فوهة مركزية، فتنساب وتغطي مساحات واسعة مكونة هضاباً بازلتية.",
    characteristics: [
      "لابة تخرج من شقوق طويلة",
      "لا توجد فوهة مركزية",
      "لابة شديدة السيولة تغطي مساحات واسعة",
      "تكوّن الهضاب البازلتية",
    ],
    example_name: "شقوق آيسلندا",
    example_location: "آيسلندا",
    extra_examples: ["هضبة كولومبيا"],
    difficulty: "hard",
    level: "advanced",
    imagePath: `${IMG}/ثوران الشقوق.gif`,
    speed_clue: "تنتج عنه الهضاب البازلتية",
    matchCharacteristic: "لابة تخرج من شقوق طويلة",
  },
]
