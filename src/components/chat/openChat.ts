// Pede ao botão Chat do site que abra uma conversa (perfil, lista de amigos).
export const OPEN_CHAT = "ff:open-chat";

export function openChat(channel: string) {
  window.dispatchEvent(new CustomEvent(OPEN_CHAT, { detail: channel }));
}
