import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();

    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const url = new URL(req.url);
    const classId = url.searchParams.get('classId');

    if (!classId) {
      return Response.json({ error: 'Missing classId parameter' }, { status: 400 });
    }

    // Fetch class details
    const classData = await base44.entities.Class.filter({ id: classId });
    if (classData.length === 0) {
      return Response.json({ error: 'Class not found' }, { status: 404 });
    }

    const classInfo = classData[0];
    const learnerEmails = classInfo.learner_emails || [];

    // Calculate metrics
    const activeStudents = learnerEmails.length;

    // Fetch mastery scores for all learners
    const masteryData = await base44.entities.Mastery.filter({});
    const classMastery = masteryData.filter(m => learnerEmails.includes(m.learner_email));
    
    const avgMasteryScore = classMastery.length > 0
      ? Math.round(classMastery.reduce((sum, m) => sum + m.score, 0) / classMastery.length)
      : 0;

    // Count assessments this term (last 3 months)
    const threeMonthsAgo = new Date();
    threeMonthsAgo.setMonth(threeMonthsAgo.getMonth() - 3);
    
    const allResults = await base44.entities.AssessmentResult.filter({});
    const termResults = allResults.filter(r => 
      learnerEmails.includes(r.learner_email) && 
      new Date(r.created_date) > threeMonthsAgo
    );
    const assessmentsThisTerm = termResults.length;

    // At-risk learners
    const riskFlags = await base44.entities.RiskFlag.filter({ resolved: false });
    const atRiskLearners = [...new Set(
      riskFlags
        .filter(r => learnerEmails.includes(r.learner_email))
        .map(r => r.learner_email)
    )].length;

    // Heatmap data: Topic vs Student grid
    const topics = await base44.entities.Topic.filter({ subject_id: classInfo.subject_id });
    const outcomes = await base44.entities.Outcome.filter({});
    
    const heatmapData = [];
    for (const learner of learnerEmails) {
      const learnerRow = { learner };
      for (const topic of topics) {
        const topicOutcomes = outcomes.filter(o => o.topic_id === topic.id);
        const topicMastery = classMastery.filter(m => 
          m.learner_email === learner && 
          topicOutcomes.some(o => o.id === m.outcome_id)
        );
        
        const avgTopicScore = topicMastery.length > 0
          ? topicMastery.reduce((sum, m) => sum + m.score, 0) / topicMastery.length
          : 0;
        
        learnerRow[topic.slug] = Math.round(avgTopicScore);
      }
      heatmapData.push(learnerRow);
    }

    // Assessment insights
    const cognitiveDistribution = {
      recall: 0,
      apply: 0,
      reason: 0,
      create: 0
    };
    
    const items = await base44.entities.ItemBankItem.filter({});
    items.forEach(item => {
      const cognitive = item.cognitive || 'recall';
      cognitiveDistribution[cognitive] = (cognitiveDistribution[cognitive] || 0) + 1;
    });

    return Response.json({
      overview: {
        activeStudents,
        avgMasteryScore,
        assessmentsThisTerm,
        atRiskLearners
      },
      heatmapData,
      cognitiveDistribution,
      classInfo
    });

  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
});