// Objetos comuns que um investigador ou NPC carrega. O livro não dá regra própria
// a eles; servem para consulta e para montar o que o NPC leva consigo.
const G = (type: string, names: string[]) => names.map((name) => ({ name, type, detail: "" }));

export const GEAR = [
  ...G("Investigação", ["Lupa", "Câmera fotográfica", "Binóculo", "Caderno e lápis", "Gravador", "Mapa da região", "Kit de impressões digitais", "Jornal antigo", "Documentos falsos"]),
  ...G("Exploração", ["Lanterna elétrica", "Lampião a querosene", "Caixa de fósforos", "Corda (15 m)", "Bússola", "Pé de cabra", "Pá", "Cantil", "Mochila", "Barraca"]),
  ...G("Ferramentas", ["Gazuas", "Caixa de ferramentas", "Algemas", "Apito", "Relógio de bolso"]),
  ...G("Medicina", ["Maleta médica", "Kit de primeiros socorros", "Sedativo", "Morfina", "Sais de cheiro"]),
  ...G("Ocultismo", ["Tomo do Mythos", "Diário de um desaparecido", "Amuleto estranho", "Adaga ritual", "Vela negra", "Tábua ouija", "Crucifixo", "Água benta"]),
  ...G("Transporte", ["Automóvel", "Motocicleta", "Bicicleta", "Barco a remo"]),
];
