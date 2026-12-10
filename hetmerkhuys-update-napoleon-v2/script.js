/* ============================================
   HetMerkhuys — aanbod, mandje en productdetail
   Geen backend: het mandje staat in localStorage.
   Voorraad en prijzen pas je aan in de lijst PRODUCTS hieronder.
   ============================================ */

(function () {
  "use strict";

  var ORDER_EMAIL = "info@hetmerkhuys.nl";
  var STORAGE_KEY = "hetmerkhuys-cart-v2";
  var PAY_NOTE = 'Gratis verzending (PostNL, Nederland) vanaf € 75 geldt voor bestellingen die in één gemiddeld pakket passen (max. 10 kg en 100 x 50 x 50 cm). Per extra pakket rekenen we € 7,45. Je rekent veilig af met iDEAL, kaart of Apple Pay. Binnen 14 dagen retour mogelijk, de retourkosten zijn voor de klant. Zie <a href="voorwaarden.html">voorwaarden &amp; retour</a>.';
  var MAIL_NOTE = null; // wordt gevuld met de tekst uit index.html
  var DELIVERY_KEY = "hetmerkhuys-delivery";

  /* --------------------------------------------------------------
     AANBOD
     stock  = aantal op voorraad (zet op 0 voor "uitverkocht")
     tiers  = staffelprijzen: q = vanaf q stuks, p = prijs voor die q stuks samen
              (bv. { q: 2, p: 29.99 } betekent: 2 stuks voor € 29,99)
     worth  = (optioneel) winkelwaarde, wordt doorgestreept getoond
     -------------------------------------------------------------- */
  /* --------------------------------------------------------------
     VERZENDING (PostNL, alleen binnen Nederland)
     price     = prijs per gemiddeld pakket (max. 10 kg, 100 x 50 x 50 cm)
     freeFrom  = vanaf dit bedrag aan producten is het eerste pakket gratis
     SHIP_UNITS= hoeveel van een pakket een artikel inneemt (1 = een heel pakket,
                 0.2 = er passen er 5 in één pakket). Pas aan als het niet klopt.
     -------------------------------------------------------------- */
  var SHIP = { price: 7.45, freeFrom: 75 };

  /* --------------------------------------------------------------
     ACTIE (Black Friday)
     De actie start en stopt vanzelf op de genoemde tijden (Nederlandse tijd).
     Artikelen met een "sale"-lijst (staffelprijzen, zelfde opbouw als tiers) krijgen
     in die periode die prijzen; de gewone prijs wordt doorgestreept getoond.
     freeFrom = tijdelijk lagere grens voor gratis verzending.
     -------------------------------------------------------------- */
  var SALE = { label: "Black Friday", from: "2026-11-27T00:00:00+01:00", until: "2026-11-30T23:59:59+01:00", freeFrom: 50 };
  var SHIP_UNITS = {
    "bowie-groen": 0.2, "bowie-beige": 0.2, "bowie-taupe": 0.2, "cush-roze": 0.25,
    "klok-levy": 1, "klok-derby": 1, "tafelset-rupert": 1,
    "by-boo-ming-vaas": 1, "by-boo-olit-bijzettafels": 1, "riviera-room48-poef": 1, "riviera-qbic-poef": 1, "riviera-huntington-fauteuil": 1, "coco-maison-bodie-beeld": 1, "coco-maison-todd-beeld": 1, "coco-maison-essex-tafellamp": 1, "coco-maison-coins-potten": 1, "napoleon-houtblokken-set": 1, "coco-maison-magnolia-tafellamp": 1,
    "allibert-hortza-manden": 0.1667, "philips-crane-bureaulamp": 0.5,
    "simplehuman-pedaalemmer": 0.34, "wandrek-metaal": 0.34, "kuipstoelen-grijs-velvet": 1, "fauteuil-kansas-offwhite": 1, "coco-maison-carel-bijzettafel": 1, "groto-lounge-voetenbank": 1, "strington-salontafel-120": 1, "venture-night-stoelen": 1, "venture-mariette-stoelen": 1, "riviera-tavira-bijzettafel": 1, "gusta-plateau-groen": 0.5,
    "plaid-mohair-taupe": 0.25, "plaid-mohair-creme": 0.25, "plaid-mohair-oudroze": 0.25,
    "plaid-teddy-creme": 0.25, "plaid-teddy-roze": 0.25, "plaid-fleece-creme": 0.25
  };

  var CATEGORIES = [
    { id: "alles", label: "Alles" },
    { id: "wonen", label: "Wonen" },
    { id: "wanddecoratie", label: "Wanddecoratie" },
    { id: "kussens", label: "Kussens" },
    { id: "plaids", label: "Plaids" }
  ];

  /* --------------------------------------------------------------
     COMBI-KORTING
     Artikelen met dezelfde "group" tellen samen mee, ongeacht kleur of soort.
     off = korting per stuk zodra er minimaal q stuks van de groep in het mandje zitten.
     -------------------------------------------------------------- */
  var GROUPS = {
    plaid: { label: "plaids", tiers: [{ q: 2, off: 1 }, { q: 4, off: 1.75 }] }
  };

  var PRODUCTS = [
    {
      id: "riviera-huntington-fauteuil", cat: "wonen", brand: "Rivièra Maison", pickupOnly: true,
      name: "Huntington draaifauteuil Fabulous Flax", spec: "73 x 75,5 x 78,5 cm · draaibaar · losse hoes in linnenlook",
      tiers: [{ q: 1, p: 249 }],
      stock: 1, unit: "stuk", note: "", worth: 699, worthPrefix: "Winkelprijs",
      images: ["images/riviera-huntington-1.jpg", "images/riviera-huntington-2.jpg", "images/riviera-huntington-3.jpg"],
      desc: "De Huntington van Rivièra Maison: een comfortabele, draaibare fauteuil met ronde, royale vormen en een losse hoes in de natuurlijke kleur Fabulous Flax. De stof is een mengeling van katoen, viscose en linnen en voelt zacht en warm aan. Door de draaivoet pak je er moeiteloos je plek mee in de kamer. De hoes is afneembaar. Een echte Rivièra Maison-fauteuil voor een deel van de winkelprijs van € 699. Deze fauteuil is groot en zwaar (circa 25 kg), daarom verzenden we hem niet: je haalt hem op in Heel (Limburg), daar leggen we samen een moment vast.",
      specs: [["Merk", "Rivièra Maison, Huntington (Loose Cover, Fabulous Flax)"], ["Kleur", "Natuurlijk beige (Fabulous Flax)"], ["Afmetingen", "73 breed x 75,5 diep x 78,5 hoog cm"], ["Zithoogte", "52,5 cm (zitting 52 x 52,5 cm)"], ["Armhoogte", "62 cm"], ["Materiaal", "Katoen, viscose en linnen; rubberhout en ijzer"], ["Draaibaar", "Ja"], ["Afneembare hoes", "Ja"], ["Gewicht", "Circa 25 kg"], ["Levering", "Alleen ophalen in Heel (Limburg)"]]
    },
    {
      id: "coco-maison-bodie-beeld", cat: "wonen", brand: "Coco Maison",
      name: "Bodie beeld terracotta 36 cm", spec: "36 cm hoog · terracotta · abstract beeld",
      tiers: [{ q: 1, p: 39.99 }],
      stock: 10, unit: "stuk", note: "", worth: 99, worthPrefix: "Winkelwaarde",
      images: ["images/coco-maison-bodie-1.jpg", "images/coco-maison-bodie-2.jpg", "images/coco-maison-bodie-3.jpg", "images/coco-maison-bodie-4.jpg", "images/coco-maison-bodie-5.jpg", "images/coco-maison-bodie-6.jpg"],
      desc: "Abstract beeld Bodie van Coco Maison in een warme terracotta-roze kleur. De zachte, ronde vormen van een zittende figuur maken er een mooi blikvanger van op de salontafel, een dressoir of een zuil. Nieuw, met het label van Coco Maison (artikelnummer 48301-TER). De salontafels en de zuil op de foto's zijn niet inbegrepen. Het beeld is van terracotta en dus breekbaar: we verpakken het extra stevig. Liever zeker van je zaak? Ophalen in Heel (Limburg) kan altijd.",
      specs: [["Merk", "Coco Maison, Bodie figurine (48301-TER)"], ["Kleur", "Terracotta"], ["Hoogte", "36 cm"], ["Materiaal", "Terracotta"], ["Staat", "Nieuw, met label"], ["Let op", "Breekbaar, wordt extra stevig verpakt"]]
    },
    {
      id: "coco-maison-todd-beeld", cat: "wonen", brand: "Coco Maison",
      name: "Todd beeld bollen 46 cm", spec: "46 cm hoog · grijsblauw · sculptuur met bollen",
      tiers: [{ q: 1, p: 29.99 }],
      stock: 15, unit: "stuk", note: "", worth: 79, worthPrefix: "Winkelwaarde",
      images: ["images/coco-maison-todd-1.jpg", "images/coco-maison-todd-2.jpg", "images/coco-maison-todd-3.jpg"],
      desc: "Sculptuur Todd van Coco Maison: een flink beeld van 46 cm hoog, ovaal en vol ronde bollen in een mat grijsblauwe kleur, op een zwarte getrapte sokkel. Door de variatie in bolgroottes oogt het van dichtbij en van veraf bijzonder. Een echte blikvanger op een zuil, dressoir of salontafel. Nieuw, met het label van Coco Maison (artikelnummer 47867ANT). De zuil op de foto's is niet inbegrepen. Het beeld is breekbaar: we verpakken het extra stevig. Liever zeker van je zaak? Ophalen in Heel (Limburg) kan altijd.",
      specs: [["Merk", "Coco Maison, Todd figurine (47867ANT)"], ["Kleur", "Grijsblauw, zwarte sokkel"], ["Hoogte", "46 cm"], ["Staat", "Nieuw, met label"], ["Let op", "Breekbaar, wordt extra stevig verpakt"]]
    },
    {
      id: "coco-maison-coins-potten", cat: "wonen", brand: "Coco Maison", pickupOnly: true,
      name: "Coins set van 3 potten, mat zwart", spec: "Set van 3 · 30, 40 en 50 cm hoog · gehamerd metaal",
      tiers: [{ q: 1, p: 149 }],
      stock: 2, unit: "set", note: "Set van 3 potten", worth: 399, worthPrefix: "Winkelprijs",
      images: ["images/coco-maison-coins-1.jpg", "images/coco-maison-coins-2.jpg", "images/coco-maison-coins-3.jpg", "images/coco-maison-coins-4.jpg", "images/coco-maison-coins-5.jpg", "images/coco-maison-coins-6.jpg", "images/coco-maison-coins-7.jpg", "images/coco-maison-coins-8.jpg"],
      desc: "Een stijlvol trio: de Coins set van Coco Maison bestaat uit drie ronde potten in drie hoogtes (30, 40 en 50 cm). Ze zijn van metaal in een matzwarte afwerking met een fijn gehamerd noppenpatroon. Zet ze als set bij elkaar of verspreid door de kamer, voor kamerplanten, grassen of takken. Volgens de fabrikant geschikt voor binnen en beschut buiten. Een echte Coco Maison set: de dozen dragen de etiketten van Habufa Meubelen B.V. in Hapert, het bedrijf achter Coco Maison, en de potten hebben het Coins-label. Nieuw, in de originele dozen (de drie potten zitten apart verpakt). Je koopt de set van 3 potten. De eerste drie foto's zijn productfoto's (de planten zijn ter illustratie). Foto 4 en 5 zijn van de grootste pot (50 cm) zelf; op foto 5 staat hij naast een poef van 45 cm hoog en een plant, die niet inbegrepen zijn. De laatste drie foto's tonen de set in de verpakking met noppenfolie en de doosetiketten. Deze set is groot en zwaar (ca. 10,8 kg): we versturen hem niet, je haalt hem zelf op in Heel (Limburg).",
      specs: [["Merk", "Coco Maison, Coins (48407-ZWA)"], ["Herkomst", "Habufa Meubelen B.V. (Coco Maison), Hapert"], ["Kleur", "Mat zwart"], ["Materiaal", "100% metaal, gehamerd"], ["Hoogtes", "30, 40 en 50 cm (M, L en XL)"], ["Aantal", "3 potten in 1 set"], ["Gebruik", "Binnen en beschut buiten"], ["Gewicht", "Ca. 10,8 kg (hele set)"], ["Staat", "Nieuw, in originele dozen met etiketten"], ["Levering", "Alleen ophalen in Heel (Limburg)"]]
    },
    {
      id: "riviera-room48-poef", cat: "wonen", brand: "Rivièra Maison",
      name: "Room 48 poef FabFlax 40x40", spec: "40 x 40 cm · vlaslook met eikenhout",
      tiers: [{ q: 1, p: 49 }],
      stock: 1, unit: "stuk", note: "", worth: 249, worthPrefix: "Winkelwaarde ca.",
      images: ["images/riviera-room48-poef-1.jpg", "images/riviera-room48-poef-2.jpg", "images/riviera-room48-poef-3.jpg"],
      desc: "Chique vierkante poef (hocker) in een geblokte vlas/linnen-look. De onderkant heeft een stoer detail van geleefd, gerecycled eikenhout met industriële handgrepen. Fijn als extra zitplek, voetenbank of decoratief item in de woon- of slaapkamer. Nieuw en nog ongeopend in de originele fabrieksverpakking.",
      specs: [["Merk", "Rivièra Maison, Room 48 Stool"], ["Afmeting", "40 x 40 cm"], ["Materiaal", "Vlas/linnen-look met gerecycled eikenhout"], ["Staat", "Nieuw, ongeopend in originele verpakking"]]
    },
    {
      id: "riviera-qbic-poef", cat: "wonen", brand: "Rivièra Maison",
      name: "Qbic poef mohair Truffle", spec: "40 x 40 x 45 cm · mohair-look stof, truffle",
      tiers: [{ q: 1, p: 44.99 }],
      stock: 8, unit: "stuk", note: "Meer? Vraag korting", worth: 129, worthPrefix: "Winkelwaarde vanaf",
      images: ["images/riviera-qbic-poef-1.jpg", "images/riviera-qbic-poef-2.jpg", "images/riviera-qbic-poef-3.jpg", "images/riviera-qbic-poef-4.jpg", "images/riviera-qbic-poef-5.jpg", "images/riviera-qbic-poef-6.jpg", "images/riviera-qbic-poef-7.jpg"],
      desc: "Stijlvolle Qbic poef van Rivièra Maison in de warme kleur Truffle (taupe/bruin). De poef is bekleed met een zachte mohair-look stof in een strak gevlochten kubusdesign. Door het compacte formaat van 40 x 40 x 45 cm is hij ideaal als voetenbankje bij de bank of fauteuil, als extra zitplaats in de woonkamer of als sfeervol accent in de slaapkamer. Nieuw en ongebruikt, met label en in de originele doos. Het laatste beeld is een sfeerbeeld ter illustratie.",
      specs: [["Merk", "Rivièra Maison, Qbic"], ["Kleur", "Truffle (taupe/bruin)"], ["Afmeting", "40 x 40 x 45 cm"], ["Materiaal", "Mohair-look stof"], ["Staat", "Nieuw, met label, in originele doos"]]
    },
    {
      id: "riviera-tavira-bijzettafel", cat: "wonen", brand: "Rivièra Maison", pickupOnly: true,
      name: "Bijzettafel Tavira zand", spec: "Keramiek · gevlochten reliëf · 45 cm hoog",
      tiers: [{ q: 1, p: 59 }, { q: 2, p: 99 }],
      stock: 2, unit: "stuk", note: "2 voor € 99", worth: 149, worthPrefix: "Nieuwprijs",
      images: ["images/riviera-tavira-1.jpg", "images/riviera-tavira-2.jpg", "images/riviera-tavira-3.jpg", "images/riviera-tavira-4.jpg", "images/riviera-tavira-5.jpg"],
      desc: "Bijzettafel Tavira van Rivièra Maison in de kleur zand. Het geglazuurde keramiek heeft een fraai gevlochten reliëf en een zachte, afgeronde bovenkant. Ook handig als krukje of plantentafel, binnen of op een beschutte plek. Nieuw, in de originele doos. De fauteuil op het tweede beeld is niet inbegrepen. Deze tafel versturen we niet (keramiek is zwaar en breekbaar): je haalt hem zelf op in Heel (Limburg).",
      specs: [["Merk", "Rivièra Maison, Tavira End Table (574270)"], ["Kleur", "Zand (Sand)"], ["Materiaal", "Geglazuurd keramiek"], ["Hoogte", "45 cm"], ["Doorsnede", "Ca. 37 cm"], ["Staat", "Nieuw, in originele doos"], ["Levering", "Alleen ophalen in Heel (Limburg)"]]
    },
    {
      id: "coco-maison-carel-bijzettafel", cat: "wonen", brand: "Coco Maison",
      name: "Bijzettafel Carel brons", spec: "Ca. Ø 40-45 x 55 cm · metaal in bronskleur",
      tiers: [{ q: 1, p: 69 }, { q: 2, p: 99 }],
      stock: 2, unit: "stuk", note: "2 voor € 99", worth: 149, worthPrefix: "Nieuwprijs",
      images: ["images/coco-maison-carel-brons-1.jpg", "images/coco-maison-carel-brons-2.jpg", "images/coco-maison-carel-brons-3.jpg", "images/coco-maison-carel-brons-4.jpg", "images/coco-maison-carel-brons-5.jpg"],
      desc: "Ronde bijzettafel Carel van Coco Maison, helemaal van metaal in een warme brons-/koperkleur. Het blad heeft een stoere reliëfstructuur (mesh-look) en het frame staat op drie slanke, hoekige poten met stelvoetjes. Compact en stevig met 55 cm hoogte, handig naast de bank of de fauteuil voor een drankje, de afstandsbediening of een plant. Heb je er twee, dan zet je ze mooi naast elkaar: 2 voor € 99. De vaas en de bloemen op het tweede beeld zijn niet inbegrepen. De laatste twee foto's zijn van de tafel zelf: het blad met de linnenstructuur en het label met viltenhoesje.",
      specs: [["Merk", "Coco Maison, Carel (48485-KOP)"], ["Kleur", "Brons / koper"], ["Materiaal", "Metaal (blad en frame)"], ["Blad", "Rond, met reliëfstructuur"], ["Onderstel", "Drie poten met stelvoetjes"], ["Afmeting", "Ca. Ø 40-45 x 55 cm"], ["Gewicht", "Ca. 4,5 kg"]]
    },
    {
      id: "by-boo-olit-bijzettafels", cat: "wonen", brand: "By-Boo",
      name: "Olit bijzettafels, set van 2", spec: "Set van 2 · zwart staal met glazen blad",
      tiers: [{ q: 1, p: 59 }],
      stock: 1, unit: "set", note: "Set van 2", worth: 139, worthPrefix: "Nieuwprijs",
      images: ["images/by-boo-olit-tafels-1.jpg", "images/by-boo-olit-tafels-2.jpg", "images/by-boo-olit-tafels-3.jpg", "images/by-boo-olit-tafels-4.jpg", "images/by-boo-olit-tafels-5.jpg", "images/by-boo-olit-tafels-6.jpg"],
      desc: "Een minimalistische set van twee hoge bijzettafels uit de Olit-serie, ook mooi als plantenstandaard of decoratiezuil. Door het hoogteverschil schuif je ze deels onder elkaar of zet je ze los van elkaar. Showroommodel in nieuwstaat.",
      specs: [["Merk", "By-Boo / FurniLux, Olit Small"], ["Tafelblad", "30 x 30 cm"], ["Hoogte", "ca. 73 en 77 cm"], ["Frame", "Gecoat zwart staal"], ["Blad", "Donker glas (rookglas/groen)"], ["Staat", "Showroommodel, in nieuwstaat"]]
    },
    {
      id: "coco-maison-magnolia-tafellamp", cat: "wonen", brand: "Coco Maison",
      name: "Magnolia tafellamp zwart 49 cm", spec: "49 cm hoog · zwart metaal · bladkap van gaas met glazen bol",
      tiers: [{ q: 1, p: 59.99 }],
      stock: 1, unit: "stuk", note: "Laatste stuk", worth: 120, worthPrefix: "Adviesprijs",
      images: ["images/coco-maison-magnolia-5.jpg", "images/coco-maison-magnolia-1.jpg", "images/coco-maison-magnolia-2.jpg", "images/coco-maison-magnolia-3.jpg", "images/coco-maison-magnolia-4.jpg", "images/coco-maison-magnolia-6.jpg"],
      desc: "Tafellamp Magnolia van Coco Maison: een zwarte stang op een ronde voet met een witte glazen bol, omringd door bladvormige kappen van zwart gaas met een gouden rand. Het licht schijnt warm door het gaas en tekent een mooi patroon op de muur. Mooi op een dressoir, bijzettafel of nachtkastje, in de woon- of slaapkamer. Nieuw, in de originele doos. Het lampje (G9, max. 10 watt) is niet inbegrepen. De grote amberkleurige gloeilamp op de foto's is niet bijgeleverd, en de laatste foto is een sfeerfoto ter illustratie: de decoratie eromheen hoort er niet bij. De lamp bevat glas en is breekbaar: we verpakken hem extra stevig. Liever zeker van je zaak? Ophalen in Heel (Limburg) kan altijd.",
      specs: [["Merk", "Coco Maison, Magnolia (47549-ZWA)"], ["Kleur", "Zwart met goudkleurige rand"], ["Materiaal", "Metaal en glas"], ["Afmeting", "Ca. 39 x 39 x 49 cm (b x d x h)"], ["Fitting", "G9, max. 10 watt (lamp op de foto's niet inbegrepen)"], ["Snoer", "180 cm met schakelaar in het snoer"], ["Voltage", "220-240 V, alleen voor binnen"], ["Staat", "Nieuw, in originele doos"], ["Let op", "Breekbaar, wordt extra stevig verpakt"]]
    },
    {
      id: "coco-maison-essex-tafellamp", cat: "wonen", brand: "Coco Maison",
      name: "Essex tafellamp antraciet glas", spec: "28 cm hoog · glazen bol met antraciet verloop · dimbaar",
      tiers: [{ q: 1, p: 59 }],
      stock: 2, unit: "stuk", note: "Nog 2 stuks", worth: 129, worthPrefix: "Adviesprijs",
      images: ["images/coco-maison-essex-1.jpg", "images/coco-maison-essex-2.jpg", "images/coco-maison-essex-3.jpg", "images/coco-maison-essex-4.jpg", "images/coco-maison-essex-5.jpg"],
      desc: "Tafellamp Essex van Coco Maison: een bolvormige glazen kap die van helder bovenin overloopt naar een diep antraciet onderaan, op een stevige zwarte metalen voet. Het licht schijnt warm door het rookglas en geeft een sfeervolle gloed op een bijzettafel, dressoir of nachtkastje. Met een dimmer in het stoffen snoer (180 cm) regel je zelf hoeveel licht je wilt. Nieuw, in de originele doos, met label. Het lampje (E27, max. 25 watt, LED aanbevolen) is niet inbegrepen. De lamp bevat glas: we verpakken hem extra stevig.",
      specs: [["Merk", "Coco Maison, Essex (47693-ANT)"], ["Kleur", "Zwart / antraciet (rookglas)"], ["Materiaal", "Glas en metaal"], ["Afmeting", "Ca. 21 x 21 x 27 cm (b x d x h)"], ["Fitting", "E27, max. 25 watt (lampje niet inbegrepen)"], ["Snoer", "180 cm, stoffen snoer met dimmer"], ["Gewicht", "Ca. 2,2 kg"], ["Staat", "Nieuw, in originele doos"], ["Let op", "Breekbaar, wordt extra stevig verpakt"]]
    },
    {
      id: "philips-crane-bureaulamp", cat: "wonen", brand: "Philips",
      name: "EyeCare Crane LED-bureaulamp zwart", spec: "Dimbaar · met USB-poort",
      tiers: [{ q: 1, p: 39.99 }, { q: 2, p: 69.99 }],
      stock: 0, unit: "stuk", note: "", worth: 79, worthPrefix: "Nieuwprijs vanaf",
      images: ["images/philips-crane-bureaulamp-1.jpg", "images/philips-crane-bureaulamp-2.jpg", "images/philips-crane-bureaulamp-3.jpg", "images/philips-crane-bureaulamp-4.jpg", "images/philips-crane-bureaulamp-5.jpg"],
      desc: "Bureaulamp met Honeycomb-lens die het licht gelijkmatig verdeelt en schittering voorkomt, speciaal tegen vermoeide ogen. Met schuifdimmer (touch-bediening op de voet) en een ingebouwde USB-poort om je telefoon of tablet op te laden. Gloednieuw in de originele doos.",
      specs: [["Merk", "Philips, EyeCare Crane"], ["Type", "71665/30/16"], ["Kleur", "Zwart"], ["Staat", "Nieuw, in originele doos"]]
    },
    {
      id: "napoleon-houtblokken-set", cat: "wonen", brand: "Napoleon", pickupOnly: true,
      name: "Napoleon houtblokken set met lavastenen (8-delig)", spec: "6 houtblokken + 2 zakken lavastenen · voor gasvuurtafel of brander",
      tiers: [{ q: 1, p: 29.99 }],
      stock: 20, unit: "set", note: "Nieuw in doos", 
      images: ["images/napoleon-houtblokken-1.jpg", "images/napoleon-houtblokken-2.jpg", "images/napoleon-houtblokken-3.jpg"],
      desc: "Geef je vuurtafel, gasbrander of haard de warme uitstraling van een echt houtvuur, zonder rook, vonken of gedoe. Dit is de originele Napoleon Patio Flame Log Set (type GPF40-LOGS), nieuw in de originele doos. Je krijgt zes natuurgetrouwe houtblokken van zwaar, vuurvast keramisch materiaal met een schors- en houtnerfstructuur, plus twee zakken lavastenen om de brander of bodem mooi mee af te dekken. De set is weer- en hittebestendig en daarmee geschikt voor binnen én buiten: als vulling voor een gasvuurtafel of gasbrander (gebruik hem altijd volgens de instructies van je toestel), maar ook als decoratie bij een sfeerhaard, rond een vuurkorf of vijver, in een rotstuin of op het terras. Ophalen in Heel (Limburg) kan gratis. Verzenden kan ook, in overleg: stuur ons een berichtje, dan spreken we de verzendkosten af. Meer sets nodig voor een terras of project? Vraag gerust naar de mogelijkheden.",
      specs: [["Merk", "Napoleon, Patio Flame Log Set (GPF40-LOGS)"], ["EAN", "0629162131034"], ["Inhoud", "6 houtblokken en 2 zakken lavastenen"], ["Materiaal", "Vuurvast keramisch materiaal"], ["Gebruik", "Decoratie voor gasvuurtafel, gasbrander of haard, binnen en buiten"], ["Weerbestendig", "Weer- en hittebestendig"], ["Gewicht", "Minder dan 10 kg per doos"], ["Staat", "Nieuw, in originele doos"], ["Levering", "Ophalen in Heel (Limburg), of verzenden in overleg (kosten op maat)"]]
    },
    {
      id: "klok-levy", cat: "wanddecoratie", brand: "Riverdale",
      name: "Wandklok Levy", spec: "Ø 50 cm · goud met slangenprint",
      tiers: [{ q: 1, p: 79.99 }],
      stock: 1, unit: "stuk", note: "", worth: 155, worthPrefix: "Winkelwaarde",
      images: ["images/riverdale-wandklok-levy.jpg", "images/riverdale-wandklok-levy-2.jpg"],
      desc: "Warmgouden wandklok met een subtiele slangenprint en zwarte wijzers: een klein statement boven de bank of in de hal. Werkt op één AA-batterij.",
      specs: [["Afmeting", "Ø 50 cm"], ["Staat", "Nieuw, originele verpakking"], ["Artikelnummer", "308670-20"]]
    },
    {
      id: "klok-derby", cat: "wanddecoratie", brand: "Riverdale",
      name: "Wandklok Derby", spec: "Ø 50 cm · zwart met Romeinse cijfers",
      tiers: [{ q: 1, p: 79.99 }],
      stock: 1, unit: "stuk", note: "",
      images: ["images/riverdale-wandklok-derby.jpg"],
      desc: "Chique zwarte klok met een wijzerplaat in marmerlook, Romeinse cijfers en een glazen voorkant die het uurwerk stofvrij houdt.",
      specs: [["Afmeting", "Ø 50 cm"], ["Staat", "Nieuw, originele verpakking"]]
    },
    {
      id: "fauteuil-kansas-offwhite", cat: "wonen", brand: "Venture Home", pickupOnly: true,
      name: "Fauteuil Kansas off-white", spec: "Zwart metalen frame · off-white stof",
      tiers: [{ q: 1, p: 159 }],
      sale: [{ q: 1, p: 129 }],
      stock: 1, unit: "stuk", note: "Alleen ophalen in Heel", worth: 360, worthPrefix: "Nieuwprijs vanaf",
      images: ["images/fauteuil-kansas-4.jpg", "images/fauteuil-kansas-5.jpg", "images/fauteuil-kansas-6.jpg", "images/fauteuil-kansas-1.jpg", "images/fauteuil-kansas-2.jpg", "images/fauteuil-kansas-3.jpg"],
      desc: "Strakke fauteuil van Venture Home, model Kansas, met een open zwart metalen frame en een zachte, gestoffeerde zitting en rugleuning in off-white. De achterkant van de rug heeft een lichte houten afwerking, dus hij staat net zo mooi midden in de kamer als tegen de muur. Nieuwstaat, zonder doos en met het label er nog aan. Deze fauteuil versturen we niet: je haalt hem zelf op in Heel (Limburg).",
      specs: [["Merk", "Venture Home, Kansas"], ["Frame", "Zwart metaal"], ["Bekleding", "Off-white stof"], ["Breedte", "Ca. 70 cm"], ["Diepte", "Ca. 83 cm"], ["Staat", "Nieuwstaat, zonder doos, met label"], ["Levering", "Alleen ophalen in Heel (Limburg)"]]
    },
    {
      id: "groto-lounge-voetenbank", cat: "wonen", brand: "Venture Home", pickupOnly: true,
      name: "Loungefauteuil Grötö met voetenbank", spec: "Licht houten frame · beige stof · met voetenbank",
      tiers: [{ q: 1, p: 149 }],
      sale: [{ q: 1, p: 119 }],
      stock: 1, unit: "stuk", note: "Alleen ophalen in Heel", worth: 320, worthPrefix: "Nieuwprijs stoel ca.",
      images: ["images/venture-groto-lounge-1.jpg", "images/venture-groto-lounge-2.jpg", "images/venture-groto-lounge-3.jpg", "images/venture-groto-lounge-4.jpg"],
      desc: "Rustgevende loungefauteuil Grötö van Venture Home met een licht houten frame in gebogen vorm en een zachte, beige gestoffeerde zit en rug. Met de bijbehorende voetenbank leg je je benen omhoog, en het losse kussen steunt je hoofd. Nieuw en ongebruikt, in de originele doos. De eerste foto is een productfoto, de andere foto's tonen de doos en de inhoud. Deze fauteuil versturen we niet: je haalt hem zelf op in Heel (Limburg).",
      specs: [["Merk", "Venture Home, Grötö (61200-106)"], ["Frame", "Licht hout (multiplex), gebogen vorm"], ["Bekleding", "Beige stof, polyester"], ["Maat stoel", "Ca. 104 cm hoog x 80 cm diep x 63 cm breed"], ["Zithoogte", "Ca. 46 cm"], ["Inbegrepen", "Fauteuil, voetenbank en hoofdkussen"], ["Staat", "Nieuw, in originele doos"], ["Levering", "Alleen ophalen in Heel (Limburg)"]]
    },
    {
      id: "venture-night-stoelen", cat: "wonen", brand: "Venture Home",
      name: "Eetkamerstoel Night off-white", spec: "87 x 49 x 56 cm · kunstleer met zwarte poten", pickupOnly: true,
      tiers: [{ q: 1, p: 39 }, { q: 2, p: 69 }],
      sale: [{ q: 1, p: 35 }, { q: 2, p: 59 }],
      stock: 2, unit: "stuk", note: "2 voor € 69", worth: 132, worthPrefix: "Nieuwprijs per stoel ca.",
      images: ["images/venture-night-stoelen-1.jpg", "images/venture-night-stoelen-2.jpg", "images/venture-night-stoelen-3.jpg", "images/venture-night-stoelen-4.jpg"],
      desc: "Eetkamerstoel Night van Venture Home met een ronde, gestoffeerde rug en zitting in off-white kunstleer, op slanke zwarte poten. Strak en tijdloos aan de eettafel of bij een bureau. Nieuw, met de labels er nog aan. We hebben er twee: per stoel of samen voor een lagere prijs. Deze stoelen versturen we niet: je haalt ze zelf op in Heel (Limburg).",
      specs: [["Merk", "Venture Home, Night"], ["Bekleding", "Kunstleer (PU), off-white"], ["Poten", "Zwart metaal"], ["Afmeting", "Ca. 87 cm hoog x 49 cm breed x 56 cm diep"], ["Zithoogte", "Ca. 49 cm"], ["Staat", "Nieuw, met labels"], ["Levering", "Alleen ophalen in Heel (Limburg)"]]
    },
    {
      id: "venture-mariette-stoelen", cat: "wonen", brand: "Venture Home",
      name: "Eetkamerstoel Mariette whitewash", spec: "88 x 43 x 50 cm · massief rubberhout, whitewash", pickupOnly: true,
      tiers: [{ q: 1, p: 45 }, { q: 2, p: 69 }],
      sale: [{ q: 1, p: 35 }, { q: 2, p: 59 }],
      stock: 2, unit: "stuk", note: "2 voor € 69", worth: 222.99, worthPrefix: "Nieuwprijs per set van 2 vanaf",
      images: ["images/venture-mariette-stoelen-1.jpg", "images/venture-mariette-stoelen-2.jpg", "images/venture-mariette-stoelen-3.jpg", "images/venture-mariette-stoelen-4.jpg", "images/venture-mariette-stoelen-5.jpg"],
      desc: "Eetkamerstoel Mariette van Venture Home in massief rubberhout met een lichte whitewash-afwerking, een zachte afgeronde zitting en een rug met gekruiste spijlen. Landelijk en toch strak, past bij een eettafel van hout of in een Scandinavische inrichting. Nieuw, met de labels er nog aan. De stoelen zijn al gemonteerd en er is geen doos meer bij. We hebben er twee: per stoel of samen voor een lagere prijs. Deze stoelen versturen we niet: je haalt ze zelf op in Heel (Limburg).",
      specs: [["Merk", "Venture Home, Mariette"], ["Materiaal", "Massief rubberhout, whitewash"], ["Afmeting", "Ca. 88 cm hoog x 43 cm breed x 50 cm diep"], ["Zithoogte", "Ca. 45 cm"], ["Staat", "Nieuw, met labels, al gemonteerd, zonder doos"], ["Levering", "Alleen ophalen in Heel (Limburg)"]]
    },
    {
      id: "kuipstoelen-grijs-velvet", cat: "wonen", brand: "Actona", pickupOnly: true,
      name: "Kuipstoelen grijs velvet", spec: "Zithoogte 45 cm · zwart metalen onderstel",
      tiers: [{ q: 1, p: 39 }, { q: 2, p: 69 }],
      sale: [{ q: 1, p: 35 }, { q: 2, p: 59 }],
      stock: 2, unit: "stuk", note: "Alleen ophalen in Heel",
      images: ["images/kuipstoelen-grijs-3.jpg", "images/kuipstoelen-grijs-1.jpg", "images/kuipstoelen-grijs-2.jpg", "images/kuipstoelen-grijs-4.jpg", "images/kuipstoelen-grijs-5.jpg"],
      desc: "Twee stoelen met een ronde, omsluitende kuipzitting in grijs velvet en een zwart metalen onderstel met kruisvormige verstevigingen. Prettig zittend aan de eettafel of werktafel, of als zitplek in de woonkamer. Gemaakt door Actona Company A/S. Nieuw en ongebruikt. Fluweel heeft een pool: waar je erover wrijft of veegt, lijkt de kleur even lichter of donkerder (zie de foto's). Dat zijn geen vlekken en het trekt weg door de stof glad te strijken. Deze stoelen versturen we niet: je haalt ze zelf op in Heel (Limburg).",
      specs: [["Merk", "Actona Company A/S"], ["Bekleding", "Velvet, grijs (100% polyester)"], ["Onderstel", "Zwart metaal"], ["Zithoogte", "Ca. 45 cm"], ["Totale hoogte", "Ca. 79 cm"], ["Staat", "Nieuw en ongebruikt"], ["Levering", "Alleen ophalen in Heel (Limburg)"]]
    },
    {
      id: "strington-salontafel-120", cat: "wonen", brand: "Actona",
      name: "Salontafel Strington 120 cm zwart", spec: "120 x 60 x 40 cm · marmerlook blad, mat zwart metaal", pickupOnly: true,
      tiers: [{ q: 1, p: 79 }],
      stock: 1, unit: "stuk", note: "Alleen ophalen in Heel", worth: 179, worthPrefix: "Nieuwprijs ca.",
      images: ["images/actona-strington-salontafel-product.jpg", "images/actona-strington-salontafel-1.jpg"],
      desc: "Rechthoekige salontafel Strington van Actona met een tweedelig blad: een zwart marmerlook deel en een deel gerookt glas, op een mat zwart metalen onderstel met vierkante poten. Strak en robuust, past in een moderne woonkamer. Nieuw, in de originele doos. De eerste foto is een productfoto, de tweede foto toont de doos. Deze tafel versturen we niet: je haalt hem zelf op in Heel (Limburg).",
      specs: [["Merk", "Actona, Strington (0000096002)"], ["Blad", "Tweedelig: zwart marmerlook (melamine) en gerookt glas"], ["Onderstel", "Mat zwart metaal"], ["Afmeting", "120 x 60 x 40 cm"], ["Staat", "Nieuw, in originele doos"], ["Levering", "Alleen ophalen in Heel (Limburg)"]]
    },
    {
      id: "tafelset-rupert", cat: "wonen", brand: "PTMD",
      name: "Salontafelset Rupert naturel", spec: "Set van 2 · gerecycled teakhout",
      tiers: [{ q: 1, p: 79 }],
      stock: 1, unit: "set", note: "Set van 2", worth: 215, worthPrefix: "Winkelwaarde ca.",
      images: ["images/ptmd-rupert-naturel-2.jpg", "images/ptmd-rupert-naturel.jpg"],
      desc: "Twee bijzettafels van gerecycled teakhout met zwarte pootjes en een warme houtlook. Schuif ze in elkaar of zet ze apart in de zithoek.",
      specs: [["Afmeting", "Ø 53 x 50 x 51 cm"], ["Staat", "Nieuw, originele verpakking"]]
    },
    {
      id: "wandrek-metaal", cat: "wonen", brand: "HetMerkhuys",
      name: "Zwart wandrek met houten plank", spec: "60 x 17 x 17 cm · metaal met hout",
      tiers: [{ q: 1, p: 59.99 }, { q: 2, p: 99 }],
      stock: 3, unit: "stuk", note: "2 voor € 99",
      images: ["images/matra-kripa-wandrek-2.jpg", "images/matra-kripa-wandrek-3.jpg", "images/matra-kripa-wandrek-5.jpg", "images/matra-kripa-wandrek-6.jpg"],
      desc: "Zwart metalen wandrek met een houten plank, mooi voor planten, kaarsen en boeken. Per stuk te koop, of neem er twee voor een lagere prijs.",
      specs: [["Afmeting", "60 x 17 x 17 cm"], ["Staat", "Nieuw"]]
    },
    {
      id: "gusta-plateau-groen", cat: "wonen", brand: "Gusta",
      name: "Serveer- en decoplateau met handvat groen", spec: "Metaal · 29,5 x 23 x 29 cm · salie/mintgroen",
      tiers: [{ q: 1, p: 8.99 }, { q: 2, p: 15.99 }],
      stock: 20, unit: "stuk", note: "2 voor € 15,99", worth: 19.95, worthPrefix: "Winkelwaarde ca.",
      images: ["images/gusta-plateau-1.jpg", "images/gusta-plateau-2.jpg", "images/gusta-plateau-3.jpg", "images/gusta-plateau-4.jpg", "images/gusta-plateau-5.jpg"],
      desc: "Metalen plateau van Gusta in een zachte saliegroene kleur, met een handvat en een kleine rand om het plateau. Gebruik het als serveerplateau, fruitschaal, tijdschriftenrek of kookboekenstandaard in de keuken, of als decoratie op de kast of tafel. Nieuw, met het label er nog aan. Niet geschikt voor de vaatwasser. De laatste foto is een sfeerbeeld (door AI gemaakt); de andere foto's tonen het echte product.",
      specs: [["Merk", "Gusta (art.nr. 02274580)"], ["Materiaal", "Metaal"], ["Kleur", "Salie/mintgroen"], ["Afmeting", "29,5 x 23 x 29 cm"], ["Gewicht", "Ca. 600 g"], ["Onderhoud", "Niet in de vaatwasser"], ["Staat", "Nieuw, met label"]]
    },
    {
      id: "bowie-groen", cat: "kussens", brand: "Riverdale",
      name: "Bowie sierkussen groen", spec: "45 x 45 cm · inclusief binnenkussen",
      tiers: [{ q: 1, p: 12.99 }, { q: 4, p: 45 }],
      stock: 10, unit: "stuk", note: "Scherp geprijsd",
      images: ["images/riverdale-bowie-groen-4.jpg", "images/riverdale-bowie-groen-2.jpg", "images/riverdale-bowie-groen-1.jpg", "images/riverdale-bowie-groen-3.jpg"],
      desc: "Zacht groen sierkussen met crème bies, inclusief binnenkussen. Mooi op de bank, in de leesstoel of op bed. Ook verkrijgbaar in beige en taupe.",
      specs: [["Afmeting", "45 x 45 cm"], ["Staat", "Nieuw, met label"], ["Artikelnummer", "429011-21"]]
    },
    {
      id: "bowie-beige", cat: "kussens", brand: "Riverdale",
      name: "Bowie sierkussen beige", spec: "45 x 45 cm · inclusief binnenkussen",
      tiers: [{ q: 1, p: 15.99 }, { q: 2, p: 28.99 }],
      stock: 2, unit: "stuk", note: "",
      images: ["images/riverdale-bowie-beige-2.jpg", "images/riverdale-bowie-beige.jpg"],
      desc: "Zacht beige sierkussen met donkergroene bies, inclusief binnenkussen. Mooi op de bank, in de leesstoel of op bed. Ook verkrijgbaar in groen en taupe.",
      specs: [["Afmeting", "45 x 45 cm"], ["Staat", "Nieuw, met label"], ["Artikelnummer", "003097-23"]]
    },
    {
      id: "bowie-taupe", cat: "kussens", brand: "Riverdale",
      name: "Bowie sierkussen taupe", spec: "45 x 45 cm · inclusief binnenkussen",
      tiers: [{ q: 1, p: 15.99 }],
      stock: 1, unit: "stuk", note: "",
      images: ["images/riverdale-bowie-taupe-2.jpg", "images/riverdale-bowie-taupe-3.jpg"],
      desc: "Zacht taupe sierkussen met crème bies, inclusief binnenkussen. Mooi op de bank, in de leesstoel of op bed. Ook verkrijgbaar in beige en groen.",
      specs: [["Afmeting", "45 x 45 cm"], ["Staat", "Nieuw, in originele verpakking"], ["Artikelnummer", "003099-23"]]
    },
    {
      id: "cush-roze", cat: "kussens", brand: "Riverdale",
      name: "Cush bouclé sierkussen roze", spec: "50 x 50 cm · bouclé met gouden rits",
      tiers: [{ q: 1, p: 29.99 }, { q: 3, p: 79.99 }, { q: 6, p: 149.99 }],
      stock: 6, unit: "stuk", note: "", worth: 59.95, worthPrefix: "Winkelwaarde",
      images: ["images/riverdale-cush-boucle-pink.jpg", "images/riverdale-cush-boucle-pink-2.jpg", "images/riverdale-cush-boucle-pink-3.jpg", "images/riverdale-cush-boucle-pink-4.jpg"],
      desc: "Luxe sierkussen in zachte roze bouclé-stof met een gouden rits. Fijn los, of als setje van drie op de bank.",
      specs: [["Afmeting", "50 x 50 cm"], ["Staat", "Nieuw, met label"], ["Artikelnummer", "003072-21"]]
    },
    {
      id: "allibert-hortza-manden", cat: "wonen", brand: "Allibert",
      name: "Hortza opbergmanden goud, set van 2", spec: "Set van 2 · nestbaar, metallic goud",
      tiers: [{ q: 1, p: 8.99 }],
      stock: 20, unit: "set", note: "Set van 2", worth: 25, worthPrefix: "Winkelwaarde vanaf",
      images: ["images/allibert-hortza-manden-1.jpg", "images/allibert-hortza-manden-2.jpg", "images/allibert-hortza-manden-3.jpg", "images/allibert-hortza-manden-4.jpg", "images/allibert-hortza-manden-5.jpg"],
      desc: "Twee manden met een goudkleurige, geweven metallic buitenkant en een stevige zwarte binnenvoering. Handig voor handdoeken of verzorgingsproducten in de badkamer, in de slaapkamer of inloopkast, of gewoon als eyecatcher in de woonkamer. De manden passen in elkaar.",
      specs: [["Merk", "Allibert Bath & Design, model Hortza"], ["Grote mand", "Ø 15,5 cm, hoogte 14 cm"], ["Kleine mand", "Ø 12,5 cm, hoogte 12 cm"], ["Staat", "Nieuw, met originele kaartjes"]]
    },
    {
      id: "plaid-mohair-taupe", cat: "plaids", group: "plaid", brand: "Soft Blanket",
      name: "Plaid mohair-look taupe", spec: "130 x 170 cm · grove franjes",
      tiers: [{ q: 1, p: 9.99 }],
      stock: 3, unit: "stuk", note: "Combi-korting",
      images: ["images/plaid-mohair-taupe-1.jpg", "images/plaid-mohair-alle-kleuren.jpg"],
      desc: "Zacht plaid in mohair-look met grove franjes, in warm taupe. Mooi over de bank of de leesstoel. Neem er meer van (elke kleur of soort plaid) en je krijgt combi-korting.",
      specs: [["Afmeting", "130 x 170 cm"], ["Materiaal", "100% gerecycled polyester"], ["Staat", "Nieuw, in verpakking"]]
    },
    {
      id: "plaid-mohair-creme", cat: "plaids", group: "plaid", brand: "Soft Blanket",
      name: "Plaid mohair-look crème", spec: "130 x 170 cm · grove franjes",
      tiers: [{ q: 1, p: 9.99 }],
      stock: 4, unit: "stuk", note: "Combi-korting",
      images: ["images/plaid-mohair-creme-1.jpg", "images/plaid-mohair-alle-kleuren.jpg"],
      desc: "Zacht plaid in mohair-look met grove franjes, in rustig crème. Past bij elke zithoek. Neem er meer van (elke kleur of soort plaid) en je krijgt combi-korting.",
      specs: [["Afmeting", "130 x 170 cm"], ["Materiaal", "100% gerecycled polyester"], ["Staat", "Nieuw, in verpakking"]]
    },
    {
      id: "plaid-mohair-oudroze", cat: "plaids", group: "plaid", brand: "Soft Blanket",
      name: "Plaid mohair-look oudroze", spec: "130 x 170 cm · grove franjes",
      tiers: [{ q: 1, p: 9.99 }],
      stock: 2, unit: "stuk", note: "Combi-korting",
      images: ["images/plaid-mohair-oudroze-1.jpg", "images/plaid-mohair-alle-kleuren.jpg"],
      desc: "Zacht plaid in mohair-look met grove franjes, in zachte oudroze tint. Neem er meer van (elke kleur of soort plaid) en je krijgt combi-korting.",
      specs: [["Afmeting", "130 x 170 cm"], ["Materiaal", "100% gerecycled polyester"], ["Staat", "Nieuw, in verpakking"]]
    },
    {
      id: "plaid-teddy-creme", cat: "plaids", group: "plaid", brand: "Paula Lee",
      name: "Teddy plaid crème", spec: "150 x 200 cm · zacht teddy",
      tiers: [{ q: 1, p: 9.99 }],
      stock: 2, unit: "stuk", note: "Combi-korting",
      images: ["images/plaid-teddy-creme-1.jpg"],
      desc: "Groot, zacht teddy plaid in crème. Lekker warm op de bank of over het bed. Neem er meer van (elke kleur of soort plaid) en je krijgt combi-korting.",
      specs: [["Afmeting", "150 x 200 cm"], ["Staat", "Nieuw, in verpakking"]]
    },
    {
      id: "plaid-teddy-roze", cat: "plaids", group: "plaid", brand: "Paula Lee",
      name: "Teddy plaid roze", spec: "150 x 200 cm · zacht teddy",
      tiers: [{ q: 1, p: 9.99 }],
      stock: 1, unit: "stuk", note: "Combi-korting",
      images: ["images/plaid-teddy-roze-1.jpg"],
      desc: "Groot, zacht teddy plaid in zachtroze. Lekker warm op de bank of over het bed. Neem er meer van (elke kleur of soort plaid) en je krijgt combi-korting.",
      specs: [["Afmeting", "150 x 200 cm"], ["Staat", "Nieuw, in verpakking"]]
    },
    {
      id: "plaid-fleece-creme", cat: "plaids", group: "plaid", brand: "Easy Living",
      name: "Fleece plaid crème", spec: "150 x 200 cm · zacht fleece",
      tiers: [{ q: 1, p: 9.99 }],
      stock: 4, unit: "stuk", note: "Combi-korting",
      images: ["images/plaid-fleece-creme-1.jpg", "images/plaid-fleece-creme-groep.jpg"],
      desc: "Groot, zacht fleece plaid in crème. Handig voor op de bank, in de tuin of onderweg. Neem er meer van (elke kleur of soort plaid) en je krijgt combi-korting.",
      specs: [["Afmeting", "150 x 200 cm"], ["Staat", "Nieuw, in verpakking"]]
    },
    {
      id: "simplehuman-pedaalemmer", cat: "wonen", brand: "simplehuman",
      name: "Pedaalemmer 6L taupe", spec: "6 liter · compact en halfrond",
      tiers: [{ q: 1, p: 11.99 }],
      stock: 5, unit: "stuk", note: "", worth: 25, worthPrefix: "Winkelwaarde ca.",
      images: ["images/simplehuman-pedaalemmer-2.jpg", "images/simplehuman-pedaalemmer-1.jpg", "images/simplehuman-pedaalemmer-3.jpg", "images/simplehuman-pedaalemmer-4.jpg", "images/simplehuman-pedaalemmer-5.jpg"],
      desc: "Compacte pedaalemmer van simplehuman in een stijlvolle taupe/grijze kleur, perfect voor toilet of badkamer. Met een ijzersterk metalen pedaal voor jarenlang soepel gebruik en een uitneembare binnenemmer om makkelijk schoon te maken en zakken te wisselen. Het halfronde design past in kleine hoekjes. Splinternieuw, met originele labels en beschermende verpakking. Alle 5 in één keer? Stuur ons een bericht voor de prijs.",
      specs: [["Merk", "simplehuman, Compact Plastic Step Can"], ["Inhoud", "6 liter"], ["Kleur", "Taupe/grijs"], ["Staat", "Nieuw, met labels en verpakking"]]
    },
    {
      id: "by-boo-ming-vaas", cat: "wonen", brand: "By-Boo",
      name: "Ming vaas zwart (large)", spec: "Hoogte 40 cm · ruw keramiek",
      tiers: [{ q: 1, p: 34.99 }],
      stock: 0, unit: "stuk", note: "", worth: 59.95, worthPrefix: "Winkelwaarde",
      images: ["images/by-boo-ming-vaas-1.jpg", "images/by-boo-ming-vaas-2.jpg", "images/by-boo-ming-vaas-3.jpg"],
      desc: "Robuuste zwarte vaas van By-Boo, model Ming in de grootste uitvoering. Het keramiek heeft een stoere, ruwe structuur: mooi met een grote bos droogbloemen of een paar siertakken, en van zichzelf al een statement in de kamer.",
      specs: [["Merk", "By-Boo, model Ming (Large)"], ["Hoogte", "40 cm"], ["Materiaal", "Keramiek met ruwe, steenachtige afwerking"], ["Staat", "Zo goed als nieuw, geen beschadigingen"]]
    }
  ];

  // Is de actie nu bezig? Zo ja: gebruik de actieprijzen en de lagere grens voor gratis verzending.
  var saleOn = Date.now() >= Date.parse(SALE.from) && Date.now() <= Date.parse(SALE.until);
  if (saleOn) {
    PRODUCTS.forEach(function (p) {
      if (p.sale) {
        p.regular = p.tiers; p.tiers = p.sale;
        // Label "2 voor € 99" op de foto volgt de actieprijs
        if (p.note && /^\d+ voor €/.test(p.note)) {
          var multi = p.sale.filter(function (t) { return t.q > 1; })[0];
          p.note = multi ? multi.q + " voor € " + String(multi.p).replace(".", ",") : "";
        }
      }
    });
    SHIP.freeFrom = SALE.freeFrom;
    PAY_NOTE = PAY_NOTE.replace("vanaf € 75", "vanaf € " + SALE.freeFrom);
  }

  var byId = {};
  PRODUCTS.forEach(function (p) { byId[p.id] = p; });

  /* ---------- helpers ---------- */

  function fmt(n) {
    var r = Math.round(n * 100) / 100;
    if (Math.round(r) === r) return "€ " + r + ",-";
    return "€ " + r.toFixed(2).replace(".", ",");
  }

  function fmtUnit(n) {
    return "€ " + (Math.round(n * 100) / 100).toFixed(2).replace(".", ",");
  }

  function esc(s) {
    var d = document.createElement("div");
    d.textContent = String(s);
    return d.innerHTML;
  }

  function $(id) { return document.getElementById(id); }

  // Prijs voor `qty` stuks: pak steeds de grootste staffel die past.
  function calc(p, qty) {
    var tiers = p.tiers.slice().sort(function (a, b) { return b.q - a.q; });
    var rem = qty, total = 0;
    tiers.forEach(function (t) {
      var n = Math.floor(rem / t.q);
      total += n * t.p;
      rem -= n * t.q;
    });
    return Math.round(total * 100) / 100;
  }

  function unitPrice(p) { return p.tiers[0].p; }

  // Combi-korting: artikelen met dezelfde "group" tellen samen mee (bv. alle plaids).
  function groupQty(group) {
    return Object.keys(state.cart).reduce(function (s, id) {
      return s + (byId[id].group === group ? state.cart[id] : 0);
    }, 0);
  }
  function groupOff(group) {
    var g = GROUPS[group], n = groupQty(group), off = 0;
    if (!g) return 0;
    g.tiers.forEach(function (t) { if (n >= t.q) off = t.off; });
    return off;
  }
  function lineTotal(id) {
    var p = byId[id], n = state.cart[id];
    var t = calc(p, n);
    if (p.group) t -= groupOff(p.group) * n;
    return Math.round(t * 100) / 100;
  }
  // Volgende combi-korting voor dit artikel (of null als de hoogste al is bereikt).
  function nextGroupTier(p) {
    var g = GROUPS[p.group];
    if (!g) return null;
    var n = groupQty(p.group), next = null;
    g.tiers.slice().sort(function (a, b) { return a.q - b.q; }).forEach(function (t) { if (!next && t.q > n) next = t; });
    return next;
  }
  function fullPrice(p, qty) { return Math.round(unitPrice(p) * qty * 100) / 100; }

  function activeTier(p, qty) {
    var best = null;
    p.tiers.slice().sort(function (a, b) { return a.q - b.q; }).forEach(function (t) {
      if (t.q <= qty) best = t;
    });
    return best;
  }

  function tierLabel(p, t) {
    if (t.q === 1) return "1 " + p.unit;
    if (t.q === p.stock && p.stock > 1) return "Alle " + t.q;
    return t.q + " stuks";
  }

  /* ---------- state ---------- */

  var state = { cat: "alles", q: "", cart: loadCart(), delivery: loadDelivery(), pay: false, paying: false };
  var modal = { id: null, thumb: 0, qty: 1, opener: null };

  function loadCart() {
    var out = {};
    try {
      var raw = JSON.parse(window.localStorage.getItem(STORAGE_KEY) || "{}");
      Object.keys(raw).forEach(function (id) {
        var p = byId[id];
        var n = Math.floor(Number(raw[id]));
        if (p && n > 0 && p.stock > 0) out[id] = Math.min(n, p.stock);
      });
    } catch (e) { /* geen localStorage: mandje werkt dan alleen in dit scherm */ }
    return out;
  }

  function loadDelivery() {
    try { return window.localStorage.getItem(DELIVERY_KEY) === "ophalen" ? "ophalen" : "verzenden"; } catch (e) { return "verzenden"; }
  }

  function saveDelivery() {
    try { window.localStorage.setItem(DELIVERY_KEY, state.delivery); } catch (e) { /* negeren */ }
  }

  function saveCart() {
    try { window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state.cart)); } catch (e) { /* negeren */ }
  }

  function inCart(id) { return state.cart[id] || 0; }
  // Zit er een artikel in het mandje dat alleen opgehaald kan worden (te groot voor PostNL)?
  function hasPickupOnly() {
    return Object.keys(state.cart).some(function (id) { return byId[id] && byId[id].pickupOnly; });
  }
  function cartCount() { return Object.keys(state.cart).reduce(function (s, id) { return s + state.cart[id]; }, 0); }
  function cartTotal() {
    return Object.keys(state.cart).reduce(function (s, id) { return s + lineTotal(id); }, 0);
  }

  // Verzendkosten: eerste pakket gratis vanaf SHIP.freeFrom, elk extra pakket kost SHIP.price.
  function shippingFor(goods) {
    if (state.delivery === "ophalen") return { cost: 0, parcels: 0, free: false };
    var units = Object.keys(state.cart).reduce(function (s, id) {
      var u = SHIP_UNITS[id] != null ? SHIP_UNITS[id] : 1;
      return s + u * state.cart[id];
    }, 0);
    var parcels = Math.max(1, Math.ceil(Math.round(units * 100) / 100));
    var free = goods >= SHIP.freeFrom;
    var paid = parcels - (free ? 1 : 0);
    return { cost: Math.round(paid * SHIP.price * 100) / 100, parcels: parcels, free: free };
  }

  function addToCart(id, n) {
    var p = byId[id];
    var room = p.stock - inCart(id);
    var add = Math.min(n, room);
    if (add <= 0) return false;
    state.cart[id] = inCart(id) + add;
    saveCart();
    return true;
  }

  function setQty(id, n) {
    var p = byId[id];
    n = Math.max(0, Math.min(n, p.stock));
    if (n === 0) delete state.cart[id]; else state.cart[id] = n;
    saveCart();
  }

  /* ---------- aanbod tonen ---------- */

  function matches(p) {
    if (state.cat !== "alles" && p.cat !== state.cat) return false;
    var q = state.q.trim().toLowerCase();
    if (!q) return true;
    var catLabel = "";
    CATEGORIES.forEach(function (c) { if (c.id === p.cat) catLabel = c.label; });
    return (p.brand + " " + p.name + " " + p.spec + " " + catLabel).toLowerCase().indexOf(q) !== -1;
  }

  function stockLabel(p, left) {
    if (left <= 0) return "Alles in je mandje";
    if (p.stock === 1) return "Laatste " + p.unit;
    return "Nog " + left + " op voorraad";
  }

  function tileHtml(p) {
    var soldOut = p.stock <= 0;
    var has = p.images.length > 0;
    var multi = p.images.length > 1;
    var maxed = inCart(p.id) >= p.stock;

    var media = "";
    if (has) {
      media += '<img src="' + esc(p.images[0]) + '" alt="' + esc(p.name) + '" loading="lazy">';
      if (multi) media += '<img class="tile__img2" src="' + esc(p.images[1]) + '" alt="" loading="lazy">';
    } else {
      media += '<span class="tile__nophoto">Foto volgt</span>';
    }

    var badges = "";
    if (soldOut) badges += '<span class="badge badge--stock">Uitverkocht</span>';
    else if (p.stock === 1) badges += '<span class="badge badge--last">Laatste ' + esc(p.unit) + '</span>';
    else badges += '<span class="badge badge--stock">Nog ' + p.stock + ' op voorraad</span>';
    if (p.note && !soldOut) badges += '<span class="badge badge--note">' + esc(p.note) + '</span>';
    if (p.regular && !soldOut) badges += '<span class="badge badge--sale">' + esc(SALE.label) + '</span>';

    var photoCount = multi
      ? '<span class="photocount"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2"></rect><circle cx="9" cy="11" r="2"></circle><path d="M21 16l-5-5-8 8"></path></svg>' + p.images.length + '</span>'
      : "";

    var staffel = "";
    var t2 = p.tiers[1];
    if (t2 && !soldOut) staffel = '<div class="tile__staffel">' + (t2.q === p.stock && p.stock > 1 ? "Alle " + t2.q : t2.q + " stuks") + " voor " + fmt(t2.p) + "</div>";

    if (p.group && GROUPS[p.group]) {
      var g1 = GROUPS[p.group].tiers[0];
      staffel = '<div class="tile__staffel">Combi: vanaf ' + g1.q + " " + esc(GROUPS[p.group].label) + " " + fmt(unitPrice(p) - g1.off) + " per stuk</div>";
    }

    var action;
    if (soldOut) action = '<span class="tag-full">Uitverkocht</span>';
    else if (maxed) action = '<span class="tag-full">Alles in mandje</span>';
    else action = '<button type="button" class="btn" data-add="' + p.id + '">In mandje</button>';

    return '<article class="tile' + (soldOut ? ' tile--sold' : '') + '">' +
      '<div class="tile__media">' +
        '<button type="button" class="tile__open" data-open="' + p.id + '" aria-label="Bekijk ' + esc(p.name) + (multi ? " (" + p.images.length + " foto's)" : "") + '">' + media + '</button>' +
        (soldOut ? '<span class="sold-banner" aria-hidden="true">Uitverkocht</span>' : '') +
        '<div class="badges">' + badges + '</div>' + photoCount +
      '</div>' +
      '<div class="tile__body">' +
        '<div class="tile__brand">' + esc(p.brand) + '</div>' +
        '<h3 class="tile__name"><button type="button" data-open="' + p.id + '">' + esc(p.name) + '</button></h3>' +
        '<div class="tile__spec">' + esc(p.spec) + '</div>' +
        '<div class="tile__buy">' + staffel +
          '<div class="tile__buyrow"><div class="tile__price">' + (p.regular ? '<s class="was">' + fmt(p.regular[0].p) + '</s> ' : '') + fmt(unitPrice(p)) + '</div>' + action + '</div>' +
        '</div>' +
      '</div>' +
    '</article>';
  }

  function renderPills() {
    $("cat-pills").innerHTML = CATEGORIES.map(function (c) {
      var n = PRODUCTS.filter(function (p) { return c.id === "alles" || p.cat === c.id; }).length;
      return '<button type="button" class="pill" data-cat="' + c.id + '" aria-pressed="' + (state.cat === c.id) + '">' +
        '<span>' + esc(c.label) + '</span><span class="pill__count">' + n + '</span></button>';
    }).join("");
  }

  /* ---- Uitgelicht deze week: elke maandag (Nederlandse tijd) twee andere artikelen ----
     Per week een duo: één opvallend artikel en één om makkelijk mee te beginnen.
     Is een artikel uitverkocht, dan wordt het vervangen door het volgende beschikbare. */
  var FEATURED_START = [2026, 11, 30]; // maandag waarop duo 1 begint (jaar, maand, dag)
  var FEATURED_WEEKS = [
    ["riviera-huntington-fauteuil", "coco-maison-todd-beeld"],
    ["napoleon-houtblokken-set", "coco-maison-bodie-beeld"],
    ["fauteuil-kansas-offwhite", "riviera-qbic-poef"],
    ["groto-lounge-voetenbank", "bowie-groen"],
    ["riviera-tavira-bijzettafel", "allibert-hortza-manden"],
    ["by-boo-olit-bijzettafels", "plaid-mohair-taupe"],
    ["klok-levy", "cush-roze"],
    ["riviera-room48-poef", "coco-maison-magnolia-tafellamp"]
  ];

  function featuredProducts() {
    var week = 0;
    try {
      var d = new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Amsterdam", year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date()).split("-");
      var today = Math.floor(Date.UTC(+d[0], +d[1] - 1, +d[2]) / 86400000);
      var start = Math.floor(Date.UTC(FEATURED_START[0], FEATURED_START[1] - 1, FEATURED_START[2]) / 86400000);
      week = Math.max(0, Math.floor((today - start) / 7));
    } catch (e) { week = 0; }
    var ids = FEATURED_WEEKS[week % FEATURED_WEEKS.length].slice();
    var picked = [];
    ids.forEach(function (id) { if (byId[id] && byId[id].stock > 0 && picked.indexOf(id) === -1) picked.push(id); });
    // Vervanger nodig? Pak het eerstvolgende artikel met voorraad uit de overige duo's.
    FEATURED_WEEKS.forEach(function (pair) {
      pair.forEach(function (id) {
        if (picked.length < 2 && byId[id] && byId[id].stock > 0 && picked.indexOf(id) === -1) picked.push(id);
      });
    });
    return picked.map(function (id) { return byId[id]; });
  }

  function renderGrid() {
    var showFeatured = state.cat === "alles" && !state.q.trim();
    var featured = showFeatured ? featuredProducts() : [];
    var featBox = $("featured");
    if (featBox) {
      featBox.hidden = featured.length === 0;
      $("featured-grid").innerHTML = featured.map(tileHtml).join("");
    }
    var featuredIds = featured.map(function (p) { return p.id; });
    var all = PRODUCTS.filter(matches);
    var list = all.filter(function (p) { return featuredIds.indexOf(p.id) === -1; });
    // Uitverkocht altijd onderaan; de rest blijft in de volgorde van de lijst.
    list = list.filter(function (p) { return p.stock > 0; }).concat(list.filter(function (p) { return p.stock <= 0; }));
    $("grid").innerHTML = list.map(tileHtml).join("");
    $("no-results").hidden = all.length > 0;
    var pieces = all.reduce(function (s, p) { return s + p.stock; }, 0);
    $("shown-label").textContent = all.length === 0 ? "" :
      all.length + (all.length === 1 ? " artikel" : " artikelen") + " · " + pieces + " stuks op voorraad";
  }

  function renderStats() {
    var pieces = PRODUCTS.reduce(function (s, p) { return s + p.stock; }, 0);
    var from = Math.min.apply(null, PRODUCTS.map(unitPrice));
    $("stat-items").textContent = PRODUCTS.length;
    if (saleOn) {
      var bar = $("sale-bar");
      if (bar) {
        bar.textContent = SALE.label + " · t/m maandag 30 november: sets van 2 stoelen vanaf " + fmt(59) + " en gratis verzending vanaf " + fmt(SALE.freeFrom);
        bar.hidden = false;
      }
      var usp = document.querySelector(".usp-bar span:nth-child(2)");
      if (usp) usp.textContent = "Gratis verzending vanaf € " + SALE.freeFrom;
      var staticHint = $("cart-hint");
      if (staticHint) staticHint.textContent = staticHint.textContent.replace("vanaf € 75", "vanaf € " + SALE.freeFrom);
    }
    $("stat-pieces").textContent = pieces;
    $("stat-from").textContent = fmt(from);
  }

  /* ---------- mandje ---------- */

  function renderCart() {
    var pickupOnly = hasPickupOnly();
    if (pickupOnly) state.delivery = "ophalen";
    var count = cartCount();
    var total = cartTotal();
    $("cart-count").textContent = count;
    $("cart-total").textContent = fmt(total);
    var ship = shippingFor(total);
    var grand = Math.round((total + ship.cost) * 100) / 100;
    $("cart-goods").textContent = fmt(total);
    $("cart-ship").textContent = count === 0 ? "–" : (state.delivery === "ophalen" ? "Gratis" : (ship.cost === 0 ? "Gratis" : fmt(ship.cost)));
    $("cart-sum").textContent = fmt(grand);
    var opts = document.querySelectorAll('input[name="delivery"]');
    for (var oi = 0; oi < opts.length; oi++) {
      opts[oi].checked = opts[oi].value === state.delivery;
      if (opts[oi].value === "verzenden") opts[oi].disabled = pickupOnly;
    }
    var hint = $("cart-shiphint");
    if (count === 0) hint.textContent = "";
    else if (pickupOnly) hint.textContent = "Een of meer artikelen in je mandje versturen we niet, die haal je zelf op in Heel (Limburg). Je krijgt het adres en een tijdstip na je bestelling.";
    else if (state.delivery === "ophalen") hint.textContent = "Je haalt je bestelling op in Heel (Limburg). Je krijgt het adres en een tijdstip na je bestelling.";
    else if (ship.free && ship.parcels > 1) hint.textContent = "Eerste pakket gratis. Je bestelling past niet in één pakket, dus voor de overige " + (ship.parcels - 1) + (ship.parcels - 1 === 1 ? " pakket" : " pakketten") + " rekenen we " + fmt(SHIP.price) + " per pakket.";
    else if (ship.free) hint.textContent = "Gratis verzending met PostNL.";
    else hint.textContent = "Nog " + fmt(SHIP.freeFrom - total) + " tot gratis verzending (" + fmt(SHIP.price) + " per pakket).";

    var note = $("cart-hint");
    if (note) {
      if (state.pay) note.innerHTML = PAY_NOTE;
      else note.innerHTML = MAIL_NOTE;
    }

    var bar = $("cartbar");
    bar.hidden = count === 0;
    $("cartbar-text").innerHTML = count + (count === 1 ? " stuk" : " stuks") + '<span class="cartbar__ex"> in je mandje</span> · ' + fmt(total) + '<span class="cartbar__ex"> (excl. verzending)</span>';

    var ids = Object.keys(state.cart);
    $("cart-empty").hidden = ids.length > 0;
    $("cart-items").hidden = ids.length === 0;

    $("cart-items").innerHTML = ids.map(function (id) {
      var p = byId[id], n = state.cart[id];
      var lt = lineTotal(id);
      var saved = Math.round((fullPrice(p, n) - lt) * 100) / 100;
      var nx = p.group ? nextGroupTier(p) : null;
      var groupName = p.group && GROUPS[p.group] ? GROUPS[p.group].label : "";
      return '<li class="line">' +
        '<div class="line__img">' + (p.images[0] ? '<img src="' + esc(p.images[0]) + '" alt="">' : "") + '</div>' +
        '<div>' +
          '<p class="line__name">' + esc(p.name) + '</p>' +
          '<p class="line__meta">' + n + " × " + fmt(unitPrice(p)) + (saved > 0 ? "" : "") + '</p>' +
          (saved > 0 ? '<p class="line__save">' + (p.group ? "Combi-korting " + esc(groupName) : "Staffelkorting") + ": je bespaart " + fmt(saved) + '</p>' : "") +
          (nx ? '<p class="line__meta">Met nog ' + (nx.q - groupQty(p.group)) + " " + esc(groupName) + " erbij: " + fmt(nx.off) + " korting per stuk</p>" : "") +
          '<div class="line__ctrl">' +
            '<div class="stepper">' +
              '<button type="button" data-dec="' + id + '" aria-label="Minder ' + esc(p.name) + '">&minus;</button>' +
              '<span>' + n + '</span>' +
              '<button type="button" data-inc="' + id + '" aria-label="Meer ' + esc(p.name) + '"' + (n >= p.stock ? " disabled" : "") + '>+</button>' +
            '</div>' +
            '<button type="button" class="line__remove" data-remove="' + id + '">Verwijder</button>' +
          '</div>' +
        '</div>' +
        '<div class="line__side">' + fmt(lt) + '</div>' +
      '</li>';
    }).join("");

    updateCheckout(ids, total, ship, grand);
  }

  function updateCheckout(ids, total, ship, grand) {
    var a = $("cart-checkout");
    if (ids.length === 0) {
      a.setAttribute("aria-disabled", "true");
      a.setAttribute("href", "#");
      a.removeAttribute("data-pay");
      a.textContent = state.pay ? "Afrekenen" : "Bestelling versturen";
      return;
    }
    a.removeAttribute("aria-disabled");
    if (state.pay) {
      // Online betalen via Stripe: de knop start de betaling (zie startCheckout).
      a.setAttribute("href", "#");
      a.setAttribute("data-pay", "1");
      a.textContent = state.paying ? "Even geduld..." : "Afrekenen · " + fmt(grand);
      if (state.paying) a.setAttribute("aria-disabled", "true");
      return;
    }
    a.removeAttribute("data-pay");
    var lines = ids.map(function (id) {
      var p = byId[id], n = state.cart[id];
      return "- " + p.name + " x" + n + " (" + fmt(lineTotal(id)) + ")";
    });
    var delivery = state.delivery === "ophalen"
      ? "Ophalen in Heel (gratis)"
      : "Verzenden met PostNL binnen Nederland (" + (ship.cost === 0 ? "gratis" : fmt(ship.cost)) + ")";
    var body = "Hallo HetMerkhuys,\n\nIk wil graag het volgende bestellen:\n\n" +
      lines.join("\n") + "\n\nProducten: " + fmt(total) +
      "\nLevering: " + delivery +
      "\nTotaal: " + fmt(grand) +
      "\n\nMijn naam, telefoonnummer en (bij verzenden) adres:\n\n\nGroet,";
    a.setAttribute("href", "mailto:" + ORDER_EMAIL +
      "?subject=" + encodeURIComponent("Bestelling via HetMerkhuys") +
      "&body=" + encodeURIComponent(body.replace(/\n/g, "\r\n")));
  }

  function refresh() {
    renderGrid();
    renderCart();
    if (!$("modal").hidden) renderModal();
  }

  var toastTimer = null;
  function toast(msg) {
    var t = $("toast");
    t.textContent = msg;
    t.classList.add("is-visible");
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(function () { t.classList.remove("is-visible"); }, 2200);
  }

  /* --- zijpaneel --- */
  var drawerOpener = null;

  function openCart() {
    drawerOpener = document.activeElement;
    $("cart-overlay").hidden = false;
    $("cart-drawer").classList.add("is-open");
    $("cart-drawer").setAttribute("aria-hidden", "false");
    $("cart-toggle").setAttribute("aria-expanded", "true");
    document.body.classList.add("is-locked");
    window.requestAnimationFrame(function () { $("cart-overlay").classList.add("is-visible"); });
    $("cart-close").focus();
  }

  function closeCart() {
    var d = $("cart-drawer");
    if (!d.classList.contains("is-open")) return;
    d.classList.remove("is-open");
    d.setAttribute("aria-hidden", "true");
    $("cart-overlay").classList.remove("is-visible");
    $("cart-toggle").setAttribute("aria-expanded", "false");
    if ($("modal").hidden) document.body.classList.remove("is-locked");
    window.setTimeout(function () { $("cart-overlay").hidden = true; }, 260);
    if (drawerOpener && drawerOpener.focus) drawerOpener.focus();
  }

  /* ---------- productdetail ---------- */

  function renderModal(focusSel) {
    var p = byId[modal.id];
    if (!p) return;
    var left = p.stock - inCart(p.id);
    var maxQty = Math.max(1, left);
    if (modal.qty > maxQty) modal.qty = maxQty;
    if (modal.qty < 1) modal.qty = 1;
    var qty = modal.qty;

    var img = p.images[modal.thumb];
    var gallery = '<div><div class="gallery__main' + (p.stock <= 0 ? ' is-sold' : '') + '">' + (p.stock <= 0 ? '<span class="sold-banner" aria-hidden="true">Uitverkocht</span>' : '') +
      (img ? '<img src="' + esc(img) + '" alt="' + esc(p.name) + ', foto ' + (modal.thumb + 1) + ' van ' + p.images.length + '">' : "Foto volgt") +
      "</div>";
    if (p.images.length > 1) {
      gallery += '<div class="gallery__thumbs">' + p.images.map(function (src, i) {
        return '<button type="button" class="thumb" data-thumb="' + i + '" aria-pressed="' + (i === modal.thumb) + '" aria-label="Foto ' + (i + 1) + ' van ' + p.images.length + '"><img src="' + esc(src) + '" alt=""></button>';
      }).join("") + "</div>";
    }
    gallery += "</div>";

    var priceHtml = '<div class="info__price"><strong>' + fmt(unitPrice(p)) + "</strong>" +
      (p.regular ? '<s class="was was--big">' + fmt(p.regular[0].p) + '</s><span class="badge badge--sale">' + esc(SALE.label) + '</span>' : "") +
      (p.worth ? '<span class="info__worth">' + esc(p.worthPrefix) + " " + fmt(p.worth) + "</span>" : "") + "</div>";

    var stockHtml = "";
    if (p.stock > 0) {
      var dots = "";
      for (var i = 0; i < Math.max(0, left) && i < 20; i++) dots += "<i></i>";
      stockHtml = '<div class="info__stock"><span class="stockpill">' + esc(stockLabel(p, left)) + '</span><span class="dots" aria-hidden="true">' + dots + "</span></div>";
    } else {
      stockHtml = '<div class="info__stock"><span class="stockpill stockpill--sold">Uitverkocht</span></div>';
    }

    var specs = '<dl class="specs">' + p.specs.map(function (s) {
      return "<dt>" + esc(s[0]) + "</dt><dd>" + esc(s[1]) + "</dd>";
    }).join("") + "</dl>";

    var tiersHtml = "";
    if (p.tiers.length > 1 && p.stock > 0) {
      var cur = activeTier(p, qty);
      tiersHtml = '<div class="tiers"><div class="tiers__head">Meer stuks, lagere prijs</div>' +
        p.tiers.slice().sort(function (a, b) { return a.q - b.q; }).map(function (t) {
          var per = t.q > 1 ? "(" + fmtUnit(t.p / t.q) + " per stuk)" : "";
          return '<div class="tiers__row' + (cur && cur.q === t.q ? " is-active" : "") + '"><span>' + esc(tierLabel(p, t)) + "</span><span>" + fmt(t.p) + " <small>" + per + "</small></span></div>";
        }).join("") + "</div>";
    }

    if (p.group && GROUPS[p.group]) {
      var gq = groupQty(p.group);
      tiersHtml += '<div class="tiers"><div class="tiers__head">Combi-korting: alle ' + esc(GROUPS[p.group].label) + " samen, elke kleur of soort</div>" +
        GROUPS[p.group].tiers.map(function (t) {
          var active = gq >= t.q && !GROUPS[p.group].tiers.some(function (o) { return o.q > t.q && gq >= o.q; });
          return '<div class="tiers__row' + (active ? " is-active" : "") + '"><span>Vanaf ' + t.q + " " + esc(GROUPS[p.group].label) + "</span><span>" + fmt(unitPrice(p) - t.off) + " <small>per stuk</small></span></div>";
        }).join("") + "</div>";
    }

    var buy = "";
    if (p.stock <= 0) {
      buy = '<p class="info__cannot">Dit artikel is helaas uitverkocht.</p>';
    } else if (left <= 0) {
      buy = '<p class="info__cannot">Alles wat we hebben zit al in je mandje.</p>';
    } else {
      var total = calc(p, qty);
      var saved = Math.round((fullPrice(p, qty) - total) * 100) / 100;
      buy = '<div class="buy">' +
        (maxQty > 1 ? '<div class="stepper" style="height:52px">' +
          '<button type="button" data-qty="-1" aria-label="Minder"' + (qty <= 1 ? " disabled" : "") + '>&minus;</button>' +
          '<span aria-live="polite">' + qty + '</span>' +
          '<button type="button" data-qty="1" aria-label="Meer"' + (qty >= maxQty ? " disabled" : "") + '>+</button></div>' : "") +
        '<button type="button" class="btn" data-add-detail="1">In mandje · ' + fmt(total) + "</button></div>" +
        (saved > 0 ? '<p class="info__save">Je bespaart ' + fmt(saved) + " met deze aantallen.</p>" : "");
    }

    $("modal-box").innerHTML =
      '<button type="button" class="iconbtn modal__close" data-close="1" aria-label="Sluiten"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"></path></svg></button>' +
      gallery +
      '<div class="info"><div class="info__brand">' + esc(p.brand) + '</div>' +
      '<h2 class="info__title" id="detail-title">' + esc(p.name) + "</h2>" +
      '<div class="info__spec">' + esc(p.spec) + "</div>" +
      priceHtml + stockHtml +
      '<p class="info__desc">' + esc(p.desc) + "</p>" + specs + tiersHtml + buy +
      '<p class="info__ask">Vraag of wil je meer stuks? <button type="button" class="linkbtn" data-ask="' + p.id + '">Stel een vraag</button></p></div>';

    if (focusSel) {
      var el = $("modal-box").querySelector(focusSel);
      if (el && !el.disabled) el.focus();
    }
  }

  function openModal(id, opener) {
    modal.id = id;
    modal.thumb = 0;
    modal.qty = 1;
    modal.opener = opener || null;
    $("modal").hidden = false;
    document.body.classList.add("is-locked");
    renderModal();
    $("modal-box").scrollTop = 0;
    $("modal").scrollTop = 0;
    var close = $("modal-box").querySelector("[data-close]");
    if (close) close.focus();
  }

  function closeModal() {
    if ($("modal").hidden) return;
    $("modal").hidden = true;
    $("modal-box").innerHTML = "";
    if (!$("cart-drawer").classList.contains("is-open")) document.body.classList.remove("is-locked");
    if (modal.opener && document.body.contains(modal.opener) && modal.opener.focus) modal.opener.focus();
    modal.id = null;
  }

  /* ---------- events ---------- */

  document.addEventListener("click", function (e) {
    var t = e.target;
    if (!t.closest) return;

    var cat = t.closest("[data-cat]");
    if (cat) { state.cat = cat.getAttribute("data-cat"); renderPills(); renderGrid(); return; }

    var add = t.closest("[data-add]");
    if (add) {
      var id = add.getAttribute("data-add");
      if (addToCart(id, 1)) { toast(byId[id].name + " zit in je mandje"); }
      refresh();
      return;
    }

    var open = t.closest("[data-open]");
    if (open) { openModal(open.getAttribute("data-open"), open); return; }

    var thumb = t.closest("[data-thumb]");
    if (thumb) { modal.thumb = Number(thumb.getAttribute("data-thumb")); renderModal('[data-thumb="' + modal.thumb + '"]'); return; }

    var q = t.closest("[data-qty]");
    if (q) { modal.qty += Number(q.getAttribute("data-qty")); renderModal('[data-qty="' + q.getAttribute("data-qty") + '"]'); return; }

    if (t.closest("[data-add-detail]")) {
      var p = byId[modal.id];
      if (addToCart(p.id, modal.qty)) toast(p.name + " zit in je mandje");
      modal.qty = 1;
      refresh();
      var again = $("modal-box").querySelector("[data-close]");
      if (again) again.focus();
      return;
    }

    if (t.closest("[data-close]")) { closeModal(); return; }
    if (t === $("modal")) { closeModal(); return; }

    var inc = t.closest("[data-inc]");
    if (inc) { var iid = inc.getAttribute("data-inc"); setQty(iid, inCart(iid) + 1); refresh(); return; }
    var dec = t.closest("[data-dec]");
    if (dec) { var did = dec.getAttribute("data-dec"); setQty(did, inCart(did) - 1); refresh(); return; }
    var rem = t.closest("[data-remove]");
    if (rem) { setQty(rem.getAttribute("data-remove"), 0); refresh(); return; }
  });

  function showPayError(msg) {
    var el = $("cart-error");
    if (!el) return;
    el.textContent = msg || "";
    el.hidden = !msg;
  }

  function startCheckout() {
    if (state.paying || cartCount() === 0) return;
    state.paying = true;
    showPayError("");
    renderCart();
    fetch("/api/checkout", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ cart: state.cart, delivery: state.delivery })
    }).then(function (res) {
      return res.json().catch(function () { return {}; }).then(function (data) { return { ok: res.ok, status: res.status, data: data }; });
    }).then(function (r) {
      if (r.ok && r.data.url) { window.location.href = r.data.url; return; }
      state.paying = false;
      showPayError(r.data.error || "Betalen starten is niet gelukt. Probeer het zo nog eens of mail ons op " + ORDER_EMAIL + ".");
      if (r.status === 409) loadStock();
      renderCart();
    }).catch(function () {
      state.paying = false;
      showPayError("Geen verbinding. Probeer het zo nog eens of mail ons op " + ORDER_EMAIL + ".");
      renderCart();
    });
  }

  // Terug uit Stripe met de terugknop: knop weer bruikbaar maken.
  window.addEventListener("pageshow", function (e) {
    if (e.persisted && state.paying) { state.paying = false; renderCart(); }
  });

  document.addEventListener("click", function (e) {
    var pay = e.target && e.target.closest ? e.target.closest("#cart-checkout") : null;
    if (pay && pay.getAttribute("data-pay") === "1") { e.preventDefault(); startCheckout(); }
  });

  // Actuele voorraad en of online betalen aan staat, van de server.
  function loadStock() {
    if (window.location.protocol === "file:") return;
    fetch("/api/stock", { cache: "no-store" }).then(function (res) {
      if (!res.ok) throw new Error("geen voorraad");
      return res.json();
    }).then(function (data) {
      if (data && data.stock) {
        PRODUCTS.forEach(function (p) {
          if (typeof data.stock[p.id] === "number") p.stock = Math.max(0, Math.floor(data.stock[p.id]));
        });
        Object.keys(state.cart).forEach(function (id) {
          if (!byId[id] || byId[id].stock <= 0) delete state.cart[id];
          else state.cart[id] = Math.min(state.cart[id], byId[id].stock);
        });
        saveCart();
      }
      state.pay = !!(data && data.checkout);
      renderStats();
      renderPills();
      refresh();
    }).catch(function () { /* geen server: de site werkt met de vaste lijst en bestellen per mail */ });
  }

  document.addEventListener("change", function (e) {
    if (e.target && e.target.name === "delivery") {
      state.delivery = e.target.value === "ophalen" ? "ophalen" : "verzenden";
      saveDelivery();
      renderCart();
    }
  });

  /* ---------- vraag stellen (contactformulier) ---------- */
  var askProduct = "";
  function openAsk(id) {
    var dlg = $("ask-dialog");
    if (!dlg || typeof dlg.showModal !== "function") { location.href = "mailto:info@hetmerkhuys.nl"; return; }
    askProduct = byId[id] ? id : "";
    var line = $("ask-product");
    line.hidden = !askProduct;
    line.textContent = askProduct ? "Over: " + byId[askProduct].name : "";
    $("ask-status").textContent = "";
    $("ask-status").className = "askform__status";
    $("ask-send").disabled = false;
    dlg.showModal();
    dlg.querySelector("input[name=name]").focus();
  }
  document.addEventListener("click", function (e) {
    var open = e.target.closest("[data-ask]");
    if (open) { e.preventDefault(); openAsk(open.getAttribute("data-ask")); return; }
    if (e.target.closest("[data-ask-close]")) { $("ask-dialog").close(); return; }
    if (e.target === $("ask-dialog")) $("ask-dialog").close();
  });
  if ($("ask-form")) $("ask-form").addEventListener("submit", function (e) {
    e.preventDefault();
    var f = e.target, st = $("ask-status"), btn = $("ask-send");
    var data = { name: f.name.value, email: f.email.value, message: f.message.value, website: f.website.value, product: askProduct };
    if (!data.name.trim() || !data.email.trim() || data.message.trim().length < 5) {
      st.className = "askform__status is-error"; st.textContent = "Vul je naam, e-mailadres en vraag in."; return;
    }
    btn.disabled = true; st.className = "askform__status"; st.textContent = "Bezig met versturen...";
    fetch("/api/contact", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(data) })
      .then(function (r) { return r.json().catch(function () { return {}; }).then(function (j) { return { ok: r.ok, j: j }; }); })
      .then(function (res) {
        if (res.ok) {
          f.reset(); st.className = "askform__status is-ok";
          st.textContent = "Bedankt! Je vraag is verstuurd. We mailen je zo snel mogelijk terug.";
        } else {
          btn.disabled = false; st.className = "askform__status is-error";
          st.textContent = res.j.error || "Versturen is niet gelukt. Mail ons gerust op info@hetmerkhuys.nl.";
        }
      })
      .catch(function () {
        btn.disabled = false; st.className = "askform__status is-error";
        st.textContent = "Versturen is niet gelukt. Mail ons gerust op info@hetmerkhuys.nl.";
      });
  });

  $("cart-toggle").addEventListener("click", openCart);
  $("cartbar-open").addEventListener("click", openCart);
  $("cart-close").addEventListener("click", closeCart);
  $("cart-overlay").addEventListener("click", closeCart);

  $("search-input").addEventListener("input", function (e) {
    state.q = e.target.value;
    renderGrid();
  });

  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") {
      if ($("cart-drawer").classList.contains("is-open")) closeCart();
      else if (!$("modal").hidden) closeModal();
      return;
    }
    if (!$("modal").hidden && !$("cart-drawer").classList.contains("is-open")) {
      var p = byId[modal.id];
      if (p && p.images.length > 1 && (e.key === "ArrowLeft" || e.key === "ArrowRight")) {
        var step = e.key === "ArrowLeft" ? -1 : 1;
        modal.thumb = (modal.thumb + step + p.images.length) % p.images.length;
        renderModal();
      }
      // Tab blijft binnen het venster
      if (e.key === "Tab") {
        var f = $("modal-box").querySelectorAll("button:not([disabled])");
        if (f.length) {
          var first = f[0], last = f[f.length - 1];
          if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
          else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
          else if (!$("modal-box").contains(document.activeElement)) { e.preventDefault(); first.focus(); }
        }
      }
    }
  });

  $("year").textContent = new Date().getFullYear();

  var noteEl = $("cart-hint");
  if (noteEl) MAIL_NOTE = noteEl.innerHTML;

  renderStats();
  renderPills();
  refresh();
  loadStock();
})();
