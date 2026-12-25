export const LAUNCH = Date.parse("2026-12-25T00:00:00-03:00");
export const COLLECTIONS = [
  { id: "luz", title: "Luz", subtitle: "Para lo que está por comenzar", color: "#e0bc79", media: 2, wishes: [
    "Que este año encuentres claridad incluso en los días en que nada parezca tener sentido.",
    "Que nunca te falten motivos para volver a empezar, ni personas que te recuerden por qué vale la pena.",
    "Que tengas la calma de reconocer todo lo que ya lograste y la ilusión de descubrir lo que todavía no imaginás.",
    "Que cada pequeño paso te acerque a una vida que se parezca más a vos.",
    "Que encuentres tiempo para mirar hacia arriba, respirar profundo y disfrutar de lo que estás construyendo."
  ] },
  { id: "raices", title: "Raíces", subtitle: "Para lo que merece quedarse", color: "#b4c7ae", media: 0, wishes: [
    "Que en 2027 tengas más momentos que no necesites fotografiar para recordar para siempre.",
    "Que puedas celebrar lo simple, abrazar más fuerte y estar presente donde realmente importa.",
    "Que el trabajo que hacés con tanto esfuerzo también te deje tiempo para las personas que amás.",
    "Que nunca te falte un lugar al que volver, una mesa compartida y alguien con quien brindar.",
    "Que te acompañen personas que celebren tus alegrías y te abracen cuando no haya palabras."
  ] },
  { id: "vuelo", title: "Vuelo", subtitle: "Para lo que todavía no imaginás", color: "#d7a68f", media: 3, wishes: [
    "Que te animes a dar ese paso que venís postergando, aunque todavía no tengas todas las respuestas.",
    "Que tu próximo año esté lleno de decisiones valientes, encuentros inesperados y oportunidades que nazcan de tus ideas.",
    "Que los proyectos que hoy son apenas una posibilidad encuentren su momento para hacerse realidad.",
    "Que no midas tu valor por lo que queda pendiente, sino por la capacidad que tenés de seguir adelante.",
    "Que los desafíos del próximo año sean también la puerta a algo que hoy ni siquiera podés imaginar."
  ] }
];
export const MEDIA = [
  { video: "/Fotografia-2027.mp4", image: "/Fotografia.png" },
  { video: "/Pandulce-2027.mp4", image: "/Pandulce.png" },
  { video: "/Saludo-2027.mp4", image: "/Saludo.png" },
  { video: "/Vino-2027.mp4", image: "/Vino.png" }
];
export function countdown(now) {
  const total = Math.max(0, Math.ceil((LAUNCH - now) / 1000));
  return [Math.floor(total / 86400), Math.floor(total / 3600) % 24, Math.floor(total / 60) % 60, total % 60];
}
export function cleanName(value) {
  return String(value || "").replace(/[\u0000-\u001F\u007F]/g, "").trim().slice(0, 65);
}
export function getCollection(id) { return COLLECTIONS.find(c => c.id === id); }
export function validWish(value) {
  const c = getCollection(value?.collection);
  return Boolean(c && Number.isInteger(value.index) && value.index >= 0 && value.index < c.wishes.length && Number.isInteger(value.media) && value.media >= 0 && value.media < MEDIA.length);
}
export function chooseWish(id, random = Math.random) {
  const c = getCollection(id);
  if (!c) throw new Error("Deseo desconocido");
  return { collection: id, index: Math.floor(random() * c.wishes.length), media: random() < .35 ? 1 : c.media };
}
export function randomWish(random = Math.random) {
  const collection=COLLECTIONS[Math.floor(random()*COLLECTIONS.length)];
  return {collection:collection.id,index:Math.floor(random()*collection.wishes.length),media:Math.floor(random()*MEDIA.length)};
}
export function storageKey(name, preview = false) { return "d8-deseo-2027:" + (preview ? "preview:" : "") + encodeURIComponent(cleanName(name).toLocaleLowerCase("es-AR")); }
