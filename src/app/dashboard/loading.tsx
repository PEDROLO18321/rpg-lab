import Carregando from "@/components/ui/Carregando";

// Aparece no clique, antes de o servidor responder. O atraso evita piscar
// quando a página chega logo. Cada nível de pasta precisa do seu: os dos sistemas
// e das áreas de mestre reexportam este.
export default function Loading() {
  return (
    <main
      id="conteudo"
      style={{
        minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center",
        animation: "page-enter 0.3s 150ms both",
      }}
    >
      <Carregando />
    </main>
  );
}
