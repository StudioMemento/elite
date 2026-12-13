import data from "@/data/content.json";

export type Language = "it" | "en";
export const dataSet = data;
export type Course = typeof data.courses[number];
export type Wine = typeof data.wines[number];
export const local = (lang: Language, it: string, en: string) => lang === "en" ? en : it;
export const HOUSE = "Dal viale sotto il platano si arriva al portale di noce. A tenere insieme il pranzo di vendemmia di Ada ed Emilia e la prima cena di Matteo è una sedia portata da casa.";
export const HOUSE_EN = "The path beneath the plane tree leads to the walnut door. A chair carried from home connects Ada and Emilia’s harvest lunch to Matteo’s first dinner in the villa.";

export const dishEnglish: Record<string,[string,string]> = {
  "Rosa di Gorizia":["Rosa di Gorizia radicchio","Pear in cider vinegar, toasted walnuts and olive oil"],
  "Baccalà mantecato":["Whipped salt cod","White polenta crisp and sweet-and-sour onion"],
  "Capesante alla piastra":["Seared scallops","Roasted cauliflower and mandarin butter"],
  "Flan di zucca e Montasio":["Pumpkin and Montasio flan","Montasio fondue and toasted pumpkin seeds"],
  "Lingua di vitello tiepida":["Warm veal tongue","Salsa verde, fried capers and horseradish"],
  "Risotto alla Ribolla Gialla":["Ribolla Gialla risotto","Carnaroli rice, roast leek and mountain butter"],
  "Cjarsons alle erbe":["Herb cjarsons","Chard, mint, raisins and smoked ricotta"],
  "Spaghettoni alle canocchie":["Spaghettoni with mantis shrimp","Mantis shrimp reduction and parsley oil"],
  "Minestra di orzo e borlotti":["Barley and borlotti soup","Roast vegetable broth and rosemary oil"],
  "Tagliatelle al ragù bianco d’anatra":["Tagliatelle with white duck ragù","Fresh egg pasta, hand-cut duck and marjoram"],
  "Trota alla brace":["Charcoal-grilled trout","Wood sorrel and clear apple broth"],
  "Rombo e carciofo":["Turbot and artichoke","Brown butter, grilled artichoke and white wine stock"],
  "Pancia di maiale e brovada":["Pork belly and brovada","Braised brovada and wholegrain mustard jus"],
  "Sella di cervo al ginepro":["Juniper venison saddle","Parsnip, pickled blueberries and juniper jus"],
  "Sedano rapa in crosta di sale":["Salt-baked celeriac","King oyster mushrooms and roast onion jus"],
  "Gubana tiepida":["Warm gubana","Walnuts, raisins, pine nuts and grappa custard"],
  "Pera al Refosco":["Pear in Refosco","Milk gelato and toasted almonds"],
  "Tiramisù della casa":["House tiramisù","Espresso-soaked sponge, mascarpone and cocoa"],
  "Fondente e grano saraceno":["Dark chocolate and buckwheat","70% chocolate, buckwheat brittle and sour cream"],
  "Mandarino e alloro":["Mandarin and bay","Mandarin sorbet and bay leaf granita"]
};
export const categoryEnglish: Record<string,string> = {"Antipasto":"Starter","Primo":"First course","Primo piatto":"First course","Secondo di pesce":"Fish","Secondo di carne":"Meat","Dolce":"Dessert","Antipasti":"Starters","Primi":"First courses","Secondi":"Mains","Dolci":"Desserts","Bianco macerato":"Skin-contact white","Bollicine":"Sparkling","Bianchi":"White","Rossi":"Red","Vino dolce":"Sweet wine","Dolce / fine pasto":"Dessert wine"};
export const galleryEnglish = ["The walnut door","Beneath the plane tree","The villa and the garden wing","The olive tree","The villa from above","The welcome desk","The main dining room","A table by the window","Beyond the arch","Evening light"];
export const eventEnglish = ["Arriving at the villa","Service by the window","A toast in the dining room"];
export function dishName(lang: Language, name: string) { return lang === "en" ? dishEnglish[name]?.[0] ?? name : name; }
export function dishDescription(lang: Language, name: string, original: string) { return lang === "en" ? dishEnglish[name]?.[1] ?? original : original; }
export function category(lang: Language, original: string) { return lang === "en" ? categoryEnglish[original] ?? original : original; }
export const wineNotesEn: Record<string,string> = {
  brut:"Traditional-method Brut · Chardonnay and Pinot Noir",adelchi:"Collio DOC Ribolla Gialla",friulano:"Collio DOC Friulano",oslavia:"Collio DOC Ribolla Gialla · Skin contact",refosco:"Friuli Colli Orientali DOC",cialla:"Friuli Colli Orientali DOC, Cialla subzone",sosso:"Friuli Colli Orientali DOC · Merlot, Refosco and Pignolo",ramandolo:"Ramandolo DOCG · Verduzzo Friulano"
};
export const narrativeEn = [
  ["In 1912, Ada and Emilia, two sisters from the Collio, built a villa beside their family vineyards. On the Sunday after the harvest they opened the walnut door to everyone who had worked among the vines. The sisters saw to lunch. Each guest was asked to bring a chair.", "In 2018 Matteo, Ada’s great-grandson, opened Memento Elite in those rooms. For the first dinner he invited his neighbours to the dining room overlooking the plane tree. The last guest arrived with a chair under his arm."],
  ["My grandmother made me whistle as I shelled walnuts for the gubana. From the next room she could hear whether the kernels were making it into the filling. The moment I stopped, she called my name.", "At nineteen I left for Trieste. I started at the sink in a fish trattoria and learned my trade over the embers. Before service the cook handed me a spoon and waited for me to speak first. Today, when I come back from the garden, I put down my shears and pick up two spoons. The first is for whoever made the broth."],
  ["When we try a new recipe, we set a place by the window. One of us sits down and another serves the dish. From that chair we understood where to pour the clear apple broth. It runs beside the trout, so the grilled skin still breaks beneath the fork.", "We serve a glass of Friulano with the Ribolla Gialla risotto and leave it at the table for the trout. The first sip follows the mountain butter. The next, after a leaf of wood sorrel, tastes like a different wine."]
];
