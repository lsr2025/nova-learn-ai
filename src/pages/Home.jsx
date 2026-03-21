import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { useLanguage, t } from "../components/shared/LanguageContext";
import HeroSection from "../components/home/HeroSection";
import CurriculumSelector from "../components/home/CurriculumSelector";
import QuickAccessGrid from "../components/home/QuickAccessGrid";
import SubscriptionBanner from "../components/home/SubscriptionBanner";
import StatsCard from "../components/shared/StatsCard";
import { BookOpen, GraduationCap, Clock, Award } from "lucide-react";

export default function Home() {
  const { lang } = useLanguage();
  const [curriculum, setCurriculum] = useState("NSC");
  const [user, setUser] = useState(null);

  useEffect(() => {
    base44.auth.me().then(u => {
      setUser(u);
      if (u?.preferred_curriculum) setCurriculum(u.preferred_curriculum);
    }).catch(() => {});
  }, []);

  const { data: progress = [] } = useQuery({
    queryKey: ["learner-progress", user?.email],
    queryFn: () => base44.entities.LearnerProgress.filter({ learner_email: user.email }),
    enabled: !!user?.email,
  });

  const { data: results = [] } = useQuery({
    queryKey: ["assessment-results", user?.email],
    queryFn: () => base44.entities.AssessmentResult.filter({ learner_email: user.email }),
    enabled: !!user?.email,
  });

  const completedLessons = progress.filter(p => p.status === "completed").length;
  const totalMinutes = progress.reduce((sum, p) => sum + (p.time_spent_minutes || 0), 0);
  const avgScore = results.length > 0
    ? Math.round(results.reduce((sum, r) => sum + (r.percentage || 0), 0) / results.length)
    : 0;

  const handleCurriculumSelect = async (c) => {
    setCurriculum(c);
    if (user) {
      await base44.auth.updateMe({ preferred_curriculum: c });
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 md:px-8 py-6 md:py-10 space-y-8">
      <HeroSection lang={lang} t={t} />
      <SubscriptionBanner />

      {user && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <StatsCard
            icon={BookOpen}
            label={t(lang, "Lessons Done", "Izifundo Ezenziwe")}
            value={completedLessons}
            accent="bg-indigo-50 text-indigo-600"
          />
          <StatsCard
            icon={Clock}
            label={t(lang, "Study Time", "Isikhathi Sokufunda")}
            value={`${totalMinutes}m`}
            accent="bg-emerald-50 text-emerald-600"
          />
          <StatsCard
            icon={GraduationCap}
            label={t(lang, "Assessments", "Izivivinyo")}
            value={results.length}
            accent="bg-amber-50 text-amber-600"
          />
          <StatsCard
            icon={Award}
            label={t(lang, "Avg Score", "Iphuzu Elilinganayo")}
            value={avgScore > 0 ? `${avgScore}%` : "—"}
            accent="bg-violet-50 text-violet-600"
          />
        </div>
      )}

      <CurriculumSelector selected={curriculum} onSelect={handleCurriculumSelect} lang={lang} t={t} />
      
      <div>
        <h2 className="text-xl font-bold text-gray-900 mb-4">
          {t(lang, "Quick Access", "Ukufinyelela Okusheshayo")}
        </h2>
        <QuickAccessGrid lang={lang} t={t} />
      </div>
    </div>
  );
}