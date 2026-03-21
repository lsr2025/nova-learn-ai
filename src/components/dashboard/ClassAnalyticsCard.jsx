import React from "react";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Users, TrendingUp, TrendingDown, AlertCircle } from "lucide-react";
import { Progress } from "@/components/ui/progress";

export default function ClassAnalyticsCard({ classData }) {
  const { name, learner_count, avg_mastery, at_risk_count, curriculum } = classData;
  const trend = avg_mastery >= 70 ? "up" : avg_mastery >= 50 ? "stable" : "down";

  return (
    <Card className="hover:shadow-lg transition-shadow">
      <CardHeader>
        <div className="flex items-start justify-between">
          <div>
            <CardTitle className="text-base font-semibold">{name}</CardTitle>
            <div className="flex items-center gap-2 mt-1">
              <Badge variant="outline" className="text-xs">{curriculum}</Badge>
              <span className="text-xs text-gray-500 flex items-center gap-1">
                <Users className="w-3 h-3" />
                {learner_count} students
              </span>
            </div>
          </div>
          {trend === "up" ? (
            <TrendingUp className="w-5 h-5 text-emerald-500" />
          ) : trend === "down" ? (
            <TrendingDown className="w-5 h-5 text-red-500" />
          ) : (
            <div className="w-5 h-5 bg-amber-100 rounded-full" />
          )}
        </div>
      </CardHeader>
      <CardContent className="space-y-3">
        <div>
          <div className="flex items-center justify-between mb-1">
            <span className="text-xs text-gray-600">Average Mastery</span>
            <span className="text-sm font-semibold">{Math.round(avg_mastery)}%</span>
          </div>
          <Progress value={avg_mastery} className="h-2" />
        </div>
        {at_risk_count > 0 && (
          <div className="flex items-center gap-2 p-2 bg-red-50 rounded-lg">
            <AlertCircle className="w-4 h-4 text-red-600 flex-shrink-0" />
            <span className="text-xs text-red-700">
              {at_risk_count} student{at_risk_count > 1 ? 's' : ''} at risk
            </span>
          </div>
        )}
      </CardContent>
    </Card>
  );
}