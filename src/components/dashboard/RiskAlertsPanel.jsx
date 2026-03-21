import React from "react";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { AlertTriangle, Lightbulb, X } from "lucide-react";

export default function RiskAlertsPanel({ riskFlags, onResolve }) {
  const getSeverityColor = (severity) => {
    switch (severity) {
      case "high": return "bg-red-100 text-red-700 border-red-200";
      case "medium": return "bg-amber-100 text-amber-700 border-amber-200";
      case "low": return "bg-blue-100 text-blue-700 border-blue-200";
      default: return "bg-gray-100 text-gray-700 border-gray-200";
    }
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="text-lg flex items-center gap-2">
            <AlertTriangle className="w-5 h-5 text-amber-600" />
            Risk Alerts
          </CardTitle>
          <Badge variant="outline">{riskFlags.length} active</Badge>
        </div>
      </CardHeader>
      <CardContent className="space-y-3">
        {riskFlags.length === 0 ? (
          <div className="text-center py-8 text-gray-500 text-sm">
            No active risk alerts
          </div>
        ) : (
          riskFlags.map((flag) => (
            <div 
              key={flag.id} 
              className={`p-3 rounded-lg border ${getSeverityColor(flag.severity)}`}
            >
              <div className="flex items-start justify-between gap-2 mb-2">
                <div className="flex-1">
                  <p className="font-medium text-sm">{flag.learner_name}</p>
                  <p className="text-xs mt-1">{flag.reason}</p>
                </div>
                <Button 
                  variant="ghost" 
                  size="icon" 
                  className="h-6 w-6"
                  onClick={() => onResolve(flag.id)}
                >
                  <X className="w-4 h-4" />
                </Button>
              </div>
              {flag.suggestion && (
                <div className="flex items-start gap-2 mt-2 p-2 bg-white/50 rounded">
                  <Lightbulb className="w-3 h-3 text-indigo-600 flex-shrink-0 mt-0.5" />
                  <p className="text-xs">{flag.suggestion}</p>
                </div>
              )}
            </div>
          ))
        )}
      </CardContent>
    </Card>
  );
}