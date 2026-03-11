const express = require('express');
const router = express.Router();

const HOTELS = {
  rome: [
    { name:'Hotel de Russie', stars:5, area:'Piazza del Popolo', price:'$450/night', rating:4.8, highlight:'Famous terraced garden, celebrity favourite since 1900s', img:'https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?w=500', bookUrl:'https://www.roccofortehotels.com/hotels-and-resorts/hotel-de-russie/' },
    { name:'Palazzo Manfredi', stars:5, area:'Colosseum', price:'$380/night', rating:4.9, highlight:'Rooftop restaurant with direct Colosseum views', img:'https://images.unsplash.com/photo-1571003123894-1f0594d2b5d9?w=500', bookUrl:'https://www.palazzomanfredi.com' },
    { name:'Hotel Raphael', stars:4, area:'Piazza Navona', price:'$220/night', rating:4.6, highlight:'Ivy-covered boutique hotel with rooftop bar', img:'https://images.unsplash.com/photo-1551882547-ff40c63fe5fa?w=500', bookUrl:'https://www.raphaelhotel.com' },
    { name:'The Beehive', stars:1, area:'Termini', price:'$35/night', rating:4.4, highlight:'Rome\'s most loved budget hostel, incredibly warm staff', img:'https://images.unsplash.com/photo-1555854877-bab0e564b8d5?w=500', bookUrl:'https://www.the-beehive.com' },
  ],
  florence: [
    { name:'Portrait Firenze', stars:5, area:'Ponte Vecchio', price:'$600/night', rating:4.9, highlight:'Ultra-luxury suites overlooking the Arno River', img:'https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?w=500', bookUrl:'https://www.lungarnocollection.com/portrait-firenze' },
    { name:'SoprArno Suites', stars:4, area:'Oltrarno', price:'$250/night', rating:4.7, highlight:'Design boutique inside a Renaissance palazzo', img:'https://images.unsplash.com/photo-1571896349842-33c89424de2d?w=500', bookUrl:'https://www.soprarnosuites.com' },
    { name:'Hotel Davanzati', stars:3, area:'Duomo', price:'$140/night', rating:4.6, highlight:'Family-run gem, steps from the Duomo', img:'https://images.unsplash.com/photo-1551882547-ff40c63fe5fa?w=500', bookUrl:'https://www.hoteldavanzati.it' },
  ],
  venice: [
    { name:'Belmond Hotel Cipriani', stars:5, area:'Giudecca Island', price:'$1200/night', rating:5.0, highlight:'Venice\'s most iconic hotel, private pool on an island', img:'https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?w=500', bookUrl:'https://www.belmond.com/hotels/europe/italy/venice/belmond-hotel-cipriani' },
    { name:'Ca\' Sagredo Hotel', stars:5, area:'Grand Canal', price:'$450/night', rating:4.8, highlight:'15th-century palazzo with frescoed ceilings on the Grand Canal', img:'https://images.unsplash.com/photo-1571003123894-1f0594d2b5d9?w=500', bookUrl:'https://www.casagredohotel.com' },
    { name:'Generator Venice', stars:2, area:'Giudecca', price:'$40/night', rating:4.3, highlight:'Best-value hostel, stunning views from the rooftop terrace', img:'https://images.unsplash.com/photo-1555854877-bab0e564b8d5?w=500', bookUrl:'https://staygenerator.com/hostels/venice' },
  ],
  milan: [
    { name:'Bulgari Hotel Milan', stars:5, area:'Brera', price:'$900/night', rating:4.9, highlight:'Ultra-luxury in the fashion district with a private garden', img:'https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?w=500', bookUrl:'https://www.bulgarihotels.com/milan' },
    { name:'Nhow Milano', stars:4, area:'Tortona Design District', price:'$180/night', rating:4.5, highlight:'Design icon in the heart of Milan\'s creative quarter', img:'https://images.unsplash.com/photo-1571896349842-33c89424de2d?w=500', bookUrl:'https://www.nhow-hotels.com/milan' },
    { name:'Ostello Bello', stars:1, area:'Centrale', price:'$30/night', rating:4.6, highlight:'Italy\'s most celebrated hostel — free dinner included!', img:'https://images.unsplash.com/photo-1555854877-bab0e564b8d5?w=500', bookUrl:'https://www.ostellobello.com' },
  ],
  paris: [
    { name:'Le Meurice', stars:5, area:'Tuileries', price:'$900/night', rating:4.9, highlight:'Palace hotel overlooking Tuileries Garden, since 1835', img:'https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?w=500', bookUrl:'https://www.dorchestercollection.com/paris/le-meurice' },
    { name:'Hotel Fabric', stars:4, area:'Oberkampf', price:'$200/night', rating:4.7, highlight:'Industrial-chic boutique in a converted 19th-c textile factory', img:'https://images.unsplash.com/photo-1571896349842-33c89424de2d?w=500', bookUrl:'https://www.hotelfabric.com' },
    { name:'Hôtel des Grandes Écoles', stars:3, area:'Latin Quarter', price:'$130/night', rating:4.6, highlight:'Hidden garden courtyard, the most romantic budget hotel in Paris', img:'https://images.unsplash.com/photo-1551882547-ff40c63fe5fa?w=500', bookUrl:'https://www.hotel-grandes-ecoles.com' },
    { name:'Generator Paris', stars:2, area:'Gare du Nord', price:'$45/night', rating:4.3, highlight:'Sleek design hostel, best social scene for travellers', img:'https://images.unsplash.com/photo-1555854877-bab0e564b8d5?w=500', bookUrl:'https://staygenerator.com/hostels/paris' },
  ],
  barcelona: [
    { name:'Hotel Arts Barcelona', stars:5, area:'Barceloneta Beach', price:'$500/night', rating:4.8, highlight:'Beachfront skyscraper with Michelin-starred restaurant', img:'https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?w=500', bookUrl:'https://www.hotelartsbarcelona.com' },
    { name:'Casa Camper Barcelona', stars:4, area:'El Raval', price:'$220/night', rating:4.5, highlight:'Quirky design hotel with a 24/7 free snack bar', img:'https://images.unsplash.com/photo-1571896349842-33c89424de2d?w=500', bookUrl:'https://www.casacamper.com/barcelona' },
    { name:'Generator Barcelona', stars:2, area:'Gracia', price:'$40/night', rating:4.4, highlight:'Award-winning design hostel near Park Güell', img:'https://images.unsplash.com/photo-1555854877-bab0e564b8d5?w=500', bookUrl:'https://staygenerator.com/hostels/barcelona' },
  ],
  madrid: [
    { name:'Mandarin Oriental Ritz', stars:5, area:'Prado Museum', price:'$550/night', rating:4.9, highlight:'Belle Époque palace, the grandest hotel in Spain', img:'https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?w=500', bookUrl:'https://www.mandarinoriental.com/madrid' },
    { name:'Only YOU Hotel Atocha', stars:4, area:'Atocha', price:'$160/night', rating:4.6, highlight:'Trendy design hotel with rooftop pool & terrace', img:'https://images.unsplash.com/photo-1571896349842-33c89424de2d?w=500', bookUrl:'https://www.onlyyouhotels.com' },
    { name:'The Hat Madrid', stars:1, area:'La Latina', price:'$28/night', rating:4.5, highlight:'Award-winning rooftop bar hostel in the coolest barrio', img:'https://images.unsplash.com/photo-1555854877-bab0e564b8d5?w=500', bookUrl:'https://thehatmadrid.com' },
  ],
  tokyo: [
    { name:'The Peninsula Tokyo', stars:5, area:'Hibiya', price:'$600/night', rating:4.9, highlight:'Imperial Palace views, legendary afternoon tea', img:'https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?w=500', bookUrl:'https://www.peninsula.com/tokyo' },
    { name:'Ace Hotel Tokyo', stars:4, area:'Shinjuku', price:'$250/night', rating:4.6, highlight:'Trendy lifestyle hotel, brilliant restaurant & coffee bar', img:'https://images.unsplash.com/photo-1571896349842-33c89424de2d?w=500', bookUrl:'https://acehotel.com/tokyo' },
    { name:'Khaosan Tokyo Kabuki', stars:1, area:'Asakusa', price:'$30/night', rating:4.4, highlight:'Best hostel in Tokyo, walk to Senso-ji at sunrise', img:'https://images.unsplash.com/photo-1555854877-bab0e564b8d5?w=500', bookUrl:'https://www.khaosan-tokyo.com/en/kabuki' },
  ],
  kyoto: [
    { name:'Tawaraya Ryokan', stars:5, area:'Nakagyo', price:'$800/night', rating:5.0, highlight:'Japan\'s most celebrated ryokan — 300 years of perfection', img:'https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?w=500', bookUrl:'https://www.tawaraya-kyoto.com' },
    { name:'Mitsui Garden Kyoto', stars:4, area:'Shijo', price:'$160/night', rating:4.6, highlight:'Rooftop bath with views of Kyoto\'s rooftops', img:'https://images.unsplash.com/photo-1571896349842-33c89424de2d?w=500', bookUrl:'https://www.gardenhotels.co.jp/eng/kyoto-shijo' },
    { name:'The Millennials Kyoto', stars:2, area:'Kawaramachi', price:'$60/night', rating:4.5, highlight:'Smart pod hotel with amazing communal lounge & river views', img:'https://images.unsplash.com/photo-1555854877-bab0e564b8d5?w=500', bookUrl:'https://the-millennials-kyoto.com' },
  ],
  osaka: [
    { name:'The St. Regis Osaka', stars:5, area:'Honmachi', price:'$450/night', rating:4.8, highlight:'Sophisticated luxury in the heart of Osaka\'s business district', img:'https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?w=500', bookUrl:'https://www.marriott.com/osaka-stregis' },
    { name:'Cross Hotel Osaka', stars:3, area:'Shinsaibashi', price:'$100/night', rating:4.4, highlight:'Stylish mid-range, steps from Dotonbori nightlife', img:'https://images.unsplash.com/photo-1551882547-ff40c63fe5fa?w=500', bookUrl:'https://www.crosshotel.com/osaka' },
    { name:'Hana Hostel Osaka', stars:1, area:'Namba', price:'$25/night', rating:4.5, highlight:'Friendly neighbourhood hostel, unbeatable Namba location', img:'https://images.unsplash.com/photo-1555854877-bab0e564b8d5?w=500', bookUrl:'https://www.hana-hostel.com' },
  ],
  mumbai: [
    { name:'Taj Mahal Palace', stars:5, area:'Colaba', price:'$350/night', rating:4.9, highlight:'India\'s most iconic hotel — Gateway of India views since 1903', img:'https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?w=500', bookUrl:'https://www.tajhotels.com/en-in/taj/taj-mahal-palace-mumbai' },
    { name:'The Oberoi Mumbai', stars:5, area:'Nariman Point', price:'$300/night', rating:4.8, highlight:'Ocean-facing rooms, legendary butler service', img:'https://images.unsplash.com/photo-1571003123894-1f0594d2b5d9?w=500', bookUrl:'https://www.oberoihotels.com/hotels-in-mumbai' },
    { name:'Abode Mumbai', stars:3, area:'Colaba', price:'$80/night', rating:4.5, highlight:'Boutique heritage hotel in a colonial-era building', img:'https://images.unsplash.com/photo-1551882547-ff40c63fe5fa?w=500', bookUrl:'https://www.abodeboutiquehotels.com' },
    { name:'Zostel Mumbai', stars:1, area:'Bandra', price:'$15/night', rating:4.3, highlight:'India\'s best backpacker chain — great sea-link views', img:'https://images.unsplash.com/photo-1555854877-bab0e564b8d5?w=500', bookUrl:'https://www.zostel.com/zostel/mumbai' },
  ],
  delhi: [
    { name:'The Imperial New Delhi', stars:5, area:'Janpath', price:'$280/night', rating:4.8, highlight:'Colonial heritage landmark, finest hotel in Delhi since 1931', img:'https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?w=500', bookUrl:'https://www.theimperialindia.com' },
    { name:'Haveli Dharampura', stars:4, area:'Old Delhi', price:'$130/night', rating:4.7, highlight:'Restored 19th-century haveli inside Old Delhi\'s bazaars', img:'https://images.unsplash.com/photo-1571896349842-33c89424de2d?w=500', bookUrl:'https://havelidharampura.com' },
    { name:'Zostel Delhi', stars:1, area:'Paharganj', price:'$12/night', rating:4.3, highlight:'India\'s most popular backpacker hostel brand', img:'https://images.unsplash.com/photo-1555854877-bab0e564b8d5?w=500', bookUrl:'https://www.zostel.com/zostel/delhi' },
  ],
  jaipur: [
    { name:'Rambagh Palace', stars:5, area:'Bhawani Singh Road', price:'$400/night', rating:4.9, highlight:'Former maharaja\'s palace — the ultimate Indian royalty experience', img:'https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?w=500', bookUrl:'https://www.tajhotels.com/en-in/taj/rambagh-palace-jaipur' },
    { name:'Pearl Palace Heritage', stars:3, area:'Hathroi Fort', price:'$50/night', rating:4.7, highlight:'Award-winning budget gem with rooftop restaurant & garden', img:'https://images.unsplash.com/photo-1551882547-ff40c63fe5fa?w=500', bookUrl:'https://www.pearlpalaceheritage.com' },
  ],
  goa: [
    { name:'Taj Exotica Resort', stars:5, area:'Benaulim Beach', price:'$350/night', rating:4.8, highlight:'Private stretch of beach, most exclusive resort in Goa', img:'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=500', bookUrl:'https://www.tajhotels.com/en-in/taj/taj-exotica-resort-and-spa-goa' },
    { name:'Elsewhere Goa', stars:4, area:'Mandrem Beach', price:'$180/night', rating:4.7, highlight:'Bohemian beach villas in North Goa\'s quietest stretch', img:'https://images.unsplash.com/photo-1571896349842-33c89424de2d?w=500', bookUrl:'https://www.elsewhere.in' },
    { name:'Jungle by Sturmfrei', stars:2, area:'Vagator', price:'$20/night', rating:4.5, highlight:'Treehouses & dorms — the hippest hostel in North Goa', img:'https://images.unsplash.com/photo-1555854877-bab0e564b8d5?w=500', bookUrl:'https://www.sturmfrei.in/goa' },
  ],
  bangkok: [
    { name:'Mandarin Oriental Bangkok', stars:5, area:'Riverside', price:'$400/night', rating:4.9, highlight:'Asia\'s most legendary hotel — on the Chao Phraya since 1876', img:'https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?w=500', bookUrl:'https://www.mandarinoriental.com/bangkok' },
    { name:'The Jam Factory', stars:4, area:'Riverside', price:'$150/night', rating:4.6, highlight:'Converted factory — bohemian riverside design hotel', img:'https://images.unsplash.com/photo-1571896349842-33c89424de2d?w=500', bookUrl:'https://www.thejamfactorybangkok.com' },
    { name:'Lub d Bangkok Siam', stars:2, area:'Siam', price:'$25/night', rating:4.4, highlight:'Lively design hostel at the absolute centre of Bangkok', img:'https://images.unsplash.com/photo-1555854877-bab0e564b8d5?w=500', bookUrl:'https://www.lubd.com/bangkok-siam' },
  ],
  phuket: [
    { name:'Trisara', stars:5, area:'Nai Thon Beach', price:'$700/night', rating:4.9, highlight:'Private pool villas on untouched north-coast beach', img:'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=500', bookUrl:'https://www.trisara.com' },
    { name:'Kata Rocks', stars:5, area:'Kata Beach', price:'$450/night', rating:4.8, highlight:'Clifftop infinity pool suites with stunning Andaman Sea views', img:'https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?w=500', bookUrl:'https://www.katarocks.com' },
    { name:'Lub d Phuket Patong', stars:2, area:'Patong', price:'$22/night', rating:4.3, highlight:'Best-value hostel in the heart of Patong nightlife', img:'https://images.unsplash.com/photo-1555854877-bab0e564b8d5?w=500', bookUrl:'https://www.lubd.com/phuket-patong' },
  ],
};

// GET /api/hotels?city=Rome
router.get('/', (req, res) => {
  const city = (req.query.city || '').toLowerCase().trim();
  if (!city) return res.status(400).json({ error: 'city param required' });

  if (HOTELS[city]) return res.json({ success: true, hotels: HOTELS[city] });

  const key = Object.keys(HOTELS).find(k => city.includes(k) || k.includes(city.split(' ')[0]));
  if (key) return res.json({ success: true, hotels: HOTELS[key] });

  // Generic fallback with booking.com links
  const encoded = encodeURIComponent(req.query.city);
  res.json({
    success: true,
    hotels: [
      { name:`${req.query.city} Luxury Hotel`, stars:5, area:'City Centre', price:'from $200/night', rating:4.7, highlight:'Top-rated 5-star property in the city centre', img:'https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?w=500', bookUrl:`https://www.booking.com/searchresults.html?ss=${encoded}&nflt=class%3D5` },
      { name:`${req.query.city} Boutique Hotel`, stars:4, area:'Old Town', price:'from $100/night', rating:4.5, highlight:'Charming boutique in the historic quarter', img:'https://images.unsplash.com/photo-1571896349842-33c89424de2d?w=500', bookUrl:`https://www.booking.com/searchresults.html?ss=${encoded}&nflt=class%3D4` },
      { name:`${req.query.city} Budget Hotel`, stars:3, area:'Central', price:'from $50/night', rating:4.2, highlight:'Great value near all major attractions', img:'https://images.unsplash.com/photo-1551882547-ff40c63fe5fa?w=500', bookUrl:`https://www.booking.com/searchresults.html?ss=${encoded}` },
      { name:`${req.query.city} Hostel`, stars:1, area:'Backpacker District', price:'from $15/night', rating:4.1, highlight:'Social hostel perfect for solo travellers', img:'https://images.unsplash.com/photo-1555854877-bab0e564b8d5?w=500', bookUrl:`https://www.hostelworld.com/search?search_keywords=${encoded}` },
    ]
  });
});

module.exports = router;