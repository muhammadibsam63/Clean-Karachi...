export const ROLES = ["citizen", "collection_team", "municipal_authority", "organization", "super_admin"];
export const ROLE_LABELS = { citizen: "Citizen", collection_team: "Collection Team", municipal_authority: "Municipal Authority", organization: "Environmental Organization", super_admin: "Super Admin" };
export const ROLE_HOME = { citizen: "/citizen", collection_team: "/team", municipal_authority: "/authority", organization: "/organization", super_admin: "/admin" };
export const REPORT_CATEGORIES = ["Garbage Piles", "Overflowing Bins", "Illegal Dumping", "Plastic Pollution", "Blocked Collection Point", "Construction Waste", "Street Litter", "Dirty Public Space", "Other Environmental Concern"];
export const REPORT_STATUSES = ["Submitted", "Under Review", "Approved", "Rejected", "Assigned", "In Progress", "Awaiting Verification", "Resolved"];
export const MATERIAL_CATEGORIES = ["Plastic", "Organic", "Paper", "Cardboard", "Glass", "Metal", "Electronic Waste", "Construction Waste", "Mixed Waste", "Other"];
export const CAMPAIGN_TYPES = ["Neighborhood Cleanup", "Beach Cleanup", "Tree Plantation", "Recycling Drive", "Public Awareness", "Green Space Development", "Waste Collection"];
export const AREAS = ["Clifton", "DHA", "Saddar", "Gulshan-e-Iqbal", "North Nazimabad", "Korangi", "Malir", "Lyari", "Orangi Town", "Gulistan-e-Johar", "PECHS", "Nazimabad", "Landhi", "Shah Faisal", "New Karachi", "Other"];
export const KARACHI = { lat: 24.8607, lng: 67.0011 };
export const statusTone = (s) => ({
  Submitted: "#F2C96D", "Under Review": "#F59E0B", Approved: "#D6AD55", Rejected: "#DC2626",
  Assigned: "#E5B85C", "In Progress": "#F59E0B", "Awaiting Verification": "#F2C96D", Resolved: "#A3A3A3",
  Pending: "#F59E0B", Verified: "#D6AD55", Active: "#D6AD55", Completed: "#A3A3A3", Cancelled: "#DC2626",
  Open: "#D6AD55", Closed: "#737373", Draft: "#737373", Published: "#D6AD55",
}[s] || "#A3A3A3");
