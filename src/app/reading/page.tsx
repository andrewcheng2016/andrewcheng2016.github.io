import MyReadingPage from "@/components/MyReadingPage";
import { getReadingContent } from "@/lib/api";

export default function ReadingIndexPage() {
  return <MyReadingPage posts={getReadingContent()} />;
}
