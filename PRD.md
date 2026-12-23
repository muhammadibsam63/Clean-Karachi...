# CleanKarachi — Product Requirements

## Vision
One connected ecosystem empowering citizens, collection teams, municipal authorities, environmental organizations and volunteers to reduce waste, improve recycling, monitor air quality and heat, support urban cooling, and make environmental progress measurable in Karachi.

## Roles
Citizen, Collection Team, Municipal Authority, Environmental Organization, Super Admin. Strict server-side RBAC; no public privileged registration; organizations start Pending Verification.

## Core workflows
1. **Report lifecycle:** Submitted → Under Review → Approved/Rejected → Assigned → In Progress → Awaiting Verification → Resolved, with full status history. Teams submit evidence; only authorities verify/resolve.
2. **Campaigns:** Authority/verified-org creation, authority approval for org campaigns, volunteer registration, attendance verification, progress updates, gallery.
3. **Rewards:** Server-side points only for verified contributions (resolved report 50, verified task 30, verified attendance 25), deduplicated transactions, badges at 50/150/400.
4. **Environmental data:** Real Open-Meteo AQI + weather (MET Norway fallback), stored readings, honest unavailable states.
5. **EcoAI:** OpenRouter when configured; labelled Basic mode from guides/records otherwise. Never fabricates measurements or decisions.

## Public site
29 pages: Home (17 sections), About, Mission, How It Works, Impact, Report Waste, Live Map, Waste Management, Segregation/Recycling Guides, Recycling Centers, Campaigns (+detail), Tree Plantation, Urban Cooling, Air Quality, Heat Monitoring, Awareness, Community, Volunteer, Contact, FAQ, Login, Register, Forgot, Reset, Verify, Privacy, Terms, Accessibility, custom 404.

## Non-goals / honesty constraints
No fake statistics, AQI, weather, recycling centers, tree counts or locations. No public demo credentials. Green only inside photos/educational content; UI is Graphite Gold.
