// واجهات TypeScript للألعاب التعليمية

// ============================================
// واجهات عامة
// ============================================

/**
 * واجهة اللعبة التعليمية الأساسية
 */
export interface EducationalGame {
  game_id: string
  game_title: string
  chapter: string
  learning_outcome: string
  nafs_indicator: string
  game_type: GameType
  game_description: string
  difficulty: "easy" | "medium" | "hard"
  objective: string
  level: string
  difficulty_num: number
  remedial: boolean
  points: number
}

/**
 * أنواع الألعاب المتاحة
 */
export type GameType = 
  | "multiple_choice" 
  | "drag_drop" 
  | "ordering" 
  | "matching" 
  | "scenario_choice" 
  | "map_selection" 
  | "interactive_circuit" 
  | "atom_builder" 
  | "periodic_family_comparison"
  | "volcano_types"
  | "geological_faults"
  | "chemical_bond_lab"
  | "valence_electron_patterns"
  | "atom_electron_map"
  | "smart_formula_lab"
  | "chemical_reactions_energy_lab"
  | "reaction_rates_lab"
  | "plate_tectonics_journey"
  | "science_method_journey"
  | "science_skills_match"
  | "classifier_game"

// ============================================
// واجهات لعبة الاختيار من متعدد (Multiple Choice)
// ============================================

/**
 * سؤال اختيار من متعدد
 */
export interface MultipleChoiceQuestion {
  id: string
  question: string
  options: string[]
  correctAnswer: string
  explanation?: string
}

/**
 * بيانات لعبة الاختيار من متعدد
 */
export interface MultipleChoiceGameData {
  type: "multiple_choice"
  question?: string // للأسئلة المفردة (legacy)
  options?: string[] // للأسئلة المفردة (legacy)
  correctAnswer?: string // للأسئلة المفردة (legacy)
  questions?: MultipleChoiceQuestion[] // للأسئلة المتعددة
}

// ============================================
// واجهات لعبة السحب والإفلات (Drag & Drop)
// ============================================

/**
 * عنصر قابل للسحب
 */
export interface DragDropItem {
  id: string
  text: string
  category: string
  position?: string // موضع العنصر (left, center, right, etc.)
}

/**
 * بنية صحيحة للجزيء (للعبة game_chem_006)
 */
export interface CorrectMoleculeStructure {
  molecule: string
  atoms: Array<{
    element: string
    position: string
  }>
}

/**
 * سيناريو إضافي للعبة السحب والإفلات (يُستخدم في game_force_003 وغيرها)
 */
export interface AdditionalDragDropScenario {
  scenario: string
  answer: string
}

/**
 * بيانات لعبة السحب والإفلات
 */
export interface DragDropGameData {
  type: "drag_drop"
  categories: string[]
  items: DragDropItem[]
  instruction?: string // تعليمات خاصة
  equation?: string // للمعادلات الكيميائية
  correctStructure?: CorrectMoleculeStructure // لبناء الجزيئات
  scenario?: string // سيناريو الحالة الأولى
  additionalScenarios?: AdditionalDragDropScenario[] // سيناريوهات إضافية
}

// ============================================
// واجهات لعبة الترتيب (Ordering)
// ============================================

/**
 * عنصر قابل للترتيب
 */
export interface OrderingItem {
  id: string
  text: string
  correctOrder: number
  position?: string // موضع العنصر في المعادلة (legacy)
}

/**
 * بيانات لعبة الترتيب
 */
export interface OrderingGameData {
  type: "ordering"
  items: OrderingItem[]
  instruction?: string // تعليمات خاصة
  correctEquation?: string // للمعادلات الكيميائية
}

// ============================================
// واجهات لعبة المطابقة (Matching)
// ============================================

/**
 * زوج مطابقة
 */
export interface MatchingPair {
  id: string
  label: string
  target: string
}

/**
 * بيانات لعبة المطابقة
 */
export interface MatchingGameData {
  type: "matching"
  pairs: MatchingPair[]
}

// ============================================
// واجهات لعبة اختيار السيناريو (Scenario Choice)
// ============================================

/**
 * سيناريو مع خيارات
 */
export interface Scenario {
  id: string
  scenario: string
  choices: string[]
  correctAnswer: string
  explanation?: string
}

/**
 * بيانات لعبة اختيار السيناريو
 */
export interface ScenarioChoiceGameData {
  type: "scenario_choice"
  scenarios: Scenario[]
}

// ============================================
// واجهات لعبة اختيار الخريطة (Map Selection)
// ============================================

/**
 * منطقة قابلة للاختيار على الخريطة
 */
export interface MapRegion {
  id: string
  name: string
  x: number
  y: number
  width: number
  height: number
  isCorrect: boolean
}

/**
 * بيانات لعبة اختيار الخريطة
 */
export interface MapSelectionGameData {
  type: "map_selection"
  question: string
  regions: MapRegion[]
}

// ============================================
// واجهات لعبة الدائرة التفاعلية (Interactive Circuit)
// ============================================

/**
 * مكون في الدائرة الكهربائية
 */
export interface CircuitComponent {
  id: string
  type: "battery" | "switch" | "bulb" | "wire"
  position: { x: number; y: number }
  label?: string
  initialState?: boolean // للحالة الأولية (للمفاتيح)
}

/**
 * سيناريو دائرة تفاعلية
 */
export interface CircuitScenario {
  id: string
  question: string
  components: CircuitComponent[]
  correctState: Record<string, boolean> // حالة المفاتيح الصحيحة
  description?: string
}

/**
 * بيانات لعبة الدائرة التفاعلية
 */
export interface InteractiveCircuitGameData {
  type: "interactive_circuit"
  scenarios: CircuitScenario[]
  instruction?: string
}

// ============================================
// واجهات لعبة بناء الذرة (Atom Builder)
// ============================================

/**
 * سيناريو بناء ذرة
 */
export interface AtomScenario {
  id: string
  elementName: string
  elementSymbol: string
  atomicNumber: number
  totalElectrons: number
  correctDistribution: {
    K: number
    L: number
    M: number
    N: number
  }
  question?: string
  hint?: string
  // معلومات إضافية للتعلم
  period: number // الدورة = عدد مستويات الطاقة المشغولة
  group: number // المجموعة = عدد الإلكترونات في المستوى الخارجي
  learningFocus: string // التركيز التعليمي
}

/**
 * بيانات لعبة بناء الذرة
 */
export interface AtomBuilderGameData {
  type: "atom_builder"
  scenarios: AtomScenario[]
  instruction?: string
  energyLevelCapacities: {
    K: number
    L: number
    M: number
    N: number
  }
}

// ============================================
// واجهات لعبة مقارنة عناصر العائلة الواحدة (Periodic Family Comparison)
// ============================================

/**
 * عنصر في العائلة الكيميائية
 */
export interface PeriodicFamilyElement {
  id: string
  elementName: string
  elementSymbol: string
  atomicNumber: number
  period: number // الدورة
  group: number // المجموعة
  totalElectrons: number
  correctDistribution: {
    K: number
    L: number
    M: number
    N: number
  }
  // الخصائص الكيميائية للعنصر
  properties: {
    atomicRadius: number // نصف القطر الذري (بالبيكومتر)
    ionizationEnergy: number // طاقة التأين (بالكيلوجول/مول)
    reactivity: "عالية" | "متوسطة" | "منخفضة" // النشاط الكيميائي
  }
  // معلومات تعليمية
  description?: string
  hint?: string
}

/**
 * بيانات لعبة مقارنة عناصر العائلة الواحدة
 */
export interface PeriodicFamilyGameData {
  type: "periodic_family_comparison"
  familyName: string // اسم العائلة (مثل: الفلزات القلوية)
  familyDescription: string // وصف العائلة
  elements: PeriodicFamilyElement[] // عناصر العائلة
  instruction?: string
  energyLevelCapacities: {
    K: number
    L: number
    M: number
    N: number
  }
  // أسئلة المقارنة
  comparisonQuestions?: Array<{
    id: string
    question: string
    type: "trend" | "property" | "valence" // نوع السؤال
    correctAnswer: string
    explanation?: string
  }>
}

// ============================================
// واجهات لعبة أنواع البراكين (بركانك الصحيح) - متعددة المستويات
// ============================================

/** مستوى الصعوبة لكل نوع بركان */
export type VolcanoDifficulty = "easy" | "medium" | "hard"

/** مستوى التعلم (NAFS) */
export type VolcanoLevel = "remedial" | "standard" | "advanced"

/** نموذج بيانات نوع بركان واحد - متوافق مع مؤشرات نافس */
export interface VolcanoTypeData {
  id: string
  name_ar: string
  definition: string
  characteristics: string[]
  example_name: string
  example_location: string
  /** أمثلة إضافية من النوع نفسه (تُستخدم في مستوى الأمثلة الحقيقية) */
  extra_examples?: string[]
  difficulty: VolcanoDifficulty
  level: VolcanoLevel
  /** مسار الصورة من مجلد public (مثل /images/activities/انواع البراكين/بركان مركب.gif) */
  imagePath?: string
  /** وصف مميِّز يكمل السؤال «أي أنواع البراكين ...؟» في تحدي السرعة */
  speed_clue?: string
  /** خاصية واحدة لمستوى مطابقة الخصائص (مثل: تدفقات لابة سائلة) */
  matchCharacteristic?: string
}

/** بيانات لعبة أنواع البراكين (3 مستويات: مطابقة صورة/اسم/مميزات، أمثلة، تحدي زمني) */
export interface VolcanoTypesGameData {
  type: "volcano_types"
  volcanoTypes: VolcanoTypeData[]
  /** وقت كل سؤال بالثواني في المستوى الثالث (تحدي السرعة) */
  level4TimePerQuestion?: number
}

// ============================================
// واجهات لعبة الصدوع الجيولوجية (3 مراحل)
// ============================================

/** بيانات لعبة الصدوع الجيولوجية: مفهوم الصدع، محاكاة الأنواع، التمييز بالرسم */
export interface FaultsGameData {
  type: "geological_faults"
  /** سؤال المرحلة الأولى (اختياري - يُستخدم النص الافتراضي إن لم يُحدد) */
  stage1Question?: string
  stage1Options?: string[]
  stage1CorrectAnswer?: string
}

// ============================================
// واجهات لعبة مختبر الروابط الكيميائية (5 مستويات)
// ============================================

/** بيانات لعبة مختبر الروابط الكيميائية – Chemical Bond Lab */
export interface ChemicalBondLabGameData {
  type: "chemical_bond_lab"
}

/** بيانات لعبة سر العائلة الدورية – Valence Electron Patterns */
export interface ValenceElectronPatternsGameData {
  type: "valence_electron_patterns"
}

/** بيانات لعبة خريطة إلكترونات الذرة – التوزيع الإلكتروني والتمثيل النقطي */
export interface AtomElectronMapGameData {
  type: "atom_electron_map"
}

/** بيانات لعبة مختبر الصيغ الذكية – أيونات، جزيئات، مركبات */
export interface SmartFormulaLabGameData {
  type: "smart_formula_lab"
}

/** بيانات لعبة مختبر التفاعلات والطاقة – تفاعلات كيميائية، حفظ الكتلة، تغيّر الطاقة */
export interface ChemicalReactionsEnergyLabGameData {
  type: "chemical_reactions_energy_lab"
}

/** بيانات لعبة سرعة التفاعلات وطاقة التنشيط والمحفزات */
export interface ReactionRatesLabGameData {
  type: "reaction_rates_lab"
}

/** بيانات لعبة رحلة في الصفائح التكتونية – نظرية الصفائح وحركتها */
export interface PlateTectonicsJourneyGameData {
  type: "plate_tectonics_journey"
}

// ============================================
// واجهة لعبة رحلة المحقق العلمي (ترتيب خطوات المنهج العلمي)
// ============================================

/** بيانات لعبة رحلة المحقق العلمي – ترتيب خطوات المنهج العلمي بأسلوب قصصي تفاعلي */
export interface ScienceMethodJourneyGameData {
  type: "science_method_journey"
}

// ============================================
// واجهة لعبة بطاقات مهارات العالمة الصغيرة (تمييز مهارات العلم)
// ============================================

/** بيانات لعبة بطاقات مهارات العالمة الصغيرة – مطابقة مهارات العلم بأوصافها بأسلوب تفاعلي */
export interface ScienceSkillsMatchGameData {
  type: "science_skills_match"
  pairs: MatchingPair[]
}

// ============================================
// واجهة ألعاب التصنيف (لوحات متحركة + بطاقات على عدة جولات)
// ============================================

/** بيانات لعبة تصنيف – config هو مفتاح اللعبة في سجل components/games/classifier/configs */
export interface ClassifierGameData {
  type: "classifier_game"
  config: string
}

// ============================================
// واجهة موحدة لبيانات الألعاب
// ============================================

/**
 * بيانات أي لعبة (Union Type)
 */
export type GameData = 
  | MultipleChoiceGameData
  | DragDropGameData
  | OrderingGameData
  | MatchingGameData
  | ScenarioChoiceGameData
  | MapSelectionGameData
  | InteractiveCircuitGameData
  | AtomBuilderGameData
  | PeriodicFamilyGameData
  | VolcanoTypesGameData
  | FaultsGameData
  | ChemicalBondLabGameData
  | ValenceElectronPatternsGameData
  | AtomElectronMapGameData
  | SmartFormulaLabGameData
  | ChemicalReactionsEnergyLabGameData
  | ReactionRatesLabGameData
  | PlateTectonicsJourneyGameData
  | ScienceMethodJourneyGameData
  | ScienceSkillsMatchGameData
  | ClassifierGameData

// ============================================
// واجهات إضافية للبيانات المعقدة
// ============================================

/**
 * بيانات لعبة السحب والإفلات مع سيناريوهات إضافية (يُستخدم كمرجع، الخصائص موجودة في DragDropGameData)
 */
export interface DragDropWithScenarios extends DragDropGameData {}

// ============================================
// واجهات حالة اللعبة (Game State)
// ============================================

/**
 * حالة لعبة الترتيب
 */
export interface OrderingGameState {
  items: OrderingItem[]
  selectedOrder: string[]
  isComplete: boolean
}

/**
 * حالة لعبة الاختيار من متعدد
 */
export interface MultipleChoiceGameState {
  currentQuestionIndex: number
  selectedAnswers: Record<string, string>
  isComplete: boolean
}

/**
 * حالة لعبة المطابقة
 */
export interface MatchingGameState {
  pairs: MatchingPair[]
  selectedMatches: Record<string, string>
  selectedLabel: string | null
  isComplete: boolean
}

/**
 * حالة لعبة السحب والإفلات
 */
export interface DragDropGameState {
  items: DragDropItem[]
  categories: string[]
  itemCategories: Record<string, string>
  isComplete: boolean
}

/**
 * حالة لعبة اختيار السيناريو
 */
export interface ScenarioChoiceGameState {
  currentScenarioIndex: number
  scenarioAnswers: Record<string, string>
  isComplete: boolean
}

/**
 * حالة لعبة اختيار الخريطة
 */
export interface MapSelectionGameState {
  selectedRegions: Set<string>
  isComplete: boolean
}

/**
 * حالة لعبة الدائرة التفاعلية
 */
export interface InteractiveCircuitGameState {
  currentScenarioIndex: number
  circuitStates: Record<string, Record<string, boolean>> // scenarioId -> componentId -> state
  isComplete: boolean
}

/**
 * حالة لعبة بناء الذرة
 */
export interface AtomBuilderGameState {
  currentScenarioIndex: number
  electronDistributions: Record<string, { K: number; L: number; M: number; N: number }> // scenarioId -> distribution
  isComplete: boolean
}

/**
 * حالة لعبة مقارنة عناصر العائلة الواحدة
 */
export interface PeriodicFamilyGameState {
  currentElementIndex: number
  electronDistributions: Record<string, { K: number; L: number; M: number; N: number }> // elementId -> distribution
  comparisonAnswers: Record<string, string> // questionId -> answer
  isComplete: boolean
}

/**
 * حالة موحدة لأي لعبة
 */
export type GameState = 
  | OrderingGameState
  | MultipleChoiceGameState
  | MatchingGameState
  | DragDropGameState
  | ScenarioChoiceGameState
  | MapSelectionGameState
  | InteractiveCircuitGameState
  | AtomBuilderGameState
  | PeriodicFamilyGameState

// ============================================
// واجهات النتائج والملاحظات
// ============================================

/**
 * نتيجة محاولة لعبة
 */
export interface GameAttemptResult {
  gameId: string
  score: number
  maxScore: number
  percentage: number
  timeSpent: number // بالثواني
  answers: Record<string, any>
  correctAnswers: Record<string, any>
  feedback: string
  completedAt: Date
}

/**
 * ملاحظات على الإجابة
 */
export interface AnswerFeedback {
  isCorrect: boolean
  message: string
  explanation?: string
}

// ============================================
// Type Guards - للتحقق من نوع اللعبة
// ============================================

export function isMultipleChoiceGame(data: GameData): data is MultipleChoiceGameData {
  return data.type === "multiple_choice"
}

export function isDragDropGame(data: GameData): data is DragDropGameData {
  return data.type === "drag_drop"
}

export function isOrderingGame(data: GameData): data is OrderingGameData {
  return data.type === "ordering"
}

export function isMatchingGame(data: GameData): data is MatchingGameData {
  return data.type === "matching"
}

export function isScenarioChoiceGame(data: GameData): data is ScenarioChoiceGameData {
  return data.type === "scenario_choice"
}

export function isMapSelectionGame(data: GameData): data is MapSelectionGameData {
  return data.type === "map_selection"
}

export function isInteractiveCircuitGame(data: GameData): data is InteractiveCircuitGameData {
  return data.type === "interactive_circuit"
}

export function isAtomBuilderGame(data: GameData): data is AtomBuilderGameData {
  return data.type === "atom_builder"
}

export function isPeriodicFamilyGame(data: GameData): data is PeriodicFamilyGameData {
  return data.type === "periodic_family_comparison"
}

export function isVolcanoTypesGame(data: GameData): data is VolcanoTypesGameData {
  return data.type === "volcano_types"
}

export function isFaultsGame(data: GameData): data is FaultsGameData {
  return data.type === "geological_faults"
}

export function isAtomElectronMapGame(data: GameData): data is AtomElectronMapGameData {
  return data.type === "atom_electron_map"
}

export function isSmartFormulaLabGame(data: GameData): data is SmartFormulaLabGameData {
  return data.type === "smart_formula_lab"
}

export function isChemicalReactionsEnergyLabGame(data: GameData): data is ChemicalReactionsEnergyLabGameData {
  return data.type === "chemical_reactions_energy_lab"
}

export function isReactionRatesLabGame(data: GameData): data is ReactionRatesLabGameData {
  return data.type === "reaction_rates_lab"
}

export function isPlateTectonicsJourneyGame(data: GameData): data is PlateTectonicsJourneyGameData {
  return data.type === "plate_tectonics_journey"
}

export function isScienceMethodJourneyGame(data: GameData): data is ScienceMethodJourneyGameData {
  return data.type === "science_method_journey"
}

export function isScienceSkillsMatchGame(data: GameData): data is ScienceSkillsMatchGameData {
  return data.type === "science_skills_match"
}

export function isClassifierGame(data: GameData): data is ClassifierGameData {
  return data.type === "classifier_game"
}

// ============================================
// Helper Types
// ============================================

/**
 * نوع البيانات حسب نوع اللعبة
 */
export type GameDataByType<T extends GameType> = 
  T extends "multiple_choice" ? MultipleChoiceGameData :
  T extends "drag_drop" ? DragDropGameData :
  T extends "ordering" ? OrderingGameData :
  T extends "matching" ? MatchingGameData :
  T extends "scenario_choice" ? ScenarioChoiceGameData :
  T extends "map_selection" ? MapSelectionGameData :
  T extends "interactive_circuit" ? InteractiveCircuitGameData :
  T extends "atom_builder" ? AtomBuilderGameData :
  T extends "periodic_family_comparison" ? PeriodicFamilyGameData :
  T extends "volcano_types" ? VolcanoTypesGameData :
  T extends "geological_faults" ? FaultsGameData :
  T extends "chemical_bond_lab" ? ChemicalBondLabGameData :
  T extends "valence_electron_patterns" ? ValenceElectronPatternsGameData :
  T extends "atom_electron_map" ? AtomElectronMapGameData :
  T extends "smart_formula_lab" ? SmartFormulaLabGameData :
  T extends "chemical_reactions_energy_lab" ? ChemicalReactionsEnergyLabGameData :
  T extends "reaction_rates_lab" ? ReactionRatesLabGameData :
  T extends "plate_tectonics_journey" ? PlateTectonicsJourneyGameData :
  T extends "science_method_journey" ? ScienceMethodJourneyGameData :
  T extends "science_skills_match" ? ScienceSkillsMatchGameData :
  T extends "classifier_game" ? ClassifierGameData :
  never

/**
 * نوع الحالة حسب نوع اللعبة
 */
export type GameStateByType<T extends GameType> = 
  T extends "multiple_choice" ? MultipleChoiceGameState :
  T extends "drag_drop" ? DragDropGameState :
  T extends "ordering" ? OrderingGameState :
  T extends "matching" ? MatchingGameState :
  T extends "scenario_choice" ? ScenarioChoiceGameState :
  T extends "map_selection" ? MapSelectionGameState :
  T extends "interactive_circuit" ? InteractiveCircuitGameState :
  T extends "atom_builder" ? AtomBuilderGameState :
  T extends "periodic_family_comparison" ? PeriodicFamilyGameState :
  T extends "volcano_types" ? Record<string, unknown> :
  T extends "geological_faults" ? Record<string, unknown> :
  T extends "chemical_bond_lab" ? Record<string, unknown> :
  T extends "valence_electron_patterns" ? Record<string, unknown> :
  T extends "atom_electron_map" ? Record<string, unknown> :
  T extends "smart_formula_lab" ? Record<string, unknown> :
  T extends "chemical_reactions_energy_lab" ? Record<string, unknown> :
  T extends "reaction_rates_lab" ? Record<string, unknown> :
  T extends "plate_tectonics_journey" ? Record<string, unknown> :
  never
