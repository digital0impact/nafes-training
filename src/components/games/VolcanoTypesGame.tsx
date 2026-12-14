"use client"

/**
 * لعبة بركانك الصحيح - أنواع البراكين (3 مستويات)
 * المستوى 1: تعرّفي على البركان من صورته، ثم ضعي اسمه ومميزاته في صفه.
 * المستوى 2: أمثلة حقيقية؛ صنّفي كل بركان مشهور تحت نوعه (بطاقات الأنواع مصوّرة).
 * المستوى 3: تحدي السرعة؛ أسئلة مختلطة بالصور والمميزات بزمن محدد لكل سؤال.
 *
 * الدرجة: المحاولة الأولى فقط تُحتسب في كل مستوى، ويمكن للطالبة تصحيح أخطائها بعد ذلك للتعلم.
 */
import { useCallback, useEffect, useMemo, useRef, useState } from "react"
import type { VolcanoTypeData, VolcanoTypesGameData } from "@/types/games"

type EducationalGameMeta = {
  game_id: string
  title: string
  chapter: string
  objective: string
  points: number
}

type VolcanoTypesGameProps = {
  gameData: VolcanoTypesGameData
  game: EducationalGameMeta
  onComplete: (result: { score: number; answers: Record<string, unknown>; timeSpent: number }) => void
}

type Example = { name: string; typeId: string }
type SpeedQuestion = {
  id: string
  kind: "image" | "feature" | "example"
  typeId: string
  prompt: string
  imagePath?: string
  options: string[] // معرّفات الأنواع
}

const LEVELS = [
  { n: 1, label: "تعرّفي على البركان" },
  { n: 2, label: "أمثلة حقيقية" },
  { n: 3, label: "تحدي السرعة" },
] as const

/** خلط عادل (Fisher–Yates) */
function shuffle<T>(arr: T[]): T[] {
  const a = [...arr]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

/** إطار أبيض ثابت للصورة حتى تظهر بوضوح داخل الثيم الداكن */
function VolcanoImage({ type, className = "" }: { type: VolcanoTypeData; className?: string }) {
  return (
    <div
      className={`overflow-hidden rounded-xl flex items-center justify-center ${className}`}
      style={{ background: "#ffffff" }}
    >
      {type.imagePath ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={encodeURI(type.imagePath)}
          alt="صورة نوع من أنواع البراكين"
          className="h-full w-full object-contain"
          loading="lazy"
          decoding="async"
        />
      ) : (
        <span className="text-4xl" aria-hidden>
          🌋
        </span>
      )}
    </div>
  )
}

/** بناء جولة جديدة (تُستدعى بعد التحميل في المتصفح فقط لتجنب اختلاف الخادم والمتصفح) */
function buildRound(types: VolcanoTypeData[]) {
  const level1RowOrder = shuffle(types.map((t) => t.id))
  const level1NamePool = shuffle(types.map((t) => t.id))
  const level1FeaturePool = shuffle(types.map((t) => t.id))

  const examples: Example[] = shuffle(
    types.flatMap((t) => [t.example_name, ...(t.extra_examples ?? [])].map((name) => ({ name, typeId: t.id })))
  )

  const ids = types.map((t) => t.id)
  const imageQs: SpeedQuestion[] = types.map((t) => ({
    id: `img_${t.id}`,
    kind: "image",
    typeId: t.id,
    prompt: "ما نوع البركان في الصورة؟",
    imagePath: t.imagePath,
    options: shuffle(ids),
  }))
  // وصف مميِّز لم يظهر في المستوى الأول لقياس التمييز لا الحفظ
  const featureQs: SpeedQuestion[] = types.map((t) => ({
    id: `feat_${t.id}`,
    kind: "feature",
    typeId: t.id,
    prompt: `أي أنواع البراكين ${t.speed_clue ?? `يتميز بأنه: «${t.characteristics[2] ?? t.characteristics[0]}»`}؟`,
    options: shuffle(ids),
  }))
  const speed = shuffle([...imageQs, ...featureQs])

  return { level1RowOrder, level1NamePool, level1FeaturePool, examples, speed }
}

export default function VolcanoTypesGame({ gameData, onComplete }: VolcanoTypesGameProps) {
  const types = gameData.volcanoTypes
  const timePerQuestion = gameData.level4TimePerQuestion ?? 12
  const typeById = useMemo(() => Object.fromEntries(types.map((t) => [t.id, t])), [types])

  const [round, setRound] = useState<ReturnType<typeof buildRound> | null>(null)
  useEffect(() => {
    setRound(buildRound(types))
  }, [types])

  const startTime = useRef<number>(Date.now())
  const [level, setLevel] = useState(1)
  const [accuracyPerType, setAccuracyPerType] = useState<Record<string, { correct: number; total: number }>>({})
  const track = useCallback((typeId: string, correct: boolean) => {
    setAccuracyPerType((prev) => {
      const cur = prev[typeId] ?? { correct: 0, total: 0 }
      return { ...prev, [typeId]: { correct: cur.correct + (correct ? 1 : 0), total: cur.total + 1 } }
    })
  }, [])

  // ---------------- المستوى 1 ----------------
  const [names, setNames] = useState<(string | null)[]>(() => types.map(() => null))
  const [features, setFeatures] = useState<(string | null)[]>(() => types.map(() => null))
  const [selected, setSelected] = useState<{ kind: "name" | "feature"; typeId: string } | null>(null)
  const [l1Checked, setL1Checked] = useState(false)
  const [l1FirstScore, setL1FirstScore] = useState<number | null>(null)

  const placeInRow = (kind: "name" | "feature", row: number) => {
    const list = kind === "name" ? names : features
    const setList = kind === "name" ? setNames : setFeatures
    const current = list[row]
    // نقر خانة ممتلئة بدون تحديد: إعادة البطاقة إلى المجموعة
    if (!selected) {
      if (current) {
        setList((prev) => prev.map((v, i) => (i === row ? null : v)))
        setL1Checked(false)
      }
      return
    }
    if (selected.kind !== kind) return
    setList((prev) => prev.map((v, i) => (i === row ? selected.typeId : v)))
    setSelected(null)
    setL1Checked(false)
  }

  const l1Complete = names.every(Boolean) && features.every(Boolean)
  const rowCorrect = (row: number) => {
    if (!round) return false
    const id = round.level1RowOrder[row]
    return names[row] === id && features[row] === id
  }
  const l1AllCorrect = !!round && round.level1RowOrder.every((_, r) => rowCorrect(r))

  const checkLevel1 = () => {
    if (!round) return
    setL1Checked(true)
    if (l1FirstScore === null) {
      const correct = round.level1RowOrder.filter((_, r) => rowCorrect(r)).length
      setL1FirstScore(correct)
      round.level1RowOrder.forEach((id, r) => track(id, rowCorrect(r)))
    }
  }

  // ---------------- المستوى 2 ----------------
  const [placed, setPlaced] = useState<Record<string, string>>({}) // اسم المثال -> نوع صحيح
  const [firstTryWrong, setFirstTryWrong] = useState<Set<string>>(() => new Set())
  const [activeExample, setActiveExample] = useState<string | null>(null)
  const [l2Feedback, setL2Feedback] = useState<{ ok: boolean; text: string } | null>(null)

  const chooseType = (typeId: string) => {
    if (!round || !activeExample) return
    const ex = round.examples.find((e) => e.name === activeExample)
    if (!ex) return
    const t = typeById[ex.typeId]
    if (ex.typeId === typeId) {
      setPlaced((p) => ({ ...p, [ex.name]: typeId }))
      if (!firstTryWrong.has(ex.name)) track(ex.typeId, true)
      const where = ex.name === t.example_name ? ` (${t.example_location})` : ""
      setL2Feedback({ ok: true, text: `أحسنتِ! ${ex.name}${where} بركان ${t.name_ar}: ${t.characteristics[0]}.` })
      setActiveExample(null)
    } else {
      if (!firstTryWrong.has(ex.name)) {
        setFirstTryWrong((s) => new Set(s).add(ex.name))
        track(ex.typeId, false)
      }
      setL2Feedback({ ok: false, text: `ليس ${typeById[typeId].name_ar}. تذكّري مميزات كل نوع وحاولي مرة أخرى.` })
    }
  }
  const l2Complete = !!round && round.examples.every((e) => placed[e.name])
  const l2FirstScore = round ? round.examples.filter((e) => !firstTryWrong.has(e.name)).length : 0

  // ---------------- المستوى 3 ----------------
  const [qIndex, setQIndex] = useState(0)
  const [timeLeft, setTimeLeft] = useState(timePerQuestion)
  const [answer, setAnswer] = useState<{ choice: string | null; correct: boolean } | null>(null)
  const [l3Results, setL3Results] = useState<boolean[]>([])
  const finished = useRef(false)

  const finish = useCallback(
    (speedResults: boolean[]) => {
      if (!round || finished.current) return
      finished.current = true
      const total = types.length + round.examples.length + round.speed.length
      const correct = (l1FirstScore ?? 0) + l2FirstScore + speedResults.filter(Boolean).length
      onComplete({
        score: Math.round((correct / total) * 100),
        answers: {
          level1: {
            rows: round.level1RowOrder,
            names,
            features,
            firstAttemptCorrect: l1FirstScore ?? 0,
          },
          level2: { firstAttemptCorrect: l2FirstScore, total: round.examples.length, mistakes: [...firstTryWrong] },
          level3: round.speed.map((q, i) => ({ question: q.id, correct: speedResults[i] ?? false })),
          accuracyPerType,
        },
        timeSpent: Math.floor((Date.now() - startTime.current) / 1000),
      })
    },
    [round, types.length, l1FirstScore, l2FirstScore, names, features, firstTryWrong, accuracyPerType, onComplete]
  )

  const submitSpeed = useCallback(
    (choice: string | null) => {
      if (!round || answer) return
      const q = round.speed[qIndex]
      const correct = choice === q.typeId
      setAnswer({ choice, correct })
      track(q.typeId, correct)
      setL3Results((prev) => [...prev, correct])
    },
    [round, answer, qIndex, track]
  )

  const nextSpeed = () => {
    if (!round) return
    if (qIndex + 1 >= round.speed.length) {
      finish(l3Results)
      return
    }
    setQIndex((i) => i + 1)
    setAnswer(null)
    setTimeLeft(timePerQuestion)
  }

  // المؤقت: ثانية بثانية، ويتوقف عند الإجابة
  useEffect(() => {
    if (level !== 3 || answer || !round) return
    if (timeLeft <= 0) {
      submitSpeed(null)
      return
    }
    const t = setTimeout(() => setTimeLeft((s) => s - 1), 1000)
    return () => clearTimeout(t)
  }, [level, answer, timeLeft, round, submitSpeed])

  if (!round) {
    return (
      <div className="card text-center text-slate-600" dir="rtl">
        جارٍ تجهيز اللعبة…
      </div>
    )
  }

  const unusedNames = round.level1NamePool.filter((id) => !names.includes(id))
  const unusedFeatures = round.level1FeaturePool.filter((id) => !features.includes(id))
  const featureText = (t: VolcanoTypeData) => t.characteristics.slice(0, 2).join("، ")

  return (
    <div className="space-y-5" dir="rtl">
      {/* شريط المستويات */}
      <ol className="flex gap-2 justify-center flex-wrap" aria-label="مستويات اللعبة">
        {LEVELS.map(({ n, label }) => (
          <li
            key={n}
            aria-current={level === n ? "step" : undefined}
            className={`px-3 py-1.5 rounded-full text-sm font-medium ${
              level === n
                ? "bg-purple-600 text-white"
                : level > n
                  ? "bg-emerald-100 text-emerald-800"
                  : "bg-slate-200 text-slate-600"
            }`}
          >
            {level > n ? "✓ " : ""}
            {n}. {label}
          </li>
        ))}
      </ol>

      {/* ================= المستوى 1 ================= */}
      {level === 1 && (
        <section className="card">
          <h3 className="text-lg font-semibold text-slate-900 mb-1">تعرّفي على البركان من صورته</h3>
          <p className="text-sm text-slate-600 mb-4">
            اختاري بطاقة اسم أو مميزات من الأسفل، ثم انقري الخانة المناسبة بجانب الصورة. لإرجاع بطاقة وضعتِها انقري عليها.
          </p>

          <div className="grid gap-3 sm:grid-cols-2">
            {round.level1RowOrder.map((rowId, r) => {
              const nameT = names[r] ? typeById[names[r]!] : null
              const featT = features[r] ? typeById[features[r]!] : null
              const ok = l1Checked && rowCorrect(r)
              const bad = l1Checked && !rowCorrect(r)
              return (
                <div
                  key={rowId}
                  className={`rounded-2xl border-2 p-3 flex gap-3 ${
                    ok ? "border-emerald-500 bg-emerald-50" : bad ? "border-rose-400 bg-rose-50" : "border-slate-200"
                  }`}
                >
                  <VolcanoImage type={typeById[rowId]} className="h-28 w-36 shrink-0" />
                  <div className="flex-1 min-w-0 space-y-2">
                    <button
                      type="button"
                      onClick={() => placeInRow("name", r)}
                      className={`w-full min-h-[44px] rounded-xl border-2 border-dashed px-3 py-2 text-right text-sm font-semibold transition ${
                        selected?.kind === "name" ? "border-purple-400 bg-purple-50" : "border-slate-300"
                      } ${l1Checked && names[r] !== rowId ? "text-rose-700" : "text-slate-800"}`}
                    >
                      {nameT ? `بركان ${nameT.name_ar}` : <span className="text-slate-400 font-normal">+ الاسم</span>}
                    </button>
                    <button
                      type="button"
                      onClick={() => placeInRow("feature", r)}
                      className={`w-full min-h-[44px] rounded-xl border-2 border-dashed px-3 py-2 text-right text-xs leading-relaxed transition ${
                        selected?.kind === "feature" ? "border-purple-400 bg-purple-50" : "border-slate-300"
                      } ${l1Checked && features[r] !== rowId ? "text-rose-700" : "text-slate-700"}`}
                    >
                      {featT ? featureText(featT) : <span className="text-slate-400">+ المميزات</span>}
                    </button>
                  </div>
                </div>
              )
            })}
          </div>

          {/* مجموعة البطاقات */}
          <div className="mt-5 grid gap-4 md:grid-cols-2">
            <div>
              <p className="text-xs font-semibold text-slate-600 mb-2">الأسماء</p>
              <div className="flex flex-wrap gap-2">
                {unusedNames.length === 0 && <span className="text-xs text-slate-400">وُضعت كل الأسماء</span>}
                {unusedNames.map((id) => {
                  const isSel = selected?.kind === "name" && selected.typeId === id
                  return (
                    <button
                      key={id}
                      type="button"
                      aria-pressed={isSel}
                      onClick={() => setSelected(isSel ? null : { kind: "name", typeId: id })}
                      className={`rounded-xl border-2 px-4 py-2 text-sm font-semibold ${
                        isSel ? "border-purple-500 bg-purple-100" : "border-slate-200 bg-white hover:border-purple-300"
                      }`}
                    >
                      بركان {typeById[id].name_ar}
                    </button>
                  )
                })}
              </div>
            </div>
            <div>
              <p className="text-xs font-semibold text-slate-600 mb-2">المميزات</p>
              <div className="flex flex-wrap gap-2">
                {unusedFeatures.length === 0 && <span className="text-xs text-slate-400">وُضعت كل المميزات</span>}
                {unusedFeatures.map((id) => {
                  const isSel = selected?.kind === "feature" && selected.typeId === id
                  return (
                    <button
                      key={id}
                      type="button"
                      aria-pressed={isSel}
                      onClick={() => setSelected(isSel ? null : { kind: "feature", typeId: id })}
                      className={`rounded-xl border-2 px-3 py-2 text-right text-xs leading-relaxed max-w-[15rem] ${
                        isSel ? "border-purple-500 bg-purple-100" : "border-slate-200 bg-white hover:border-purple-300"
                      }`}
                    >
                      {featureText(typeById[id])}
                    </button>
                  )
                })}
              </div>
            </div>
          </div>

          {l1Checked && (
            <p
              role="status"
              className={`mt-4 text-sm font-medium ${l1AllCorrect ? "text-emerald-700" : "text-amber-700"}`}
            >
              {l1AllCorrect
                ? "✓ ممتاز! كل البطاقات في مكانها الصحيح."
                : "بعض البطاقات في غير مكانها (باللون الأحمر). انقري عليها لإرجاعها ثم ضعيها في الخانة الصحيحة."}
            </p>
          )}

          <div className="mt-5 flex flex-wrap justify-center gap-3">
            {!l1AllCorrect || !l1Checked ? (
              <button
                type="button"
                onClick={checkLevel1}
                disabled={!l1Complete}
                className="px-6 py-3 rounded-xl bg-purple-600 text-white font-semibold hover:bg-purple-700 disabled:opacity-50"
              >
                تحقّقي من إجاباتك
              </button>
            ) : (
              <button
                type="button"
                onClick={() => setLevel(2)}
                className="px-6 py-3 rounded-xl bg-purple-600 text-white font-semibold hover:bg-purple-700"
              >
                التالي ← أمثلة حقيقية
              </button>
            )}
          </div>
        </section>
      )}

      {/* ================= المستوى 2 ================= */}
      {level === 2 && (
        <section className="card">
          <h3 className="text-lg font-semibold text-slate-900 mb-1">أمثلة حقيقية</h3>
          <p className="text-sm text-slate-600 mb-4">
            اختاري بركاناً مشهوراً، ثم انقري بطاقة نوعه. ✔ تذكرين مثالاً على كل نوع.
          </p>

          <div className="flex flex-wrap gap-2 mb-4" aria-label="أمثلة البراكين">
            {round.examples
              .filter((e) => !placed[e.name])
              .map((e) => {
                const isSel = activeExample === e.name
                return (
                  <button
                    key={e.name}
                    type="button"
                    aria-pressed={isSel}
                    onClick={() => {
                      setActiveExample(isSel ? null : e.name)
                      setL2Feedback(null)
                    }}
                    className={`rounded-full border-2 px-4 py-2 text-sm font-semibold ${
                      isSel ? "border-purple-500 bg-purple-100" : "border-slate-200 bg-white hover:border-purple-300"
                    }`}
                  >
                    🌋 {e.name}
                  </button>
                )
              })}
            {l2Complete && <span className="text-sm text-emerald-700">✓ صنّفتِ كل الأمثلة</span>}
          </div>

          {l2Feedback && (
            <div
              role="status"
              className={`mb-4 p-3 rounded-xl border text-sm ${
                l2Feedback.ok ? "bg-emerald-50 border-emerald-200 text-emerald-800" : "bg-rose-50 border-rose-200 text-rose-800"
              }`}
            >
              {l2Feedback.text}
            </div>
          )}

          <div className="grid gap-3 grid-cols-2 lg:grid-cols-4">
            {types.map((t) => {
              const inside = round.examples.filter((e) => placed[e.name] === t.id)
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => chooseType(t.id)}
                  disabled={!activeExample}
                  className={`rounded-2xl border-2 p-2 text-right transition ${
                    activeExample ? "border-purple-300 hover:border-purple-500 cursor-pointer" : "border-slate-200 cursor-default"
                  }`}
                >
                  <VolcanoImage type={t} className="h-24 w-full" />
                  <p className="mt-2 font-semibold text-slate-900">بركان {t.name_ar}</p>
                  <ul className="mt-1 space-y-1 min-h-[1.5rem]">
                    {inside.map((e) => (
                      <li key={e.name} className="text-xs rounded-lg bg-emerald-100 text-emerald-800 px-2 py-1">
                        ✓ {e.name}
                      </li>
                    ))}
                  </ul>
                </button>
              )
            })}
          </div>

          <div className="mt-6 flex justify-between">
            <button
              type="button"
              onClick={() => setLevel(1)}
              className="px-4 py-2 rounded-xl border border-slate-300 text-slate-700 hover:bg-slate-50"
            >
              ← السابق
            </button>
            <button
              type="button"
              onClick={() => {
                setLevel(3)
                setTimeLeft(timePerQuestion)
              }}
              disabled={!l2Complete}
              className="px-6 py-3 rounded-xl bg-purple-600 text-white font-semibold hover:bg-purple-700 disabled:opacity-50"
            >
              التالي ← تحدي السرعة
            </button>
          </div>
        </section>
      )}

      {/* ================= المستوى 3 ================= */}
      {level === 3 && (
        <section className="card">
          {(() => {
            const q = round.speed[qIndex]
            const correctT = typeById[q.typeId]
            const pct = Math.max(0, (timeLeft / timePerQuestion) * 100)
            return (
              <>
                <div className="flex items-center justify-between gap-3 mb-3">
                  <h3 className="text-lg font-semibold text-slate-900">تحدي السرعة</h3>
                  <span className="px-3 py-1 rounded-full bg-slate-100 text-slate-700 text-sm">
                    سؤال {qIndex + 1} / {round.speed.length}
                  </span>
                </div>

                <div className="flex items-center gap-3 mb-4" aria-label="الوقت المتبقي">
                  <span
                    className={`font-mono text-sm px-2 py-0.5 rounded-lg ${
                      timeLeft <= 3 ? "bg-rose-100 text-rose-800" : "bg-amber-100 text-amber-800"
                    }`}
                  >
                    ⏱ {timeLeft}
                  </span>
                  <div className="h-2 flex-1 bg-slate-200 rounded-full overflow-hidden">
                    <div
                      className={`h-full transition-all duration-1000 ease-linear ${timeLeft <= 3 ? "bg-rose-500" : "bg-purple-600"}`}
                      style={{ width: `${answer ? 0 : pct}%` }}
                    />
                  </div>
                </div>

                <p className="text-base sm:text-lg font-medium text-slate-800 mb-3">{q.prompt}</p>
                {q.kind === "image" && (
                  <VolcanoImage type={correctT} className="h-48 w-full max-w-sm mx-auto mb-4" />
                )}

                <div className="grid grid-cols-2 gap-3">
                  {q.options.map((id) => {
                    const t = typeById[id]
                    const isCorrect = id === q.typeId
                    const isChosen = answer?.choice === id
                    return (
                      <button
                        key={id}
                        type="button"
                        onClick={() => submitSpeed(id)}
                        disabled={!!answer}
                        className={`p-4 rounded-xl border-2 text-right font-semibold transition ${
                          answer
                            ? isCorrect
                              ? "bg-emerald-100 border-emerald-500 text-emerald-800"
                              : isChosen
                                ? "bg-rose-100 border-rose-500 text-rose-800"
                                : "bg-slate-50 border-slate-200 opacity-70"
                            : "bg-white border-slate-200 hover:border-purple-400"
                        }`}
                      >
                        بركان {t.name_ar}
                      </button>
                    )
                  })}
                </div>

                {answer && (
                  <div
                    role="status"
                    className={`mt-4 p-3 rounded-xl border text-sm ${
                      answer.correct ? "bg-emerald-50 border-emerald-200 text-emerald-800" : "bg-rose-50 border-rose-200 text-rose-800"
                    }`}
                  >
                    {answer.correct ? "✓ إجابة صحيحة! " : answer.choice === null ? "انتهى الوقت. " : "إجابة غير صحيحة. "}
                    الإجابة: بركان {correctT.name_ar} — {correctT.definition}
                  </div>
                )}

                <div className="mt-5 flex justify-center">
                  <button
                    type="button"
                    onClick={nextSpeed}
                    disabled={!answer}
                    className="px-6 py-3 rounded-xl bg-purple-600 text-white font-semibold hover:bg-purple-700 disabled:opacity-50"
                  >
                    {qIndex + 1 >= round.speed.length ? "إنهاء اللعبة وعرض النتيجة" : "السؤال التالي ←"}
                  </button>
                </div>
              </>
            )
          })()}
        </section>
      )}
    </div>
  )
}
