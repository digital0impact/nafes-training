"use client"

export const dynamic = "force-dynamic"

import { useEffect, useMemo, useState } from "react"
import { ScheduleFields, initialSchedule, scheduleToPayload, scheduleSummary, type ScheduleState } from "@/components/teacher/schedule-fields"
import Link from "next/link"
import { groupGamesByDomain, type DomainId } from "@/lib/game-domains"
import { SectionHeader } from "@/components/ui/section-header"
import { PageBackground } from "@/components/layout/page-background"
import { gamesData } from "@/data/games-data"
import InteractiveCircuit from "@/components/games/InteractiveCircuit"
import LabTheme from "@/components/games/LabTheme"
import AtomBuilder from "@/components/games/AtomBuilder"
import VolcanoTypesGame from "@/components/games/VolcanoTypesGame"
import GeologicalFaultsGame from "@/components/games/GeologicalFaultsGame"
import ChemicalBondLab from "@/components/games/ChemicalBondLab"
import ValenceElectronPatterns from "@/components/games/ValenceElectronPatterns"
import AtomElectronMap from "@/components/games/AtomElectronMap"
import SmartFormulaLab from "@/components/games/SmartFormulaLab"
import ChemicalReactionsEnergyLab from "@/components/games/ChemicalReactionsEnergyLab"
import ReactionRatesLab from "@/components/games/ReactionRatesLab"
import PlateTectonicsJourney from "@/components/games/PlateTectonicsJourney"
import ScienceMethodJourney from "@/components/games/ScienceMethodJourney"
import ScienceSkillsMatch from "@/components/games/ScienceSkillsMatch"
import ClassifierGame from "@/components/games/classifier/ClassifierGame"

type EducationalGame = {
  game_id: string
  chapter: string
  title: string
  game_type: string
  learning_indicator: string
  objective: string
  level: string
  difficulty: number
  remedial: boolean
  points: number
}

type Student = {
  id: string
  studentId: string
  name: string
  classCode: string
}

export default function TeacherGamesPage() {
  const [games, setGames] = useState<EducationalGame[]>([])
  const [loading, setLoading] = useState(true)
  const [selectedGame, setSelectedGame] = useState<EducationalGame | null>(null)
  const [previewTab, setPreviewTab] = useState<"info" | "play">("info")
  const [showShareModal, setShowShareModal] = useState(false)
  const [students, setStudents] = useState<Student[]>([])
  const [selectedStudents, setSelectedStudents] = useState<Set<string>>(new Set())
  const [shareToAll, setShareToAll] = useState(false)
  const [loadingStudents, setLoadingStudents] = useState(false)
  const [sharing, setSharing] = useState(false)
  const [schedule, setSchedule] = useState<ScheduleState>(initialSchedule)
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null)
  const [linkCopiedGameId, setLinkCopiedGameId] = useState<string | null>(null)

  const [previewData, setPreviewData] = useState<any>(null)
  const [submitted, setSubmitted] = useState(false)
  const [score, setScore] = useState(0)

  // حالات اللعب
  const [orderingItems, setOrderingItems] = useState<Array<{ id: string; text: string; correctOrder: number }>>([])
  const [orderingSelected, setOrderingSelected] = useState<string[]>([])

  const [mcSelected, setMcSelected] = useState("")

  const [matchingPairs, setMatchingPairs] = useState<Array<{ id: string; label: string; target: string }>>([])
  const [matchingTargets, setMatchingTargets] = useState<string[]>([])
  const [matchingSelectedLabel, setMatchingSelectedLabel] = useState<string | null>(null)
  const [matchingMatches, setMatchingMatches] = useState<Record<string, string>>({})

  const [ddItems, setDdItems] = useState<Array<{ id: string; text: string; category: string }>>([])
  const [ddCategories, setDdCategories] = useState<string[]>([])
  const [ddPlacement, setDdPlacement] = useState<Record<string, string>>({})

  const [scenarioIndex, setScenarioIndex] = useState(0)
  const [scenarioAnswers, setScenarioAnswers] = useState<Record<string, string>>({})

  const [selectedRegions, setSelectedRegions] = useState<Set<string>>(new Set())

  // Interactive circuit state
  const [circuitScenarioIndex, setCircuitScenarioIndex] = useState(0)
  const [circuitStates, setCircuitStates] = useState<Record<string, Record<string, boolean>>>({})

  // Atom builder state
  const [atomScenarioIndex, setAtomScenarioIndex] = useState(0)
  const [electronDistributions, setElectronDistributions] = useState<Record<string, { K: number; L: number; M: number; N: number }>>({})

  useEffect(() => {
    async function loadGames() {
      try {
        const res = await fetch("/api/educational-games")
        const data = await res.json()
        setGames(data.games || [])
      } catch (e) {
        console.error("Error loading games", e)
      } finally {
        setLoading(false)
      }
    }
    loadGames()
  }, [])

  // تبويب المجال المفتوح (تُعرض ألعاب مجال واحد في كل مرة بدل التمرير في كل الألعاب)
  const [domainFilter, setDomainFilter] = useState<DomainId | null>(null)
  useEffect(() => {
    try {
      const saved = sessionStorage.getItem("teacher-games-domain")
      if (saved) setDomainFilter(saved as DomainId)
    } catch {
      /* التخزين غير متاح */
    }
  }, [])
  const [showBackToTop, setShowBackToTop] = useState(false)

  // زر العودة للأعلى عند التمرير الطويل
  useEffect(() => {
    const onScroll = () => setShowBackToTop(window.scrollY > 600)
    onScroll()
    window.addEventListener("scroll", onScroll, { passive: true })
    return () => window.removeEventListener("scroll", onScroll)
  }, [])

  const chooseDomain = (id: DomainId) => {
    setDomainFilter(id)
    try {
      sessionStorage.setItem("teacher-games-domain", id)
    } catch {
      /* التخزين غير متاح */
    }
    // إذا كانت المعلمة قد نزلت في الصفحة، نعيدها إلى بداية ألعاب التبويب الجديد
    const bar = document.getElementById("games-list")
    if (bar && bar.getBoundingClientRect().top <= 0) bar.scrollIntoView({ behavior: "smooth", block: "start" })
  }
  const grouped = useMemo(() => groupGamesByDomain(games), [games])
  const activeDomain = grouped.some((d) => d.domain.id === domainFilter) ? domainFilter : grouped[0]?.domain.id
  const visibleGroups = useMemo(() => grouped.filter((d) => d.domain.id === activeDomain), [grouped, activeDomain])

  const openPreview = (game: EducationalGame) => {
    setSelectedGame(game)
    setPreviewTab("info")
    setSubmitted(false)
    setScore(0)

    const d = (gamesData as any)[game.game_id]
    setPreviewData(d || null)

    // تهيئة
    setOrderingSelected([])
    setMcSelected("")
    setMatchingSelectedLabel(null)
    setMatchingMatches({})
    setDdPlacement({})
    setScenarioIndex(0)
    setScenarioAnswers({})
    setSelectedRegions(new Set())
    setCircuitScenarioIndex(0)
    setCircuitStates({})
    setAtomScenarioIndex(0)
    setElectronDistributions({})

    if (d?.type === "ordering") {
      setOrderingItems([...d.items].sort(() => Math.random() - 0.5))
    } else if (d?.type === "matching") {
      const shuffledPairs = [...d.pairs].sort(() => Math.random() - 0.5)
      setMatchingPairs(shuffledPairs)
      setMatchingTargets(shuffledPairs.map((p) => p.target).sort(() => Math.random() - 0.5))
    } else if (d?.type === "drag_drop") {
      setDdItems([...d.items].sort(() => Math.random() - 0.5))
      setDdCategories(d.categories || [])
    }
  }

  const handleCircuitStateChange = (scenarioId: string, componentId: string, state: boolean) => {
    setCircuitStates((prev) => ({
      ...prev,
      [scenarioId]: {
        ...prev[scenarioId],
        [componentId]: state
      }
    }))
  }

  const handleDistributionChange = (scenarioId: string, level: "K" | "L" | "M" | "N", delta: number) => {
    setElectronDistributions((prev) => {
      const current = prev[scenarioId] || { K: 0, L: 0, M: 0, N: 0 }
      const newValue = Math.max(0, current[level] + delta)
      return {
        ...prev,
        [scenarioId]: {
          ...current,
          [level]: newValue
        }
      }
    })
  }

  const closePreview = () => {
    setSelectedGame(null)
    setPreviewTab("info")
    setPreviewData(null)
    setSubmitted(false)
    setScore(0)
  }

  const openShareModal = async (game: EducationalGame) => {
    setSelectedGame(game)
    setShowShareModal(true)
    setSelectedStudents(new Set())
    setShareToAll(false)
    await fetchStudents()
  }

  // قفل تمرير الصفحة خلف النوافذ المنبثقة، وإغلاقها بزر Esc
  const modalOpen = !!selectedGame
  useEffect(() => {
    if (!modalOpen) return
    const prev = document.body.style.overflow
    document.body.style.overflow = "hidden"
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        if (showShareModal) closeShareModal()
        else closePreview()
      }
    }
    window.addEventListener("keydown", onKey)
    return () => {
      document.body.style.overflow = prev
      window.removeEventListener("keydown", onKey)
    }
  }, [modalOpen, showShareModal])

  const closeShareModal = () => {
    setShowShareModal(false)
    setSelectedGame(null)
    setSelectedStudents(new Set())
    setShareToAll(false)
    setSchedule(initialSchedule)
  }

  /** نسخ رابط اللعبة إلى الحافظة (للمشاركة كرابط) */
  const copyGameLink = async (gameId: string) => {
    const url = `${typeof window !== "undefined" ? window.location.origin : ""}/student/games/${gameId}/play`
    try {
      await navigator.clipboard.writeText(url)
      setLinkCopiedGameId(gameId)
      setMessage({ type: "success", text: "تم نسخ رابط اللعبة. يمكنك مشاركته مع الطالبات." })
      setTimeout(() => setLinkCopiedGameId(null), 2000)
    } catch {
      setMessage({ type: "error", text: "تعذر نسخ الرابط. جرّبي تحديد الرابط ونسخه يدوياً." })
    }
  }

  const fetchStudents = async () => {
    setLoadingStudents(true)
    try {
      const response = await fetch("/api/students")
      if (response.ok) {
        const data = await response.json()
        setStudents(data.students || [])
      }
    } catch (error) {
      console.error("Error fetching students:", error)
    } finally {
      setLoadingStudents(false)
    }
  }

  const toggleStudent = (studentId: string) => {
    const newSelected = new Set(selectedStudents)
    if (newSelected.has(studentId)) {
      newSelected.delete(studentId)
    } else {
      newSelected.add(studentId)
    }
    setSelectedStudents(newSelected)
  }

  const toggleSelectAll = () => {
    if (shareToAll) {
      setShareToAll(false)
      setSelectedStudents(new Set())
    } else {
      setShareToAll(true)
      setSelectedStudents(new Set(students.map((s) => s.id)))
    }
  }

  const handleShareGame = async () => {
    if (!selectedGame) return

    if (selectedStudents.size === 0 && !shareToAll) {
      setMessage({ type: "error", text: "الرجاء اختيار طالبة واحدة على الأقل أو اختيار جميع الطالبات" })
      setTimeout(() => setMessage(null), 3000)
      return
    }

    const sched = scheduleToPayload(schedule)
    if (!sched.ok) {
      setMessage({ type: "error", text: sched.error })
      setTimeout(() => setMessage(null), 4000)
      return
    }

    setSharing(true)
    try {
      const response = await fetch("/api/game-shares", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          gameId: selectedGame.game_id,
          shareToAll,
          studentIds: shareToAll ? [] : Array.from(selectedStudents),
          availableFrom: sched.availableFrom,
          availableUntil: sched.availableUntil,
        }),
      })

      if (response.ok) {
        setMessage({
          type: "success",
          text: schedule.mode === "later"
            ? `تمت جدولة اللعبة لـ ${shareToAll ? "جميع الطالبات" : selectedStudents.size + " طالبة"}، ${scheduleSummary(schedule)}`
            : `تم مشاركة اللعبة مع ${shareToAll ? "جميع الطالبات" : selectedStudents.size + " طالبة"}${schedule.until ? "، " + scheduleSummary(schedule) : ""}`,
        })
        closeShareModal()
        setTimeout(() => setMessage(null), 3000)
      } else {
        const data = await response.json().catch(() => ({}))
        const text = data.error || "حدث خطأ أثناء مشاركة اللعبة"
        const details = data.details ? ` (${data.details})` : ""
        setMessage({ type: "error", text: text + details })
        setTimeout(() => setMessage(null), 5000)
      }
    } catch (error) {
      console.error("Error sharing game:", error)
      setMessage({ type: "error", text: "حدث خطأ أثناء مشاركة اللعبة. تحققي من الاتصال وحاولي مرة أخرى." })
      setTimeout(() => setMessage(null), 3000)
    } finally {
      setSharing(false)
    }
  }

  const calcScore = () => {
    if (!previewData) return 0
    let correct = 0
    let total = 0

    switch (previewData.type) {
      case "ordering":
        total = orderingItems.length
        orderingSelected.forEach((id, idx) => {
          const it = orderingItems.find((x) => x.id === id)
          if (it && it.correctOrder === idx + 1) correct++
        })
        break
      case "multiple_choice":
        total = 1
        correct = mcSelected === previewData.correctAnswer ? 1 : 0
        break
      case "matching":
        total = matchingPairs.length
        for (const p of matchingPairs) if (matchingMatches[p.id] === p.target) correct++
        break
      case "drag_drop":
        total = ddItems.length
        for (const it of ddItems) if (ddPlacement[it.id] === it.category) correct++
        break
      case "scenario_choice":
        total = previewData.scenarios.length
        for (const s of previewData.scenarios) if (scenarioAnswers[s.id] === s.correctAnswer) correct++
        break
      case "map_selection":
        total = previewData.regions.filter((r: any) => r.isCorrect).length
        for (const r of previewData.regions) {
          if (r.isCorrect && selectedRegions.has(r.id)) correct++
          if (!r.isCorrect && selectedRegions.has(r.id)) correct = Math.max(0, correct - 0.5)
        }
        break
      case "interactive_circuit":
        total = previewData.scenarios.length
        for (const scenario of previewData.scenarios) {
          const scenarioState = circuitStates[scenario.id] || {}
          const isCorrect = Object.keys(scenario.correctState).every(
            (key) => scenarioState[key] === scenario.correctState[key]
          )
          if (isCorrect) correct++
        }
        break
      case "atom_builder":
        total = previewData.scenarios.length
        for (const scenario of previewData.scenarios) {
          const distribution = electronDistributions[scenario.id] || { K: 0, L: 0, M: 0, N: 0 }
          const isCorrect =
            distribution.K === scenario.correctDistribution.K &&
            distribution.L === scenario.correctDistribution.L &&
            distribution.M === scenario.correctDistribution.M &&
            distribution.N === scenario.correctDistribution.N
          if (isCorrect) correct++
        }
        break
    }

    return Math.round((correct / total) * 100)
  }

  const canSubmit = () => {
    if (!previewData) return false
    switch (previewData.type) {
      case "ordering":
        return orderingSelected.length === orderingItems.length
      case "multiple_choice":
        return mcSelected !== ""
      case "matching":
        return Object.keys(matchingMatches).length === matchingPairs.length
      case "drag_drop":
        return Object.keys(ddPlacement).length === ddItems.length
      case "scenario_choice":
        return Object.keys(scenarioAnswers).length === previewData.scenarios.length
      case "map_selection":
        return selectedRegions.size > 0
      case "interactive_circuit":
        return previewData.scenarios.every((scenario: any) => {
          const scenarioState = circuitStates[scenario.id] || {}
          return Object.keys(scenario.correctState).every(
            (key) => scenarioState[key] !== undefined
          )
        })
      case "atom_builder":
        return previewData.scenarios.every((scenario: any) => {
          const distribution = electronDistributions[scenario.id] || { K: 0, L: 0, M: 0, N: 0 }
          const total = distribution.K + distribution.L + distribution.M + distribution.N
          return total === scenario.totalElectrons
        })
      default:
        return false
    }
  }

  const submit = () => {
    if (!canSubmit()) return
    setSubmitted(true)
    setScore(calcScore())
  }

  const reset = () => {
    if (!selectedGame || !previewData) return
    setSubmitted(false)
    setScore(0)

    setOrderingSelected([])
    setMcSelected("")
    setMatchingSelectedLabel(null)
    setMatchingMatches({})
    setDdPlacement({})
    setScenarioIndex(0)
    setScenarioAnswers({})
    setSelectedRegions(new Set())
    setCircuitStates({})
    setElectronDistributions({})

    if (previewData.type === "ordering") setOrderingItems([...previewData.items].sort(() => Math.random() - 0.5))
    if (previewData.type === "matching") {
      const shuffledPairs = [...previewData.pairs].sort(() => Math.random() - 0.5)
      setMatchingPairs(shuffledPairs)
      setMatchingTargets(shuffledPairs.map((p) => p.target).sort(() => Math.random() - 0.5))
    }
    if (previewData.type === "drag_drop") setDdItems([...previewData.items].sort(() => Math.random() - 0.5))
  }

  if (loading) {
    return (
      <main className="relative min-h-screen overflow-hidden bg-[#faf9f7]">
        <PageBackground />
        <div className="relative z-10 space-y-6 p-4 py-8">
          <div className="card text-center py-12">
            <p className="text-slate-500">جاري تحميل الألعاب...</p>
          </div>
        </div>
      </main>
    )
  }

  return (
    <main className="relative min-h-screen overflow-x-clip bg-[#faf9f7]">
      <PageBackground />
      <div className="relative z-10 space-y-6 p-4 py-8">
        <header className="card bg-gradient-to-br from-white to-purple-50">
          <div className="flex items-start justify-between gap-4">
            <div>
              <h1 className="text-3xl font-bold text-slate-900">الألعاب التعليمية</h1>
              <p className="mt-2 text-slate-600">معاينة الألعاب وتجربتها قبل استخدامها مع الطالبات</p>
            </div>
            <Link
              href="/teacher/games/attempts"
              className="px-4 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition-colors font-medium whitespace-nowrap"
            >
              عرض محاولات الطلاب
            </Link>
          </div>
        </header>

        <SectionHeader title="قائمة الألعاب" subtitle={`${games.length} لعبة`} />

        {/* تبويبات المجالات: ثابتة أعلى الشاشة، وتعرض مجالاً واحداً في كل مرة */}
        <div
          id="games-list"
          className="sticky top-0 z-30 -mx-4 scroll-mt-0 border-b border-slate-200/70 bg-[#faf9f7]/90 px-4 py-3 backdrop-blur"
          dir="rtl"
        >
          <div
            role="tablist"
            aria-label="مجالات الألعاب"
            className="flex gap-2 overflow-x-auto pb-1 [scrollbar-width:thin] sm:flex-wrap sm:overflow-visible"
          >
          {grouped.map(({ domain, count }) => (
            <button
              key={domain.id}
              type="button"
              role="tab"
              aria-selected={activeDomain === domain.id}
              onClick={() => chooseDomain(domain.id)}
              className={`shrink-0 whitespace-nowrap rounded-full px-4 py-2 text-sm font-semibold transition ${
                activeDomain === domain.id ? `${domain.chip} text-white shadow` : "border border-slate-300 bg-white text-slate-700 hover:bg-slate-50"
              }`}
            >
              {domain.icon} {domain.title} ({count})
            </button>
          ))}
          </div>
        </div>

        <div className="space-y-8">
          {visibleGroups.map(({ domain, count, topics }) => (
            <section key={domain.id} className="space-y-3">
              <div className={`flex flex-wrap items-center justify-between gap-2 rounded-2xl border-2 px-4 py-3 ${domain.accent}`}>
                <h2 className="text-lg font-bold text-slate-900 sm:text-xl">
                  <span className="ml-2">{domain.icon}</span>
                  {domain.title}
                </h2>
                <span className="text-sm font-semibold text-slate-600">
                  {topics.length} موضوع · {count} لعبة
                </span>
              </div>

              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4">
                {topics.flatMap(({ topic, games: topicGames }) => topicGames.map((g) => ({ topic, g }))).map(({ topic, g }) => (
                  <div key={g.game_id} className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-3">
                    <div className="flex items-start gap-2">
                      <span className="text-xl leading-none" aria-hidden>🎮</span>
                      <div className="min-w-0">
                        <p className="font-bold leading-snug text-slate-900">{g.title}</p>
                        <p className="mt-1 inline-block rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-600">{topic}</p>
                        <p className="mt-1 text-xs text-slate-500">المستوى: {g.level} • النقاط: {g.points}</p>
                      </div>
                    </div>
                    <div className="mt-auto grid grid-cols-3 gap-2">
                      <button
                        onClick={() => openPreview(g)}
                        className="rounded-xl bg-purple-600 px-2 py-2 text-sm font-semibold text-white hover:bg-purple-700"
                      >
                        معاينة
                      </button>
                      <button
                        onClick={() => openShareModal(g)}
                        className="rounded-xl bg-emerald-600 px-2 py-2 text-sm font-semibold text-white hover:bg-emerald-700"
                      >
                        مشاركة
                      </button>
                      <button
                        type="button"
                        onClick={() => copyGameLink(g.game_id)}
                        className="rounded-xl border-2 border-slate-300 bg-white px-2 py-1.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                        title="نسخ رابط اللعبة لمشاركته"
                      >
                        {linkCopiedGameId === g.game_id ? "✓ نُسخ" : "نسخ الرابط"}
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          ))}
        </div>

        {selectedGame && !showShareModal && (
          <div
            className="fixed inset-0 z-50 !mt-0 flex items-stretch justify-center bg-black/80 sm:items-center sm:p-4"
            onClick={(e) => {
              if (e.target === e.currentTarget) closePreview()
            }}
            role="dialog"
            aria-modal="true"
            aria-label={`معاينة اللعبة: ${selectedGame.title}`}
          >
            <div className="flex h-[100dvh] w-full max-w-6xl flex-col overflow-hidden bg-white shadow-2xl sm:h-[94vh] sm:rounded-3xl">
              <div className="shrink-0 border-b border-slate-200 bg-gradient-to-br from-white to-purple-50 px-4 pt-3 sm:px-6">
                <div className="flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-purple-700">معاينة اللعبة</p>
                    <h2 className="truncate text-lg font-bold text-slate-900 sm:text-xl">{selectedGame.title}</h2>
                  </div>
                  <button
                    onClick={closePreview}
                    aria-label="إغلاق المعاينة"
                    className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-xl text-slate-500 hover:bg-slate-100"
                  >
                    ✕
                  </button>
                </div>
                <div className="mt-2 flex gap-2">
                  <button
                    onClick={() => setPreviewTab("info")}
                    className={`px-4 py-2 font-semibold border-b-2 ${previewTab === "info" ? "text-purple-700 border-purple-600" : "text-slate-500 border-transparent"}`}
                  >
                    معلومات اللعبة
                  </button>
                  <button
                    onClick={() => setPreviewTab("play")}
                    className={`px-4 py-2 font-semibold border-b-2 ${previewTab === "play" ? "text-purple-700 border-purple-600" : "text-slate-500 border-transparent"}`}
                  >
                    تجربة اللعب
                  </button>
                </div>
              </div>

              <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain p-3 sm:p-6">
                {previewTab === "info" ? (
                  <div className="space-y-3">
                    <div className="rounded-xl bg-blue-50 border border-blue-200 p-4">
                      <p className="text-sm font-semibold text-blue-900 mb-1">مؤشر التعلم</p>
                      <p className="text-sm text-blue-800">{selectedGame.learning_indicator}</p>
                    </div>
                    <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-4">
                      <p className="text-sm font-semibold text-emerald-900 mb-1">الهدف</p>
                      <p className="text-sm text-emerald-800">{selectedGame.objective}</p>
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <div className="rounded-xl bg-slate-50 border border-slate-200 p-4">
                        <p className="text-xs text-slate-600">المستوى</p>
                        <p className="font-bold text-slate-900">{selectedGame.level}</p>
                      </div>
                      <div className="rounded-xl bg-slate-50 border border-slate-200 p-4">
                        <p className="text-xs text-slate-600">الصعوبة</p>
                        <p className="font-bold text-slate-900">{selectedGame.difficulty}</p>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {!previewData ? (
                      <div className="rounded-xl bg-amber-50 border border-amber-200 p-4 text-center">
                        <p className="text-sm text-amber-800">بيانات اللعبة غير متاحة</p>
                      </div>
                    ) : previewData.type === "volcano_types" ? (
                      submitted ? (
                        <div className="rounded-xl border-2 border-emerald-200 p-6 text-center bg-emerald-50">
                          <p className="font-semibold text-emerald-900">انتهيت من المعاينة</p>
                          <p className="text-lg font-bold text-emerald-800 mt-2">النتيجة: {score}%</p>
                          <button
                            onClick={closePreview}
                            className="mt-4 px-6 py-2 rounded-xl bg-emerald-600 text-white font-semibold hover:bg-emerald-700"
                          >
                            إغلاق
                          </button>
                        </div>
                      ) : (
                        <LabTheme>
                          <VolcanoTypesGame
                            gameData={previewData}
                            game={{
                              game_id: selectedGame.game_id,
                              title: selectedGame.title,
                              chapter: selectedGame.chapter,
                              objective: selectedGame.objective,
                              points: selectedGame.points,
                            }}
                            onComplete={(result) => {
                              setScore(result.score)
                              setSubmitted(true)
                            }}
                          />
                        </LabTheme>
                      )
                    ) : previewData.type === "geological_faults" ? (
                      submitted ? (
                        <div className="rounded-xl border-2 border-emerald-200 p-6 text-center bg-emerald-50">
                          <p className="font-semibold text-emerald-900">انتهيت من المعاينة</p>
                          <p className="text-lg font-bold text-emerald-800 mt-2">النتيجة: {score}%</p>
                          <button
                            onClick={closePreview}
                            className="mt-4 px-6 py-2 rounded-xl bg-emerald-600 text-white font-semibold hover:bg-emerald-700"
                          >
                            إغلاق
                          </button>
                        </div>
                      ) : (
                        <LabTheme>
                          <GeologicalFaultsGame
                            gameData={previewData}
                            game={{
                              game_id: selectedGame.game_id,
                              title: selectedGame.title,
                              chapter: selectedGame.chapter,
                              objective: selectedGame.objective,
                              points: selectedGame.points,
                            }}
                            onComplete={(result) => {
                              setScore(result.score)
                              setSubmitted(true)
                            }}
                          />
                        </LabTheme>
                      )
                    ) : previewData.type === "chemical_bond_lab" ? (
                      submitted ? (
                        <div className="rounded-xl border-2 border-emerald-200 p-6 text-center bg-emerald-50">
                          <p className="font-semibold text-emerald-900">انتهيت من المعاينة</p>
                          <p className="text-lg font-bold text-emerald-800 mt-2">النتيجة: {score}%</p>
                          <button
                            onClick={closePreview}
                            className="mt-4 px-6 py-2 rounded-xl bg-emerald-600 text-white font-semibold hover:bg-emerald-700"
                          >
                            إغلاق
                          </button>
                        </div>
                      ) : (
                        <LabTheme>
                          <ChemicalBondLab
                            gameData={previewData}
                            game={{
                              game_id: selectedGame.game_id,
                              title: selectedGame.title,
                              chapter: selectedGame.chapter,
                              objective: selectedGame.objective,
                              points: selectedGame.points,
                            }}
                            onComplete={(result) => {
                              setScore(result.score)
                              setSubmitted(true)
                            }}
                          />
                        </LabTheme>
                      )
                    ) : previewData.type === "valence_electron_patterns" ? (
                      submitted ? (
                        <div className="rounded-xl border-2 border-emerald-200 p-6 text-center bg-emerald-50">
                          <p className="font-semibold text-emerald-900">انتهيت من المعاينة</p>
                          <p className="text-lg font-bold text-emerald-800 mt-2">النتيجة: {score}%</p>
                          <button
                            onClick={closePreview}
                            className="mt-4 px-6 py-2 rounded-xl bg-emerald-600 text-white font-semibold hover:bg-emerald-700"
                          >
                            إغلاق
                          </button>
                        </div>
                      ) : (
                        <LabTheme>
                          <ValenceElectronPatterns
                            gameData={previewData}
                            game={{
                              game_id: selectedGame.game_id,
                              title: selectedGame.title,
                              chapter: selectedGame.chapter,
                              objective: selectedGame.objective,
                              points: selectedGame.points,
                            }}
                            onComplete={(result) => {
                              setScore(result.score)
                              setSubmitted(true)
                            }}
                          />
                        </LabTheme>
                      )
                    ) : previewData.type === "atom_electron_map" ? (
                      submitted ? (
                        <div className="rounded-xl border-2 border-emerald-200 p-6 text-center bg-emerald-50">
                          <p className="font-semibold text-emerald-900">انتهيت من المعاينة</p>
                          <p className="text-lg font-bold text-emerald-800 mt-2">النتيجة: {score}%</p>
                          <button
                            onClick={closePreview}
                            className="mt-4 px-6 py-2 rounded-xl bg-emerald-600 text-white font-semibold hover:bg-emerald-700"
                          >
                            إغلاق
                          </button>
                        </div>
                      ) : (
                        <LabTheme>
                          <AtomElectronMap
                            gameData={previewData}
                            game={{
                              game_id: selectedGame.game_id,
                              title: selectedGame.title,
                              chapter: selectedGame.chapter,
                              objective: selectedGame.objective,
                              points: selectedGame.points,
                            }}
                            onComplete={(result) => {
                              setScore(result.score)
                              setSubmitted(true)
                            }}
                          />
                        </LabTheme>
                      )
                    ) : previewData.type === "smart_formula_lab" ? (
                      submitted ? (
                        <div className="rounded-xl border-2 border-emerald-200 p-6 text-center bg-emerald-50">
                          <p className="font-semibold text-emerald-900">انتهيت من المعاينة</p>
                          <p className="text-lg font-bold text-emerald-800 mt-2">النتيجة: {score}%</p>
                          <button
                            onClick={closePreview}
                            className="mt-4 px-6 py-2 rounded-xl bg-emerald-600 text-white font-semibold hover:bg-emerald-700"
                          >
                            إغلاق
                          </button>
                        </div>
                      ) : (
                        <LabTheme>
                          <SmartFormulaLab
                            gameData={previewData}
                            game={{
                              game_id: selectedGame.game_id,
                              title: selectedGame.title,
                              chapter: selectedGame.chapter,
                              objective: selectedGame.objective,
                              points: selectedGame.points,
                            }}
                            onComplete={(result) => {
                              setScore(result.score)
                              setSubmitted(true)
                            }}
                          />
                        </LabTheme>
                      )
                    ) : previewData.type === "chemical_reactions_energy_lab" ? (
                      submitted ? (
                        <div className="rounded-xl border-2 border-emerald-200 p-6 text-center bg-emerald-50">
                          <p className="font-semibold text-emerald-900">انتهيت من المعاينة</p>
                          <p className="text-lg font-bold text-emerald-800 mt-2">النتيجة: {score}%</p>
                          <button
                            onClick={closePreview}
                            className="mt-4 px-6 py-2 rounded-xl bg-emerald-600 text-white font-semibold hover:bg-emerald-700"
                          >
                            إغلاق
                          </button>
                        </div>
                      ) : (
                        <LabTheme>
                          <ChemicalReactionsEnergyLab
                            gameData={previewData}
                            game={{
                              game_id: selectedGame.game_id,
                              title: selectedGame.title,
                              chapter: selectedGame.chapter,
                              objective: selectedGame.objective,
                              points: selectedGame.points,
                            }}
                            onComplete={(result) => {
                              setScore(result.score)
                              setSubmitted(true)
                            }}
                          />
                        </LabTheme>
                      )
                    ) : previewData.type === "reaction_rates_lab" ? (
                      submitted ? (
                        <div className="rounded-xl border-2 border-emerald-200 p-6 text-center bg-emerald-50">
                          <p className="font-semibold text-emerald-900">انتهيت من المعاينة</p>
                          <p className="text-lg font-bold text-emerald-800 mt-2">النتيجة: {score}%</p>
                          <button
                            onClick={closePreview}
                            className="mt-4 px-6 py-2 rounded-xl bg-emerald-600 text-white font-semibold hover:bg-emerald-700"
                          >
                            إغلاق
                          </button>
                        </div>
                      ) : (
                        <LabTheme>
                          <ReactionRatesLab
                            gameData={previewData}
                            game={{
                              game_id: selectedGame.game_id,
                              title: selectedGame.title,
                              chapter: selectedGame.chapter,
                              objective: selectedGame.objective,
                              points: selectedGame.points,
                            }}
                            onComplete={(result) => {
                              setScore(result.score)
                              setSubmitted(true)
                            }}
                          />
                        </LabTheme>
                      )
                    ) : previewData.type === "plate_tectonics_journey" ? (
                      submitted ? (
                        <div className="rounded-xl border-2 border-emerald-200 p-6 text-center bg-emerald-50">
                          <p className="font-semibold text-emerald-900">انتهيت من المعاينة</p>
                          <p className="text-lg font-bold text-emerald-800 mt-2">النتيجة: {score}%</p>
                          <button
                            onClick={closePreview}
                            className="mt-4 px-6 py-2 rounded-xl bg-emerald-600 text-white font-semibold hover:bg-emerald-700"
                          >
                            إغلاق
                          </button>
                        </div>
                      ) : (
                        <LabTheme>
                          <PlateTectonicsJourney
                            gameData={previewData}
                            game={{
                              game_id: selectedGame.game_id,
                              title: selectedGame.title,
                              chapter: selectedGame.chapter,
                              objective: selectedGame.objective,
                              points: selectedGame.points,
                            }}
                            onComplete={(result) => {
                              setScore(result.score)
                              setSubmitted(true)
                            }}
                          />
                        </LabTheme>
                      )
                    ) : previewData.type === "classifier_game" ? (
                      submitted ? (
                        <div className="rounded-xl border-2 border-emerald-200 p-6 text-center bg-emerald-50">
                          <p className="font-semibold text-emerald-900">انتهيت من المعاينة</p>
                          <p className="text-lg font-bold text-emerald-800 mt-2">النتيجة: {score}%</p>
                          <button
                            onClick={closePreview}
                            className="mt-4 px-6 py-2 rounded-xl bg-emerald-600 text-white font-semibold hover:bg-emerald-700"
                          >
                            إغلاق
                          </button>
                        </div>
                      ) : (
                        <ClassifierGame
                          gameData={previewData}
                          game={{
                            game_id: selectedGame.game_id,
                            title: selectedGame.title,
                            chapter: selectedGame.chapter,
                            objective: selectedGame.objective,
                            points: selectedGame.points,
                          }}
                          onComplete={(result) => {
                            setScore(result.score)
                            setSubmitted(true)
                          }}
                        />
                      )
                    ) : previewData.type === "science_method_journey" ? (
                      submitted ? (
                        <div className="rounded-xl border-2 border-emerald-200 p-6 text-center bg-emerald-50">
                          <p className="font-semibold text-emerald-900">انتهيت من المعاينة</p>
                          <p className="text-lg font-bold text-emerald-800 mt-2">النتيجة: {score}%</p>
                          <button
                            onClick={closePreview}
                            className="mt-4 px-6 py-2 rounded-xl bg-emerald-600 text-white font-semibold hover:bg-emerald-700"
                          >
                            إغلاق
                          </button>
                        </div>
                      ) : (
                        <LabTheme>
                          <ScienceMethodJourney
                            gameData={previewData}
                            game={{
                              game_id: selectedGame.game_id,
                              title: selectedGame.title,
                              chapter: selectedGame.chapter,
                              objective: selectedGame.objective,
                              points: selectedGame.points,
                            }}
                            onComplete={(result) => {
                              setScore(result.score)
                              setSubmitted(true)
                            }}
                          />
                        </LabTheme>
                      )
                    ) : previewData.type === "science_skills_match" ? (
                      submitted ? (
                        <div className="rounded-xl border-2 border-emerald-200 p-6 text-center bg-emerald-50">
                          <p className="font-semibold text-emerald-900">انتهيت من المعاينة</p>
                          <p className="text-lg font-bold text-emerald-800 mt-2">النتيجة: {score}%</p>
                          <button
                            onClick={closePreview}
                            className="mt-4 px-6 py-2 rounded-xl bg-emerald-600 text-white font-semibold hover:bg-emerald-700"
                          >
                            إغلاق
                          </button>
                        </div>
                      ) : (
                        <LabTheme>
                          <ScienceSkillsMatch
                            gameData={previewData}
                            game={{
                              game_id: selectedGame.game_id,
                              title: selectedGame.title,
                              chapter: selectedGame.chapter,
                              objective: selectedGame.objective,
                              points: selectedGame.points,
                            }}
                            onComplete={(result) => {
                              setScore(result.score)
                              setSubmitted(true)
                            }}
                          />
                        </LabTheme>
                      )
                    ) : (
                      <>
                        {previewData.type === "ordering" && (
                          <div className="rounded-xl border-2 border-purple-200 p-4">
                            <p className="font-semibold mb-3">رتبي العناصر بالترتيب الصحيح</p>
                            {orderingSelected.length > 0 && (
                              <div className="rounded-lg bg-purple-50 border border-purple-200 p-3 mb-4">
                                {orderingSelected.map((id, idx) => {
                                  const it = orderingItems.find((x) => x.id === id)
                                  const ok = submitted ? it?.correctOrder === idx + 1 : null
                                  return (
                                    <div key={id} className={`flex items-center gap-2 p-2 rounded border ${submitted ? (ok ? "bg-emerald-100 border-emerald-300" : "bg-rose-100 border-rose-300") : "bg-white border-purple-200"}`}>
                                      <span className="w-7 h-7 rounded-full bg-purple-600 text-white flex items-center justify-center text-sm font-bold">{idx + 1}</span>
                                      <span className="font-semibold">{it?.text}</span>
                                      {submitted && <span className="mr-auto">{ok ? "✓" : "✗"}</span>}
                                    </div>
                                  )
                                })}
                              </div>
                            )}
                            <div className="grid gap-2 md:grid-cols-2">
                              {orderingItems.filter((x) => !orderingSelected.includes(x.id)).map((it) => (
                                <button
                                  key={it.id}
                                  disabled={submitted}
                                  onClick={() => setOrderingSelected([...orderingSelected, it.id])}
                                  className="p-3 rounded-lg border-2 border-slate-200 hover:border-purple-300 text-right disabled:opacity-50"
                                >
                                  {it.text}
                                </button>
                              ))}
                            </div>
                          </div>
                        )}

                        {previewData.type === "multiple_choice" && (
                          <div className="rounded-xl border-2 border-purple-200 p-4">
                            <p className="font-semibold mb-3">{previewData.question}</p>
                            <div className="space-y-2">
                              {previewData.options.map((opt: string, i: number) => {
                                const isSel = mcSelected === opt
                                const isOk = submitted && opt === previewData.correctAnswer
                                const isBad = submitted && isSel && opt !== previewData.correctAnswer
                                return (
                                  <button
                                    key={i}
                                    disabled={submitted}
                                    onClick={() => setMcSelected(opt)}
                                    className={`w-full p-3 rounded-lg border-2 text-right ${isBad ? "bg-rose-100 border-rose-300" : isOk ? "bg-emerald-100 border-emerald-300" : isSel ? "bg-purple-100 border-purple-300" : "bg-white border-slate-200 hover:border-purple-300"} disabled:opacity-50`}
                                  >
                                    {opt} {submitted ? (isOk ? "✓" : isBad ? "✗" : "") : ""}
                                  </button>
                                )
                              })}
                            </div>
                          </div>
                        )}

                        {previewData.type === "matching" && (
                          <div className="rounded-xl border-2 border-purple-200 p-4">
                            <p className="font-semibold mb-3">مطابقة</p>
                            <div className="grid md:grid-cols-2 gap-4">
                              <div className="space-y-2">
                                {matchingPairs.map((p) => {
                                  const sel = matchingSelectedLabel === p.id
                                  const matched = matchingMatches[p.id]
                                  const ok = submitted && matched === p.target
                                  const bad = submitted && matched && matched !== p.target
                                  return (
                                    <button
                                      key={p.id}
                                      disabled={submitted || !!matched}
                                      onClick={() => setMatchingSelectedLabel(sel ? null : p.id)}
                                      className={`w-full p-3 rounded-lg border-2 text-right ${sel ? "bg-purple-200 border-purple-400" : ok ? "bg-emerald-100 border-emerald-300" : bad ? "bg-rose-100 border-rose-300" : "bg-white border-slate-200 hover:border-purple-300"} disabled:opacity-50`}
                                    >
                                      {p.label} {submitted && matched ? (ok ? "✓" : "✗") : ""}
                                    </button>
                                  )
                                })}
                              </div>
                              <div className="space-y-2">
                                {matchingTargets.map((target) => (
                                  <button
                                    key={target}
                                    disabled={submitted || !matchingSelectedLabel || Object.values(matchingMatches).includes(target)}
                                    onClick={() => {
                                      if (!matchingSelectedLabel) return
                                      setMatchingMatches({ ...matchingMatches, [matchingSelectedLabel]: target })
                                      setMatchingSelectedLabel(null)
                                    }}
                                    className="w-full p-3 rounded-lg border-2 text-right bg-slate-50 border-slate-200 disabled:opacity-50"
                                  >
                                    {target}
                                  </button>
                                ))}
                              </div>
                            </div>
                          </div>
                        )}

                        {previewData.type === "drag_drop" && (
                          <div className="rounded-xl border-2 border-purple-200 p-4">
                            <p className="font-semibold mb-3">تصنيف</p>
                            <div className="grid md:grid-cols-3 gap-3 mb-4">
                              {ddCategories.map((c) => (
                                <div key={c} className="rounded-lg bg-purple-50 border border-purple-200 p-3 min-h-[160px]">
                                  <p className="font-semibold text-purple-900 mb-2">{c}</p>
                                  <div className="space-y-2">
                                    {ddItems.filter((it) => ddPlacement[it.id] === c).map((it) => {
                                      const ok = submitted && it.category === c
                                      const bad = submitted && it.category !== c
                                      return (
                                        <div key={it.id} className={`p-2 rounded border ${submitted ? (ok ? "bg-emerald-100 border-emerald-300" : bad ? "bg-rose-100 border-rose-300" : "bg-white border-purple-200") : "bg-white border-purple-200"}`}>
                                          {it.text} {submitted ? (ok ? "✓" : "✗") : ""}
                                        </div>
                                      )
                                    })}
                                  </div>
                                </div>
                              ))}
                            </div>
                            <div className="grid md:grid-cols-3 gap-2">
                              {ddItems.filter((it) => !ddPlacement[it.id]).map((it) => (
                                <button
                                  key={it.id}
                                  disabled={submitted}
                                  onClick={() => {
                                    const currentIndex = ddCategories.indexOf(ddPlacement[it.id] || "")
                                    const nextIndex = (currentIndex + 1) % ddCategories.length
                                    setDdPlacement({ ...ddPlacement, [it.id]: ddCategories[nextIndex] })
                                  }}
                                  className="p-3 rounded-lg border-2 border-slate-200 hover:border-purple-300 text-right disabled:opacity-50"
                                >
                                  {it.text}
                                </button>
                              ))}
                            </div>
                          </div>
                        )}

                        {previewData.type === "scenario_choice" && (
                          <div className="rounded-xl border-2 border-purple-200 p-4">
                            <div className="flex items-center justify-between mb-3">
                              <p className="font-semibold">السيناريو {scenarioIndex + 1} من {previewData.scenarios.length}</p>
                              <div className="flex gap-2">
                                <button
                                  onClick={() => setScenarioIndex(Math.max(0, scenarioIndex - 1))}
                                  disabled={scenarioIndex === 0}
                                  className="px-3 py-1 rounded-lg border border-slate-300 disabled:opacity-50"
                                >
                                  السابق
                                </button>
                                <button
                                  onClick={() => setScenarioIndex(Math.min(previewData.scenarios.length - 1, scenarioIndex + 1))}
                                  disabled={scenarioIndex === previewData.scenarios.length - 1}
                                  className="px-3 py-1 rounded-lg border border-slate-300 disabled:opacity-50"
                                >
                                  التالي
                                </button>
                              </div>
                            </div>
                            <div className="rounded-lg bg-blue-50 border border-blue-200 p-3 mb-3">
                              {previewData.scenarios[scenarioIndex].scenario}
                            </div>
                            <div className="space-y-2">
                              {previewData.scenarios[scenarioIndex].choices.map((c: string, i: number) => {
                                const sid = previewData.scenarios[scenarioIndex].id
                                const isSel = scenarioAnswers[sid] === c
                                const isOk = submitted && c === previewData.scenarios[scenarioIndex].correctAnswer
                                const isBad = submitted && isSel && c !== previewData.scenarios[scenarioIndex].correctAnswer
                                return (
                                  <button
                                    key={i}
                                    disabled={submitted}
                                    onClick={() => setScenarioAnswers({ ...scenarioAnswers, [sid]: c })}
                                    className={`w-full p-3 rounded-lg border-2 text-right ${isBad ? "bg-rose-100 border-rose-300" : isOk ? "bg-emerald-100 border-emerald-300" : isSel ? "bg-purple-100 border-purple-300" : "bg-white border-slate-200 hover:border-purple-300"} disabled:opacity-50`}
                                  >
                                    {c} {submitted ? (isOk ? "✓" : isBad ? "✗" : "") : ""}
                                  </button>
                                )
                              })}
                            </div>
                          </div>
                        )}

                        {previewData.type === "map_selection" && (
                          <div className="rounded-xl border-2 border-purple-200 p-4">
                            <p className="font-semibold mb-3">{previewData.question}</p>
                            <div className="relative w-full h-80 bg-gradient-to-br from-blue-100 to-green-100 rounded-lg">
                              {previewData.regions.map((r: any) => {
                                const isSel = selectedRegions.has(r.id)
                                const isOk = submitted && r.isCorrect
                                return (
                                  <button
                                    key={r.id}
                                    disabled={submitted}
                                    onClick={() => {
                                      const next = new Set(selectedRegions)
                                      next.has(r.id) ? next.delete(r.id) : next.add(r.id)
                                      setSelectedRegions(next)
                                    }}
                                    className={`absolute rounded-lg border-2 ${isSel ? (isOk ? "bg-emerald-300 border-emerald-600" : "bg-rose-300 border-rose-600") : "bg-white/50 border-slate-400 hover:border-purple-500"} disabled:opacity-50`}
                                    style={{ left: `${r.x}%`, top: `${r.y}%`, width: `${r.width}%`, height: `${r.height}%` }}
                                  >
                                    <span className="text-xs font-semibold">{r.name}</span>
                                  </button>
                                )
                              })}
                            </div>
                          </div>
                        )}

                        {previewData.type === "interactive_circuit" && (
                          <div className="rounded-xl border-2 border-purple-200 p-4">
                            <LabTheme>
                              <InteractiveCircuit
                                gameData={previewData}
                                currentScenarioIndex={circuitScenarioIndex}
                                circuitStates={circuitStates}
                                onStateChange={handleCircuitStateChange}
                                isSubmitted={submitted}
                                showFeedback={submitted}
                              />
                            </LabTheme>
                            
                            {previewData.scenarios.length > 1 && (
                              <div className="mt-4 flex items-center justify-between">
                                <button
                                  onClick={() => setCircuitScenarioIndex(Math.max(0, circuitScenarioIndex - 1))}
                                  disabled={circuitScenarioIndex === 0 || submitted}
                                  className="px-4 py-2 rounded-lg bg-slate-100 text-slate-700 font-semibold hover:bg-slate-200 disabled:opacity-50"
                                >
                                  السابق
                                </button>
                                <span className="text-sm text-slate-600">
                                  السيناريو {circuitScenarioIndex + 1} من {previewData.scenarios.length}
                                </span>
                                <button
                                  onClick={() => setCircuitScenarioIndex(Math.min(previewData.scenarios.length - 1, circuitScenarioIndex + 1))}
                                  disabled={circuitScenarioIndex === previewData.scenarios.length - 1 || submitted}
                                  className="px-4 py-2 rounded-lg bg-slate-100 text-slate-700 font-semibold hover:bg-slate-200 disabled:opacity-50"
                                >
                                  التالي
                                </button>
                              </div>
                            )}
                          </div>
                        )}

                        {previewData.type === "atom_builder" && (
                          <div className="rounded-xl border-2 border-purple-200 p-4">
                            <LabTheme>
                              <AtomBuilder
                                gameData={previewData}
                                currentScenarioIndex={atomScenarioIndex}
                                electronDistributions={electronDistributions}
                                onDistributionChange={handleDistributionChange}
                                isSubmitted={submitted}
                                showFeedback={submitted}
                              />
                            </LabTheme>
                            
                            {previewData.scenarios.length > 1 && (
                              <div className="mt-4 flex items-center justify-between">
                                <button
                                  onClick={() => setAtomScenarioIndex(Math.max(0, atomScenarioIndex - 1))}
                                  disabled={atomScenarioIndex === 0 || submitted}
                                  className="px-4 py-2 rounded-lg bg-slate-100 text-slate-700 font-semibold hover:bg-slate-200 disabled:opacity-50"
                                >
                                  السابق
                                </button>
                                <span className="text-sm text-slate-600">
                                  السيناريو {atomScenarioIndex + 1} من {previewData.scenarios.length}
                                </span>
                                <button
                                  onClick={() => setAtomScenarioIndex(Math.min(previewData.scenarios.length - 1, atomScenarioIndex + 1))}
                                  disabled={atomScenarioIndex === previewData.scenarios.length - 1 || submitted}
                                  className="px-4 py-2 rounded-lg bg-slate-100 text-slate-700 font-semibold hover:bg-slate-200 disabled:opacity-50"
                                >
                                  التالي
                                </button>
                              </div>
                            )}
                          </div>
                        )}

                        {submitted && (
                          <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-4 text-center">
                            <p className="text-2xl font-bold text-emerald-700">النتيجة: {score}%</p>
                          </div>
                        )}

                        <div className="flex gap-3">
                          <button
                            onClick={submit}
                            disabled={submitted || !canSubmit()}
                            className="flex-1 rounded-2xl bg-purple-600 py-3 font-semibold text-white hover:bg-purple-700 disabled:opacity-50"
                          >
                            {submitted ? "تم الإرسال" : "تأكيد الإجابة"}
                          </button>
                          <button
                            onClick={reset}
                            className="px-6 rounded-2xl border border-slate-300 bg-white py-3 font-semibold text-slate-700 hover:bg-slate-50"
                          >
                            إعادة تعيين
                          </button>
                        </div>
                      </>
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {showBackToTop && !selectedGame && (
          <button
            type="button"
            onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
            className="fixed bottom-5 left-5 z-40 !mt-0 flex h-12 w-12 items-center justify-center rounded-full bg-purple-600 text-xl text-white shadow-lg hover:bg-purple-700"
            aria-label="العودة إلى أعلى الصفحة"
          >
            ↑
          </button>
        )}

        {/* Share Modal */}
        {showShareModal && selectedGame && (
          <div
            className="fixed inset-0 z-50 !mt-0 flex items-stretch justify-center bg-black/80 sm:items-center sm:p-4"
            onClick={(e) => {
              if (e.target === e.currentTarget) closeShareModal()
            }}
            role="dialog"
            aria-modal="true"
          >
            <div className="flex h-[100dvh] w-full max-w-2xl flex-col overflow-hidden bg-white shadow-2xl sm:h-auto sm:max-h-[92vh] sm:rounded-3xl">
              <div className="shrink-0 border-b border-slate-200 bg-gradient-to-br from-white to-emerald-50 p-4 sm:p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <h2 className="text-2xl font-bold text-slate-900">مشاركة اللعبة</h2>
                    <p className="mt-1 text-slate-600">{selectedGame.title}</p>
                  </div>
                  <button
                    onClick={closeShareModal}
                    className="rounded-full p-2 text-slate-400 hover:bg-slate-100"
                  >
                    ✕
                  </button>
                </div>
              </div>

              <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain p-4 sm:p-6 space-y-6">
                {message && (
                  <div
                    className={`rounded-lg p-4 ${
                      message.type === "success"
                        ? "bg-emerald-50 text-emerald-800 border border-emerald-200"
                        : "bg-rose-50 text-rose-800 border border-rose-200"
                    }`}
                  >
                    {message.text}
                  </div>
                )}

                {/* مشاركة كرابط */}
                <div className="rounded-xl border-2 border-slate-200 bg-slate-50 p-4">
                  <p className="font-semibold text-slate-900 mb-2">مشاركة اللعبة كرابط</p>
                  <p className="text-sm text-slate-600 mb-3">انسخي الرابط وشاركيه مع الطالبات (واتساب، Teams، إلخ).</p>
                  <button
                    type="button"
                    onClick={() => selectedGame && copyGameLink(selectedGame.game_id)}
                    className="w-full rounded-xl border-2 border-slate-300 bg-white py-2.5 font-semibold text-slate-700 hover:bg-slate-100"
                  >
                    {selectedGame && linkCopiedGameId === selectedGame.game_id ? "✓ تم نسخ الرابط" : "نسخ رابط اللعبة"}
                  </button>
                </div>

                {/* Share Options */}
                <div className="space-y-4">
                  <div className="rounded-xl border-2 border-emerald-200 p-4">
                    <label className="flex items-center gap-3 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={shareToAll}
                        onChange={toggleSelectAll}
                        className="w-5 h-5 text-emerald-600 rounded"
                      />
                      <div>
                        <p className="font-semibold text-slate-900">مشاركة مع جميع الطالبات</p>
                        <p className="text-sm text-slate-600">ستكون اللعبة متاحة لجميع الطالبات في جميع الفصول</p>
                      </div>
                    </label>
                  </div>

                  {!shareToAll && (
                    <div className="rounded-xl border-2 border-slate-200 p-4">
                      <p className="font-semibold text-slate-900 mb-3">أو اختر طالبات محددين:</p>
                      {loadingStudents ? (
                        <div className="text-center py-8">
                          <p className="text-slate-500">جاري تحميل قائمة الطالبات...</p>
                        </div>
                      ) : students.length === 0 ? (
                        <div className="text-center py-8">
                          <p className="text-slate-500">لا توجد طالبات مسجلات</p>
                        </div>
                      ) : (
                        <div className="max-h-96 overflow-y-auto space-y-2">
                          {students.map((student) => (
                            <label
                              key={student.id}
                              className="flex items-center gap-3 p-3 rounded-lg border border-slate-200 hover:bg-slate-50 cursor-pointer"
                            >
                              <input
                                type="checkbox"
                                checked={selectedStudents.has(student.id)}
                                onChange={() => toggleStudent(student.id)}
                                className="w-4 h-4 text-emerald-600 rounded"
                              />
                              <div className="flex-1">
                                <p className="font-medium text-slate-900">{student.name}</p>
                                <p className="text-sm text-slate-600">
                                  {student.studentId} • {student.classCode}
                                </p>
                              </div>
                            </label>
                          ))}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </div>

              <div className="px-6 pb-6">
                <ScheduleFields value={schedule} onChange={setSchedule} itemLabel="اللعبة" />
              </div>

              <div className="border-t border-slate-200 p-6 bg-slate-50 flex gap-3">
                <button
                  onClick={closeShareModal}
                  className="flex-1 px-4 py-2 rounded-lg border border-slate-300 text-slate-700 hover:bg-white"
                >
                  إلغاء
                </button>
                <button
                  onClick={handleShareGame}
                  disabled={sharing || (selectedStudents.size === 0 && !shareToAll)}
                  className="flex-1 px-4 py-2 rounded-lg bg-emerald-600 text-white hover:bg-emerald-700 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {sharing ? "جاري المشاركة..." : schedule.mode === "later" ? "جدولة اللعبة" : "مشاركة اللعبة"}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </main>
  )
}

