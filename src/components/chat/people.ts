/** Cor de cada pessoa na mesa e no chat, sempre a mesma para a mesma conta. */
const PEOPLE = ["#f472b6", "#38bdf8", "#a3e635", "#fb923c", "#c084fc", "#facc15", "#2dd4bf", "#f87171"];

export const colorOf = (userId: string) => PEOPLE[[...userId].reduce((n, c) => (n * 31 + c.charCodeAt(0)) >>> 0, 7) % PEOPLE.length];
