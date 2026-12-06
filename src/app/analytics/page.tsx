import AnalyticsDashboard from "@/components/AnalyticsDashboard";
import { getReadingContent } from "@/lib/api";

export default function AnalyticsPage() {
  return <AnalyticsDashboard posts={getReadingContent()} />;
}
