# CleanKarachi — Database Schema (MongoDB / Mongoose)

All schemas: timestamps, validation, indexes on status/role/area/date/foreign keys.

| Model | Purpose / key fields |
|---|---|
| User | name, email (unique), passwordHash (select:false), role (5), phone, avatar, area, emailVerified, verify/reset tokens, isActive, points, notificationPrefs, organization→, team→, isSample |
| Profile | user (unique), bio, skills, interests, address, city |
| Report | reportId (unique CK-…), title, description, category, materialCategory, severity, status (8), reporter→, area, landmark, address (private), lat/lng, images, assignedTeam→, assignedTask→, rejectionReason, resolutionNote, resolvedAt, quantityKg, disposalInfo, isSample |
| ReportImage | report→, url, publicId, kind, uploadedBy→ |
| ReportStatusHistory | report→, from, to, by→, byRole, note |
| WasteCategory | name (unique), icon, description, disposalGuidance, recyclable, isActive |
| CollectionTeam | name, area, leader→, members[], phone, vehicle, isActive, isSample |
| CollectionTask | report→, team→, assignedBy→, title, instructions, priority, status, scheduled/started/completed/verified dates, verifiedBy→, completionNotes, quantityKg, disposalInfo, returnReason, kind |
| TaskEvidence | task→, report→, images, notes, submittedBy→ |
| Campaign | title, type (7), description, location, area, lat/lng, date, organizer→, organization→, status, capacity, gallery, progressUpdates[], targetTrees, verifiedTrees, isSample |
| CampaignParticipant | campaign→ + user→ (unique pair), status, attendanceVerifiedBy→ |
| VolunteerProfile | user (unique), skills, interests, availability, area, hoursVerified |
| Organization | name, type, description, contact, area, owner→, verificationStatus, verificationNote, documents, isSample |
| RecyclingCenter | name, address, area, lat/lng, phone, email, materials[], hours, verified, isActive, addedBy→ |
| RecyclingGuide | title, material, summary, instructions[], doList[], dontList[], icon, published |
| EnvironmentalReading | source, area, temperature, humidity, windSpeed, weatherCode, pm25, pm10, usAqi, europeanAqi, measuredAt |
| Notification | user→, title, message, type, link, read |
| RewardTransaction | user→, points, reason, refType/refId, dedupeKey (unique) |
| Achievement | user→, badge, description, dedupeKey (unique) |
| AuditLog | actor→, actorRole, action, entity, entityId, details |
| ContactMessage | name, email, subject, message, status |
| PlatformSettings | key (unique), value (hero/announcement/SEO) |
| AIConversation | user→, title, messages[] |
| ContentItem | type (faq/article/announcement/awareness/page), title, body, published, order |
| Initiative | name, kind, location, area, lat/lng, description, images, organizer→, organization→, status, progress, targetTrees, verifiedTrees, verified, isSample |
| CollectionRequest | user→, material, quantityKg, area, address, preferredDate, notes, status, team→ |

Sample/demo documents carry `isSample: true` for production purge.
