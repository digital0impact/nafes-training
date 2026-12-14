/**
 * تصنيف الألعاب التعليمية حسب مجالات نافس ثم الموضوعات.
 * بيانات الألعاب تستخدم تسميتين مختلفتين للفصل ("الفصل 9: الحركة والزخم" و"العلوم الفيزيائية: الحركة والزخم")،
 * فنوحّدهما هنا في موضوع واحد ضمن مجاله، بترتيب منطقي ثابت.
 */

export type DomainId = "nature" | "life" | "physical" | "earth" | "other"

export type DomainInfo = {
  id: DomainId
  title: string
  icon: string
  /** أصناف Tailwind للون المجال */
  accent: string
  chip: string
}

export const DOMAINS: DomainInfo[] = [
  { id: "nature", title: "طبيعة العلم", icon: "🔬", accent: "border-violet-300 bg-violet-50", chip: "bg-violet-600" },
  { id: "life", title: "علوم الحياة", icon: "🌱", accent: "border-emerald-300 bg-emerald-50", chip: "bg-emerald-600" },
  { id: "physical", title: "العلوم الفيزيائية", icon: "⚛️", accent: "border-blue-300 bg-blue-50", chip: "bg-blue-600" },
  { id: "earth", title: "علوم الأرض والفضاء", icon: "🌍", accent: "border-amber-300 bg-amber-50", chip: "bg-amber-600" },
  { id: "other", title: "ألعاب أخرى", icon: "🎮", accent: "border-slate-300 bg-slate-50", chip: "bg-slate-600" },
]

/** الموضوعات بالترتيب داخل كل مجال، مع أسماء الفصول التي تندرج تحتها في بيانات الألعاب */
const TOPICS: { domain: DomainId; topic: string; chapters: string[] }[] = [
  // طبيعة العلم
  { domain: "nature", topic: "طبيعة العلم ومهاراته", chapters: ["الفصل الأول: طبيعة العلم"] },

  // علوم الحياة: من الخلية ← الجسم ← التصنيف ← التكاثر والوراثة ← البيئة
  { domain: "life", topic: "الخلايا لبنات الحياة", chapters: ["علوم الحياة: الخلايا لبنات الحياة"] },
  { domain: "life", topic: "النقل عبر الغشاء البلازمي", chapters: ["علوم الحياة: النقل عبر الغشاء البلازمي"] },
  { domain: "life", topic: "انقسام الخلية وتكاثرها", chapters: ["علوم الحياة: انقسام الخلية وتكاثرها"] },
  { domain: "life", topic: "تكامل أجهزة جسم الإنسان", chapters: ["علوم الحياة: تكامل أجهزة جسم الإنسان"] },
  { domain: "life", topic: "تصنيف المخلوقات الحية", chapters: ["علوم الحياة: تصنيف المخلوقات الحية وفق نظام التصنيف الحديث"] },
  { domain: "life", topic: "دورات الحياة والتكاثر", chapters: ["علوم الحياة: دورات الحياة والتكاثر"] },
  { domain: "life", topic: "مادة الوراثة", chapters: ["علوم الحياة: مادة الوراثة"] },
  { domain: "life", topic: "الوراثة وقوانين مندل", chapters: ["علوم الحياة: علم الوراثة وقوانين مندل", "الفصل الخامس: الوراثة"] },
  { domain: "life", topic: "الأنظمة البيئية وتفاعلاتها", chapters: ["علوم الحياة: الأنظمة البيئية وتفاعلاتها"] },
  { domain: "life", topic: "اتزان النظام البيئي والتنوع الحيوي", chapters: ["علوم الحياة: اتزان النظام البيئي والتنوع الحيوي"] },

  // العلوم الفيزيائية: المادة ← الذرة ← الروابط والتفاعلات ← الحركة والقوى ← الطاقة ← الكهرباء والمغناطيسية ← الموجات
  { domain: "physical", topic: "خصائص السوائل والمواد الصلبة", chapters: ["العلوم الفيزيائية: خصائص السوائل والمواد الصلبة"] },
  { domain: "physical", topic: "المركبات والمخاليط والذائبية", chapters: ["العلوم الفيزيائية: المركبات والمخاليط والذائبية"] },
  { domain: "physical", topic: "الأحماض والقواعد", chapters: ["العلوم الفيزيائية: الأحماض والقواعد"] },
  { domain: "physical", topic: "نماذج الذرة والبناء الذري", chapters: ["العلوم الفيزيائية: نماذج الذرة", "الفصل 7: البناء الذري والروابط الكيميائية"] },
  { domain: "physical", topic: "الجدول الدوري", chapters: ["العلوم الفيزيائية: الجدول الدوري"] },
  { domain: "physical", topic: "الروابط الكيميائية", chapters: ["العلوم الفيزيائية: الروابط الكيميائية"] },
  { domain: "physical", topic: "التفاعلات الكيميائية وسرعتها", chapters: ["العلوم الفيزيائية: التفاعلات الكيميائية وسرعتها", "الفصل 8: التفاعلات الكيميائية"] },
  { domain: "physical", topic: "الحركة والزخم", chapters: ["العلوم الفيزيائية: الحركة والزخم", "الفصل 9: الحركة والزخم"] },
  { domain: "physical", topic: "القوة وقوانين نيوتن", chapters: ["العلوم الفيزيائية: القوة وقوانين نيوتن", "الفصل 10: القوة وقوانين نيوتن"] },
  { domain: "physical", topic: "الطاقة وتحولاتها", chapters: ["العلوم الفيزيائية: الطاقة وتحولاتها"] },
  { domain: "physical", topic: "الطاقة الحرارية", chapters: ["العلوم الفيزيائية: الطاقة الحرارية"] },
  { domain: "physical", topic: "الكهرباء والدوائر الكهربائية", chapters: ["العلوم الفيزيائية: التيار الكهربائي والدوائر", "الفصل 11: الكهرباء"] },
  { domain: "physical", topic: "المغناطيسية", chapters: ["العلوم الفيزيائية: المغناطيسية", "الفصل 12: المغناطيسية"] },
  { domain: "physical", topic: "الموجات والصوت", chapters: ["العلوم الفيزيائية: الموجات والصوت"] },
  { domain: "physical", topic: "الضوء", chapters: ["العلوم الفيزيائية: الضوء"] },

  // علوم الأرض والفضاء: الأرض من الداخل ← سطحها ومواردها ← المناخ ← الفضاء
  { domain: "earth", topic: "الصخور والمعادن", chapters: ["علوم الأرض والفضاء: الصخور والمعادن"] },
  { domain: "earth", topic: "الصفائح الأرضية", chapters: ["الفصل الثالث: الصفائح الأرضية"] },
  { domain: "earth", topic: "الزلازل والبراكين", chapters: ["علوم الأرض والفضاء: الزلازل", "الفصل الثاني: الزلازل والبراكين"] },
  { domain: "earth", topic: "الدورات الطبيعية ودورة الكربون", chapters: ["علوم الأرض والفضاء: الدورات الطبيعية ودورة الكربون"] },
  { domain: "earth", topic: "الموارد الطبيعية", chapters: ["علوم الأرض والفضاء: الموارد الطبيعية"] },
  { domain: "earth", topic: "التغير المناخي وأثر الإنسان", chapters: ["علوم الأرض والفضاء: التغير المناخي وأثر الإنسان"] },
  { domain: "earth", topic: "حركة الأجرام السماوية", chapters: ["علوم الأرض والفضاء: حركة الأجرام السماوية"] },
  { domain: "earth", topic: "استكشاف الفضاء", chapters: ["علوم الأرض والفضاء: استكشاف الفضاء"] },
]

const byChapter = new Map<string, { domain: DomainId; topic: string; order: number }>()
TOPICS.forEach((t, i) => t.chapters.forEach((c) => byChapter.set(c.trim(), { domain: t.domain, topic: t.topic, order: i })))

/** ألعاب يُحدَّد موضوعها بدقة أكبر من فصلها (الفصل 7 يجمع الذرة والجدول الدوري والروابط) */
const GAME_TOPIC_OVERRIDES: Record<string, string> = {
  game_periodic_family_001: "الجدول الدوري",
  game_valence_001: "الجدول الدوري",
  game_chem_001: "الروابط الكيميائية",
  game_bond_lab: "الروابط الكيميائية",
  game_smart_formula_lab: "الروابط الكيميائية",
}

/** يحدد مجال اللعبة وموضوعها؛ الفصول الجديدة غير المعرّفة تُصنَّف من بادئة اسمها */
export function classifyChapter(chapter: string): { domain: DomainId; topic: string; order: number } {
  const key = (chapter || "").trim()
  const known = byChapter.get(key)
  if (known) return known
  const [prefix, rest] = key.split(/:\s*/, 2)
  const topic = rest || key || "بدون فصل"
  const fallbackOrder = TOPICS.length
  if (prefix.includes("الحياة")) return { domain: "life", topic, order: fallbackOrder }
  if (prefix.includes("الفيزيائية")) return { domain: "physical", topic, order: fallbackOrder }
  if (prefix.includes("الأرض")) return { domain: "earth", topic, order: fallbackOrder }
  return { domain: "other", topic: key || "بدون فصل", order: fallbackOrder }
}

export type GroupedGames<T> = {
  domain: DomainInfo
  count: number
  topics: { topic: string; games: T[] }[]
}[]

/** يجمع الألعاب: مجال ← موضوع، بالترتيب المنطقي، ويحذف المجالات الفارغة */
export function groupGamesByDomain<T extends { chapter: string; game_id?: string; difficulty?: number }>(games: T[]): GroupedGames<T> {
  const topicMap = new Map<string, { domain: DomainId; topic: string; order: number; games: T[] }>()
  for (const g of games) {
    let c = classifyChapter(g.chapter)
    const override = g.game_id ? GAME_TOPIC_OVERRIDES[g.game_id] : undefined
    if (override) {
      const i = TOPICS.findIndex((t) => t.topic === override)
      if (i >= 0) c = { domain: TOPICS[i].domain, topic: override, order: i }
    }
    const k = `${c.domain}|${c.topic}`
    if (!topicMap.has(k)) topicMap.set(k, { ...c, games: [] })
    topicMap.get(k)!.games.push(g)
  }
  return DOMAINS.map((domain) => {
    const topics = [...topicMap.values()]
      .filter((t) => t.domain === domain.id)
      .sort((a, b) => a.order - b.order || a.topic.localeCompare(b.topic, "ar"))
      .map((t) => ({
        topic: t.topic,
        // داخل الموضوع: من الأسهل إلى الأصعب، مع الحفاظ على الترتيب الأصلي عند التساوي
        games: t.games
          .map((g, i) => ({ g, i }))
          .sort((a, b) => (a.g.difficulty ?? 0) - (b.g.difficulty ?? 0) || a.i - b.i)
          .map((x) => x.g),
      }))
    return { domain, count: topics.reduce((n, t) => n + t.games.length, 0), topics }
  }).filter((d) => d.count > 0)
}
