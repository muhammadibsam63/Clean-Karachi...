import { CampaignDetailPage } from "@/components/pages-interactive";
export const metadata = { title: "Campaign Details" };
export default async function Page({ params }) { const { id } = await params; return <CampaignDetailPage id={id} />; }
