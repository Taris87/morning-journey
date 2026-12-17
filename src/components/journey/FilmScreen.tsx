/** Films in public/journey, each in a wide and an upright version. */
const FILMS = [
  "press",
  "rise",
  "gate",
  "road",
  "platform",
  "boarding",
  "city",
  "entrance",
  "cabin",
  "lift",
  "corridor",
  "table",
];

/** Stills in public/journey/stills, packed like a film with a single frame. */
const STILLS = [
  "hall-dark",
  "hall",
  "press-empty",
  "tyre-bead",
  "tyre-carcass",
  "tyre-belt",
  "tyre-tread",
  "platform",
  "platform-shut",
  "board",
  "train",
  "valley",
  "land-river",
  "land-field",
  "land-forest",
  "land-meadow",
  "trees-1",
  "trees-2",
  "world-ticker",
  "world-tours",
  "world-agents",
  "world-agents-on",
  "world-kiosk",
  "world-cabin",
  "world-cabin-fog",
  "world-studio",
  "world-tunnel",
  "shot-ticker",
  "shot-tours",
  "shot-agents",
  "shot-casecobra",
  "shot-cabin",
  "shot-vital-light",
  "shot-vital-dark",
  "shot-application",
  "facade",
  "facade-lit",
  "door",
  "table",
];

const places = (names: string[], folder: string) =>
  JSON.stringify(Object.fromEntries(names.map((name) => [name, `${folder}/${name}.bin`])));

/** The place of the film behind the page. The painter adds its canvas here. */
export function FilmScreen() {
  return (
    <div
      className="j-film"
      aria-hidden="true"
      data-film-screen=""
      data-films={places(FILMS, "/journey")}
      data-pictures={places(STILLS, "/journey/stills")}
    />
  );
}
