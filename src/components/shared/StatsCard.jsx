import React from "react";
import { Card } from "@/components/ui/card";

export default function StatsCard({ icon: Icon, label, value, accent = "bg-indigo-50 text-indigo-600", trend }) {
  return (
    <Card className="relative overflow-hidden p-5 hover:shadow-lg transition-shadow duration-300">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm text-gray-500 font-medium">{label}</p>
          <p className="text-2xl font-bold mt-1 text-gray-900">{value}</p>
          {trend && <p className="text-xs text-emerald-600 font-medium mt-1">{trend}</p>}
        </div>
        <div className={`p-3 rounded-xl ${accent}`}>
          <Icon className="w-5 h-5" />
        </div>
      </div>
    </Card>
  );
}