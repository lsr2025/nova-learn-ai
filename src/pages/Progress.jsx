import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { useLanguage, t } from "../components/shared/LanguageContext";
import StatsCard from "../components/shared/StatsCard";
import ProgressRing from "../components/shared/ProgressRing";
import EmptyState from "../components/shared/EmptyState";
import CurriculumBadge from "../components/shared/CurriculumBadge";
import { Card } from "@/components/ui/card";
import { BookOpen, GraduationCap, Clock, Award, TrendingUp, BarChart3 } from "lucide-react";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from "recharts";
import { Skeleton } from "@/components/ui/skeleton";

const COLORS = ["#6366f1", "#10b981", "#f59e0b", "#ef4444", "#8b5cf6"];

export default function Progress() {
  const { lang } = useLanguage();
  const [user, setUser] = useState(null);

  useEffect(() => {
    base44.auth.me().then(setUser).catch(() => {});
  }, []);

  const { data: progress = [], isLoading: loadingProgress } = useQuery({
    queryKey: ["all-progress", user?.email],
    queryFn: () => base44.entities.LearnerProgress.filter({ learner_email: user.email }),
    enabled: !!user?.email,
  });

  const { data: results = [], isLoading: loadingResults } = useQuery({
    queryKey: ["all-results", user?.email],
    queryFn: () => base44.entities.AssessmentResult.filter({ learner_email: user.email }),
    enabled: !!user?.email,
  });

  const { data: subjects = [] } = useQuery({
    queryKey: ["subjects-list"],
    queryFn: () => base44.entities.Subject.list(),
  });

  const isLoading = loadingProgress || loadingResults;

  if (!user) {
    return (
      <div className="max-w-6xl mx-auto px-4 md:px-8 py-10">
        <EmptyState icon={BarChart3} title={t(lang, "Sign in to track progress", "Ngena ukuze ubuke inqubekela")} />
      </div>
    );
  }

  const completedLessons = progress.filter(p => p.status === "completed").length;
  const totalMinutes = progress.reduce((sum, p) => sum + (p.time_spent_minutes || 0), 0);
  const avgScore = results.length > 0 ? Math.round(results.reduce((sum, r) => sum + (r.percentage || 0), 0) / results.length) : 0;
  const totalLessons = progress.length;

  // Subject breakdown
  const subjectBreakdown = {};
  progress.forEach(p => {
    if (!subjectBreakdown[p.subject_id]) {
      subjectBreakdown[p.subject_id] = { completed: 0, total: 0 };
    }
    subjectBreakdown[p.subject_id].total++;
    if (p.status === "completed") subjectBreakdown[p.subject_id].completed++;
  });

  const subjectChartData = Object.entries(subjectBreakdown).map(([sid, data]) => {
    const subject = subjects.find(s => s.id === sid);
    return {
      name: subject?.name || "Unknown",
      completed: data.completed,
      total: data.total,
    };
  });

  // Assessment score distribution
  const scoreData = results.map(r => ({
    name: r.created_date ? new Date(r.created_date).toLocaleDateString() : "",
    score: r.percentage,
  }));

  // Curriculum pie
  const curriculumCounts = {};
  progress.forEach(p => {
    curriculumCounts[p.curriculum] = (curriculumCounts[p.curriculum] || 0) + 1;
  });
  const pieData = Object.entries(curriculumCounts).map(([name, value]) => ({ name, value }));

  return (
    <div className="max-w-6xl mx-auto px-4 md:px-8 py-6 md:py-10 space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">{t(lang, "My Progress", "Inqubekela Yami")}</h1>
        <p className="text-sm text-gray-500 mt-1">{t(lang, "Track your learning journey", "Landelela uhambo lwakho lokufunda")}</p>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[1,2,3,4].map(i => <Skeleton key={i} className="h-28 rounded-xl" />)}
        </div>
      ) : (
        <>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <StatsCard icon={BookOpen} label={t(lang, "Lessons Done", "Izifundo Ezenziwe")} value={completedLessons} accent="bg-indigo-50 text-indigo-600" />
            <StatsCard icon={Clock} label={t(lang, "Study Time", "Isikhathi")} value={`${totalMinutes}m`} accent="bg-emerald-50 text-emerald-600" />
            <StatsCard icon={GraduationCap} label={t(lang, "Tests Taken", "Izivivinyo")} value={results.length} accent="bg-amber-50 text-amber-600" />
            <StatsCard icon={Award} label={t(lang, "Avg Score", "Iphuzu")} value={avgScore > 0 ? `${avgScore}%` : "—"} accent="bg-violet-50 text-violet-600" />
          </div>

          {subjectChartData.length > 0 && (
            <Card className="p-6">
              <h3 className="font-bold text-gray-900 mb-4">{t(lang, "Subject Progress", "Inqubekela Yezifundo")}</h3>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={subjectChartData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                    <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                    <YAxis tick={{ fontSize: 12 }} />
                    <Tooltip />
                    <Bar dataKey="completed" fill="#6366f1" radius={[6, 6, 0, 0]} name="Completed" />
                    <Bar dataKey="total" fill="#e2e8f0" radius={[6, 6, 0, 0]} name="Total" />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </Card>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {scoreData.length > 0 && (
              <Card className="p-6">
                <h3 className="font-bold text-gray-900 mb-4">{t(lang, "Assessment Scores", "Amaphuzu Ezivivinyo")}</h3>
                <div className="h-48">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={scoreData}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                      <XAxis dataKey="name" tick={{ fontSize: 10 }} />
                      <YAxis domain={[0, 100]} tick={{ fontSize: 10 }} />
                      <Tooltip />
                      <Bar dataKey="score" fill="#10b981" radius={[4, 4, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </Card>
            )}

            {pieData.length > 0 && (
              <Card className="p-6">
                <h3 className="font-bold text-gray-900 mb-4">{t(lang, "Curriculum Split", "Ukwahlukaniswa Kwekharikhulamu")}</h3>
                <div className="h-48 flex items-center justify-center">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie data={pieData} cx="50%" cy="50%" innerRadius={50} outerRadius={80} paddingAngle={5} dataKey="value">
                        {pieData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                      </Pie>
                      <Tooltip />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
                <div className="flex gap-4 justify-center mt-2">
                  {pieData.map((d, i) => (
                    <div key={d.name} className="flex items-center gap-1.5 text-xs">
                      <div className="w-3 h-3 rounded-full" style={{ background: COLORS[i % COLORS.length] }} />
                      <span className="text-gray-600">{d.name}</span>
                    </div>
                  ))}
                </div>
              </Card>
            )}
          </div>

          {progress.length === 0 && results.length === 0 && (
            <EmptyState icon={TrendingUp} title={t(lang, "Start learning to see your progress", "Qala ukufunda ukuze ubone inqubekela yakho")} />
          )}
        </>
      )}
    </div>
  );
}