import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();

    if (user?.role !== 'admin') {
      return Response.json({ error: 'Forbidden: Admin access required' }, { status: 403 });
    }

    // Create demo tenants
    const demoSchool = await base44.asServiceRole.entities.Tenant.create({
      name: "NovaLearn Demo School (NSC)",
      slug: "demo-nsc",
      type: "school",
      primary_curriculum: "NSC",
      active: true
    });

    const cambridgeAcademy = await base44.asServiceRole.entities.Tenant.create({
      name: "NovaLearn Cambridge Academy",
      slug: "cambridge-academy",
      type: "academy",
      primary_curriculum: "Cambridge",
      active: true
    });

    // Create gradebands
    const gradebands = await Promise.all([
      base44.asServiceRole.entities.Gradeband.create({ label: "Grade 10", framework: "NSC", order_index: 1, age_range: "15-16" }),
      base44.asServiceRole.entities.Gradeband.create({ label: "Grade 11", framework: "NSC", order_index: 2, age_range: "16-17" }),
      base44.asServiceRole.entities.Gradeband.create({ label: "Grade 12", framework: "NSC", order_index: 3, age_range: "17-18" }),
      base44.asServiceRole.entities.Gradeband.create({ label: "IGCSE Year 1", framework: "Cambridge", order_index: 1, age_range: "14-15", alias: "IGCSE Y1" }),
      base44.asServiceRole.entities.Gradeband.create({ label: "IGCSE Year 2", framework: "Cambridge", order_index: 2, age_range: "15-16", alias: "IGCSE Y2" }),
    ]);

    // Create subjects
    const maths = await base44.asServiceRole.entities.NovaSubject.create({
      slug: "mathematics",
      display_name: "Mathematics",
      phase: "FET",
      canonical: true
    });

    const physicalSciences = await base44.asServiceRole.entities.NovaSubject.create({
      slug: "physical-sciences",
      display_name: "Physical Sciences",
      phase: "FET",
      canonical: true
    });

    // Create topics
    const quadraticTopic = await base44.asServiceRole.entities.Topic.create({
      subject_id: maths.id,
      slug: "quadratic-functions",
      display_name: "Quadratic Functions",
      description: "Solving and analysing quadratic equations",
      order_index: 1,
      tags: ["algebra", "functions"]
    });

    const linearTopic = await base44.asServiceRole.entities.Topic.create({
      subject_id: maths.id,
      slug: "linear-functions",
      display_name: "Linear Functions",
      description: "Equations of straight lines",
      order_index: 2,
      tags: ["algebra", "graphs"]
    });

    const forcesTopic = await base44.asServiceRole.entities.Topic.create({
      subject_id: physicalSciences.id,
      slug: "forces-and-motion",
      display_name: "Forces and Motion",
      description: "Newtonian mechanics foundations",
      order_index: 1,
      tags: ["physics", "mechanics"]
    });

    // Create outcomes
    const outcome1 = await base44.asServiceRole.entities.Outcome.create({
      topic_id: quadraticTopic.id,
      code: "NL-MATH-QF-01",
      statement: "Solve quadratic equations by factorisation",
      bloom_level: "Apply",
      difficulty: 2,
      hours_estimate: 3,
      prerequisite_codes: []
    });

    const outcome2 = await base44.asServiceRole.entities.Outcome.create({
      topic_id: quadraticTopic.id,
      code: "NL-MATH-QF-02",
      statement: "Use quadratic formula and complete the square",
      bloom_level: "Apply",
      difficulty: 3,
      hours_estimate: 4,
      prerequisite_codes: ["NL-MATH-QF-01"]
    });

    await base44.asServiceRole.entities.Outcome.create({
      topic_id: linearTopic.id,
      code: "NL-MATH-LF-01",
      statement: "Determine equation of a straight line from a graph",
      bloom_level: "Apply",
      difficulty: 2,
      hours_estimate: 2,
      prerequisite_codes: []
    });

    // Create curriculum standards
    const nscStandard = await base44.asServiceRole.entities.CurriculumStandard.create({
      framework: "NSC",
      version_tag: "CAPS_2024",
      gradeband_id: gradebands[0].id,
      subject_key: "Mathematics",
      unit_code: "ALG.QF.10",
      unit_name: "Quadratic equations",
      unit_path: "Algebra>Quadratics"
    });

    const iebStandard = await base44.asServiceRole.entities.CurriculumStandard.create({
      framework: "IEB",
      version_tag: "IEB_2025",
      gradeband_id: gradebands[0].id,
      subject_key: "Mathematics",
      unit_code: "MTH.10.QF.A",
      unit_name: "Quadratic equations & graphs",
      unit_path: "Algebra>Functions>Quadratic"
    });

    const cambridgeStandard = await base44.asServiceRole.entities.CurriculumStandard.create({
      framework: "Cambridge",
      version_tag: "CIE_2023",
      gradeband_id: gradebands[3].id,
      subject_key: "Mathematics",
      unit_code: "ALG.QF",
      unit_name: "Quadratic functions",
      unit_path: "4 Algebra and graphs>Quadratic functions"
    });

    // Create mappings
    await base44.asServiceRole.entities.Mapping.create({
      standard_id: nscStandard.id,
      maps_to_type: "Outcome",
      maps_to_id: outcome1.id,
      alignment: "exact",
      confidence: 0.95
    });

    await base44.asServiceRole.entities.Mapping.create({
      standard_id: iebStandard.id,
      maps_to_type: "Outcome",
      maps_to_id: outcome2.id,
      alignment: "narrower",
      confidence: 0.90
    });

    await base44.asServiceRole.entities.Mapping.create({
      standard_id: cambridgeStandard.id,
      maps_to_type: "Topic",
      maps_to_id: quadraticTopic.id,
      alignment: "related",
      confidence: 0.85
    });

    // Create equivalence
    await base44.asServiceRole.entities.Equivalence.create({
      left_outcome_id: outcome1.id,
      right_outcome_id: outcome2.id,
      relation: "related",
      rationale: "Building on factorisation skills"
    });

    // Create sample items
    const item1 = await base44.asServiceRole.entities.ItemBankItem.create({
      outcome_id: outcome1.id,
      subject_id: maths.id,
      kind: "mcq",
      stem_locale_ref: "What is the factorised form of x² - 5x + 6?",
      choices: [
        { text: "(x-2)(x-3)", correct: true },
        { text: "(x-1)(x-6)", correct: false },
        { text: "(x+2)(x+3)", correct: false },
        { text: "(x-3)(x+2)", correct: false }
      ],
      solution_model: { correct_index: 0, explanation: "x² - 5x + 6 = (x-2)(x-3)" },
      points: 1,
      cognitive: "apply",
      tags: ["factorisation", "quadratics"]
    });

    // Create demo assessments
    const nscMock = await base44.asServiceRole.entities.NovaAssessment.create({
      subject_id: maths.id,
      gradeband_id: gradebands[0].id,
      type: "mock",
      syllabus_tag: "NSC",
      time_limit_min: 90,
      item_count: 10,
      blueprint_json: {
        coverage: [
          {
            topic_slug: "quadratic-functions",
            outcome_codes: ["NL-MATH-QF-01", "NL-MATH-QF-02"],
            weight: 0.5,
            difficulty_mix: { "1": 0.2, "2": 0.4, "3": 0.3, "4": 0.1 }
          }
        ]
      }
    });

    // Create learning pack
    await base44.asServiceRole.entities.LearningPack.create({
      tenant_id: demoSchool.id,
      label: "Grade 10 Mathematics - Algebra Pack",
      syllabus: "NSC",
      subject_id: maths.id,
      gradeband_id: gradebands[0].id,
      version: "1.0",
      entries: [{ resource_id: outcome1.id, type: "outcome" }],
      bytes_estimate: 52428800,
      manifest_json: { resources: [], checksum: "demo-checksum" }
    });

    return Response.json({
      success: true,
      message: "NovaLearn Phase 1 curriculum seeded successfully",
      data: {
        tenants: 2,
        gradebands: gradebands.length,
        subjects: 2,
        topics: 3,
        outcomes: 3,
        standards: 3,
        mappings: 3
      }
    });

  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
});