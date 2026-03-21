import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { useLanguage, t } from "../components/shared/LanguageContext";
import AssessmentTaker from "../components/assessments/AssessmentTaker";
import EmptyState from "../components/shared/EmptyState";
import CurriculumBadge from "../components/shared/CurriculumBadge";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { GraduationCap, Clock, FileText, ChevronRight } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { motion } from "framer-motion";

const typeLabels = { quiz: "Quiz", mock_exam: "Mock Exam", practice: "Practice" };
const typeColors = { quiz: "bg-indigo-100 text-indigo-700", mock_exam: "bg-red-100 text-red-700", practice: "bg-emerald-100 text-emerald-700" };

export default function Assessments() {
  const { lang } = useLanguage();
  const urlParams = new URLSearchParams(window.location.search);
  const assessmentId = urlParams.get("id");
  
  const [curriculum, setCurriculum] = useState("all");
  const [user, setUser] = useState(null);

  useEffect(() => {
    base44.auth.me().then(setUser).catch(() => {});
  }, []);

  const { data: assessments = [], isLoading } = useQuery({
    queryKey: ["assessments"],
    queryFn: () => base44.entities.Assessment.list(),
  });

  const { data: results = [] } = useQuery({
    queryKey: ["my-results", user?.email],
    queryFn: () => base44.entities.AssessmentResult.filter({ learner_email: user.email }),
    enabled: !!user?.email,
  });

  if (assessmentId) {
    const assessment = assessments.find(a => a.id === assessmentId);
    if (assessment) return <AssessmentTaker assessment={assessment} user={user} lang={lang} t={t} />;
  }

  const filtered = assessments.filter(a => curriculum === "all" || a.curriculum === curriculum);
  const getResult = (id) => results.find(r => r.assessment_id === id);

  return (
    <div className="max-w-6xl mx-auto px-4 md:px-8 py-6 md:py-10 space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">{t(lang, "Assessments", "Izivivinyo")}</h1>
        <p className="text-sm text-gray-500 mt-1">{t(lang, "Test your knowledge", "Vivinya ulwazi lwakho")}</p>
      </div>

      <Tabs value={curriculum} onValueChange={setCurriculum}>
        <TabsList className="bg-gray-100">
          <TabsTrigger value="all">{t(lang, "All", "Konke")}</TabsTrigger>
          <TabsTrigger value="NSC">NSC</TabsTrigger>
          <TabsTrigger value="IEB">IEB</TabsTrigger>
          <TabsTrigger value="Cambridge">Cambridge</TabsTrigger>
        </TabsList>
      </Tabs>

      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {[1,2,3,4].map(i => <Skeleton key={i} className="h-40 rounded-2xl" />)}
        </div>
      ) : filtered.length === 0 ? (
        <EmptyState icon={GraduationCap} title={t(lang, "No assessments available", "Azikho izivivinyo ezitholakale")} />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {filtered.map((a, i) => {
            const result = getResult(a.id);
            return (
              <motion.div key={a.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}>
                <a href={`?id=${a.id}`}>
                  <Card className="p-5 hover:shadow-lg hover:-translate-y-1 transition-all duration-300 cursor-pointer group border-gray-100">
                    <div className="flex items-start justify-between mb-3">
                      <div className="flex items-center gap-2">
                        <CurriculumBadge curriculum={a.curriculum} />
                        <Badge className={typeColors[a.type]}>{typeLabels[a.type]}</Badge>
                      </div>
                      {result && (
                        <div className={`text-sm font-bold ${result.percentage >= 50 ? "text-emerald-600" : "text-red-500"}`}>
                          {result.percentage}%
                        </div>
                      )}
                    </div>
                    <h3 className="font-bold text-gray-900 text-lg group-hover:text-indigo-600 transition-colors">{a.title}</h3>
                    <div className="flex items-center gap-4 mt-3 text-xs text-gray-500">
                      <span className="flex items-center gap-1"><FileText className="w-3.5 h-3.5" />{a.questions?.length || 0} questions</span>
                      <span className="flex items-center gap-1"><Clock className="w-3.5 h-3.5" />{a.duration_minutes || 30} min</span>
                    </div>
                    <div className="flex items-center justify-end mt-3">
                      <ChevronRight className="w-4 h-4 text-gray-300 group-hover:text-indigo-400 group-hover:translate-x-1 transition-all" />
                    </div>
                  </Card>
                </a>
              </motion.div>
            );
          })}
        </div>
      )}
    </div>
  );
}