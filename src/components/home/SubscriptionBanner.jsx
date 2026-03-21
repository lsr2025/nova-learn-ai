import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Crown, CheckCircle2, Zap } from "lucide-react";

export default function SubscriptionBanner() {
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

  if (!subscription || !subscription.is_trial) return null;

  const plans = [
    {
      name: "Premium Learner",
      price: "R 199",
      period: "per month",
      features: [
        "All curricula (NSC, IEB, Cambridge, QCTO)",
        "Offline learning packs",
        "Unlimited AI tutoring",
        "Exam simulator",
        "Priority support"
      ]
    },
    {
      name: "School License",
      price: "R 2,499",
      period: "per year/seat",
      features: [
        "Multi-curriculum access",
        "Educator dashboard",
        "Class analytics",
        "POE generator",
        "Admin controls"
      ]
    }
  ];

  return (
    <Card className="p-6 border-2 border-indigo-200 bg-gradient-to-br from-indigo-50 to-violet-50">
      <div className="flex items-start justify-between mb-4">
        <div>
          <div className="flex items-center gap-2 mb-2">
            <Crown className="w-5 h-5 text-indigo-600" />
            <h3 className="font-bold text-gray-900">Unlock Full Potential</h3>
          </div>
          <p className="text-sm text-gray-600">
            You're on a trial plan. Upgrade to access all features.
          </p>
        </div>
        <Badge className="bg-amber-100 text-amber-700">Trial</Badge>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
        {plans.map((plan, i) => (
          <Card key={i} className="p-4 bg-white">
            <h4 className="font-semibold text-gray-900 mb-1">{plan.name}</h4>
            <div className="flex items-baseline gap-1 mb-3">
              <span className="text-2xl font-bold text-indigo-600">{plan.price}</span>
              <span className="text-xs text-gray-500">{plan.period}</span>
            </div>
            <ul className="space-y-2 mb-4">
              {plan.features.map((feature, j) => (
                <li key={j} className="flex items-start gap-2 text-xs text-gray-700">
                  <CheckCircle2 className="w-4 h-4 text-emerald-500 flex-shrink-0 mt-0.5" />
                  <span>{feature}</span>
                </li>
              ))}
            </ul>
            <Button className="w-full bg-indigo-600 hover:bg-indigo-700" size="sm">
              <Zap className="w-4 h-4 mr-2" />
              Upgrade Now
            </Button>
          </Card>
        ))}
      </div>
    </Card>
  );
}