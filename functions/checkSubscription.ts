import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();

    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const tenantId = user.tenant_id;
    
    if (!tenantId) {
      // Individual learner without tenant - check personal subscription
      const subscriptions = await base44.entities.Subscription.filter({ 
        billing_email: user.email,
        status: 'active'
      });
      
      if (subscriptions.length === 0) {
        // Default trial subscription
        return Response.json({
          active: true,
          plan_type: 'trial',
          allowed_frameworks: ['NSC'],
          features: {
            offline_packs: false,
            exam_simulator: false,
            ai_hours: 10
          },
          is_trial: true
        });
      }

      const sub = subscriptions[0];
      const expired = new Date(sub.expires_at) < new Date();
      
      return Response.json({
        active: !expired,
        plan_type: sub.plan_type,
        allowed_frameworks: sub.allowed_frameworks,
        features: sub.features || {},
        expires_at: sub.expires_at,
        is_trial: false
      });
    }

    // Tenant-based subscription
    const subscriptions = await base44.asServiceRole.entities.Subscription.filter({ 
      tenant_id: tenantId,
      status: 'active'
    });

    if (subscriptions.length === 0) {
      return Response.json({
        active: false,
        plan_type: null,
        allowed_frameworks: [],
        features: {},
        message: 'No active subscription for this institution'
      });
    }

    const sub = subscriptions[0];
    const expired = new Date(sub.expires_at) < new Date();

    return Response.json({
      active: !expired,
      plan_type: sub.plan_type,
      allowed_frameworks: sub.allowed_frameworks,
      features: sub.features || {},
      seats: sub.seats,
      expires_at: sub.expires_at
    });

  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
});