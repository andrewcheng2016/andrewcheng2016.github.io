import { getCv } from "@/lib/api";
import ProfessionalHomePage from "@/components/ProfessionalHomePage";

export default function Home() {
  const cv = getCv();
  return <ProfessionalHomePage cv={cv} />;
}
