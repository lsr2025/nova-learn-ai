import React from "react";
import { Badge } from "@/components/ui/badge";

const colors = {
  NSC: "bg-emerald-100 text-emerald-800 border-emerald-200",
  IEB: "bg-violet-100 text-violet-800 border-violet-200",
  Cambridge: "bg-sky-100 text-sky-800 border-sky-200",
};

export default function CurriculumBadge({ curriculum, className = "" }) {
  return (
    <Badge variant="secondary" className={`${colors[curriculum] || "bg-gray-100 text-gray-700"} border font-medium text-xs ${className}`}>
      {curriculum}
    </Badge>
  );
}