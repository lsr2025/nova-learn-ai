import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();

    if (!user || (user.role !== 'admin' && user.user_role !== 'educator')) {
      return Response.json({ error: 'Forbidden' }, { status: 403 });
    }

    const { tenantId, subjectId, gradebandId, framework, topicIds } = await req.json();

    if (!subjectId || !framework) {
      return Response.json({ error: 'Missing required parameters' }, { status: 400 });
    }

    // Fetch subject
    const subjects = await base44.asServiceRole.entities.NovaSubject.filter({ id: subjectId });
    if (subjects.length === 0) {
      return Response.json({ error: 'Subject not found' }, { status: 404 });
    }
    const subject = subjects[0];

    // Fetch topics
    const allTopics = await base44.asServiceRole.entities.Topic.filter({ subject_id: subjectId });
    const topics = topicIds ? allTopics.filter(t => topicIds.includes(t.id)) : allTopics;

    // Fetch outcomes
    const topicIdList = topics.map(t => t.id);
    const outcomes = await base44.asServiceRole.entities.Outcome.filter({});
    const relevantOutcomes = outcomes.filter(o => topicIdList.includes(o.topic_id));

    // Fetch resources
    const resources = await base44.asServiceRole.entities.NovaResource.filter({});
    const relevantResources = resources.filter(r => 
      topicIdList.includes(r.topic_id) || relevantOutcomes.some(o => o.id === r.outcome_id)
    );

    // Fetch assessments
    const assessments = await base44.asServiceRole.entities.NovaAssessment.filter({ 
      subject_id: subjectId 
    });

    // Build manifest
    const manifest = {
      framework,
      subject: subject.slug,
      subject_name: subject.display_name,
      gradeband_id: gradebandId,
      topics: topics.map(t => ({
        id: t.id,
        slug: t.slug,
        name: t.display_name,
        tags: t.tags
      })),
      outcomes: relevantOutcomes.map(o => ({
        id: o.id,
        code: o.code,
        statement: o.statement,
        difficulty: o.difficulty
      })),
      resources: relevantResources.map(r => ({
        id: r.id,
        type: r.type,
        uri: r.uri,
        offline_ready: r.offline_ready,
        checksum: r.checksum || 'pending'
      })),
      assessments: assessments.map(a => ({
        id: a.id,
        type: a.type,
        item_count: a.item_count
      })),
      version: `${new Date().getFullYear()}.T${Math.ceil((new Date().getMonth() + 1) / 3)}`,
      generated_at: new Date().toISOString()
    };

    // Calculate total size estimate
    const bytesEstimate = relevantResources.reduce((sum, r) => {
      // Estimate: video=50MB, pdf=5MB, lesson=1MB
      const sizeMap = { video: 52428800, pdf: 5242880, lesson: 1048576 };
      return sum + (sizeMap[r.type] || 1048576);
    }, 0);

    // Create checksum
    const manifestString = JSON.stringify(manifest);
    const encoder = new TextEncoder();
    const data = encoder.encode(manifestString);
    const hashBuffer = await crypto.subtle.digest('SHA-256', data);
    const hashArray = Array.from(new Uint8Array(hashBuffer));
    const checksum = hashArray.map(b => b.toString(16).padStart(2, '0')).join('');

    // Create learning pack record
    const pack = await base44.asServiceRole.entities.LearningPack.create({
      tenant_id: tenantId,
      label: `${subject.display_name} - ${framework} Pack`,
      syllabus: framework,
      subject_id: subjectId,
      gradeband_id: gradebandId,
      version: manifest.version,
      entries: manifest.resources,
      bytes_estimate: bytesEstimate,
      checksum: `sha256:${checksum}`,
      manifest_json: manifest
    });

    return Response.json({
      success: true,
      pack_id: pack.id,
      manifest,
      size_mb: Math.round(bytesEstimate / 1048576),
      checksum: `sha256:${checksum}`,
      download_url: `/api/packs/${pack.id}/download`
    });

  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
});