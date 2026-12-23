/* SPDX-License-Identifier: AGPL-3.0-or-later AND CC-BY-NC-SA-4.0 */
(() => {
  const d = window.VIDEOTECA_DADES;
  const nous = {
  "seccions": [
    {
      "capitol": "camp",
      "id": "norfolk",
      "nom": "Rotació Norfolk",
      "titol": "Rotació Norfolk",
      "subtitol": "Segueix una parcel·la durant quatre anys. Què aporten els conreus de farratge al bestiar i al sòl?",
      "escenaUrl": "https://felipsarroca.github.io/web/RevolucioIndustrial/camp.html#norfolk"
    },
    {
      "capitol": "camp",
      "id": "sembradora",
      "nom": "Sembradora de Tull",
      "titol": "Sembradora de Tull",
      "subtitol": "De la roda al solc, com es reparteix la llavor? Compara el gravat de Tull amb les sembradores posteriors.",
      "escenaUrl": "https://felipsarroca.github.io/web/RevolucioIndustrial/camp.html#sembradora"
    },
    {
      "capitol": "camp",
      "id": "arada",
      "nom": "Arada de Rotherham",
      "titol": "Arada de Rotherham",
      "subtitol": "La rella talla i l’orelló gira la terra. Els vídeos mostren altres arades per comparar-ne el funcionament amb la de Rotherham.",
      "escenaUrl": "https://felipsarroca.github.io/web/RevolucioIndustrial/camp.html#arada"
    },
    {
      "capitol": "vapor",
      "id": "newcomen",
      "nom": "Màquina de Newcomen",
      "titol": "Màquina de Newcomen",
      "subtitol": "Quan es condensa el vapor, la pressió atmosfèrica fa baixar el pistó. Segueix el balancí fins a la bomba.",
      "escenaUrl": "https://felipsarroca.github.io/web/RevolucioIndustrial/vapor.html#newcomen"
    },
    {
      "capitol": "vapor",
      "id": "watt",
      "nom": "Condensador de Watt",
      "titol": "Condensador de Watt",
      "subtitol": "Com es pot refredar el vapor sense refredar també el cilindre? Localitza el recipient separat.",
      "escenaUrl": "https://felipsarroca.github.io/web/RevolucioIndustrial/vapor.html#watt"
    },
    {
      "capitol": "vapor",
      "id": "rotativa",
      "nom": "Màquina rotativa",
      "titol": "Màquina rotativa",
      "subtitol": "Segueix la biela i el volant. Com es transforma el vaivé del balancí en el gir d’un eix?",
      "escenaUrl": "https://felipsarroca.github.io/web/RevolucioIndustrial/vapor.html#rotativa"
    }
  ],
  "videos": [
    {
      "id": "MGULDn22oiE",
      "seccio": "norfolk",
      "titol": "El sistema Norfolk en quatre parcel·les",
      "canal": "aula [media]",
      "any": 2022,
      "durada": "2:47",
      "idioma": "es",
      "idiomaEtiqueta": "ES",
      "tipus": "doc",
      "format": "Esquema",
      "destacat": true,
      "embed": true,
      "resum": "Segueix una parcel·la durant quatre anys. El vídeo hi situa alfals i l’escena del web, trèvol. Tots dos són lleguminoses farratgeres. Què substitueix el guaret?",
      "peces": [
        "Rotació quadriennal",
        "Guaret",
        "Naps"
      ]
    },
    {
      "id": "OfXLf4EBYtI",
      "seccio": "norfolk",
      "titol": "El trèvol vermell dins la rotació d’una granja anglesa",
      "canal": "CotswoldSeeds",
      "any": 2020,
      "durada": "6:14",
      "idioma": "en",
      "idiomaEtiqueta": "EN",
      "tipus": "taller",
      "format": "Comparació actual",
      "destacat": true,
      "embed": true,
      "resum": "Un agricultor explica per què intercala el trèvol entre altres cultius. Relaciona el farratge per al bestiar amb la fertilitat del sòl.",
      "peces": [
        "Trèvol",
        "Farratge",
        "Fertilitat"
      ]
    },
    {
      "id": "gAg2kB40b6k",
      "seccio": "norfolk",
      "titol": "Com es posa en marxa una rotació a Honeydale Farm",
      "canal": "RealFarmED",
      "any": 2016,
      "durada": "3:02",
      "idioma": "vis",
      "idiomaEtiqueta": "Visual",
      "tipus": "taller",
      "format": "Comparació actual",
      "destacat": false,
      "embed": true,
      "resum": "Observa les parcel·les des de dalt i la sembra sobre el terreny. És una rotació contemporània més diversa que la de Norfolk.",
      "peces": [
        "Rotació",
        "Parcel·les",
        "Sembra"
      ]
    },
    {
      "id": "XQi4JcKu3qU",
      "seccio": "norfolk",
      "titol": "Com es trien els cultius que s’alternen?",
      "canal": "Best4Soil Network",
      "any": 2020,
      "durada": "9:55",
      "idioma": "es",
      "idiomaEtiqueta": "ES",
      "tipus": "doc",
      "format": "Comparació actual",
      "destacat": false,
      "embed": true,
      "resum": "El projecte Best4Soil relaciona la successió de cultius amb la salut de les arrels. Busca una raó per canviar de cultiu que vagi més enllà de la disponibilitat de nutrients.",
      "peces": [
        "Arrels",
        "Rotació",
        "Sòl"
      ]
    },
    {
      "id": "DqhdumfLtJw",
      "seccio": "sembradora",
      "titol": "La sembradora de Jethro Tull sobre el terreny",
      "canal": "GrandPrix55",
      "any": 2008,
      "durada": "1:47",
      "idioma": "en",
      "idiomaEtiqueta": "EN",
      "tipus": "taller",
      "format": "Reconstrucció",
      "destacat": true,
      "embed": true,
      "resum": "Segueix la roda i observa la caixa de fusta. Quin moviment podria fer baixar una dosi de llavors cada vegada que la màquina avança? Contrasta la reconstrucció amb el gravat de Tull.",
      "peces": [
        "Roda",
        "Dosificador",
        "Solc"
      ]
    },
    {
      "id": "ed8hwPGNaIE",
      "seccio": "sembradora",
      "titol": "Com treballa una sembradora d’un sol cavall",
      "canal": "Wellsford Heritage Farm",
      "any": 2023,
      "durada": "1:43",
      "idioma": "en",
      "idiomaEtiqueta": "EN",
      "tipus": "taller",
      "format": "Model posterior",
      "destacat": true,
      "embed": true,
      "resum": "La demostració de Wellsford Heritage Farm permet seguir la sortida de les llavors. Compara aquest mecanisme posterior amb el dosificador de Tull.",
      "peces": [
        "Tracció animal",
        "Llavors",
        "Dosificador"
      ]
    },
    {
      "id": "Ofw5-YafPnc",
      "seccio": "sembradora",
      "titol": "Jethro Tull i la sembra en fileres",
      "canal": "America's Heartland",
      "any": 2009,
      "durada": "1:45",
      "idioma": "en",
      "idiomaEtiqueta": "EN",
      "tipus": "doc",
      "format": "Documental",
      "destacat": false,
      "embed": true,
      "resum": "Reportatge breu sobre l’inventor anglès. Compara la sembra a mà amb la sembra mecànica en fileres. En quin cas és més fàcil controlar la distància entre llavors?",
      "peces": [
        "Jethro Tull",
        "Sembra",
        "Fileres"
      ]
    },
    {
      "id": "GXwt4Px0stc",
      "seccio": "sembradora",
      "titol": "Sembra de civada amb cavalls i una sembradora Ontario",
      "canal": "TheTPayne3",
      "any": 2012,
      "durada": "0:59",
      "idioma": "vis",
      "idiomaEtiqueta": "Visual",
      "tipus": "taller",
      "format": "Model posterior",
      "destacat": false,
      "embed": true,
      "resum": "Observa la distància entre les passades i l’amplada de treball. La màquina és posterior a Tull i permet veure com s’estén el principi de sembrar en línies paral·leles.",
      "peces": [
        "Civada",
        "Tracció animal",
        "Fileres"
      ]
    },
    {
      "id": "Cxj4tJ_Be8Q",
      "seccio": "sembradora",
      "titol": "El mecanisme dosificador d’una sembradora de tir animal",
      "canal": "José Miguel Castillo",
      "any": 2024,
      "durada": "6:49",
      "idioma": "es",
      "idiomaEtiqueta": "ES",
      "tipus": "taller",
      "format": "Comparació actual",
      "destacat": false,
      "embed": true,
      "resum": "El constructor mostra peces del distribuïdor i l’eina que obre la terra. Imagina què passaria si els alvèols fossin massa petits per a la llavor.",
      "peces": [
        "Dosificador",
        "Llavors",
        "Solc"
      ]
    },
    {
      "id": "SocUHhtLIIY",
      "seccio": "arada",
      "titol": "Com gira la terra l’arada del museu de Beamish?",
      "canal": "Beamish Museum",
      "any": 2009,
      "durada": "3:24",
      "idioma": "en",
      "idiomaEtiqueta": "EN",
      "tipus": "museu",
      "format": "Model posterior",
      "destacat": true,
      "embed": true,
      "resum": "Fixa’t en la franja de terra que s’aixeca i es capgira. És una Ransomes Yorkshire Light posterior a la de Rotherham. Distingeix la feina de la rella de la de l’orelló.",
      "peces": [
        "Rella",
        "Orelló",
        "Solc"
      ]
    },
    {
      "id": "G_P0XKQC68M",
      "seccio": "arada",
      "titol": "Una mula i una arada d’orelló a Tomelloso",
      "canal": "Te explico como lo hago",
      "any": 2021,
      "durada": "3:54",
      "idioma": "es",
      "idiomaEtiqueta": "ES",
      "tipus": "taller",
      "format": "Comparació",
      "destacat": true,
      "embed": true,
      "resum": "Observa la posició del llaurador darrere la mula. Quan canvia la inclinació de l’arada, què passa amb la profunditat del solc?",
      "peces": [
        "Orelló",
        "Tracció animal",
        "Solc"
      ]
    },
    {
      "id": "nulViiX-en4",
      "seccio": "arada",
      "titol": "Llaurar i sembrar amb bístia a Santa Margalida",
      "canal": "Uep! Com anam? IB3",
      "any": 2018,
      "durada": "10:01",
      "idioma": "ca",
      "idiomaEtiqueta": "CA",
      "tipus": "doc",
      "format": "Tradició mallorquina",
      "destacat": false,
      "embed": true,
      "resum": "Reportatge d’IB3 sobre el treball de la terra a Mallorca. Identifica les feines que fa l’animal i les que depenen de la mà del pagès.",
      "peces": [
        "Tracció animal",
        "Sembra",
        "Arada"
      ]
    },
    {
      "id": "Of5Z3Nih6xs",
      "seccio": "arada",
      "titol": "El llaurador de Beamish i els seus cavalls",
      "canal": "Beamish Museum",
      "any": 2018,
      "durada": "2:37",
      "idioma": "en",
      "idiomaEtiqueta": "EN",
      "tipus": "museu",
      "format": "Demostració",
      "destacat": false,
      "embed": true,
      "resum": "Jim Elliott explica com treballa amb dos cavalls. Observa on subjecta les regnes i com guia l’eina per mantenir la direcció.",
      "peces": [
        "Cavalls",
        "Tracció animal",
        "Arada"
      ]
    },
    {
      "id": "bsiWkdv7ar8",
      "seccio": "arada",
      "titol": "Un concurs de llaurada a Delgany el 1927",
      "canal": "British Pathé",
      "any": 2014,
      "durada": "1:06",
      "idioma": "vis",
      "idiomaEtiqueta": "Visual",
      "tipus": "doc",
      "format": "Arxiu · 1927",
      "destacat": false,
      "embed": true,
      "resum": "Film d’arxiu de British Pathé. Compara la regularitat dels solcs i els canvis de direcció al final de les passades. La filmació és molt posterior a l’arada de Rotherham.",
      "peces": [
        "Solc",
        "Cavalls",
        "Llaurada"
      ]
    },
    {
      "id": "ls9djCRMSh4",
      "seccio": "newcomen",
      "titol": "La rèplica de la màquina de Newcomen en marxa",
      "canal": "CopperhouseFilms",
      "any": 2011,
      "durada": "1:20",
      "idioma": "vis",
      "idiomaEtiqueta": "Visual",
      "tipus": "museu",
      "format": "Rèplica",
      "destacat": true,
      "embed": true,
      "resum": "A Dudley, una reconstrucció a mida real funciona amb vapor. Segueix un extrem del balancí i observa com l’altre estira les barres de la bomba.",
      "peces": [
        "Balancí",
        "Bomba",
        "Vapor"
      ]
    },
    {
      "id": "wPcSQ1IS_hs",
      "seccio": "newcomen",
      "titol": "Quina força fa baixar el pistó de Newcomen?",
      "canal": "New England Wireless & Steam Museum",
      "any": 2020,
      "durada": "8:16",
      "idioma": "en",
      "idiomaEtiqueta": "EN",
      "tipus": "museu",
      "format": "Experiment",
      "destacat": true,
      "embed": true,
      "resum": "L’experiment amb un bidó mostra què passa quan es condensa el vapor i cau la pressió interior. A la màquina, la pressió atmosfèrica actua sobre el pistó.",
      "peces": [
        "Pressió atmosfèrica",
        "Condensació",
        "Pistó"
      ]
    },
    {
      "id": "oRPVhOKJUk0",
      "seccio": "newcomen",
      "titol": "Una bomba de Newcomen a escala i amb vapor real",
      "canal": "CopperhouseFilms",
      "any": 2011,
      "durada": "1:50",
      "idioma": "vis",
      "idiomaEtiqueta": "Visual",
      "tipus": "taller",
      "format": "Maqueta funcional",
      "destacat": false,
      "embed": true,
      "resum": "La maqueta deixa veure el cilindre de prop. Localitza el moment en què la cadena canvia de sentit i relaciona’l amb el moviment de la bomba.",
      "peces": [
        "Cilindre",
        "Cadena",
        "Balancí"
      ]
    },
    {
      "id": "Z4QX1FE19mI",
      "seccio": "newcomen",
      "titol": "A dins de la casa de màquines de Dartmouth",
      "canal": "thefabulous wizardofit",
      "any": 2023,
      "durada": "3:59",
      "idioma": "vis",
      "idiomaEtiqueta": "Visual",
      "tipus": "museu",
      "format": "Peça conservada",
      "destacat": false,
      "embed": true,
      "resum": "Recorregut per l’edifici que allotja una màquina atmosfèrica conservada. Compara la mida del balancí amb l’alçària de la sala.",
      "peces": [
        "Balancí",
        "Dartmouth",
        "Cilindre"
      ]
    },
    {
      "id": "SVqTdMUtowk",
      "seccio": "newcomen",
      "titol": "Fairbottom Bobs a escala 1:3",
      "canal": "TANISLA2",
      "any": 2017,
      "durada": "2:08",
      "idioma": "vis",
      "idiomaEtiqueta": "Visual",
      "tipus": "museu",
      "format": "Maqueta funcional",
      "destacat": false,
      "embed": true,
      "resum": "Primera demostració pública del model al museu d’Anson. Segueix el recorregut vertical de les barres i busca el punt de suport de la biga.",
      "peces": [
        "Bomba",
        "Balancí",
        "Mina"
      ]
    },
    {
      "id": "tiGH6ivHs5E",
      "seccio": "watt",
      "titol": "L’experiment del condensador separat en 43 segons",
      "canal": "99pcw",
      "any": 2009,
      "durada": "0:43",
      "idioma": "vis",
      "idiomaEtiqueta": "Visual",
      "tipus": "doc",
      "format": "Animació",
      "destacat": true,
      "embed": true,
      "resum": "Segueix el tub que comunica el cilindre amb el recipient fred. On es condensa el vapor? Quina peça pot continuar calenta?",
      "peces": [
        "Condensador",
        "Cilindre",
        "Vapor"
      ]
    },
    {
      "id": "TT9tWCGTDnM",
      "seccio": "watt",
      "titol": "Una reproducció de l’aparell experimental de Watt",
      "canal": "balancier.eu",
      "any": 2018,
      "durada": "1:49",
      "idioma": "vis",
      "idiomaEtiqueta": "Visual",
      "tipus": "taller",
      "format": "Maqueta funcional",
      "destacat": true,
      "embed": true,
      "resum": "Identifica els dos recipients i la connexió entre ells. Compara la maqueta de l’experiment amb la mida de les màquines de bombament.",
      "peces": [
        "Condensador",
        "Experiment",
        "Watt"
      ]
    },
    {
      "id": "QltRwiu4U2Q",
      "seccio": "watt",
      "titol": "Newcomen i Watt, dos circuits de vapor",
      "canal": "My bit of History",
      "any": 2014,
      "durada": "7:45",
      "idioma": "en",
      "idiomaEtiqueta": "EN",
      "tipus": "doc",
      "format": "Animació",
      "destacat": false,
      "embed": true,
      "resum": "Compara els esquemes i segueix el recorregut del vapor. A quina màquina l’aigua freda entra directament al cilindre?",
      "peces": [
        "Newcomen",
        "Watt",
        "Condensació"
      ]
    },
    {
      "id": "VW1ApJ0FEzk",
      "seccio": "watt",
      "titol": "La màquina de bombament de Kew en moviment",
      "canal": "London Museum of Water & Steam",
      "any": 2021,
      "durada": "0:38",
      "idioma": "vis",
      "idiomaEtiqueta": "Visual",
      "tipus": "museu",
      "format": "Peça conservada",
      "destacat": false,
      "embed": true,
      "resum": "El London Museum of Water & Steam mostra la màquina de Boulton i Watt de 1820. Observa la maniobra de l’operari i el moviment de les barres. És una aplicació industrial posterior a l’experiment.",
      "peces": [
        "Bomba",
        "Balancí",
        "Vàlvules"
      ]
    },
    {
      "id": "1qNnBmCIapI",
      "seccio": "watt",
      "titol": "Torna el vapor a l’estació de bombament de Crofton",
      "canal": "Crofton Beam Engines",
      "any": 2021,
      "durada": "0:27",
      "idioma": "vis",
      "idiomaEtiqueta": "Visual",
      "tipus": "museu",
      "format": "Peça conservada",
      "destacat": false,
      "embed": true,
      "resum": "Mira l’espai que ocupa una màquina de balancí en una estació de bombament. Quina feina faria l’altre extrem de la biga?",
      "peces": [
        "Bombament",
        "Balancí",
        "Vapor"
      ]
    },
    {
      "id": "cSoHmwuTs-M",
      "seccio": "rotativa",
      "titol": "L’engranatge de sol i planeta de la màquina Whitbread",
      "canal": "tmuir1234",
      "any": 2011,
      "durada": "2:31",
      "idioma": "vis",
      "idiomaEtiqueta": "Visual",
      "tipus": "museu",
      "format": "Peça conservada",
      "destacat": true,
      "embed": true,
      "resum": "Observa la roda dentada que acompanya la biela i la que va unida a l’eix. Segueix una volta del planeta i compta els girs del volant.",
      "peces": [
        "Sol i planeta",
        "Biela",
        "Volant"
      ]
    },
    {
      "id": "M2LsvSQ--wc",
      "seccio": "rotativa",
      "titol": "Del balancí al volant al Deutsches Museum",
      "canal": "harryolynx",
      "any": 2013,
      "durada": "3:48",
      "idioma": "de",
      "idiomaEtiqueta": "DE",
      "tipus": "museu",
      "format": "Rèplica",
      "destacat": true,
      "embed": true,
      "resum": "La rèplica de la màquina Lap mostra el conjunt en moviment. Al minut 2:46 es veuen els engranatges de prop. Identifica quin element oscil·la i quin gira contínuament.",
      "peces": [
        "Sol i planeta",
        "Balancí",
        "Volant"
      ],
      "instant": 166
    },
    {
      "id": "-2o-4LCsOuM",
      "seccio": "rotativa",
      "titol": "El conjunt de la màquina de 1785 a Sydney",
      "canal": "Jerry Everard",
      "any": 2007,
      "durada": "0:56",
      "idioma": "vis",
      "idiomaEtiqueta": "Visual",
      "tipus": "museu",
      "format": "Peça conservada",
      "destacat": false,
      "embed": true,
      "resum": "Segueix el moviment des de la part alta de la màquina fins a l’eix del volant. Com es pot aprofitar el gir per moure altres màquines?",
      "peces": [
        "Volant",
        "Eix",
        "Boulton i Watt"
      ]
    },
    {
      "id": "VDOWDELCRtM",
      "seccio": "rotativa",
      "titol": "Primer pla de la transmissió de sol i planeta",
      "canal": "armadillozenith",
      "any": 2010,
      "durada": "0:21",
      "idioma": "vis",
      "idiomaEtiqueta": "Visual",
      "tipus": "museu",
      "format": "Peça reconstruïda",
      "destacat": false,
      "embed": true,
      "resum": "En aquest fragment breu del museu d’Escòcia, fixa’t en el punt de contacte de les dents. Torna’l a mirar seguint només el centre de cada roda.",
      "peces": [
        "Sol i planeta",
        "Engranatges",
        "Biela"
      ]
    },
    {
      "id": "-FXVPHc7UUc",
      "seccio": "rotativa",
      "titol": "El regulador centrífug de Watt",
      "canal": "Thinkers-CAD",
      "any": 2021,
      "durada": "2:10",
      "idioma": "vis",
      "idiomaEtiqueta": "Visual",
      "tipus": "doc",
      "format": "Animació 3D",
      "destacat": false,
      "embed": true,
      "resum": "Observa què passa amb les boles quan augmenta la velocitat de gir i segueix el desplaçament del maneguet. Com podria regular l’entrada de vapor?",
      "peces": [
        "Regulador centrífug",
        "Vàlvula",
        "Velocitat"
      ]
    },
    {
      "id": "U9i8C6J9MgU",
      "seccio": "rotativa",
      "titol": "La màquina de la cerveseria Whitbread, de Londres a Sydney",
      "canal": "Mikkel Posselt",
      "any": 2011,
      "durada": "11:05",
      "idioma": "en",
      "idiomaEtiqueta": "EN",
      "tipus": "doc",
      "format": "Documental",
      "destacat": false,
      "embed": true,
      "resum": "El reportatge situa la màquina en el seu context industrial. Per què una cerveseria necessitava moviment rotatiu a més del bombament d’aigua?",
      "peces": [
        "Whitbread",
        "Volant",
        "Força motriu"
      ]
    }
  ],
  "websGrups": [
    {
      "titol": "Rotació Norfolk",
      "items": [
        {
          "seccio": "norfolk",
          "titol": "Quatre camps al llarg de quatre anys",
          "font": "New Hall Mill",
          "idioma": "EN",
          "domini": "www.newhallmill.uk",
          "url": "https://www.newhallmill.uk/content/files/2025/02/crop_rotation.pdf",
          "resum": "Segueix la mateixa parcel·la al llarg del cicle i compara-la amb les altres tres durant un sol any. Document en PDF."
        },
        {
          "seccio": "norfolk",
          "titol": "Una explotació de Norfolk, ahir i avui",
          "font": "Raynham Estate",
          "idioma": "EN",
          "domini": "raynham.co.uk",
          "url": "https://raynham.co.uk/the-estate/farming/",
          "resum": "La finca vinculada a Charles Townshend explica com ha canviat la manera de conrear. Distingeix la rotació històrica de les pràctiques actuals."
        }
      ]
    },
    {
      "titol": "Sembradora de Tull",
      "items": [
        {
          "seccio": "sembradora",
          "titol": "La sembradora, peça a peça",
          "font": "Jethro Tull · Wikimedia Commons",
          "idioma": "EN",
          "domini": "commons.wikimedia.org",
          "url": "https://commons.wikimedia.org/wiki/File:JethroTullDrill.jpg",
          "resum": "Amplia el gravat i identifica la caixa del gra i les rodes. Com es coordinen l’avanç de la màquina i la caiguda de les llavors?"
        },
        {
          "seccio": "sembradora",
          "titol": "Jethro Tull i la sembra mecànica",
          "font": "ASME",
          "idioma": "EN",
          "domini": "www.asme.org",
          "url": "https://www.asme.org/topics-resources/content/jethro-tull",
          "resum": "La biografia de Tull situa el problema de la sembra a mà i descriu el repartiment de les llavors en fileres."
        }
      ]
    },
    {
      "titol": "Arada de Rotherham",
      "items": [
        {
          "seccio": "arada",
          "titol": "Arades de tracció animal de la col·lecció de Reading",
          "font": "Museum of English Rural Life",
          "idioma": "EN",
          "domini": "merl.reading.ac.uk",
          "url": "https://merl.reading.ac.uk/collections/ploughs/",
          "resum": "Compara la forma de les arades i la disposició de les rodes. Què ha de controlar amb els braços la persona que llaura?"
        },
        {
          "seccio": "arada",
          "titol": "Com ha canviat l’arada?",
          "font": "Reading Museum",
          "idioma": "EN",
          "domini": "collections.readingmuseum.org.uk",
          "url": "https://collections.readingmuseum.org.uk/pdfs/H178A.pdf",
          "resum": "Guia del museu sobre els tipus d’arada. Compara l’eina que esgarrapa el sòl amb la que gira la terra. Document en PDF."
        }
      ]
    },
    {
      "titol": "Màquina de Newcomen",
      "items": [
        {
          "seccio": "newcomen",
          "titol": "Newcomen i les màquines que van canviar el món",
          "font": "Dartmouth Museum",
          "idioma": "EN",
          "domini": "www.dartmouthmuseum.org",
          "url": "https://www.dartmouthmuseum.org/engines-that-changed-the-world/",
          "resum": "Les maquetes de la col·lecció de David Hulse permeten comparar solucions per extreure aigua i transmetre moviment."
        },
        {
          "seccio": "newcomen",
          "titol": "Per què les mines necessitaven bombes?",
          "font": "Science Museum",
          "idioma": "EN",
          "domini": "blog.sciencemuseum.org.uk",
          "url": "https://blog.sciencemuseum.org.uk/a-new-age/",
          "resum": "El conservador Ben Russell situa la màquina de 1712 en el context de la mineria i explica el paper de la pressió atmosfèrica."
        },
        {
          "seccio": "newcomen",
          "titol": "La màquina conservada a Dartmouth",
          "font": "ASME",
          "idioma": "EN",
          "domini": "www.asme.org",
          "url": "https://www.asme.org/about-asme/engineering-history/landmarks/70-newcomen-engine",
          "resum": "Relaciona la història d’aquest exemplar amb la reconstrucció a escala natural de Dudley."
        }
      ]
    },
    {
      "titol": "Condensador de Watt",
      "items": [
        {
          "seccio": "watt",
          "titol": "Per què separar el condensador?",
          "font": "Science Museum",
          "idioma": "EN",
          "domini": "blog.sciencemuseum.org.uk",
          "url": "https://blog.sciencemuseum.org.uk/james-watt-and-the-separate-condenser/",
          "resum": "El museu explica el problema de refredar i tornar a escalfar el cilindre a cada cicle i la solució que Watt va patentar el 1769."
        },
        {
          "seccio": "watt",
          "titol": "La bomba de Boulton i Watt de 1820",
          "font": "London Museum of Water & Steam",
          "idioma": "EN",
          "domini": "waterandsteam.org.uk",
          "url": "https://waterandsteam.org.uk/cornish-engines/boulton-and-watt-engine",
          "resum": "Fitxa de la màquina de Kew. Relaciona el moviment del balancí amb el subministrament d’aigua de Londres."
        }
      ]
    },
    {
      "titol": "Màquina rotativa",
      "items": [
        {
          "seccio": "rotativa",
          "titol": "La màquina de la cerveseria Whitbread, de 1785",
          "font": "Powerhouse Museum",
          "idioma": "EN",
          "domini": "collection.powerhouse.com.au",
          "url": "https://collection.powerhouse.com.au/object/7177",
          "resum": "Fotografies i història de la màquina conservada a Sydney. Localitza el volant, el balancí i el mecanisme que els connecta."
        },
        {
          "seccio": "rotativa",
          "titol": "Del bombament a la força motriu",
          "font": "ASME",
          "idioma": "EN",
          "domini": "www.asme.org",
          "url": "https://www.asme.org/about-asme/engineering-history/landmarks/111-boulton-watt-rotative-steam-engine",
          "resum": "La societat d’enginyeria mecànica explica per què la màquina rotativa va ampliar els usos industrials del vapor."
        }
      ]
    }
  ]
};
  d.seccions.unshift(...nous.seccions);
  d.videos.unshift(...nous.videos);
  d.websGrups.unshift(...nous.websGrups);
})();
