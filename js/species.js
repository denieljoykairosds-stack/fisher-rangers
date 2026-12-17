// FISH SPECIES LIST
// Each line is: [local name, English name, scientific name]
// To add a fish, copy a line and change the three names.
const OTHER_SPECIES = "OTHER / UNIDENTIFIED";

const SPECIES = [
  ["Alumahan", "Indian mackerel", "Rastrelliger kanagurta"],
  ["Apahap", "Barramundi / Asian sea bass", "Lates calcarifer"],
  ["Asuhos", "Silver sillago", "Sillago sihama"],
  ["Ayungin", "Silver therapon", "Leiopotherapon plumbeus"],
  ["Balo", "Hound needlefish", "Tylosurus crocodilus"],
  ["Banak", "Flathead grey mullet", "Mugil cephalus"],
  ["Bangus", "Milkfish", "Chanos chanos"],
  ["Bidbid", "Hawaiian ladyfish", "Elops hawaiensis"],
  ["Bisugo", "Japanese threadfin bream", "Nemipterus japonicus"],
  ["Biya", "Tank goby", "Glossogobius giuris"],
  ["Blue marlin", "Blue marlin", "Makaira nigricans"],
  ["Buan-buan", "Indo-Pacific tarpon", "Megalops cyprinoides"],
  ["Butanding", "Whale shark", "Rhincodon typus"],
  ["Dalag", "Striped snakehead / Mudfish", "Channa striata"],
  ["Dalagang-bukid", "Redbelly yellowtail fusilier", "Caesio cuning"],
  ["Danggit", "Mottled spinefoot / Rabbitfish", "Siganus fuscescens"],
  ["Dilis", "Commerson's anchovy", "Stolephorus commersonnii"],
  ["Dorado", "Mahi-mahi / Dolphinfish", "Coryphaena hippurus"],
  ["Espada", "Largehead hairtail", "Trichiurus lepturus"],
  ["Galunggong", "Shortfin scad / Round scad", "Decapterus macrosoma"],
  ["Gulyasan", "Skipjack tuna", "Katsuwonus pelamis"],
  ["Hasa-hasa", "Short mackerel", "Rastrelliger brachysoma"],
  ["Hito", "Bighead catfish", "Clarias macrocephalus"],
  ["Igat", "Giant mottled eel", "Anguilla marmorata"],
  ["Janitor fish", "Vermiculated sailfin catfish", "Pterygoplichthys disjunctivus"],
  ["Kanduli", "Manila sea catfish", "Arius manillensis"],
  ["Karpa", "Common carp", "Cyprinus carpio"],
  ["Kawakawa", "Mackerel tuna", "Euthynnus affinis"],
  ["Kitang", "Spotted scat", "Scatophagus argus"],
  ["Knifefish", "Clown featherback", "Chitala ornata"],
  ["Labahita", "Eyestripe surgeonfish", "Acanthurus dussumieri"],
  ["Lapu-lapu", "Orange-spotted grouper", "Epinephelus coioides"],
  ["Malakapas", "Whipfin silver-biddy", "Gerres filamentosus"],
  ["Malasugi", "Swordfish", "Xiphias gladius"],
  ["Mamali", "Fourfinger threadfin", "Eleutheronema tetradactylum"],
  ["Mangagat", "Mangrove red snapper", "Lutjanus argentimaculatus"],
  ["Martiniko", "Climbing perch", "Anabas testudineus"],
  ["Matambaka", "Bigeye scad", "Selar crumenophthalmus"],
  ["Maya-maya", "Malabar red snapper", "Lutjanus malabaricus"],
  ["Molmol", "Blue-barred parrotfish", "Scarus ghobban"],
  ["Pagi", "Blue-spotted stingray", "Neotrygon kuhlii"],
  ["Pampano", "Snubnose pompano", "Trachinotus blochii"],
  ["Pating", "Blacktip reef shark", "Carcharhinus melanopterus"],
  ["Salay-salay", "Yellowstripe scad", "Selaroides leptolepis"],
  ["Samaral", "Orange-spotted spinefoot", "Siganus guttatus"],
  ["Sapsap", "Common ponyfish", "Leiognathus equula"],
  ["Saramulyete", "Sulphur goatfish", "Upeneus sulphureus"],
  ["Suno", "Leopard coral grouper", "Plectropomus leopardus"],
  ["Talakitok", "Giant trevally", "Caranx ignobilis"],
  ["Tamban", "Goldstripe sardinella", "Sardinella gibbosa"],
  ["Tambakol", "Yellowfin tuna", "Thunnus albacares"],
  ["Tanigue", "Narrow-barred Spanish mackerel", "Scomberomorus commerson"],
  ["Tawilis", "Freshwater sardine", "Sardinella tawilis"],
  ["Tilapia", "Nile tilapia", "Oreochromis niloticus"],
  ["Torsilyo", "Great barracuda", "Sphyraena barracuda"],
  ["Tulingan", "Bullet tuna", "Auxis rochei"],
  ["Tunsoy", "Fringescale sardinella", "Sardinella fimbriata"]
];

// The name we save in the database, for example "Bangus (Milkfish)"
function speciesLabel(s) {
  return s[0] === s[1] ? s[0] : s[0] + " (" + s[1] + ")";
}

// Find fish whose local, English or scientific name contains the typed text
function searchSpecies(text) {
  const typed = text.trim().toLowerCase();
  if (!typed) return SPECIES;
  return SPECIES.filter(s => s.join(" ").toLowerCase().includes(typed));
}
