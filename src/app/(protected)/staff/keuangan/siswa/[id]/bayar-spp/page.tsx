import { use } from "react";
import { StaffBayarSppLumpsumPage } from "./StaffBayarSppLumpsumPage";

export default function Page({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const siswaId = Number(id);

  return <StaffBayarSppLumpsumPage siswaId={siswaId} />;
}
