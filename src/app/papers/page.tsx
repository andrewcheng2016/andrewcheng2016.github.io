import { getContent, getCv } from "@/lib/api";
import PapersList from "@/components/PapersList";

export default function PapersIndexPage() {
  const papers = getContent("papers");
  const cv = getCv();

  return <PapersList publications={cv.publications} papers={papers} />;
}