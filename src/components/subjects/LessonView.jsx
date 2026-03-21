import React, { useState } from "react";
import { Link } from "react-router-dom";
import { createPageUrl } from "../../utils";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import CurriculumBadge from "../shared/CurriculumBadge";
import EmptyState from "../shared/EmptyState";
import { ArrowLeft, Clock, BookOpen, CheckCircle2, Play } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import ReactMarkdown from "react-markdown";
import { motion } from "framer-motion";

export default function LessonView({ subject, lang, t, user }) {
  const queryClient = useQueryClient();
  const [activeLesson, setActiveLesson] = useState(null);

  const { data: lessons = [], isLoading } = useQuery({
    queryKey: ["lessons", subject?.id],
    queryFn: () => base44.entities.Lesson.filter({ subject_id: subject.id }, "order_index"),
    enabled: !!subject?.id,
  });

  const { data: progress = [] } = useQuery({
    queryKey: ["lesson-progress", subject?.id, user?.email],
    queryFn: () => base44.entities.LearnerProgress.filter({ subject_id: subject.id, learner_email: user.email }),
    enabled: !!subject?.id && !!user?.email,
  });

  const completeMutation = useMutation({
    mutationFn: async (lessonId) => {
      const existing = progress.find(p => p.lesson_id === lessonId);
      if (existing) {
        await base44.entities.LearnerProgress.update(existing.id, {
          status: "completed",
          completion_percentage: 100,
          last_accessed: new Date().toISOString()
        });
      } else {
        await base44.entities.LearnerProgress.create({
          learner_email: user.email,
          lesson_id: lessonId,
          subject_id: subject.id,
          curriculum: subject.curriculum,
          status: "completed",
          completion_percentage: 100,
          last_accessed: new Date().toISOString()
        });
      }
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["lesson-progress"] }),
  });

  const isCompleted = (lessonId) => progress.some(p => p.lesson_id === lessonId && p.status === "completed");

  if (!subject) {
    return (
      <div className="max-w-6xl mx-auto px-4 md:px-8 py-10">
        <Skeleton className="h-64 rounded-2xl" />
      </div>
    );
  }

  if (activeLesson) {
    const content = lang === "zu" && activeLesson.content_zu ? activeLesson.content_zu : activeLesson.content;
    return (
      <div className="max-w-4xl mx-auto px-4 md:px-8 py-6 md:py-10">
        <Button variant="ghost" onClick={() => setActiveLesson(null)} className="mb-4 text-gray-500">
          <ArrowLeft className="w-4 h-4 mr-2" /> {t(lang, "Back to lessons", "Buyela ezifundweni")}
        </Button>
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
          <Card className="p-6 md:p-10">
            <div className="flex items-center gap-3 mb-6">
              <CurriculumBadge curriculum={activeLesson.curriculum} />
              <span className="text-sm text-gray-500 flex items-center gap-1">
                <Clock className="w-3.5 h-3.5" /> {activeLesson.duration_minutes || 30} min
              </span>
            </div>
            <h1 className="text-2xl md:text-3xl font-bold text-gray-900 mb-6">
              {lang === "zu" && activeLesson.title_zu ? activeLesson.title_zu : activeLesson.title}
            </h1>
            <div className="prose prose-gray max-w-none">
              <ReactMarkdown>{content || t(lang, "No content available yet.", "Akukho okuqukethwe okutholakale.")}</ReactMarkdown>
            </div>
            {user && !isCompleted(activeLesson.id) && (
              <div className="mt-8 pt-6 border-t">
                <Button
                  onClick={() => completeMutation.mutate(activeLesson.id)}
                  disabled={completeMutation.isPending}
                  className="bg-emerald-600 hover:bg-emerald-700 rounded-xl"
                >
                  <CheckCircle2 className="w-4 h-4 mr-2" />
                  {t(lang, "Mark as Complete", "Phawula Njengokuqediwe")}
                </Button>
              </div>
            )}
            {isCompleted(activeLesson.id) && (
              <div className="mt-8 pt-6 border-t flex items-center gap-2 text-emerald-600">
                <CheckCircle2 className="w-5 h-5" />
                <span className="font-medium">{t(lang, "Completed", "Kuqediwe")}</span>
              </div>
            )}
          </Card>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-4 md:px-8 py-6 md:py-10 space-y-6">
      <Link to={createPageUrl("Subjects")}>
        <Button variant="ghost" className="text-gray-500 mb-2">
          <ArrowLeft className="w-4 h-4 mr-2" /> {t(lang, "All Subjects", "Zonke Izifundo")}
        </Button>
      </Link>

      <div className="bg-white rounded-2xl p-6 border border-gray-100">
        <div className="flex items-center gap-3 mb-2">
          <CurriculumBadge curriculum={subject.curriculum} />
          <span className="text-sm text-gray-500">{subject.grade_level}</span>
        </div>
        <h1 className="text-2xl font-bold text-gray-900">{subject.name}</h1>
        {subject.description && <p className="text-gray-500 mt-2">{subject.description}</p>}
      </div>

      {isLoading ? (
        <div className="space-y-4">
          {[1,2,3].map(i => <Skeleton key={i} className="h-20 rounded-xl" />)}
        </div>
      ) : lessons.length === 0 ? (
        <EmptyState title={t(lang, "No lessons yet", "Azikho izifundo")} subtitle={t(lang, "Lessons will appear here soon", "Izifundo zizovela lapha maduze")} />
      ) : (
        <div className="space-y-3">
          {lessons.map((lesson, i) => {
            const completed = isCompleted(lesson.id);
            return (
              <motion.div
                key={lesson.id}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.05 }}
              >
                <Card
                  className={`p-5 cursor-pointer hover:shadow-md transition-all duration-200 group ${
                    completed ? "border-emerald-200 bg-emerald-50/50" : "border-gray-100"
                  }`}
                  onClick={() => setActiveLesson(lesson)}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                      <div className={`w-10 h-10 rounded-xl flex items-center justify-center text-sm font-bold ${
                        completed ? "bg-emerald-100 text-emerald-600" : "bg-gray-100 text-gray-500"
                      }`}>
                        {completed ? <CheckCircle2 className="w-5 h-5" /> : i + 1}
                      </div>
                      <div>
                        <h3 className="font-semibold text-gray-900 group-hover:text-indigo-600 transition-colors">
                          {lang === "zu" && lesson.title_zu ? lesson.title_zu : lesson.title}
                        </h3>
                        <div className="flex items-center gap-3 mt-1 text-xs text-gray-500">
                          {lesson.topic && <span>{lesson.topic}</span>}
                          <span className="flex items-center gap-1"><Clock className="w-3 h-3" />{lesson.duration_minutes || 30}m</span>
                        </div>
                      </div>
                    </div>
                    <Play className="w-5 h-5 text-gray-300 group-hover:text-indigo-500 transition-colors" />
                  </div>
                </Card>
              </motion.div>
            );
          })}
        </div>
      )}
    </div>
  );
}