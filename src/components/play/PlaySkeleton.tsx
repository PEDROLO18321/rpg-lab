import "./play.css";

/** Esqueleto da aba Jogar enquanto o chunk do PlayMode carrega: evita a aba "vazia". */
export function PlaySkeleton() {
  return (
    <div className="play-skel" role="status" aria-label="Carregando a aba Jogar">
      <div className="play-skel__block" style={{ height: 88 }} />
      <div className="play-skel__grid">
        <div className="play-skel__block" style={{ height: 320 }} />
        <div className="play-skel__block" style={{ height: 320 }} />
      </div>
    </div>
  );
}
