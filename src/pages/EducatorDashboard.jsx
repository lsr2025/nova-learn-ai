import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { useLanguage, t } from "../components/shared/LanguageContext";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { BarChart3, Users, GraduationCap, TrendingUp, Settings } from "lucide-react";
import StatsCard from "../components/shared/StatsCard";
import ClassAnalyticsCard from "../components/dashboard/ClassAnalyticsCard";
import StudentProgressTable from "../components/dashboard/StudentProgressTable";
import AssessmentAnalytics from "../components/dashboard/AssessmentAnalytics";
import RiskAlertsPanel from "../components/dashboard/RiskAlertsPanel";
import { Skeleton } from "@/components/ui/skeleton";

export default function EducatorDashboard() {
  const { lang } = useLanguage();
  const [user, setUser] = useState(null);
  const [selectedClass, setSelectedClass] = useState(null);

  useEffect(() => {
    base44.auth.me().then(setUser).catch(() => {});
  }, []);

  // Fetch classes
  const { data: classes = [], isLoading: classesLoading } = useQuery({
    queryKey: ["educator-classes", user?.email],
    queryFn: () => base44.entities.Class.filter({ educator_email: user.email }),
    enabled: !!user?.email,
  });

  // Fetch risk flags
  const { data: riskFlags = [] } = useQuery({
    queryKey: ["risk-flags"],
    queryFn: async () => {
      const flags = await base44.entities.RiskFlag.filter({ resolved: false });
      // Enrich with learner names
      const enriched = await Promise.all(
        flags.map(async (flag) => {
          const users = await base44.entities.User.filter({ email: flag.learner_email });
          return {
            ...flag,
            learner_name: users[0]?.full_name || flag.learner_email
          };
        })
      );
      return enriched;
    },
    enabled: !!user,
  });

  // Fetch class analytics for selected class
  const { data: classAnalytics, isLoading: analyticsLoading } = useQuery({
    queryKey: ["class-analytics", selectedClass?.id],
    queryFn: async () => {
      const response = await base44.functions.invoke("getClassAnalytics", {
        class_id: selectedClass.id
      });
      return response.data;
    },
    enabled: !!selectedClass,
  });

  const handleResolveRisk = async (flagId) => {
    await base44.entities.RiskFlag.update(flagId, { resolved: true });
  };

  if (classesLoading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-6 space-y-6">
        <Skeleton className="h-8 w-64" />
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((i) => <Skeleton key={i} className="h-24" />)}
        </div>
      </div>
    );
  }

  // Calculate overall stats
  const totalStudents = classes.reduce((sum, c) => sum + (c.learner_emails?.length || 0), 0);
  const activeClasses = classes.filter(c => c.active).length;
  const atRiskCount = riskFlags.filter(f => f.severity === "high").length;

  // Mock data for charts (replace with real data)
  const scoreDistribution = [
    { range: "0-40", count: 2 },
    { range: "41-60", count: 8 },
    { range: "61-80", count: 15 },
    { range: "81-100", count: 10 },
  ];

  const trendData = [
    { week: "Week 1", avgScore: 65 },
    { week: "Week 2", avgScore: 68 },
    { week: "Week 3", avgScore: 72 },
    { week: "Week 4", avgScore: 75 },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 py-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
            <BarChart3 className="w-7 h-7 text-indigo-600" />
            {t(lang, "Educator Dashboard", "Ideshibhodi Lothisha")}
          </h1>
          <p className="text-sm text-gray-500 mt-1">
            {t(lang, "Monitor and support your students", "Qapha futhi usekele abafundi bakho")}
          </p>
        </div>
        <Button variant="outline" size="sm">
          <Settings className="w-4 h-4 mr-2" />
          {t(lang, "Settings", "Izilungiselelo")}
        </Button>
      </div>

      {/* Overview Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <StatsCard
          icon={Users}
          label={t(lang, "Total Students", "Bonke Abafundi")}
          value={totalStudents}
          accent="bg-indigo-50 text-indigo-600"
        />
        <StatsCard
          icon={GraduationCap}
          label={t(lang, "Active Classes", "Amakilasi Asebenzayo")}
          value={activeClasses}
          accent="bg-emerald-50 text-emerald-600"
        />
        <StatsCard
          icon={TrendingUp}
          label={t(lang, "Avg Performance", "Ukusebenza Okuphakathi")}
          value="72%"
          accent="bg-violet-50 text-violet-600"
        />
        <StatsCard
          icon={Users}
          label={t(lang, "At Risk", "Engozini")}
          value={atRiskCount}
          accent="bg-red-50 text-red-600"
        />
      </div>

      {/* Main Content */}
      <Tabs defaultValue="overview" className="space-y-6">
        <TabsList>
          <TabsTrigger value="overview">{t(lang, "Overview", "Ukubuka")}</TabsTrigger>
          <TabsTrigger value="classes">{t(lang, "Classes", "Amakilasi")}</TabsTrigger>
          <TabsTrigger value="students">{t(lang, "Students", "Abafundi")}</TabsTrigger>
          <TabsTrigger value="analytics">{t(lang, "Analytics", "Ukuhlaziya")}</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 space-y-6">
              <AssessmentAnalytics 
                assessmentData={scoreDistribution}
                trendData={trendData}
              />
            </div>
            <RiskAlertsPanel 
              riskFlags={riskFlags}
              onResolve={handleResolveRisk}
            />
          </div>
        </TabsContent>

        <TabsContent value="classes" className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {classes.map((cls) => (
              <div key={cls.id} onClick={() => setSelectedClass(cls)} className="cursor-pointer">
                <ClassAnalyticsCard 
                  classData={{
                    name: cls.name,
                    learner_count: cls.learner_emails?.length || 0,
                    avg_mastery: 70, // Replace with real data
                    at_risk_count: 2, // Replace with real data
                    curriculum: cls.curriculum
                  }}
                />
              </div>
            ))}
          </div>

          {selectedClass && classAnalytics && (
            <Card className="mt-6">
              <CardHeader>
                <CardTitle>{selectedClass.name} - Detailed Analytics</CardTitle>
              </CardHeader>
              <CardContent>
                <StudentProgressTable 
                  students={classAnalytics.students || []}
                  onViewStudent={(student) => console.log("View", student)}
                />
              </CardContent>
            </Card>
          )}
        </TabsContent>

        <TabsContent value="students" className="space-y-6">
          <StudentProgressTable 
            students={classAnalytics?.students || []}
            onViewStudent={(student) => console.log("View", student)}
          />
        </TabsContent>

        <TabsContent value="analytics" className="space-y-6">
          <AssessmentAnalytics 
            assessmentData={scoreDistribution}
            trendData={trendData}
          />
        </TabsContent>
      </Tabs>
    </div>
  );
}