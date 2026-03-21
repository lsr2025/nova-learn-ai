import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Shield, Users, CreditCard, Building2, Plus, Calendar } from "lucide-react";
import StatsCard from "../components/shared/StatsCard";
import { Skeleton } from "@/components/ui/skeleton";
import { toast } from "sonner";

export default function AdminDashboard() {
  const [user, setUser] = useState(null);
  const queryClient = useQueryClient();

  useEffect(() => {
    base44.auth.me().then(setUser).catch(() => {});
  }, []);

  // Fetch all subscriptions
  const { data: subscriptions = [], isLoading } = useQuery({
    queryKey: ["all-subscriptions"],
    queryFn: () => base44.entities.Subscription.list(),
    enabled: !!user && user.role === "admin",
  });

  // Fetch all tenants
  const { data: tenants = [] } = useQuery({
    queryKey: ["tenants"],
    queryFn: () => base44.entities.Tenant.list(),
    enabled: !!user && user.role === "admin",
  });

  const updateSubscriptionMutation = useMutation({
    mutationFn: ({ id, data }) => base44.entities.Subscription.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["all-subscriptions"] });
      toast.success("Subscription updated successfully");
    },
  });

  if (!user || user.role !== "admin") {
    return (
      <div className="max-w-7xl mx-auto px-4 py-6">
        <Card className="p-8 text-center">
          <Shield className="w-12 h-12 text-gray-400 mx-auto mb-4" />
          <h2 className="text-xl font-semibold text-gray-900 mb-2">Admin Access Required</h2>
          <p className="text-gray-600">You need administrator privileges to view this page.</p>
        </Card>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-6 space-y-6">
        <Skeleton className="h-8 w-64" />
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((i) => <Skeleton key={i} className="h-24" />)}
        </div>
      </div>
    );
  }

  const activeSubscriptions = subscriptions.filter(s => s.status === "active").length;
  const totalSeats = subscriptions.reduce((sum, s) => sum + (s.seats || 1), 0);
  const expiringNext30Days = subscriptions.filter(s => {
    if (!s.expires_at) return false;
    const daysUntilExpiry = Math.floor((new Date(s.expires_at) - new Date()) / (1000 * 60 * 60 * 24));
    return daysUntilExpiry > 0 && daysUntilExpiry <= 30;
  }).length;

  const getPlanBadgeColor = (plan) => {
    switch (plan) {
      case "district_license": return "bg-purple-100 text-purple-700";
      case "school_license": return "bg-blue-100 text-blue-700";
      case "premium_learner": return "bg-indigo-100 text-indigo-700";
      default: return "bg-gray-100 text-gray-700";
    }
  };

  const getStatusBadgeColor = (status) => {
    switch (status) {
      case "active": return "bg-emerald-100 text-emerald-700";
      case "trial": return "bg-amber-100 text-amber-700";
      case "expired": return "bg-red-100 text-red-700";
      default: return "bg-gray-100 text-gray-700";
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
            <Shield className="w-7 h-7 text-indigo-600" />
            Admin Dashboard
          </h1>
          <p className="text-sm text-gray-500 mt-1">
            Manage subscriptions, licenses, and system configuration
          </p>
        </div>
        <Button className="bg-indigo-600 hover:bg-indigo-700">
          <Plus className="w-4 h-4 mr-2" />
          New Subscription
        </Button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <StatsCard
          icon={CreditCard}
          label="Active Subscriptions"
          value={activeSubscriptions}
          accent="bg-indigo-50 text-indigo-600"
        />
        <StatsCard
          icon={Building2}
          label="Total Tenants"
          value={tenants.length}
          accent="bg-emerald-50 text-emerald-600"
        />
        <StatsCard
          icon={Users}
          label="Licensed Seats"
          value={totalSeats}
          accent="bg-violet-50 text-violet-600"
        />
        <StatsCard
          icon={Calendar}
          label="Expiring Soon"
          value={expiringNext30Days}
          accent="bg-amber-50 text-amber-600"
        />
      </div>

      {/* Subscriptions Table */}
      <Card>
        <CardHeader>
          <CardTitle>Subscription Management</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="rounded-lg border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Tenant/User</TableHead>
                  <TableHead>Plan Type</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Frameworks</TableHead>
                  <TableHead>Seats</TableHead>
                  <TableHead>Expires</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {subscriptions.map((sub) => (
                  <TableRow key={sub.id}>
                    <TableCell>
                      <div>
                        <p className="font-medium text-sm">
                          {sub.tenant_id || sub.billing_email}
                        </p>
                        <p className="text-xs text-gray-500">{sub.billing_email}</p>
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge className={getPlanBadgeColor(sub.plan_type)}>
                        {sub.plan_type.replace(/_/g, " ")}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <Badge className={getStatusBadgeColor(sub.status)}>
                        {sub.status}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <div className="flex flex-wrap gap-1">
                        {sub.allowed_frameworks?.map((fw) => (
                          <Badge key={fw} variant="outline" className="text-xs">
                            {fw}
                          </Badge>
                        ))}
                      </div>
                    </TableCell>
                    <TableCell>{sub.seats || 1}</TableCell>
                    <TableCell className="text-sm">
                      {sub.expires_at 
                        ? new Date(sub.expires_at).toLocaleDateString()
                        : "—"
                      }
                    </TableCell>
                    <TableCell className="text-right">
                      <Button variant="ghost" size="sm">
                        Edit
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}