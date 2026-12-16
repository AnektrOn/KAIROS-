import { notFound } from "next/navigation";
import { DragonStudio } from "@/components/dev/DragonStudio";

export const dynamic = "force-dynamic";

/**
 * Dev pose studio for the landing dragon.
 * Open: http://localhost:3000/dev/dragon
 */
export default function DragonDevPage() {
  if (process.env.NODE_ENV === "production") notFound();
  return <DragonStudio />;
}
