import mongoose from "mongoose";
const { Schema } = mongoose;
const opts = { timestamps: true };
const ref = (r) => ({ type: Schema.Types.ObjectId, ref: r });

const User = new Schema({
  name: { type: String, required: true, trim: true, maxlength: 120 },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true, index: true },
  passwordHash: { type: String, required: true, select: false },
  role: { type: String, enum: ["citizen", "collection_team", "municipal_authority", "organization", "super_admin"], default: "citizen", index: true },
  phone: String, avatar: String, area: String,
  emailVerified: { type: Boolean, default: false },
  verifyToken: { type: String, select: false }, resetToken: { type: String, select: false }, resetExpires: Date,
  isActive: { type: Boolean, default: true },
  points: { type: Number, default: 0 },
  notificationPrefs: { email: { type: Boolean, default: true }, inApp: { type: Boolean, default: true } },
  organization: ref("Organization"), team: ref("CollectionTeam"),
  isSample: { type: Boolean, default: false },
}, opts);

const Profile = new Schema({ user: { ...ref("User"), unique: true }, bio: String, skills: [String], interests: [String], address: String, city: { type: String, default: "Karachi" } }, opts);

const ReportImage = new Schema({ report: ref("Report"), url: String, publicId: String, kind: { type: String, enum: ["before", "after", "evidence", "general"], default: "general" }, uploadedBy: ref("User") }, opts);

const Report = new Schema({
  reportId: { type: String, unique: true, index: true },
  title: { type: String, required: true, maxlength: 160 }, description: { type: String, required: true, maxlength: 4000 },
  category: { type: String, required: true, index: true }, materialCategory: String,
  severity: { type: String, enum: ["Low", "Medium", "High", "Critical"], default: "Medium" },
  status: { type: String, enum: ["Submitted", "Under Review", "Approved", "Rejected", "Assigned", "In Progress", "Awaiting Verification", "Resolved"], default: "Submitted", index: true },
  reporter: ref("User"), area: { type: String, index: true }, landmark: String, address: String,
  lat: Number, lng: Number, images: [String],
  assignedTeam: ref("CollectionTeam"), assignedTask: ref("CollectionTask"),
  rejectionReason: String, resolutionNote: String, resolvedAt: Date,
  quantityKg: Number, disposalInfo: String, isSample: { type: Boolean, default: false },
}, opts);
Report.index({ lat: 1, lng: 1 }); Report.index({ createdAt: -1 });

const ReportStatusHistory = new Schema({ report: { ...ref("Report"), index: true }, from: String, to: String, by: ref("User"), byRole: String, note: String }, opts);

const WasteCategory = new Schema({ name: { type: String, unique: true }, icon: String, description: String, disposalGuidance: String, recyclable: Boolean, isActive: { type: Boolean, default: true } }, opts);

const CollectionTeam = new Schema({ name: { type: String, required: true }, area: String, leader: ref("User"), members: [ref("User")], phone: String, vehicle: String, isActive: { type: Boolean, default: true }, isSample: { type: Boolean, default: false } }, opts);

const CollectionTask = new Schema({
  report: ref("Report"), team: { ...ref("CollectionTeam"), index: true }, assignedBy: ref("User"),
  title: String, instructions: String, priority: { type: String, enum: ["Low", "Normal", "High", "Urgent"], default: "Normal" },
  status: { type: String, enum: ["Assigned", "In Progress", "Evidence Submitted", "Verified", "Returned", "Cancelled"], default: "Assigned", index: true },
  scheduledFor: Date, startedAt: Date, completedAt: Date, verifiedAt: Date, verifiedBy: ref("User"),
  completionNotes: String, quantityKg: Number, disposalInfo: String, returnReason: String,
  kind: { type: String, enum: ["report", "collection_request", "scheduled"], default: "report" },
}, opts);

const TaskEvidence = new Schema({ task: { ...ref("CollectionTask"), index: true }, report: ref("Report"), images: [String], notes: String, submittedBy: ref("User") }, opts);

const Campaign = new Schema({
  title: { type: String, required: true, maxlength: 180 }, type: { type: String, index: true }, description: String,
  location: String, area: String, lat: Number, lng: Number, date: Date, endDate: Date,
  organizer: ref("User"), organization: ref("Organization"),
  status: { type: String, enum: ["Pending Approval", "Approved", "Rejected", "Ongoing", "Completed", "Cancelled"], default: "Pending Approval", index: true },
  capacity: Number, gallery: [String], progressUpdates: [{ text: String, at: { type: Date, default: Date.now }, by: ref("User") }],
  targetTrees: Number, verifiedTrees: { type: Number, default: 0 }, isSample: { type: Boolean, default: false },
}, opts);

const CampaignParticipant = new Schema({ campaign: { ...ref("Campaign"), index: true }, user: { ...ref("User"), index: true }, status: { type: String, enum: ["Registered", "Attended", "Absent", "Cancelled"], default: "Registered" }, attendanceVerifiedBy: ref("User") }, opts);
CampaignParticipant.index({ campaign: 1, user: 1 }, { unique: true });

const VolunteerProfile = new Schema({ user: { ...ref("User"), unique: true }, skills: [String], interests: [String], availability: String, area: String, hoursVerified: { type: Number, default: 0 } }, opts);

const Organization = new Schema({
  name: { type: String, required: true }, type: String, description: String, email: String, phone: String, website: String, area: String, logo: String,
  owner: ref("User"), verificationStatus: { type: String, enum: ["Pending", "Verified", "Rejected"], default: "Pending", index: true },
  verificationNote: String, documents: [String], isSample: { type: Boolean, default: false },
}, opts);

const RecyclingCenter = new Schema({ name: { type: String, required: true }, address: String, area: String, lat: Number, lng: Number, phone: String, email: String, materials: [String], hours: String, verified: { type: Boolean, default: false }, isActive: { type: Boolean, default: true }, addedBy: ref("User") }, opts);

const RecyclingGuide = new Schema({ title: { type: String, required: true }, material: { type: String, index: true }, summary: String, instructions: [String], doList: [String], dontList: [String], icon: String, published: { type: Boolean, default: true } }, opts);

const EnvironmentalReading = new Schema({ source: String, area: { type: String, default: "Karachi" }, temperature: Number, humidity: Number, windSpeed: Number, weatherCode: Number, pm25: Number, pm10: Number, usAqi: Number, europeanAqi: Number, measuredAt: { type: Date, index: true } }, opts);

const Notification = new Schema({ user: { ...ref("User"), index: true }, title: String, message: String, type: String, link: String, read: { type: Boolean, default: false, index: true } }, opts);

const RewardTransaction = new Schema({ user: { ...ref("User"), index: true }, points: Number, reason: String, refType: String, refId: String, dedupeKey: { type: String, unique: true, sparse: true } }, opts);

const Achievement = new Schema({ user: { ...ref("User"), index: true }, badge: String, description: String, dedupeKey: { type: String, unique: true, sparse: true } }, opts);

const AuditLog = new Schema({ actor: ref("User"), actorRole: String, action: { type: String, index: true }, entity: String, entityId: String, details: String }, opts);

const ContactMessage = new Schema({ name: String, email: String, subject: String, message: String, status: { type: String, enum: ["New", "Read", "Replied", "Closed"], default: "New" } }, opts);

const PlatformSettings = new Schema({ key: { type: String, unique: true }, value: Schema.Types.Mixed }, opts);

const AIConversation = new Schema({ user: ref("User"), title: String, messages: [{ role: String, content: String, at: { type: Date, default: Date.now } }] }, opts);

const ContentItem = new Schema({ type: { type: String, enum: ["faq", "article", "announcement", "awareness", "page"], index: true }, slug: String, title: String, body: String, category: String, published: { type: Boolean, default: true }, order: { type: Number, default: 0 } }, opts);

const Initiative = new Schema({ name: { type: String, required: true }, kind: { type: String, enum: ["Tree Plantation", "Green Space", "Urban Cooling", "Community Cooling"], default: "Tree Plantation" }, location: String, area: String, lat: Number, lng: Number, description: String, images: [String], organizer: ref("User"), organization: ref("Organization"), status: { type: String, enum: ["Proposed", "Approved", "In Progress", "Completed"], default: "Proposed" }, progress: { type: Number, default: 0 }, targetTrees: Number, verifiedTrees: { type: Number, default: 0 }, verificationNote: String, verified: { type: Boolean, default: false }, isSample: { type: Boolean, default: false } }, opts);

const CollectionRequest = new Schema({ user: ref("User"), material: String, quantityKg: Number, area: String, address: String, preferredDate: Date, notes: String, status: { type: String, enum: ["Requested", "Scheduled", "Assigned", "Completed", "Cancelled"], default: "Requested" }, team: ref("CollectionTeam") }, opts);

const defs = { User, Profile, Report, ReportImage, ReportStatusHistory, WasteCategory, CollectionTeam, CollectionTask, TaskEvidence, Campaign, CampaignParticipant, VolunteerProfile, Organization, RecyclingCenter, RecyclingGuide, EnvironmentalReading, Notification, RewardTransaction, Achievement, AuditLog, ContactMessage, PlatformSettings, AIConversation, ContentItem, Initiative, CollectionRequest };
export const M = Object.fromEntries(Object.entries(defs).map(([k, s]) => [k, mongoose.models[k] || mongoose.model(k, s)]));
export default M;
