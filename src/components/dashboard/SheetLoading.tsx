import Loading from "@/app/dashboard/loading";
import { SheetBalloon } from "@/components/backdrop/BattleBalloon";

// Abrindo uma ficha: os mesmos blocos das outras telas, com o balão da batalha por cima.
export default function SheetLoading() {
  return (
    <div className="bb-page">
      <Loading />
      <div className="bb-page__spot"><SheetBalloon /></div>
    </div>
  );
}
