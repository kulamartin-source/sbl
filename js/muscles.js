// Svaly, jejich vlákna, funkce, verdikty a zdroje. Čísla ve verdiktech se počítají z levers.js, ne opisují.
import { index, share, shareOf, SHOULDER } from './levers.js';

const pct = (v) => Math.round(v * 100) + ' %';
const DOI = (d) => 'https://doi.org/' + d;
export const SOURCES = {
  murray: ['Murray 1995, páky v lokti', DOI('10.1016/0021-9290(94)00114-j')],
  ackland: ['Ackland 2008, páky vláken v rameni', DOI('10.1111/j.1469-7580.2008.00965.x')],
  hik: ['Hik a Ackland 2019, přehled pák v rameni', DOI('10.1111/joa.12903')],
  nemeth: ['Németh a Ohlsén 1985, páky v kyčli', DOI('10.1016/0021-9290(85)90005-3')],
  maeoTri: ['Maeo 2023, triceps nad hlavou', DOI('10.1080/17461391.2022.2100279')],
  maeoHam: ['Maeo 2021, leg curl vsedě a vleže', DOI('10.1249/MSS.0000000000002523')],
  kinoshita: ['Kinoshita 2023, výpony vestoje a vsedě', DOI('10.3389/fphys.2023.1272106')],
  larsenQuad: ['Larsen 2025, sklon u leg extension', DOI('10.1080/02640414.2024.2444713')],
  larsenDelt: ['Larsen 2025, lateral raise s kladkou a jednoručkou', DOI('10.3389/fphys.2025.1611468')],
  attarieh: ['Attarieh 2025, preacher a Bayesian curl', DOI('10.1002/ejsc.12279')],
  plotkin: ['Plotkin 2023, dřep a hip thrust', DOI('10.3389/fphys.2023.1279170')],
  chaves: ['Chaves 2020, rovný a šikmý bench', DOI('10.70252/FDNB1158')],
  pelland: ['Pelland 2026, objem a růst', DOI('10.1007/s40279-025-02344-w')],
};

export const REGIONS = {
  'pec-clav': 'Klíčková vlákna', 'pec-stern': 'Hrudní vlákna', 'pec-cost': 'Žeberní vlákna',
  'delt-ant': 'Přední delt', 'delt-mid': 'Střední delt', 'delt-post': 'Zadní delt',
  'lat-iliac': 'Iliac vlákna', 'lat-lumb': 'Lumbální vlákna', 'lat-thor': 'Hrudní vlákna zad', teres: 'Teres major',
  'trap-up': 'Horní trapéz', 'trap-mid': 'Střední trapéz', 'trap-low': 'Dolní trapéz', rhomb: 'Rhomboidy',
  'bic-long': 'Dlouhá hlava', 'bic-short': 'Krátká hlava',
  brachialis: 'Brachialis', brachiorad: 'Brachioradialis',
  'tri-long': 'Dlouhá hlava', 'tri-lat': 'Laterální hlava', 'tri-med': 'Mediální hlava',
  'wrist-flex': 'Flexory zápěstí', 'wrist-ext': 'Extenzory zápěstí',
  'rec-fem': 'Rectus femoris', vasti: 'Vasty',
  'ham-bi': 'Hamstringy přes kyčel i koleno', 'ham-short': 'Krátká hlava bicepsu stehna',
  'glute-max': 'Gluteus maximus', 'glute-med': 'Gluteus medius a minimus',
  'add-mag': 'Adductor magnus', 'add-other': 'Ostatní adduktory',
  gastro: 'Gastrocnemius', soleus: 'Soleus',
  abs: 'Přímý břišní sval', obliq: 'Šikmé břišní svaly',
  erector: 'Vzpřimovače páteře',
};

// actions: [pohyb, kdo a jak]; fibres: [vlákna, pohyb a rovina, [cviky od nejlepšího]]
export const MUSCLES = [
  {
    id: 'prsa', name: 'Prsní sval', sub: 'Klíčková, hrudní a žeberní vlákna', regions: ['pec-clav', 'pec-stern', 'pec-cost'],
    actions: [['Horizontální addukce', 'Paže vodorovně před tělo, celý sval'], ['Flexe ramene', 'Klíčková vlákna'], ['Addukce', 'Hrudní a žeberní vlákna'], ['Vnitřní rotace', 'Celý sval, jen pomáhá']],
    fibres: [['pec-clav', 'Flexe ramene, sagitální rovina', ['tnf-press', 'incline-smith', 'low-high-fly']], ['pec-stern', 'Horizontální addukce', ['pec-deck', 'chest-press', 'bench-press']], ['pec-cost', 'Addukce shora dolů', ['high-low-fly', 'dips', 'decline-press']]],
    charts: [{ type: 'bars', group: 'flex', focus: 'Prsní sval', note: 'Přehled bere prsní sval jako celek. Ackland 2008 ho rozdělil: ve flexi patří klíčková vlákna k nejlepším, hrudní jen stabilizují a žeberní táhnou opačně, do extenze.' }, { type: 'growth', title: 'Který bench víc zvětšil horní prsa', text: 'Osm týdnů, 47 netrénovaných mužů. Ve druhém mezižebří, tedy nahoře, narostl prsní sval po incline o 0,62 cm víc než po rovném benchi. V dalších dvou místech rozdíl nebyl.' }],
    verdict: () => ['TNF press na horní prsa', 'Ve flexi ramene jsou klíčková vlákna mezi nejsilnějšími a zbytek prsou nepomáhá. TNF press je flexe s lokty u těla, takže z tlaků míří na horní prsa nejpřesněji. Podílí se na něm i přední delt, ten má ve flexi páku ještě větší.'],
    trust: [['Páky', 'Naměřeno na kadáverech'], ['Incline', 'Změřený růst, jedna studie'], ['TNF press', 'Odvozeno z pák, studie růstu není']],
    src: ['ackland', 'hik', 'chaves'],
  },
  {
    id: 'ramena', name: 'Ramena', sub: 'Přední, střední a zadní delt', regions: ['delt-ant', 'delt-mid', 'delt-post'],
    actions: [['Abdukce', 'Střední a přední delt'], ['Flexe', 'Přední delt'], ['Extenze', 'Zadní delt'], ['Horizontální abdukce', 'Zadní delt, paže vodorovně dozadu'], ['Rotace', 'Přední dovnitř, zadní ven']],
    fibres: [['delt-ant', 'Flexe ramene', ['shoulder-press', 'front-raise', 'tnf-press']], ['delt-mid', 'Abdukce', ['cable-lateral', 'db-lateral']], ['delt-post', 'Horizontální abdukce', ['cable-rear-delt', 'reverse-pec-deck', 'face-pull']]],
    charts: [{ type: 'bars', group: 'abd', focus: 'Střední delt', note: 'Vysoké číslo předního deltu táhne nahoru jedna studie (60 mm). Ostatní ho měly mezi 26 a 30 mm.' }, { type: 'bars', group: 'ext', focus: 'Zadní delt' }],
    verdict: () => ['Na střední delt klidně jednoručky', 'Kladka je těžká dole a jednoručky nahoře, přesto za osm týdnů u trénovaných lidí vyšel růst stejně. Vyber tu verzi, u které zvládneš víc poctivých sérií. Zadní delt izoluj s paží vodorovně, v extenzi ho přebije teres major.'],
    trust: [['Páky', 'Naměřeno na kadáverech'], ['Kladka a jednoručky', 'Změřený růst u trénovaných, jedna studie'], ['Zadní delt', 'Odvozeno z anatomie']],
    src: ['hik', 'ackland', 'larsenDelt'],
  },
  {
    id: 'lats', name: 'Lats a teres major', sub: 'Iliac, lumbální a hrudní vlákna', regions: ['lat-iliac', 'lat-lumb', 'lat-thor', 'teres'],
    actions: [['Addukce ramene', 'Hlavně iliac a lumbální vlákna, teres major'], ['Extenze ramene', 'Celý sval, větší páku má teres major'], ['Vnitřní rotace', 'Jen pomáhá']],
    fibres: [['lat-iliac', 'Addukce, frontální rovina', ['keenan-frontal', 'sa-pulldown', 'lat-pulldown']], ['lat-lumb', 'Addukce, frontální rovina', ['keenan-frontal', 'lat-pulldown', 'pull-up']], ['lat-thor', 'Extenze, sagitální rovina', ['lat-prayer', 'pullover-machine', 'close-pulldown']], ['teres', 'Extenze i addukce', ['keenan-sagittal', 'keenan-frontal']]],
    charts: [{ type: 'bars', group: 'add', focus: 'Lats' }, { type: 'bars', group: 'ext', focus: 'Lats', note: 'Čísla jsou průměry největších pák z více studií a každý sval ji má v jiném úhlu. U extenze se studie hodně liší, lats v nich měl od 14 do 40 mm.' }],
    verdict: () => ['Keenan flaps ve frontální rovině', `V addukci má lats páku průměrně 37 mm, v extenzi 27 mm. Jeho podíl na součtu pák je ${pct(shareOf(SHOULDER.add, 'Lats'))} proti ${pct(shareOf(SHOULDER.ext, 'Lats'))} a zadní delt při addukci nepomáhá. Mezi nejlepší adduktory patří právě iliac a lumbální vlákna, takže na ně patří pohyb po straně těla dolů.`],
    trust: [['Páky', 'Naměřeno na kadáverech'], ['Hrudní vlákna', 'Slabší jistota, cviky odvozené ze směru vláken'], ['Větší růst', 'Odhad. Studie, která by flaps porovnala, není.']],
    src: ['ackland', 'hik'],
  },
  {
    id: 'zada', name: 'Horní záda', sub: 'Trapézy a rhomboidy', regions: ['trap-up', 'trap-mid', 'trap-low', 'rhomb'],
    actions: [['Retrakce lopatek', 'Střední trapéz a rhomboidy'], ['Elevace', 'Horní trapéz, rhomboidy pomáhají'], ['Deprese', 'Dolní trapéz'], ['Rotace lopatky nahoru', 'Horní a dolní trapéz společně']],
    fibres: [['trap-up', 'Elevace lopatek', ['shrug']], ['trap-mid', 'Retrakce lopatek', ['kelso-shrug', 'chest-row']], ['trap-low', 'Zvedání paží šikmo nad hlavu', ['y-raise']], ['rhomb', 'Retrakce lopatek', ['kelso-shrug', 'chest-row']]],
    charts: [],
    verdict: () => ['Kelso shrug, když nechceš zapojit lats', 'Trapézy a rhomboidy hýbou lopatkou, ne paží. Kelso shrug je čistá retrakce bez ohýbání loktů, takže ho nelimituje biceps ani lats. Chest supported row je ale praktičtější základ, protože přidá i zadní delt.'],
    trust: [['Funkce svalů', 'Ověřená anatomie'], ['Páky', 'Použitelná čísla jsem nenašel, proto tu není graf'], ['Větší růst', 'Odhad ze směru vláken']],
    src: [],
  },
  {
    id: 'biceps', name: 'Biceps', sub: 'Dlouhá a krátká hlava', regions: ['bic-long', 'bic-short'],
    actions: [['Flexe lokte', 'Hlavní práce, obě hlavy'], ['Supinace', 'Vytáčí dlaň nahoru, obě hlavy'], ['Flexe ramene', 'Jen pomáhá, malá páka']],
    fibres: [['bic-long', 'Flexe lokte se supinací', ['toosa-curl', 'preacher-curl', 'bayesian-curl']], ['bic-short', 'Flexe lokte se supinací', ['toosa-curl', 'preacher-curl', 'db-curl']]],
    charts: [{ type: 'elbow', muscle: 'bic', curls: ['toosa-curl', 'preacher-curl', 'db-curl'] }],
    verdict: null,
    trust: [['Odpor', 'Spočítáno z polohy paže a gravitace'], ['Páky', 'Naměřeno na dvou kadáverech, graf ukazuje jeden. U druhého vyšel stejný směr.'], ['Podíl páky', 'Není to podíl práce, svaly mají různou sílu. U natažené ruky navíc autoři páku brachioradialis nejspíš podměřili, takže skutečný rozdíl bude menší.'], ['Větší růst', 'Odhad. Studii, která by tyhle tři cviky porovnala, nemáme.']],
    extra: ['Záleží na poloze ramene?', 'Preacher curl a Bayesian curl se stejným průběhem odporu daly za deset týdnů stejný růst obou hlav. Natáhnout dlouhou hlavu v rameni tedy samo o sobě nestačilo.'],
    src: ['murray', 'attarieh'],
  },
  {
    id: 'flexory', name: 'Brachialis a brachioradialis', sub: 'Další flexory lokte vedle bicepsu', regions: ['brachialis', 'brachiorad'],
    actions: [['Flexe lokte', 'Oba svaly, v každém úchopu'], ['Návrat do neutrálu', 'Brachioradialis srovná předloktí palcem nahoru']],
    lead: 'Brachialis leží na paži pod bicepsem a kříží jen loket. Brachioradialis začíná nad loktem a běží po palcové straně předloktí.',
    fibres: [['brachialis', 'Flexe lokte bez supinace', ['hammer-curl', 'reverse-curl', 'preacher-curl']], ['brachiorad', 'Flexe lokte kolem 90° a víc', ['hammer-curl', 'reverse-curl']]],
    charts: [{ type: 'elbow', muscle: 'brd', curls: ['hammer-curl', 'reverse-curl', 'db-curl', 'toosa-curl'] }],
    verdict: null,
    trust: [['Odpor', 'Spočítáno z polohy paže a gravitace'], ['Páky', 'Naměřeno na dvou kadáverech, oba svaly jen v neutrálním úchopu'], ['Větší růst', 'Odhad z pák']],
    src: ['murray'],
  },
  {
    id: 'triceps', name: 'Triceps', sub: 'Dlouhá, laterální a mediální hlava', regions: ['tri-long', 'tri-lat', 'tri-med'],
    actions: [['Extenze lokte', 'Všechny tři hlavy'], ['Extenze a addukce ramene', 'Jen dlouhá hlava, jako jediná kříží rameno']],
    fibres: [['tri-long', 'Extenze lokte s paží nad hlavou', ['overhead-ext', 'katana-ext', 'skullcrusher']], ['tri-lat', 'Extenze lokte', ['overhead-ext', 'jm-press', 'crossbody-pushdown']], ['tri-med', 'Extenze lokte', ['overhead-ext', 'jm-press', 'crossbody-pushdown']]],
    charts: [{ type: 'triceps' }, { type: 'growth', title: 'Růst za 12 týdnů', unit: '%', rows: [['Dlouhá hlava, nad hlavou', 28.5, 1], ['Dlouhá hlava, u těla', 19.6], ['Laterální a mediální, nad hlavou', 14.6, 1], ['Laterální a mediální, u těla', 10.5]] }],
    verdict: () => ['Extenze nad hlavou', 'Loket natahuje skoro jen triceps, takže se tu o páku nemá s kým dělit. Rozhoduje délka svalu. S paží nad hlavou narostly víc všechny hlavy, i když byla váha o třetinu nižší.'],
    trust: [['Páka', 'Naměřeno na kadáveru'], ['Nad hlavou', 'Změřený růst, 21 lidí, každá paže jinak'], ['JM press', 'Odvozeno z pohybu, studie růstu není']],
    src: ['maeoTri', 'murray'],
  },
  {
    id: 'predlokti', name: 'Předloktí', sub: 'Flexory a extenzory zápěstí', regions: ['wrist-flex', 'wrist-ext'],
    actions: [['Flexe zápěstí', 'Vnitřní strana předloktí'], ['Extenze zápěstí', 'Vnější strana předloktí'], ['Stisk', 'Flexory prstů, pracují při každém tahu']],
    fibres: [['wrist-flex', 'Flexe zápěstí', ['wrist-curl']], ['wrist-ext', 'Extenze zápěstí', ['wrist-ext', 'reverse-curl']]],
    charts: [],
    verdict: () => ['Obě strany zvlášť', 'Flexory zaměstná každý přítah, extenzory skoro nic. Když chceš předloktí dorovnat, začni u extenze zápěstí.'],
    trust: [['Funkce svalů', 'Ověřená anatomie'], ['Páky', 'Zatím bez grafu'], ['Větší růst', 'Odhad']],
    src: [],
  },
  {
    id: 'kvadriceps', name: 'Kvadriceps', sub: 'Rectus femoris a tři vasty', regions: ['rec-fem', 'vasti'],
    actions: [['Extenze kolene', 'Všechny čtyři hlavy'], ['Flexe kyčle', 'Jen rectus femoris, jako jediný kříží kyčel']],
    fibres: [['rec-fem', 'Extenze kolene s nataženější kyčlí', ['leg-extension']], ['vasti', 'Extenze kolene', ['hack-squat', 'leg-press', 'leg-extension']]],
    charts: [{ type: 'growth', title: 'Sklon opěrky u leg extension', text: 'Deset týdnů, 22 netrénovaných mužů, každá noha v jiném úhlu. Rectus femoris narostl jasně víc při 40° v kyčli než při 90°. U vastu lateralis rozdíl nebyl.' }],
    verdict: () => ['Dřepový cvik a k němu zakloněná leg extension', 'Rectus femoris při dřepu zároveň brzdí kyčel, takže se skoro neprotáhne ani nezkrátí. Leg extension v záklonu ho zatíží nataženého. Vasty dostanou svoje z obou.'],
    trust: [['Sklon opěrky', 'Změřený růst, jedna studie'], ['Dřep a rectus femoris', 'Odvozeno z anatomie'], ['Páky', 'Použitelná čísla jsem nenašel, proto tu není graf']],
    src: ['larsenQuad'],
  },
  {
    id: 'hamstringy', name: 'Hamstringy', sub: 'Semitendinosus, semimembranosus, biceps femoris', regions: ['ham-bi', 'ham-short'],
    actions: [['Flexe kolene', 'Všechny čtyři části'], ['Extenze kyčle', 'Všechny kromě krátké hlavy bicepsu stehna']],
    lead: 'Semitendinosus, semimembranosus a dlouhá hlava bicepsu stehna kříží kyčel i koleno. Krátká hlava kříží jen koleno.',
    fibres: [['ham-bi', 'Flexe kolene s ohnutou kyčlí, extenze kyčle', ['seated-leg-curl', 'rdl', 'back-ext']], ['ham-short', 'Flexe kolene', ['seated-leg-curl', 'lying-leg-curl']]],
    charts: [{ type: 'growth', title: 'Leg curl, růst za 12 týdnů', unit: '%', rows: [['Celé hamstringy, vsedě', 14, 1], ['Celé hamstringy, vleže', 9], ['Krátká hlava, vsedě', 10, 1], ['Krátká hlava, vleže', 9]] }, { type: 'hip', focus: 'Hamstringy' }],
    verdict: () => ['Seated leg curl', 'Ohnutá kyčel natáhne hamstringy, které ji kříží, a ty pak rostou víc. Krátká hlava kyčel nekříží a na poloze jí nezáleželo, přesně jak by ses z anatomie domyslel. K tomu přidej RDL, protože zatíží kyčelní konec.'],
    trust: [['Vsedě a vleže', 'Změřený růst, 20 lidí, každá noha jinak'], ['Páky v kyčli', 'Naměřeno na kadáverech a CT'], ['RDL', 'Odvozeno z anatomie']],
    src: ['maeoHam', 'nemeth'],
  },
  {
    id: 'hyzde', name: 'Hýždě', sub: 'Gluteus maximus, medius a minimus', regions: ['glute-max', 'glute-med'],
    actions: [['Extenze kyčle', 'Gluteus maximus'], ['Zevní rotace', 'Gluteus maximus'], ['Abdukce', 'Gluteus medius a minimus, horní vlákna maximu']],
    fibres: [['glute-max', 'Extenze kyčle', ['hip-thrust', 'back-ext', 'squat']], ['glute-med', 'Abdukce kyčle', ['hip-abduction']]],
    charts: [{ type: 'hip', focus: 'Gluteus maximus' }, { type: 'growth', title: 'Hip thrust proti dřepu', text: 'Devět týdnů, 34 netrénovaných lidí. Hýždě narostly podobně. Dřep k tomu víc zvětšil kvadricepsy a adduktory, hamstringy se skoro nezměnily ani u jednoho.' }],
    verdict: () => ['Hip thrust i dřep, oba fungují', 'Páka gluteu maximu je největší v natažené kyčli a s ohýbáním klesá. To mluví pro hip thrust. Růst ale vyšel podobně, takže tady páka sama nerozhoduje a dřep to zjevně dohání prací v natažení.'],
    trust: [['Páky', 'Naměřeno na kadáverech a CT'], ['Hip thrust a dřep', 'Změřený růst, jedna studie. Část autorů prodává stroje na hip thrust.'], ['Gluteus medius', 'Odvozeno z anatomie']],
    src: ['nemeth', 'plotkin'],
  },
  {
    id: 'adduktory', name: 'Adduktory', sub: 'Adductor magnus a ostatní', regions: ['add-mag', 'add-other'],
    actions: [['Addukce kyčle', 'Všechny'], ['Extenze kyčle', 'Adductor magnus, nejvíc v hlubokém ohnutí'], ['Flexe kyčle', 'Ostatní adduktory, jen pomáhají']],
    fibres: [['add-mag', 'Extenze z hlubokého ohnutí, addukce', ['squat', 'hip-adduction']], ['add-other', 'Addukce kyčle', ['hip-adduction']]],
    charts: [{ type: 'hip', focus: 'Adductor magnus' }],
    verdict: () => ['Stroj na addukci a hluboký dřep', 'Páka adductoru magnu roste zhruba do 75° ohnutí kyčle, takže pracuje hlavně dole ve dřepu. V porovnání s hip thrustem dřep adduktory opravdu zvětšil víc. Ostatní adduktory potřebují addukci.'],
    trust: [['Páky', 'Naměřeno na kadáverech a CT'], ['Dřep', 'Změřený růst, jedna studie'], ['Stroj', 'Odvozeno z anatomie']],
    src: ['nemeth', 'plotkin'],
  },
  {
    id: 'lytka', name: 'Lýtka', sub: 'Gastrocnemius a soleus', regions: ['gastro', 'soleus'],
    actions: [['Plantární flexe', 'Oba svaly, propnutí špičky'], ['Flexe kolene', 'Jen gastrocnemius, jen pomáhá']],
    fibres: [['gastro', 'Plantární flexe s nataženým kolenem', ['standing-calf']], ['soleus', 'Plantární flexe', ['standing-calf', 'seated-calf']]],
    charts: [{ type: 'growth', title: 'Výpony, růst za 12 týdnů', unit: '%', rows: [['Gastrocnemius lat., vestoje', 12.4, 1], ['Gastrocnemius lat., vsedě', 1.7], ['Gastrocnemius med., vestoje', 9.2, 1], ['Gastrocnemius med., vsedě', 0.6], ['Soleus, vestoje', 2.1, 1], ['Soleus, vsedě', 2.9]] }],
    verdict: () => ['Výpony vestoje', 'Gastrocnemius kříží koleno a s ohnutou nohou je zkrácený. Vsedě skoro nenarostl. Soleus rostl v obou polohách podobně, takže vestoje pokryješ oba.'],
    trust: [['Vestoje a vsedě', 'Změřený růst, 14 lidí, každá noha jinak'], ['Páky', 'Použitelná čísla jsem nenašel, proto tu není graf']],
    src: ['kinoshita'],
  },
  {
    id: 'bricho', name: 'Břicho', sub: 'Přímý a šikmé břišní svaly', regions: ['abs', 'obliq'],
    actions: [['Flexe páteře', 'Přímý sval, šikmé pomáhají'], ['Podsazení pánve', 'Přímý sval'], ['Rotace a úklon', 'Šikmé svaly']],
    fibres: [['abs', 'Flexe páteře se zátěží', ['cable-crunch', 'leg-raise', 'ab-wheel']], ['obliq', 'Rotace trupu', ['woodchop']]],
    charts: [],
    verdict: () => ['Cable crunch', 'Zatíží celý pohyb páteře a váhu přidáš po kilech. U zvedání nohou pracuje břicho až ve chvíli, kdy podsadíš pánev, předtím jen drží.'],
    trust: [['Funkce svalů', 'Ověřená anatomie'], ['Páky', 'Zatím bez grafu'], ['Větší růst', 'Odhad']],
    src: [],
  },
  {
    id: 'vzprimovace', name: 'Vzpřimovače páteře', sub: 'Dlouhé svaly podél páteře', regions: ['erector'],
    actions: [['Extenze páteře', 'Oba sloupce svalů podél páteře'], ['Úklon', 'Jedna strana'], ['Držení trupu', 'Izometrie při mrtvém tahu, dřepu a přítazích']],
    fibres: [['erector', 'Extenze páteře', ['spinal-ext', 'deadlift']]],
    charts: [],
    verdict: () => ['Nejspíš stačí, co už děláš', 'Mrtvý tah, dřep a přítahy je zatěžují izometricky. Samostatný cvik přidej, až když je chceš cíleně zvětšit, a začni s malou vahou.'],
    trust: [['Funkce svalů', 'Ověřená anatomie'], ['Větší růst', 'Odhad']],
    src: [],
  },
];

export const muscleOf = Object.fromEntries(MUSCLES.flatMap((m) => m.regions.map((r) => [r, m])));

// Verdikty pro flexory lokte se skládají z vypočtených podílů.
export function elbowVerdict(muscle, curl) {
  const at = (a) => pct(share(muscle, a, curl.grip)), i = index(muscle, curl.tilt, curl.grip);
  if (muscle === 'bic') {
    return {
      'toosa-curl': ['nejlepší z těchto tří', `Nejtěžší je při 30° ohnutí, skoro v natažení. Biceps tam má ${at(30)} páky, při 90° už jen ${at(90)}, protože ho přeroste brachioradialis. Samotná páka bicepsu je největší kolem 70 až 80°, výhoda je tedy v podílu proti ostatním flexorům.`],
      'preacher-curl': ['skoro stejně dobrý', `Nejtěžší je při 45°, kde má biceps ${at(45)} páky. Od toosa curl se liší jen málo, takže klidně vyber ten, na který máš v gymu místo.`],
      'db-curl': ['víc práce pro brachioradialis', `Nejtěžší je při 90°, kde má biceps ${at(90)} páky a největší má brachioradialis. V natažení je odpor malý.`],
    }[curl.id];
  }
  const rest = pct(1 - index('bic', curl.tilt, curl.grip));
  return {
    'hammer-curl': ['nejlepší základ', `Neutrální úchop zmenší páku bicepsu a nejtěžší bod je při 90°, kde vede brachioradialis. Průměrně připadá na brachialis a brachioradialis ${rest} páky.`],
    'reverse-curl': ['nejmíň bicepsu', `V nadhmatu připadá na brachialis a brachioradialis ${rest} páky. Rozdíl proti hammer curl je malý a limitem často bývá zápěstí.`],
    'db-curl': ['použitelný, ale míří na biceps', `I ve stoje mají tyhle dva svaly ${rest} páky, jen biceps v podhmatu pomáhá víc.`],
    'toosa-curl': ['nejmíň vhodný z těchto čtyř', `Nejtěžší je skoro v natažení, kde má samotný brachioradialis jen ${at(30)} páky.`],
  }[curl.id] ?? ['', pct(i)];
}
