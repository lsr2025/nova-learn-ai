import React from "react";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { ArrowUpRight, AlertTriangle, CheckCircle2, Clock } from "lucide-react";
import { Progress } from "@/components/ui/progress";

export default function StudentProgressTable({ students, onViewStudent }) {
  const getStatusIcon = (mastery) => {
    if (mastery >= 70) return <CheckCircle2 className="w-4 h-4 text-emerald-500" />;
    if (mastery >= 50) return <Clock className="w-4 h-4 text-amber-500" />;
    return <AlertTriangle className="w-4 h-4 text-red-500" />;
  };

  const getStatusText = (mastery) => {
    if (mastery >= 70) return "On Track";
    if (mastery >= 50) return "Needs Support";
    return "At Risk";
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg">Student Progress Overview</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="rounded-lg border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Student</TableHead>
                <TableHead>Mastery</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Last Active</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {students.map((student) => (
                <TableRow key={student.email}>
                  <TableCell>
                    <div>
                      <p className="font-medium text-sm">{student.full_name}</p>
                      <p className="text-xs text-gray-500">{student.email}</p>
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2 max-w-xs">
                      <Progress value={student.avg_mastery} className="h-2 flex-1" />
                      <span className="text-sm font-medium">{Math.round(student.avg_mastery)}%</span>
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      {getStatusIcon(student.avg_mastery)}
                      <span className="text-sm">{getStatusText(student.avg_mastery)}</span>
                    </div>
                  </TableCell>
                  <TableCell className="text-sm text-gray-600">
                    {student.last_active || "—"}
                  </TableCell>
                  <TableCell className="text-right">
                    <Button 
                      variant="ghost" 
                      size="sm"
                      onClick={() => onViewStudent(student)}
                    >
                      View
                      <ArrowUpRight className="w-3 h-3 ml-1" />
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </CardContent>
    </Card>
  );
}