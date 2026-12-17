// `o.id` fixa o id quando o nome exibido mudou: fichas salvas guardam o antigo.
// Construtores compactos para os catálogos de poder (evita repetir 8 campos
// em ~600 entradas). Sem I/O.
import { slug, type Power, type PowerCategory, type PowerReq } from "./types";

type Opts = { magic?: boolean; page?: number; gods?: string[]; id?: string };

// Poder de classe (id = "<classe>-<slug>": o mesmo nome existe em classes diferentes, ex. Ímpeto).
//  Ordem: classe, nome, descrição, texto do pré-requisito, req estruturado.
export function cp(classId: string, name: string, description: string, prerequisite = "—", req?: PowerReq, o: Opts = {}): Power {
  return { id: `${classId}-${slug(name)}`, name, category: "classe", classId, prerequisite, req, description, source: "JdA", ...o };
}

// Poder geral / concedido (categoria explícita).
export function gp(category: PowerCategory, name: string, description: string, prerequisite = "—", req?: PowerReq, o: Opts = {}): Power {
  return { id: slug(name), name, category, prerequisite, req, description, source: "JdA", ...o };
}
