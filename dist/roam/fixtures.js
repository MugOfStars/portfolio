/* Sample-only adapter for the original Roam browser UI. Never contacts the private Mac application. */
const initialSpots = [
 {id:"demo-1",name:"Miradouro da Graça",city:"Lisbon",tip:"Sample note: sunset viewpoint",collection:"Lisbon weekend",visited:false,lat:38.7179,lng:-9.1315},
 {id:"demo-2",name:"Belém Tower",city:"Lisbon",tip:"Sample note: riverside walk",collection:"Lisbon weekend",visited:false,lat:38.6916,lng:-9.2162},
 {id:"demo-3",name:"Jardim da Estrela",city:"Lisbon",tip:"Sample note: take a picnic",collection:"Lisbon weekend",visited:true,lat:38.7145,lng:-9.1601}
];
const suggestions = [
 {name:"Santa Justa Lift",city:"Lisbon",tip:"Sample note: look out over the city",lat:38.7121,lng:-9.1393},
 {name:"Praça do Comércio",city:"Lisbon",tip:"Sample note: explore the waterfront square",lat:38.7079,lng:-9.1366},
 {name:"National Tile Museum",city:"Lisbon",tip:"Sample note: see the decorative tiles",lat:38.7248,lng:-9.1138}
];
const clone = v=>JSON.parse(JSON.stringify(v));
const keyName="portfolio-roam-sample-v1";
let records = clone(initialSpots);
try { const saved=JSON.parse(localStorage.getItem(keyName)); if(Array.isArray(saved)) records=saved; } catch {}
function storeRecords(){ try {localStorage.setItem(keyName,JSON.stringify(records));}catch{}}
async function demoAPI(path,data) {
 switch(path) {
 case "list":return clone(records);
 case "extract":return {places:clone(suggestions),fallback:false};
 case "search":{let q=(data.q||"").split(",")[0].toLocaleLowerCase().trim();return [...initialSpots,...suggestions].filter(s=>q&&(s.name.toLocaleLowerCase().includes(q)||q.includes(s.name.toLocaleLowerCase()))).map(s=>({label:s.name+", "+s.city,lat:s.lat,lng:s.lng}));}
 case "save": {if(!data.name)throw Error("Enter a place name.");const record={...data,id:data.id||crypto.randomUUID()};let n=records.findIndex(s=>s.id===record.id);if(n>=0)records[n]=record;else records.push(record);storeRecords();return clone(record);}
 case "delete":records=records.filter(s=>s.id!==data.id);storeRecords();return {};
 case "reset":records=clone(initialSpots);storeRecords();return {};
 default:throw Error("Not available in the public sample demo.");
 }
}
