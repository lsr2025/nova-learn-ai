import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { useLanguage, t } from "../components/shared/LanguageContext";
import StatsCard from "../components/shared/StatsCard";
import CurriculumBadge from "../components/shared/CurriculumBadge";
import ProgressRing from "../components/shared/ProgressRing";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { BookOpen, GraduationCap, TrendingUp, Calendar, MessageSquare, Shield } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";

export default function ParentDashboard() {
  const { lang } = useLanguage();
  const [user, setUser] = useState(null);
  const [selectedLearner, setSelectedLearner] = useState("");

  useEffect(() => {
    base44.auth.me().then(setUser).catch(() => {});
  }, []);

  const { data: parentLinks = [] } = useQuery({
    queryKey: ["parent-links", user?.email],
    queryFn: () => base44.entities.ParentLink.filter({ parent_email: user.email, active: true }),
    enabled: !!user?.email,
  });

  const { data: mastery = [] } = useQuery({
    queryKey: ["learner-mastery", selectedLearner],
    queryFn: () => base44.entities.Mastery.filter({ learner_email: selectedLearner }),
    enabled: !!selectedLearner,
  });

  const { data: results = [] } = useQuery({
    queryKey: ["learner-results", selectedLearner],
    queryFn: () => base44.entities.AssessmentResult.filter({ learner_email: selectedLearner }),
    enabled: !!selectedLearner,
  });

  const { data: riskFlags = [] } = useQuery({
    queryKey: ["learner-risks", selectedLearner],
    queryFn: () => base44.entities.RiskFlag.filter({ learner_email: selectedLearner, resolved: false }),
    enabled: !!selectedLearner,
  });

  const { data: messages = [] } = useQuery({
    queryKey: ["parent-messages", user?.email],
    queryFn: () => base44.entities.Message.filter({ to_email: user.email }),
    enabled: !!user?.email,
  });

  useEffect(() => {
    if (parentLinks.length > 0 && !selectedLearner) {
      setSelectedLearner(parentLinks[0].learner_email);
    }
  }, [parentLinks]);

  const avgMastery = mastery.length > 0 
    ? Math.round(mastery.reduce((sum, m) => sum + m.score, 0) / mastery.length)
    : 0;

  const recentResults = results.slice(0, 5);
  const unreadMessages = messages.filter(m => !m.read).length;

  // POPIA consent check
  const consent = parentLinks.find(l => l.learner_email === selectedLearner)?.consent_granted;

  return (
    <div className="max-w-4xl mx-auto px-4 py-6 space-y-6">
      {/* POPIA Consent Banner */}
      {selectedLearner && !consent && (
        <Card className="p-4 border-amber-200 bg-amber-50">
          <div className="flex items-start gap-3">
            <Shield className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
            <div className="flex-1">
              <h3 className="font-semibold text-amber-900 text-sm">
                {t(lang, "POPIA Consent Required", "Imvume ye-POPIA Iyadingeka")}
              </h3>
              <p className="text-xs text-amber-700 mt-1">
                {t(lang, "Please grant consent to view your child's learning data", "Sicela unikeze imvume ukubona imininingwane yokufunda yomntwana wakho")}
              </p>
            </div>
          </div>
        </Card>
      )}

      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            {t(lang, "Parent Dashboard", "Ideshibhodi Yomzali")}
          </h1>
          <p className="text-sm text-gray-500 mt-1">
            {t(lang, "Track your child's learning journey", "Landelela uhambo lokufunda komntwana wakho")}
          </p>
        </div>
        {parentLinks.length > 1 && (
          <Select value={selectedLearner} onValueChange={setSelectedLearner}>
            <SelectTrigger className="w-48">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {parentLinks.map(link => (
                <SelectItem key={link.id} value={link.learner_email}>
                  {link.learner_email.split('@')[0]}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        )}
      </div>

      {!consent ? (
        <Card className="p-12 text-center">
          <Shield className="w-12 h-12 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-gray-900 mb-2">
            {t(lang, "Consent Required", "Imvume Iyadingeka")}
          </h3>
          <p className="text-sm text-gray-500">
            {t(lang, "Contact your school to grant data access permission", "Xhumana nesikole sakho ukunikeza imvume yokufinyelela imininingwane")}
          </p>
        </Card>
      ) : (
        <>
          <Card className="p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-bold text-gray-900">
                {t(lang, "Overall Mastery", "Ukuqonda Okuphelele")}
              </h2>
              <ProgressRing percentage={avgMastery} size={60} strokeWidth={6} />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-xs text-gray-500 mb-1">{t(lang, "Subjects", "Izifundo")}</p>
                <p className="text-xl font-bold text-gray-900">
                  {[...new Set(mastery.map(m => m.subject_id))].length}
                </p>
              </div>
              <div>
                <p className="text-xs text-gray-500 mb-1">{t(lang, "Tests Taken", "Izivivinyo")}</p>
                <p className="text-xl font-bold text-gray-900">{results.length}</p>
              </div>
            </div>
          </Card>

          {riskFlags.length > 0 && (
            <Card className="p-5 border-red-200 bg-red-50">
              <div className="flex items-start gap-3">
                <TrendingUp className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
                <div className="flex-1">
                  <h3 className="font-semibold text-red-900 text-sm">
                    {t(lang, "Areas for Improvement", "Izindawo Zokuthuthukiswa")}
                  </h3>
                  <ul className="mt-2 space-y-1 text-xs text-red-700">
                    {riskFlags.slice(0, 3).map(flag => (
                      <li key={flag.id}>• {flag.reason}</li>
                    ))}
                  </ul>
                </div>
              </div>
            </Card>
          )}

          <Card className="p-6">
            <h3 className="font-bold text-gray-900 mb-4">
              {t(lang, "Recent Assessments", "Izivivinyo Zakamuva")}
            </h3>
            <div className="space-y-3">
              {recentResults.length === 0 ? (
                <p className="text-sm text-gray-500 text-center py-4">
                  {t(lang, "No assessments yet", "Azikho izivivinyo")}
                </p>
              ) : (
                recentResults.map(result => (
                  <div key={result.id} className="flex items-center justify-between p-3 rounded-lg border border-gray-100 hover:bg-gray-50">
                    <div>
                      <p className="font-medium text-sm text-gray-900">Assessment</p>
                      <p className="text-xs text-gray-500">
                        {new Date(result.created_date).toLocaleDateString()}
                      </p>
                    </div>
                    <Badge className={result.percentage >= 50 ? "bg-emerald-100 text-emerald-700" : "bg-red-100 text-red-700"}>
                      {result.percentage}%
                    </Badge>
                  </div>
                ))
              )}
            </div>
          </Card>

          <Card className="p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-bold text-gray-900 flex items-center gap-2">
                <MessageSquare className="w-5 h-5 text-indigo-600" />
                {t(lang, "Messages", "Imilayezo")}
              </h3>
              {unreadMessages > 0 && (
                <Badge className="bg-indigo-100 text-indigo-700">
                  {unreadMessages} {t(lang, "new", "okusha")}
                </Badge>
              )}
            </div>
            <div className="space-y-2">
              {messages.length === 0 ? (
                <p className="text-sm text-gray-500 text-center py-4">
                  {t(lang, "No messages", "Ayikho imilayezo")}
                </p>
              ) : (
                messages.slice(0, 3).map(msg => (
                  <div key={msg.id} className={`p-3 rounded-lg border ${msg.read ? 'border-gray-100 bg-white' : 'border-indigo-200 bg-indigo-50'}`}>
                    <div className="flex justify-between items-start mb-1">
                      <p className="font-medium text-sm text-gray-900">{msg.subject || t(lang, "Message", "Umlayezo")}</p>
                      <span className="text-xs text-gray-500">
                        {new Date(msg.created_date).toLocaleDateString()}
                      </span>
                    </div>
                    <p className="text-xs text-gray-600 line-clamp-2">{msg.body}</p>
                  </div>
                ))
              )}
            </div>
          </Card>
        </>
      )}
    </div>
  );
}