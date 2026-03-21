import React, { useState } from "react";
import { Link } from "react-router-dom";
import { createPageUrl } from "../../utils";
import { base44 } from "@/api/base44Client";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import CurriculumBadge from "../shared/CurriculumBadge";
import { ArrowLeft, ArrowRight, CheckCircle2, XCircle, RotateCcw } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

export default function AssessmentTaker({ assessment, user, lang, t }) {
  const [started, setStarted] = useState(false);
  const [current, setCurrent] = useState(0);
  const [answers, setAnswers] = useState({});
  const [submitted, setSubmitted] = useState(false);
  const [result, setResult] = useState(null);

  const questions = assessment.questions || [];

  const handleAnswer = (qIdx, optIdx) => {
    if (submitted) return;
    setAnswers(prev => ({ ...prev, [qIdx]: optIdx }));
  };

  const handleSubmit = async () => {
    let score = 0;
    const answerResults = questions.map((q, i) => {
      const isCorrect = answers[i] === q.correct_answer;
      if (isCorrect) score++;
      return { question_index: i, selected_answer: answers[i] ?? -1, is_correct: isCorrect };
    });

    const percentage = Math.round((score / questions.length) * 100);
    const resultData = {
      assessment_id: assessment.id,
      learner_email: user?.email || "anonymous",
      score,
      total: questions.length,
      percentage,
      answers: answerResults,
      curriculum: assessment.curriculum,
      subject_id: assessment.subject_id,
    };

    if (user) {
      await base44.entities.AssessmentResult.create(resultData);
    }
    setResult(resultData);
    setSubmitted(true);
  };

  if (!started) {
    return (
      <div className="max-w-3xl mx-auto px-4 md:px-8 py-6 md:py-10">
        <Link to={createPageUrl("Assessments")}>
          <Button variant="ghost" className="text-gray-500 mb-4">
            <ArrowLeft className="w-4 h-4 mr-2" /> {t(lang, "Back", "Emuva")}
          </Button>
        </Link>
        <Card className="p-8 md:p-12 text-center">
          <CurriculumBadge curriculum={assessment.curriculum} className="mx-auto mb-4" />
          <h1 className="text-2xl md:text-3xl font-bold text-gray-900 mb-2">{assessment.title}</h1>
          <p className="text-gray-500 mb-6">{questions.length} {t(lang, "questions", "imibuzo")} • {assessment.duration_minutes || 30} min</p>
          <Button onClick={() => setStarted(true)} size="lg" className="bg-indigo-600 hover:bg-indigo-700 rounded-xl px-8">
            {t(lang, "Start Assessment", "Qala Isivivinyo")}
          </Button>
        </Card>
      </div>
    );
  }

  if (submitted && result) {
    const passed = result.percentage >= 50;
    return (
      <div className="max-w-3xl mx-auto px-4 md:px-8 py-6 md:py-10">
        <Card className="p-8 md:p-12 text-center">
          <div className={`w-20 h-20 rounded-full mx-auto mb-6 flex items-center justify-center ${passed ? "bg-emerald-100" : "bg-red-100"}`}>
            {passed ? <CheckCircle2 className="w-10 h-10 text-emerald-600" /> : <XCircle className="w-10 h-10 text-red-500" />}
          </div>
          <h2 className="text-2xl font-bold text-gray-900 mb-2">
            {passed ? t(lang, "Well Done!", "Wehle!") : t(lang, "Keep Trying!", "Qhubeka Uzame!")}
          </h2>
          <p className="text-4xl font-bold mt-4 mb-2" style={{ color: passed ? "#059669" : "#ef4444" }}>
            {result.percentage}%
          </p>
          <p className="text-gray-500 mb-8">{result.score}/{result.total} {t(lang, "correct", "okuhle")}</p>

          <div className="space-y-4 text-left max-w-xl mx-auto">
            {questions.map((q, i) => {
              const userAnswer = answers[i];
              const isCorrect = userAnswer === q.correct_answer;
              const questionText = lang === "zu" && q.question_zu ? q.question_zu : q.question;
              return (
                <div key={i} className={`p-4 rounded-xl border ${isCorrect ? "border-emerald-200 bg-emerald-50/50" : "border-red-200 bg-red-50/50"}`}>
                  <p className="font-medium text-gray-900 text-sm mb-2">{i + 1}. {questionText}</p>
                  {!isCorrect && (
                    <p className="text-xs text-red-600">
                      {t(lang, "Correct answer:", "Impendulo efanele:")} {q.options?.[q.correct_answer]}
                    </p>
                  )}
                  {(lang === "zu" && q.explanation_zu ? q.explanation_zu : q.explanation) && (
                    <p className="text-xs text-gray-500 mt-1">
                      {lang === "zu" && q.explanation_zu ? q.explanation_zu : q.explanation}
                    </p>
                  )}
                </div>
              );
            })}
          </div>

          <div className="flex gap-3 justify-center mt-8">
            <Link to={createPageUrl("Assessments")}>
              <Button variant="outline" className="rounded-xl">
                <ArrowLeft className="w-4 h-4 mr-2" /> {t(lang, "Back", "Emuva")}
              </Button>
            </Link>
            <Button onClick={() => { setStarted(false); setSubmitted(false); setAnswers({}); setCurrent(0); setResult(null); }} className="rounded-xl">
              <RotateCcw className="w-4 h-4 mr-2" /> {t(lang, "Retry", "Phinda")}
            </Button>
          </div>
        </Card>
      </div>
    );
  }

  const q = questions[current];
  const questionText = lang === "zu" && q?.question_zu ? q.question_zu : q?.question;

  return (
    <div className="max-w-3xl mx-auto px-4 md:px-8 py-6 md:py-10">
      {/* Progress bar */}
      <div className="mb-6">
        <div className="flex justify-between text-sm text-gray-500 mb-2">
          <span>{t(lang, "Question", "Umbuzo")} {current + 1}/{questions.length}</span>
          <span>{Object.keys(answers).length}/{questions.length} {t(lang, "answered", "kuphendulwe")}</span>
        </div>
        <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
          <div className="h-full bg-indigo-600 rounded-full transition-all duration-300" style={{ width: `${((current + 1) / questions.length) * 100}%` }} />
        </div>
      </div>

      <AnimatePresence mode="wait">
        <motion.div key={current} initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}>
          <Card className="p-6 md:p-8">
            <h2 className="text-lg font-bold text-gray-900 mb-6">{questionText}</h2>
            <div className="space-y-3">
              {q?.options?.map((opt, oi) => (
                <button
                  key={oi}
                  onClick={() => handleAnswer(current, oi)}
                  className={`w-full text-left p-4 rounded-xl border-2 transition-all duration-200 ${
                    answers[current] === oi
                      ? "border-indigo-500 bg-indigo-50 text-indigo-900"
                      : "border-gray-200 hover:border-gray-300 text-gray-700"
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <div className={`w-8 h-8 rounded-lg flex items-center justify-center text-sm font-bold ${
                      answers[current] === oi ? "bg-indigo-600 text-white" : "bg-gray-100 text-gray-500"
                    }`}>
                      {String.fromCharCode(65 + oi)}
                    </div>
                    <span className="font-medium">{opt}</span>
                  </div>
                </button>
              ))}
            </div>
          </Card>
        </motion.div>
      </AnimatePresence>

      <div className="flex justify-between mt-6">
        <Button variant="outline" onClick={() => setCurrent(Math.max(0, current - 1))} disabled={current === 0} className="rounded-xl">
          <ArrowLeft className="w-4 h-4 mr-2" /> {t(lang, "Previous", "Emuva")}
        </Button>
        {current < questions.length - 1 ? (
          <Button onClick={() => setCurrent(current + 1)} className="bg-indigo-600 hover:bg-indigo-700 rounded-xl">
            {t(lang, "Next", "Okulandelayo")} <ArrowRight className="w-4 h-4 ml-2" />
          </Button>
        ) : (
          <Button
            onClick={handleSubmit}
            disabled={Object.keys(answers).length < questions.length}
            className="bg-emerald-600 hover:bg-emerald-700 rounded-xl"
          >
            <CheckCircle2 className="w-4 h-4 mr-2" /> {t(lang, "Submit", "Thumela")}
          </Button>
        )}
      </div>
    </div>
  );
}