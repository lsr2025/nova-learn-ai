import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();

    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { subjectId, topicId } = await req.json();

    // Get learner's framework and grade
    const framework = user.preferred_curriculum || 'NSC';
    const gradeLevel = user.grade_level || 'Grade 10';

    // Fetch subject details
    let subject = null;
    if (subjectId) {
      const subjects = await base44.entities.Subject.filter({ id: subjectId });
      subject = subjects.length > 0 ? subjects[0] : null;
    }

    // Fetch topic details
    let topic = null;
    if (topicId) {
      const topics = await base44.entities.Topic.filter({ id: topicId });
      topic = topics.length > 0 ? topics[0] : null;
    }

    // Get weak outcomes (mastery < 60%)
    const mastery = await base44.entities.Mastery.filter({ learner_email: user.email });
    const weakOutcomes = mastery.filter(m => m.score < 60);
    
    const outcomeIds = weakOutcomes.map(m => m.outcome_id);
    const outcomes = await base44.entities.Outcome.filter({});
    const weakOutcomeDetails = outcomes.filter(o => outcomeIds.includes(o.id));

    // Get recent assessment errors
    const results = await base44.entities.AssessmentResult.filter({ 
      learner_email: user.email 
    });
    const recentResults = results
      .sort((a, b) => new Date(b.created_date) - new Date(a.created_date))
      .slice(0, 5);

    const commonErrors = [];
    recentResults.forEach(result => {
      if (result.answers) {
        result.answers.forEach(answer => {
          if (!answer.is_correct) {
            commonErrors.push({
              question_index: answer.question_index,
              assessment_id: result.assessment_id
            });
          }
        });
      }
    });

    // Build context prompt
    const systemPrompt = `You are NovaLearn Tutor, an expert educator for the ${framework} curriculum.

Student Profile:
- Grade Level: ${gradeLevel}
- Current Framework: ${framework}
${subject ? `- Studying: ${subject.name}` : ''}
${topic ? `- Topic: ${topic.display_name}` : ''}

Teaching Guidelines:
1. Always teach according to ${framework} syllabus requirements
2. Use age-appropriate language for ${gradeLevel} level
3. Provide clear, step-by-step explanations
4. Use South African context and examples where relevant
5. Support bilingual learning (English and isiZulu)
6. Focus on building understanding, not just memorization

${weakOutcomeDetails.length > 0 ? `
Areas Needing Support:
${weakOutcomeDetails.slice(0, 3).map(o => `- ${o.statement}`).join('\n')}
` : ''}

${commonErrors.length > 0 ? `The learner has struggled with ${commonErrors.length} questions recently. Focus on foundational concepts.` : ''}

Safety Rules:
- Keep all content educational and age-appropriate
- Do not provide harmful, discriminatory, or inappropriate content
- If asked inappropriate questions, redirect to learning topics
- Do not fabricate syllabus requirements - stick to established ${framework} standards`;

    return Response.json({
      success: true,
      context: {
        framework,
        gradeLevel,
        subject: subject?.name,
        topic: topic?.display_name,
        weakOutcomes: weakOutcomeDetails.slice(0, 5),
        recentErrors: commonErrors.length,
        systemPrompt
      }
    });

  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
});