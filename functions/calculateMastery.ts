import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();

    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { learnerEmail, outcomeId } = await req.json();

    if (!learnerEmail || !outcomeId) {
      return Response.json({ error: 'Missing required parameters' }, { status: 400 });
    }

    // Fetch assessment results for this outcome
    const assessments = await base44.entities.AssessmentResult.filter({ 
      learner_email: learnerEmail 
    });

    // Fetch progress for practice/completion
    const progress = await base44.entities.LearnerProgress.filter({ 
      learner_email: learnerEmail 
    });

    // Calculate assessment contribution (60% weight)
    const relevantAssessments = assessments.filter(a => {
      // Would need to check if assessment covers this outcome
      return true; // Simplified for now
    });
    
    const avgAssessmentScore = relevantAssessments.length > 0
      ? relevantAssessments.reduce((sum, a) => sum + (a.percentage || 0), 0) / relevantAssessments.length
      : 0;

    const assessmentContribution = avgAssessmentScore * 0.6;

    // Practice accuracy (30% weight) - based on first attempt correctness
    const practiceAccuracy = 75; // Placeholder - would calculate from activity attempts
    const practiceContribution = practiceAccuracy * 0.3;

    // Completion rate (10% weight)
    const completedCount = progress.filter(p => p.status === 'completed').length;
    const completionRate = progress.length > 0 ? (completedCount / progress.length) * 100 : 0;
    const completionContribution = completionRate * 0.1;

    // Weighted mastery score
    const masteryScore = assessmentContribution + practiceContribution + completionContribution;

    // Upsert mastery record
    const existing = await base44.entities.Mastery.filter({ 
      learner_email: learnerEmail, 
      outcome_id: outcomeId 
    });

    let mastery;
    if (existing.length > 0) {
      mastery = await base44.entities.Mastery.update(existing[0].id, {
        score: masteryScore,
        assessment_contribution: assessmentContribution,
        practice_contribution: practiceContribution,
        completion_contribution: completionContribution
      });
    } else {
      mastery = await base44.entities.Mastery.create({
        learner_email: learnerEmail,
        outcome_id: outcomeId,
        score: masteryScore,
        assessment_contribution: assessmentContribution,
        practice_contribution: practiceContribution,
        completion_contribution: completionContribution
      });
    }

    // Check for at-risk status
    const outcome = await base44.entities.Outcome.filter({ id: outcomeId });
    if (outcome.length > 0 && masteryScore < 50 && outcome[0].difficulty >= 3) {
      // Create risk flag if not exists
      const existingRisk = await base44.entities.RiskFlag.filter({
        learner_email: learnerEmail,
        outcome_id: outcomeId,
        resolved: false
      });

      if (existingRisk.length === 0) {
        const severity = masteryScore < 30 ? 'high' : 'medium';
        const suggestion = await generateIntervention(outcome[0], masteryScore);
        
        await base44.entities.RiskFlag.create({
          learner_email: learnerEmail,
          outcome_id: outcomeId,
          severity,
          reason: `Low mastery (${Math.round(masteryScore)}%) on difficult outcome`,
          suggestion,
          resolved: false
        });
      }
    }

    return Response.json({ mastery, atRisk: masteryScore < 50 });

  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
});

async function generateIntervention(outcome, score) {
  const suggestions = [
    'Schedule 1-on-1 tutoring session',
    'Assign prerequisite review exercises',
    'Provide worked examples with step-by-step solutions',
    'Use visual aids and manipulatives',
    'Break down into smaller sub-skills'
  ];
  
  return suggestions[Math.floor(Math.random() * suggestions.length)];
}