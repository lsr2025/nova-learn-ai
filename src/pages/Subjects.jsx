import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { useLanguage, t } from "../components/shared/LanguageContext";
import SubjectCard from "../components/subjects/SubjectCard";
import LessonView from "../components/subjects/LessonView";
import EmptyState from "../components/shared/EmptyState";
import { Input } from "@/components/ui/input";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Search, BookOpen } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";

export default function Subjects() {
  const { lang } = useLanguage();
  const urlParams = new URLSearchParams(window.location.search);
  const subjectId = urlParams.get("id");

  const [curriculum, setCurriculum] = useState("all");
  const [search, setSearch] = useState("");
  const [user, setUser] = useState(null);

  useEffect(() => {
    base44.auth.me().then(setUser).catch(() => {});
  }, []);

  const { data: subscription } = useQuery({
    queryKey: ["subscription", user?.email],
    queryFn: async () => {
      const response = await base44.functions.invoke("checkSubscription", {});
      return response.data;
    },
    enabled: !!user?.email,
  });

  const { data: subjects = [], isLoading } = useQuery({
    queryKey: ["subjects"],
    queryFn: () => base44.entities.Subject.list(),
  });

  const { data: progress = [] } = useQuery({
    queryKey: ["my-progress", user?.email],
    queryFn: () => base44.entities.LearnerProgress.filter({ learner_email: user.email }),
    enabled: !!user?.email,
  });

  // If viewing a specific subject, show lesson view
  if (subjectId) {
    const subject = subjects.find(s => s.id === subjectId);
    return <LessonView subject={subject} lang={lang} t={t} user={user} />;
  }

  const filtered = subjects.filter(s => {
    const matchCurriculum = curriculum === "all" || s.curriculum === curriculum;
    const matchSearch = !search || s.name.toLowerCase().includes(search.toLowerCase());
    // Filter by subscription allowed frameworks
    const allowedFrameworks = subscription?.allowed_frameworks || ["NSC"];
    const matchSubscription = allowedFrameworks.includes(s.curriculum);
    return matchCurriculum && matchSearch && matchSubscription;
  });

  const getSubjectProgress = (subjectId) => {
    const subjectProgress = progress.filter(p => p.subject_id === subjectId);
    if (subjectProgress.length === 0) return 0;
    return Math.round(subjectProgress.reduce((sum, p) => sum + (p.completion_percentage || 0), 0) / subjectProgress.length);
  };

  return (
    <div className="max-w-6xl mx-auto px-4 md:px-8 py-6 md:py-10 space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">{t(lang, "Subjects", "Izifundo")}</h1>
        <p className="text-sm text-gray-500 mt-1">{t(lang, "Explore your learning path", "Hlola indlela yakho yokufunda")}</p>
      </div>

      <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
        <Tabs value={curriculum} onValueChange={setCurriculum}>
          <TabsList className="bg-gray-100">
            <TabsTrigger value="all">{t(lang, "All", "Konke")}</TabsTrigger>
            <TabsTrigger value="NSC">NSC</TabsTrigger>
            <TabsTrigger value="IEB">IEB</TabsTrigger>
            <TabsTrigger value="Cambridge">Cambridge</TabsTrigger>
          </TabsList>
        </Tabs>
        <div className="relative w-full sm:w-64">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <Input
            placeholder={t(lang, "Search subjects...", "Sesha izifundo...")}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-10 rounded-xl"
          />
        </div>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {[1,2,3,4,5,6].map(i => (
            <Skeleton key={i} className="h-48 rounded-2xl" />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <EmptyState icon={BookOpen} title={t(lang, "No subjects found", "Azikho izifundo ezitholakele")} />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {filtered.map((subject, i) => (
            <SubjectCard
              key={subject.id}
              subject={subject}
              progress={getSubjectProgress(subject.id)}
              index={i}
            />
          ))}
        </div>
      )}
    </div>
  );
}