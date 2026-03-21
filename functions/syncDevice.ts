import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();

    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { deviceId, lastSync, pendingUploads } = await req.json();

    if (!deviceId) {
      return Response.json({ error: 'Missing deviceId' }, { status: 400 });
    }

    const lastSyncDate = lastSync ? new Date(lastSync) : new Date(0);

    // Phase 1: Metadata Sync
    const subjects = await base44.entities.NovaSubject.filter({});
    const updatedSubjects = subjects.filter(s => 
      new Date(s.updated_date) > lastSyncDate
    );

    const outcomes = await base44.entities.Outcome.filter({});
    const updatedOutcomes = outcomes.filter(o => 
      new Date(o.updated_date) > lastSyncDate
    );

    const riskFlags = await base44.entities.RiskFlag.filter({ 
      learner_email: user.email,
      resolved: false
    });

    // Phase 2: Media Sync - Check for new resources
    const resources = await base44.entities.NovaResource.filter({});
    const newResources = resources.filter(r => 
      r.offline_ready && new Date(r.updated_date) > lastSyncDate
    );

    // Process pending uploads
    const uploadResults = [];
    if (pendingUploads && pendingUploads.length > 0) {
      for (const upload of pendingUploads) {
        try {
          if (upload.type === 'evidence') {
            await base44.entities.LearnerEvidence.create({
              learner_email: user.email,
              module_id: upload.module_id,
              evidence_type: upload.evidence_type,
              file_url: upload.file_url,
              description: upload.description
            });
            uploadResults.push({ id: upload.local_id, status: 'success' });
          } else if (upload.type === 'workplace_log') {
            await base44.entities.WorkplaceLog.create({
              learner_email: user.email,
              module_id: upload.module_id,
              date: upload.date,
              hours: upload.hours,
              activity_description: upload.activity_description
            });
            uploadResults.push({ id: upload.local_id, status: 'success' });
          }
        } catch (err) {
          uploadResults.push({ id: upload.local_id, status: 'error', message: err.message });
        }
      }
    }

    // Update sync manifest
    const manifests = await base44.entities.SyncManifest.filter({ 
      device_id: deviceId,
      learner_email: user.email 
    });

    const syncData = {
      device_id: deviceId,
      learner_email: user.email,
      last_sync: new Date().toISOString(),
      sync_status: 'synced'
    };

    if (manifests.length > 0) {
      await base44.entities.SyncManifest.update(manifests[0].id, syncData);
    } else {
      await base44.entities.SyncManifest.create(syncData);
    }

    return Response.json({
      success: true,
      sync_timestamp: new Date().toISOString(),
      metadata: {
        subjects: updatedSubjects.length,
        outcomes: updatedOutcomes.length,
        risk_flags: riskFlags.length
      },
      media: {
        new_resources: newResources.length,
        resources: newResources.map(r => ({
          id: r.id,
          uri: r.uri,
          type: r.type,
          checksum: r.checksum
        }))
      },
      uploads: {
        processed: uploadResults.length,
        results: uploadResults
      }
    });

  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
});