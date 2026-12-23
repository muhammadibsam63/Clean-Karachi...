export const GUIDES = [
  ["Plastic", "fa-bottle-water", "Bottles, bags and packaging", ["Rinse bottles and containers.", "Remove caps and labels where possible.", "Keep plastic dry and separate from food waste.", "Take clean plastic to a verified recycling point."], ["Rinse before recycling", "Flatten bottles to save space"], ["Do not burn plastic", "Do not mix with organic waste"]],
  ["Organic", "fa-apple-whole", "Food scraps and garden waste", ["Separate fruit, vegetable and food scraps.", "Compost where possible.", "Keep meat and oil out of home compost."], ["Compost garden waste", "Use a covered bin"], ["Do not mix with plastic or glass"]],
  ["Paper", "fa-newspaper", "Newspapers, notebooks, office paper", ["Keep paper dry.", "Remove plastic covers and staples.", "Bundle or box neatly."], ["Keep dry", "Reuse single-sided sheets"], ["Wet or oily paper cannot be recycled"]],
  ["Cardboard", "fa-box", "Boxes and packaging board", ["Flatten all boxes.", "Remove tape and plastic wrap.", "Keep dry and stacked."], ["Flatten boxes"], ["Do not leave cardboard in rain"]],
  ["Glass", "fa-wine-bottle", "Bottles and jars", ["Rinse jars and bottles.", "Handle broken glass with gloves and wrap it.", "Label broken glass clearly for collectors."], ["Rinse containers", "Wrap broken glass"], ["Never throw loose broken glass in mixed waste"]],
  ["Metal", "fa-gears", "Cans, tins and scrap metal", ["Rinse food tins.", "Keep sharp edges folded or wrapped.", "Separate aluminium from steel if possible."], ["Rinse cans"], ["Do not mix with batteries"]],
  ["Electronic Waste", "fa-plug", "Phones, batteries, cables, appliances", ["Never throw batteries in household waste.", "Keep e-waste dry and intact.", "Hand it only to an authorized e-waste handler.", "Remove personal data from devices first."], ["Use authorized handlers"], ["Do not burn cables", "Do not break batteries"]],
  ["Construction Waste", "fa-trowel-bricks", "Rubble, concrete, tiles, wood", ["Keep rubble separate from household waste.", "Arrange authorized removal for large loads.", "Never dump on roads, plots or drains."], ["Book authorized removal"], ["Illegal dumping blocks drains and roads"]],
  ["Mixed Waste", "fa-trash", "Waste that cannot be separated", ["Reduce mixed waste by segregating first.", "Bag it securely.", "Place it only at designated collection points."], ["Segregate before disposal"], ["Do not dump in open plots"]],
  ["Other", "fa-recycle", "Textiles, rubber and other materials", ["Check the material before disposal.", "Donate usable clothes and furniture.", "Ask EcoAI for guidance on unusual items."], ["Donate usable items"], ["Do not burn textiles or rubber"]],
].map(([material, icon, summary, instructions, doList, dontList]) => ({ title: `${material} Recycling Guide`, material, summary, instructions, doList, dontList, icon }));

export const FAQS = [
  ["How do I report garbage in my area?", "Create a free citizen account, open Report Waste, add a title, category, photo and map pin, then submit. You receive a unique report ID and can track every status change."],
  ["Who verifies that a report is resolved?", "A Municipal Authority user verifies the collection team's before-and-after evidence. Collection teams cannot verify their own work, and AI never marks a report resolved."],
  ["Is CleanKarachi free to use?", "Yes. Reporting waste, joining campaigns and volunteering are free for citizens."],
  ["How are reward points earned?", "Points are awarded by the server only for verified contributions, such as a resolved report you submitted or verified campaign attendance. Each award is recorded once and cannot be claimed twice."],
  ["Where does air quality data come from?", "Live readings come from the Open-Meteo air-quality and weather services for Karachi, shown with source and last-updated time. If the provider is unavailable, the page says so instead of showing invented values."],
  ["Can my organization run a cleanup campaign?", "Yes. Register as an Environmental Organization, complete verification, then create campaigns for authority approval."],
  ["What should I do with electronic waste?", "Keep batteries and devices dry and hand them to an authorized e-waste handler. Never burn cables or throw batteries in household waste."],
  ["How do I join a cleanup campaign?", "Open Cleanup Campaigns, choose an approved campaign and register. Your participation and verified attendance appear in your dashboard."],
].map(([title, body], i) => ({ type: "faq", title, body, order: i }));

export const ARTICLES = [
  ["Segregate at home in five minutes", "awareness", "Keep three containers: organic, recyclable (plastic, paper, metal, glass) and residual waste. Segregation at source makes collection faster, recycling possible and streets cleaner."],
  ["Why blocked drains flood our streets", "awareness", "Garbage dumped near drains blocks water flow during rain. Reporting blocked collection points early helps teams clear them before monsoon flooding."],
  ["Cooling Karachi, one street at a time", "article", "Shade trees, green spaces and reflective surfaces lower street temperatures. Verified plantation initiatives on CleanKarachi track real progress, tree by tree."],
  ["Plastic pollution and our coastline", "article", "Plastic left on streets reaches drains, then the sea. Beach cleanups plus everyday segregation keep plastic out of Karachi's coastline."],
].map(([title, type, body], i) => ({ type, title, body, order: i }));

export const SAMPLE_REPORTS = [
  ["Garbage pile near main road", "Garbage Piles", "Gulshan-e-Iqbal", "High", 24.918, 67.097, "Approved"],
  ["Overflowing bins at market entrance", "Overflowing Bins", "Saddar", "Medium", 24.861, 67.01, "Submitted"],
  ["Illegal dumping on empty plot", "Illegal Dumping", "Korangi", "Critical", 24.83, 67.135, "Assigned"],
  ["Plastic waste along footpath", "Plastic Pollution", "Clifton", "Medium", 24.813, 67.03, "In Progress"],
  ["Blocked collection point", "Blocked Collection Point", "Nazimabad", "High", 24.914, 67.032, "Under Review"],
  ["Construction rubble on street corner", "Construction Waste", "North Nazimabad", "High", 24.947, 67.038, "Submitted"],
  ["Street litter near bus stop", "Street Litter", "PECHS", "Low", 24.867, 67.055, "Resolved"],
  ["Dirty public space needs cleaning", "Dirty Public Space", "Lyari", "Medium", 24.873, 66.99, "Awaiting Verification"],
].map(([title, category, area, severity, lat, lng, status], i) => ({ title, category, area, severity, lat, lng, status, description: `Sample report (seeded for demonstration): ${title.toLowerCase()} in ${area}. Replace with real citizen reports in production.`, landmark: "Sample location", isSample: true, reportId: `CK-S${1001 + i}` }));

export const SAMPLE_CAMPAIGNS = [
  ["Clifton Beach Cleanup Drive", "Beach Cleanup", "Clifton", 24.81, 67.03, 7],
  ["Gulshan Tree Plantation Day", "Tree Plantation", "Gulshan-e-Iqbal", 24.92, 67.1, 14],
  ["Saddar Recycling Awareness Walk", "Public Awareness", "Saddar", 24.86, 67.01, 21],
].map(([title, type, area, lat, lng, days], i) => ({ title, type, area, lat, lng, location: `${area}, Karachi (sample)`, description: `Sample campaign seeded for demonstration. ${title} brings citizens and volunteers together for a cleaner, cooler Karachi.`, date: new Date(Date.now() + days * 864e5), status: "Approved", capacity: 100, isSample: true, targetTrees: type === "Tree Plantation" ? 200 : undefined }));
