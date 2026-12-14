// Game data for Lugnut Lane. All cars, names and brands are fictional.

// Jobs: t = seconds, c = coins, x = xp, l = unlock level
export const JOBS = [
  { id: 'fresh',   name: 'Air Freshener',      t: 10, c: 7, x: 2,   l: 1,  blurb: 'Pine-scented miracle' },
  { id: 'wash',    name: 'Quick Wash',         t: 30, c: 18, x: 4,   l: 1,  blurb: 'Suds, rinse, shine' },
  { id: 'oil',     name: 'Oil Change',         t: 60, c: 34, x: 7,  l: 2,  blurb: 'Fresh 5W-30, hold the drama' },
  { id: 'tires',   name: 'New Tires',          t: 180, c: 80, x: 15,  l: 3,  blurb: 'Four round things, balanced' },
  { id: 'detail',  name: 'Full Detail',        t: 360, c: 143, x: 25,  l: 4,  blurb: 'Cupholder archaeology included' },
  { id: 'brakes',  name: 'Brake Job',          t: 720, c: 250, x: 40,  l: 5,  blurb: 'Stopping is underrated' },
  { id: 'paint',   name: 'Paint Touch-up',     t: 1500, c: 433, x: 64, l: 7,  blurb: 'Goodbye, shopping-cart dings' },
  { id: 'exhaust', name: 'Exhaust Swap',       t: 3000, c: 753, x: 100, l: 9,  blurb: 'Neighbors will notice' },
  { id: 'turbo',   name: 'Turbo Install',      t: 5400, c: 1256, x: 156, l: 11, blurb: 'Pssshhh, but legally' },
  { id: 'rebuild', name: 'Engine Rebuild',     t: 10800, c: 2000, x: 240, l: 13, blurb: 'Every bolt, by hand' },
  { id: 'jet',     name: 'Jet Engine Retrofit',t: 21600, c: 3600, x: 400, l: 16, blurb: 'Questionable. Lucrative.' },
  { id: 'hybrid',  name: 'Hybrid Swap',        t: 28800, c: 4600, x: 520, l: 19, blurb: 'Quiet power, loud invoice' },
  { id: 'restore', name: 'Full Restoration',   t: 43200, c: 7200, x: 780, l: 23, blurb: 'Barn find to showroom' },
  { id: 'biturbo', name: 'Twin Turbo Swap',    t: 54000, c: 9000, x: 960, l: 26, blurb: 'Two snails, one very happy engine' },
  { id: 'rocket',  name: 'Rocket Boost Kit',   t: 64800, c: 11000, x: 1150, l: 28, blurb: 'Strictly for parade use' },
];

// Special jobs: they only come as one-off customers now and then, never from the job list
export const SPJOBS = [
  { id: 'flood',   name: 'Flooded Car',        t: 900,  c: 560,  x: 75,  l: 5,  models: ['sedan', 'suv', 'hatchback-sports', 'van'], blurb: 'Drove into a lake. Says the map told them to.', hi: 'A soggy customer pulled up. Their car is full of lake water.', bye: 'Dried out, no fish left inside. They promised to stay out of lakes.' },
  { id: 'limo',    name: 'Wedding Limo Rush',  t: 600,  c: 950,  x: 95,  l: 7,  models: ['limo'], paint: '#f5f5f5', rush: 1, blurb: 'The wedding starts soon. No pressure.', hi: 'Wedding limo emergency! The bride and groom need it fixed fast, and they won\'t wait long.', bye: 'The limo made it to the wedding on time. Everybody cried.' },
  { id: 'crash',   name: 'Race Car Rebuild',   t: 2400, c: 1600, x: 175, l: 10, models: ['race', 'sedan-sports'], blurb: 'Met a wall at 140. The wall won.', hi: 'A racer limped in with a smashed-up race car. Big job, big pay.', bye: 'The race car is back in one piece and already doing donuts in the lot.' },
  { id: 'monster', name: 'Monster Truck Build', t: 3600, c: 2600, x: 270, l: 12, models: ['truck'], paint: '#7a4b2a', blurb: 'Turn a rusty clunker into a monster truck.', hi: 'Somebody wants their rusty old clunker turned into a monster truck.', bye: 'The clunker left as a monster truck. It drove over the curb on purpose.' },
];

// Cars you can own. hp drives race performance, seats drives road trips.
export const CARS = [
  { id: 'plodder', rarity: 'common',   name: 'Plodder 4-Door',    model: 'sedan',            price: 0,     l: 1,  hp: 110, seats: 4, paint: '#5b8def', blurb: 'Beige soul, blue paint. It starts every time.' },
  { id: 'cabbie', rarity: 'common',    name: 'Cabbie Classic',    model: 'taxi',             price: 900,   l: 2,  hp: 135, seats: 4, paint: '#ffc21a', blurb: 'Retired from the city. Still knows a shortcut.' },
  { id: 'zippa', rarity: 'common',     name: 'Zippa GTi',         model: 'hatchback-sports', price: 2500,  l: 3,  hp: 185, seats: 4, paint: '#e84a3c', blurb: 'Small, loud, and very proud of it.' },
  { id: 'vanilla', rarity: 'common',   name: 'Vanilla Cargo',     model: 'van',              price: 3200,  l: 4,  hp: 140, seats: 6, paint: '#f2f2f2', blurb: 'Six seats. Road-trip royalty.' },
  { id: 'trailhound', rarity: 'common',name: 'Trailhound 4x4',    model: 'suv',              price: 5500,  l: 5,  hp: 225, seats: 5, paint: '#3f9e6b', blurb: 'Has never seen a trail. Dreams of one.' },
  { id: 'burrito', rarity: 'common',   name: 'Burrito Bus',       model: 'delivery',         price: 7000,  l: 6,  hp: 150, seats: 2, paint: '#ff8a2b', blurb: 'Smells amazing. Pizza runs pay double.', perk: 'pizza' },
  { id: 'furrow', rarity: 'common',    name: 'Furrow King',       model: 'tractor',          price: 9000,  l: 6,  hp: 95,  seats: 1, paint: '#3fae49', blurb: 'Top speed: eventually. Crowd favorite.' },
  { id: 'vexo', rarity: 'rare',      name: 'Vexo Sprint RS',    model: 'sedan-sports',     price: 12000, l: 7,  hp: 300, seats: 4, paint: '#2d3a8c', blurb: 'The wing is load-bearing. Probably.' },
  { id: 'interceptor', rarity: 'rare',name:'Ex-Interceptor',    model: 'police',           price: 16000, l: 8,  hp: 345, seats: 4, paint: '#f5f5f5', blurb: 'Lights removed. Attitude kept.' },
  { id: 'hank', rarity: 'rare',      name: "Hank's Hauler",     model: 'truck',            price: 18000, l: 9,  hp: 320, seats: 3, paint: '#b0372d', blurb: 'Tows boats, moves couches, wins friends.' },
  { id: 'monarch', rarity: 'epic',   name: 'Monarch Lux',       model: 'suv-luxury',       price: 24000, l: 10, hp: 380, seats: 5, paint: '#1b1d22', blurb: 'Heated seats. Heated opinions.' },
  { id: 'trashpanda', rarity: 'rare',name: 'Trash Panda',       model: 'garbage-truck',    price: 26000, l: 11, hp: 280, seats: 3, paint: '#4f8f3a', blurb: "One garage's trash is another's treasure." },
  { id: 'weewoo', rarity: 'rare',    name: 'Wee-Woo Wagon',     model: 'ambulance',        price: 30000, l: 11, hp: 300, seats: 6, paint: '#ffffff', blurb: 'Ex-ambulance. Great for big crews.' },
  { id: 'pumper', rarity: 'epic',    name: 'Big Red Pumper',    model: 'firetruck',        price: 38000, l: 13, hp: 420, seats: 6, paint: '#d8312a', blurb: 'Ladder sold separately. Siren not included.' },
  { id: 'yellowbus', rarity: 'rare', name: 'Big Yellow',        model: 'schoolbus',        price: 14000, l: 7,  hp: 170, seats: 12, trip: 0.5, paint: '#ffc21a', blurb: 'Seats the whole crew. Road trips pay 50% more.' },
  { id: 'partybus', rarity: 'epic',  name: 'Party Wagon',       model: 'partybus',         price: 28000, l: 10, hp: 210, seats: 10, trip: 0.75, glow: '#ff3df2', paint: '#8b5cf6', blurb: 'Neon underneath, a disco ball inside. Trips pay 75% more.' },
  { id: 'stretch', rarity: 'epic',   name: 'Stretch Royale',    model: 'limo',             price: 34000, l: 12, hp: 330, seats: 8, trip: 0.35, paint: '#1b1d22', blurb: 'Long enough to need two zip codes. Trips pay 35% more.' },
  { id: 'falcata', rarity: 'epic',   name: 'Falcata GT',        model: 'race',             price: 45000, l: 12, hp: 520, seats: 2, paint: '#e8e8e8', blurb: 'Low, wide, and slightly rude.' },
  { id: 'vector', rarity: 'legendary',    name: 'Neon Vector X',     model: 'race-future',      price: 90000, l: 15, hp: 760, seats: 2, paint: '#1fd1b2', blurb: 'From a future with better tires.' },
  { id: 'thunder', rarity: 'epic',   name: 'Thunderhead V8',    model: 'sedan-sports',     price: 60000, l: 17, hp: 560, seats: 4, paint: '#c0392b', blurb: 'Two doors short of subtle.' },
  { id: 'titan', rarity: 'epic',     name: 'Titan Crawler',     model: 'truck',            price: 75000, l: 20, hp: 640, seats: 3, paint: '#ff8a2b', blurb: 'Lifted, locked and allergic to pavement.' },
  { id: 'apex', rarity: 'legendary', name: 'Apex GT-R',         model: 'race',             price: 140000, l: 24, hp: 900, seats: 2, paint: '#1b1d22', blurb: 'No top speed. Just a top bravery.' },
  { id: 'zenith', rarity: 'legendary', name: 'Zenith Hyper X',  model: 'race-future',      price: 260000, l: 29, hp: 1150, seats: 2, paint: '#ff5fa2', blurb: 'The last car you will ever need. Until the next one.' },

  // Rare special editions: never sold at the dealer. Found in Barn Finds or earned in events.
  { id: 'cabbie-midnight', rarity: 'rare', special: 'barn', name: 'Midnight Cabbie',          model: 'taxi',             price: 6000,  l: 3,  hp: 190, seats: 4, paint: '#3a2470', finish: 'pearl',  blurb: 'Only drives after dark. Meter runs on vibes.' },
  { id: 'zippa-chrome',    rarity: 'rare', special: 'barn', name: 'Zippa GTi Chrome',         model: 'hatchback-sports', price: 8000,  l: 3,  hp: 240, seats: 4, paint: '#cfd6df', finish: 'chrome', blurb: 'You can check your hair in the doors.' },
  { id: 'trailhound-ghost',rarity: 'rare', special: 'sprintStreet', name: 'Trailhound Desert Ghost',  model: 'suv',              price: 10000, l: 4,  hp: 290, seats: 5, paint: '#cdb98e', finish: 'matte',  blurb: 'Earned on the highway. Sand-colored and silent.', how: 'Win the Street Tap Sprint 3 times' },
  { id: 'burrito-taco',    rarity: 'rare', special: 'sprintAll', name: 'Taco Rocket',              model: 'delivery',         price: 10000, l: 4,  hp: 240, seats: 2, paint: '#ff4a3d', finish: 'metal',  blurb: 'Pizza runs pay double. Tacos are implied.', perk: 'pizza', how: 'Win 10 Tap Sprints' },
  { id: 'plodder-gold',    rarity: 'epic', special: 'barn', name: 'Plodder Golden Anniversary', model: 'sedan',          price: 15000, l: 5,  hp: 170, seats: 4, paint: '#ffd04a', finish: 'gold',   blurb: 'Fifty years of being fine. Now in gold.' },
  { id: 'vexo-carbon',     rarity: 'epic', special: 'barn', name: 'Vexo RS Carbon',           model: 'sedan-sports',     price: 22000, l: 7,  hp: 390, seats: 4, paint: '#2a2d33', finish: 'matte',  blurb: 'Lighter, louder, and very matte.' },
  { id: 'interceptor-x',   rarity: 'epic', special: 'race', name: 'Pursuit Special',          model: 'police',           price: 26000, l: 8,  hp: 430, seats: 4, paint: '#1d2d55', finish: 'metal',  blurb: 'Retired chase car. Still very good at chasing.', how: 'Win 15 drag races' },
  { id: 'monarch-onyx',    rarity: 'epic', special: 'barn', name: 'Monarch Onyx',             model: 'suv-luxury',       price: 32000, l: 9,  hp: 460, seats: 5, paint: '#202228', finish: 'chrome', blurb: 'Black chrome. The valet cried.' },
  { id: 'falcata-pearl',   rarity: 'epic', special: 'show', name: 'Falcata GT Pearl',         model: 'race',             price: 55000, l: 10, hp: 610, seats: 2, paint: '#f4f1ff', finish: 'pearl',  blurb: 'Shifts color when you walk past it.', how: 'Win Best in Show 5 times' },
  { id: 'furrow-midas',    rarity: 'legendary', special: 'barn', name: 'Furrow King Midas',   model: 'tractor',          price: 40000, l: 6,  hp: 170, seats: 1, paint: '#ffd04a', finish: 'gold',   blurb: 'A solid gold tractor. Nobody asked. Everyone wants it.' },
  { id: 'pumper-inferno',  rarity: 'legendary', special: 'barn', name: 'Inferno Pumper',      model: 'firetruck',        price: 60000, l: 11, hp: 540, seats: 6, paint: '#ff3b1f', finish: 'metal',  blurb: 'Puts out fires. Starts rumors.' },
  // Redline exclusives (Dec 12, Jordan): only from Redline cards, never in the store
  { id: 'rl-phantom',      rarity: 'epic', special: 'redline', name: 'Redline Phantom',     model: 'sedan-sports',     price: 30000, l: 1,  hp: 470, seats: 4, paint: '#121318', finish: 'inferno', glow: '#ff1f3d', blurb: 'Black paint, red glow. Only Redline winners drive one.' },
  { id: 'rl-viper',        rarity: 'epic', special: 'redline', name: 'Redline Viper GTi',    model: 'hatchback-sports', price: 26000, l: 1,  hp: 400, seats: 4, paint: '#b3001b', finish: 'inferno', blurb: 'Small, red and very angry.' },
  { id: 'rl-wraith',       rarity: 'legendary', special: 'redline', name: 'Redline Wraith', model: 'race',             price: 90000, l: 1,  hp: 720, seats: 2, paint: '#0d0d12', finish: 'galaxy', glow: '#f4f1ff', blurb: 'The prize nobody else has.' },
  { id: 'vector-prism',    rarity: 'legendary', special: 'legend', name: 'Vector X Prism',    model: 'race-future',      price: 150000,l: 12, hp: 880, seats: 2, paint: '#9be7ff', finish: 'prism',  blurb: 'Every color at once. Every race at once.', how: 'Win Legends Night 3 times' },
  // Binder cars (Dec 12, Jordan): more cars so every page of the car binder has something to chase. cat = binder section
  // street
  { id: 'sunday', cat: 'street', rarity: 'common', name: 'Sunday Sedan',      model: 'sedan',            price: 1800,  l: 2,  hp: 125, seats: 4, paint: '#9aa3ad', blurb: 'Drives to church, the store, and nowhere else.' },
  { id: 'minimover', cat: 'street', rarity: 'common', name: 'Mini Mover',     model: 'van',              price: 4200,  l: 4,  hp: 150, seats: 6, paint: '#5bc8f5', blurb: 'Moved forty couches. Complained about none.' },
  { id: 'parcelpup', cat: 'street', rarity: 'common', name: 'Parcel Pup',     model: 'delivery',         price: 6000,  l: 5,  hp: 160, seats: 2, paint: '#7a4b2a', blurb: 'Leaves your package at the right door. Usually.' },
  { id: 'nightcab', cat: 'street', rarity: 'rare', name: 'Night Shift Cab',   model: 'taxi',             price: 15000, l: 8,  hp: 280, seats: 4, paint: '#14213d', blurb: 'Knows every all-night diner in town.' },
  // drift
  { id: 'skidkid', cat: 'drift', rarity: 'common', name: 'Skid Kid',          model: 'hatchback-sports', price: 2000,  l: 2,  hp: 165, seats: 4, paint: '#a6e22e', blurb: 'Tiny tires, huge smoke, zero shame.' },
  { id: 'handbrake', cat: 'drift', rarity: 'common', name: 'Handbrake Harry', model: 'sedan',            price: 3000,  l: 3,  hp: 170, seats: 4, paint: '#ff5fa2', blurb: 'The handle is worn smooth.' },
  { id: 'sideways', cat: 'drift', rarity: 'common', name: 'Sideways Sam',     model: 'hatchback-sports', price: 4500,  l: 4,  hp: 190, seats: 4, paint: '#1fd1b2', blurb: 'Has never once driven straight.' },
  { id: 'cornercarver', cat: 'drift', rarity: 'common', name: 'Corner Carver', model: 'sedan-sports',    price: 6500,  l: 5,  hp: 210, seats: 4, paint: '#ffc21a', blurb: 'Sees a corner, smiles, keeps the throttle down.' },
  { id: 'smokeshow', cat: 'drift', rarity: 'common', name: 'Smoke Show',      model: 'sedan',            price: 8000,  l: 6,  hp: 220, seats: 4, paint: '#f5f5f5', blurb: 'You will smell it before you see it.' },
  { id: 'clutchkick', cat: 'drift', rarity: 'rare', name: 'Clutch Kick',      model: 'hatchback-sports', price: 13000, l: 8,  hp: 310, seats: 4, paint: '#8b5cf6', blurb: 'Kick, flick, and hold it there.' },
  { id: 'anglekit', cat: 'drift', rarity: 'rare', name: 'Angle Kit RS',       model: 'sedan-sports',     price: 19000, l: 10, hp: 350, seats: 4, paint: '#ff4f00', blurb: 'The front wheels turn further than seems right.' },
  { id: 'mountainpass', cat: 'drift', rarity: 'rare', name: 'Mountain Pass',  model: 'sedan-sports',     price: 23000, l: 12, hp: 380, seats: 4, paint: '#1f6b3a', blurb: 'Lives for the twisty road up the hill.' },
  { id: 'machdrift', cat: 'drift', rarity: 'legendary', name: 'Mach Drift Zero', model: 'race-future',   price: 210000, l: 32, hp: 890, seats: 2, paint: '#ff3df2', blurb: 'Goes sideways faster than most cars go forward.' },
  // muscle
  { id: 'oldthumper', cat: 'muscle', rarity: 'common', name: "Ol' Thumper",   model: 'sedan',            price: 2200,  l: 2,  hp: 150, seats: 4, paint: '#7a4b2a', livery: 'twin', stripeCol: '#e9dfc7', blurb: 'Idles like a heartbeat. A loud one.' },
  { id: 'rumble', cat: 'muscle', rarity: 'common', name: 'Rumble Coupe',      model: 'sedan',            price: 3500,  l: 3,  hp: 165, seats: 4, paint: '#e84a3c', livery: 'twin', stripeCol: '#f5f5f5', blurb: 'Two stripes, eight cylinders, one attitude.' },
  { id: 'bigblock', cat: 'muscle', rarity: 'common', name: 'Big Block Bob',   model: 'sedan',            price: 5000,  l: 4,  hp: 180, seats: 4, paint: '#2d3a8c', livery: 'center', stripeCol: '#ffc21a', blurb: 'The hood bulge is there for a reason.' },
  { id: 'smoghog', cat: 'muscle', rarity: 'common', name: 'Smog Hog',         model: 'truck',            price: 6500,  l: 5,  hp: 185, seats: 3, paint: '#1b1d22', livery: 'twin', stripeCol: '#ff8a2b', blurb: 'A pickup that thinks it is a drag car.' },
  { id: 'bruiser', cat: 'muscle', rarity: 'common', name: 'Street Bruiser',   model: 'police',           price: 7500,  l: 6,  hp: 195, seats: 4, paint: '#4a4f57', livery: 'center', stripeCol: '#e84a3c', blurb: 'Ex-cop car with a new temper.' },
  { id: 'stripesix', cat: 'muscle', rarity: 'common', name: 'Stripe Six',     model: 'sedan-sports',     price: 8500,  l: 6,  hp: 205, seats: 4, paint: '#ffc21a', livery: 'twin', stripeCol: '#1b1d22', blurb: 'Six cylinders. Eight cylinders of confidence.' },
  { id: 'torquebeast', cat: 'muscle', rarity: 'rare', name: 'Torque Beast',   model: 'sedan-sports',     price: 17000, l: 9,  hp: 330, seats: 4, paint: '#b3001b', livery: 'twin', stripeCol: '#1b1d22', blurb: 'Lights up the rear tires in third gear.' },
  { id: 'camshaker', cat: 'muscle', rarity: 'rare', name: 'Cam Shaker',       model: 'police',           price: 20000, l: 10, hp: 345, seats: 4, paint: '#1b1d22', livery: 'twin', stripeCol: '#ffc21a', blurb: 'The whole car shakes at a red light.' },
  { id: 'quartermile', cat: 'muscle', rarity: 'rare', name: 'Quarter Miler',  model: 'sedan-sports',     price: 24000, l: 12, hp: 365, seats: 4, paint: '#f5f5f5', livery: 'twin', stripeCol: '#2d3a8c', blurb: 'Built for one straight line. Very good at it.' },
  { id: 'stallion', cat: 'muscle', rarity: 'epic', name: 'Supercharged Stallion', model: 'sedan-sports', price: 68000, l: 18, hp: 600, seats: 4, paint: '#ff8a2b', livery: 'twin', stripeCol: '#1b1d22', blurb: 'The supercharger whine scares birds.' },
  { id: 'widow', cat: 'muscle', rarity: 'epic', name: 'Black Widow 427',      model: 'race',             price: 82000, l: 21, hp: 640, seats: 2, paint: '#1b1d22', livery: 'center', stripeCol: '#e84a3c', blurb: 'Black paint, one red stripe, no mercy.' },
  { id: 'hellfire', cat: 'muscle', rarity: 'legendary', name: 'Thunderhead Hellfire', model: 'sedan-sports', price: 180000, l: 30, hp: 860, seats: 4, paint: '#b3001b', livery: 'twin', stripeCol: '#ffc21a', blurb: 'The Thunderhead, with the volume past ten.' },
  { id: 'goliath', cat: 'muscle', rarity: 'legendary', name: 'Goliath V12',   model: 'race',             price: 300000, l: 36, hp: 950, seats: 2, paint: '#4b1d6b', livery: 'twin', stripeCol: '#c9a227', blurb: 'Twelve cylinders. Every one of them is shouting.' },
  { id: 'blower', cat: 'muscle', rarity: 'legendary', special: 'barn', name: 'Big Daddy Blower', model: 'sedan-sports', price: 70000, l: 12, hp: 900, seats: 4, paint: '#14213d', finish: 'metal', livery: 'twin', stripeCol: '#cfd6df', blurb: 'Found under a tarp with the blower still on top.' },
  // classic
  { id: 'grandpa', cat: 'classic', rarity: 'common', name: 'Grandpa Glide',   model: 'sedan',            price: 1500,  l: 2,  hp: 115, seats: 4, paint: '#e9dfc7', blurb: 'Floats over bumps like a cloud. A beige cloud.' },
  { id: 'woody', cat: 'classic', rarity: 'common', name: 'Woody Wagon',       model: 'van',              price: 3000,  l: 3,  hp: 125, seats: 6, paint: '#7a4b2a', blurb: 'Real wood panels. Real splinters.' },
  { id: 'milkfloat', cat: 'classic', rarity: 'common', name: 'Milk Float',    model: 'delivery',         price: 4000,  l: 4,  hp: 105, seats: 2, paint: '#f5f5f5', blurb: 'Fresh milk at 6 AM, top speed at 6:30.' },
  { id: 'rustbucket', cat: 'classic', rarity: 'common', name: 'Rust Bucket Pickup', model: 'truck',      price: 5000,  l: 5,  hp: 140, seats: 3, paint: '#c9a227', blurb: 'Seventy percent truck, thirty percent rust.' },
  { id: 'sundaybest', cat: 'classic', rarity: 'common', name: 'Sunday Best',  model: 'sedan',            price: 6500,  l: 6,  hp: 135, seats: 4, paint: '#ffb3c7', blurb: 'Two-tone dreams from a simpler time.' },
  { id: 'diner', cat: 'classic', rarity: 'rare', name: 'Diner Cruiser',       model: 'sedan',            price: 14000, l: 8,  hp: 230, seats: 4, paint: '#5bc8f5', blurb: 'Parks itself at the drive-in.' },
  { id: 'oldpatrol', cat: 'classic', rarity: 'rare', name: 'Old Patrol',      model: 'police',           price: 18000, l: 10, hp: 260, seats: 4, paint: '#1b1d22', blurb: 'Black and white, from the days of whistles.' },
  { id: 'surfvan', cat: 'classic', rarity: 'rare', name: 'Surf Van',          model: 'van',              price: 21000, l: 11, hp: 215, seats: 6, paint: '#ffc21a', blurb: 'Always smells a little like the beach.' },
  { id: 'chromefin', cat: 'classic', rarity: 'rare', special: 'barn', name: 'Chrome Fin 59', model: 'sedan',    price: 9000,  l: 3,  hp: 250, seats: 4, paint: '#cfd6df', finish: 'chrome', blurb: 'Tail fins tall enough to steer by.' },
  { id: 'ballroom', cat: 'classic', rarity: 'epic', name: 'Royal Ballroom',   model: 'limo',             price: 52000, l: 16, hp: 360, seats: 8, trip: 0.4, paint: '#4b1d6b', blurb: 'Built for a king. Driven by you. Trips pay 40% more.' },
  { id: 'showroom', cat: 'classic', rarity: 'epic', name: 'Showroom 55',      model: 'sedan',            price: 58000, l: 18, hp: 420, seats: 4, paint: '#ff5fa2', blurb: 'Still has the plastic on the seats.' },
  { id: 'founder', cat: 'classic', rarity: 'legendary', name: "Founder's Taxi", model: 'taxi',           price: 170000, l: 30, hp: 650, seats: 4, paint: '#c9a227', blurb: 'The first cab in town, rebuilt with a big new heart.' },
  { id: 'goldenera', cat: 'classic', rarity: 'legendary', special: 'barn', name: 'Golden Era Grand', model: 'limo', price: 65000, l: 10, hp: 720, seats: 8, trip: 0.5, paint: '#ffd04a', finish: 'gold', blurb: 'Gold trim, velvet seats, and a hidden supercharger. Trips pay 50% more.' },
  { id: 'ghostcoupe', cat: 'classic', rarity: 'legendary', special: 'barn', name: 'Midnight Ghost Coupe', model: 'sedan', price: 60000, l: 9, hp: 780, seats: 4, paint: '#202228', finish: 'pearl', blurb: 'Nobody knows who parked it in the barn. Or when.' },
  // off-road
  { id: 'mudpup', cat: 'offroad', rarity: 'common', name: 'Mud Pup',          model: 'suv',              price: 2800,  l: 3,  hp: 170, seats: 5, paint: '#7a4b2a', blurb: 'Happiest when it needs a wash.' },
  { id: 'farmhand', cat: 'offroad', rarity: 'common', name: 'Farm Hand',      model: 'truck',            price: 4800,  l: 4,  hp: 160, seats: 3, paint: '#6b8e23', blurb: 'Hay in the bed, mud on the doors.' },
  { id: 'dirtnap', cat: 'offroad', rarity: 'common', name: 'Dirt Nap',        model: 'van',              price: 6000,  l: 5,  hp: 150, seats: 6, paint: '#9aa3ad', blurb: 'A camper van that took a wrong turn on purpose.' },
  { id: 'gravel', cat: 'offroad', rarity: 'common', name: 'Gravel Grinder',   model: 'suv',              price: 8500,  l: 6,  hp: 195, seats: 5, paint: '#ff8a2b', blurb: 'Back roads, every weekend.' },
  { id: 'rockhopper', cat: 'offroad', rarity: 'rare', name: 'Rock Hopper',    model: 'suv',              price: 17000, l: 9,  hp: 330, seats: 5, paint: '#3fae49', blurb: 'Climbs boulders for fun.' },
  { id: 'dunerunner', cat: 'offroad', rarity: 'rare', name: 'Dune Runner',    model: 'suv-luxury',       price: 22000, l: 11, hp: 310, seats: 5, paint: '#e9dfc7', blurb: 'Leather seats, sand everywhere.' },
  { id: 'bogboss', cat: 'offroad', rarity: 'rare', special: 'barn', name: 'Bog Boss', model: 'truck',    price: 9000,  l: 4,  hp: 350, seats: 3, paint: '#1f6b3a', finish: 'matte', blurb: 'Pulled out of a swamp. Went right back in.' },
  { id: 'bajabandit', cat: 'offroad', rarity: 'epic', name: 'Baja Bandit',    model: 'truck',            price: 64000, l: 18, hp: 600, seats: 3, paint: '#ffc21a', blurb: 'Long travel suspension, longer jumps. S-tier.' },
  { id: 'canyonking', cat: 'offroad', rarity: 'epic', name: 'Canyon King',    model: 'suv-luxury',       price: 70000, l: 20, hp: 580, seats: 5, paint: '#b3001b', blurb: 'Rules the canyon, heated seats on. S-tier.' },
  { id: 'mountaingoat', cat: 'offroad', rarity: 'epic', name: 'Mountain Goat', model: 'suv',             price: 78000, l: 22, hp: 620, seats: 5, paint: '#f5f5f5', blurb: 'If there is a peak, it is going up it. S-tier.' },
  { id: 'predator', cat: 'offroad', rarity: 'legendary', name: 'Apex Predator 6x6', model: 'truck',      price: 190000, l: 31, hp: 880, seats: 3, paint: '#4a4f57', blurb: 'Six wheels, no roads needed.' },
  { id: 'summit', cat: 'offroad', rarity: 'legendary', name: 'Summit Crusher', model: 'suv-luxury',      price: 240000, l: 34, hp: 930, seats: 5, paint: '#1fd1b2', blurb: 'Drives over the mountain instead of around it.' },
  // new rides (Dec 13, Jordan): built from simple shapes, made-up names
  { id: 'scrambler', cat: 'offroad', rarity: 'common', name: 'Mud Scrambler 250', model: 'dirtbike', price: 5000, l: 3, hp: 190, seats: 1, paint: '#ff7a00', blurb: 'Two wheels, one rider, all the mud.' },
  { id: 'viperst', cat: 'street', rarity: 'rare', name: 'Viper Street 1000', model: 'streetbike', price: 9500, l: 5, hp: 280, seats: 2, paint: '#e8322a', blurb: 'Leans into every corner. Wheelies into every parking lot.' },
  { id: 'voltglide', cat: 'street', rarity: 'rare', name: 'Volt Glide S', model: 'evsedan', price: 31000, l: 9, hp: 430, seats: 5, paint: '#f2f2f2', blurb: 'No engine noise, no gas, no patience at a green light.' },
  { id: 'bigfrank', cat: 'classic', rarity: 'epic', name: 'Big Frank', model: 'hotdog', price: 48000, l: 13, hp: 240, seats: 4, trip: 0.4, paint: '#d8312a', blurb: 'A hot dog on wheels. Everyone waves. Road trips pay 40% more.' },
  { id: 'shard', cat: 'offroad', rarity: 'epic', name: 'Shard Pickup', model: 'shardtruck', price: 88000, l: 18, hp: 660, seats: 5, paint: '#c9cfd6', blurb: 'Drawn with a ruler. Built like a vault.' },
  { id: 'vulcano', cat: 'drift', rarity: 'legendary', name: 'Toro Vulcano V12', model: 'supercar', price: 185000, l: 22, hp: 870, seats: 2, paint: '#8fd11f', blurb: 'Doors go up, chins drop.' },
  { id: 'peapod', cat: 'street', rarity: 'common', name: 'Peapod Bubble', model: 'microcar', price: 1800, l: 2, hp: 70, seats: 2, paint: '#a6e22e', blurb: 'Parks anywhere. Sometimes indoors.' },
  { id: 'sandflea', cat: 'offroad', rarity: 'rare', name: 'Sandflea Dune Buggy', model: 'buggy', price: 15000, l: 7, hp: 310, seats: 2, paint: '#ff8a2b', blurb: 'Weighs about as much as a couch. Flies off every dune.' },
  { id: 'brainfreeze', cat: 'classic', rarity: 'rare', name: 'Brain Freeze Truck', model: 'icecream', price: 21000, l: 8, hp: 160, seats: 2, trip: 0.35, paint: '#5bc8f5', blurb: 'Plays one song, forever. Road trips pay 35% more.' },
  { id: 'wanderloaf', cat: 'classic', rarity: 'rare', name: 'Wanderloaf Camper', model: 'camper', price: 19000, l: 8, hp: 135, seats: 4, trip: 0.45, paint: '#1fd1b2', blurb: 'Kitchen, bed and a surfboard. Road trips pay 45% more.' },
  // Dec 14 (Jordan: "Add like Lamborghinis, corvettes, tanks, a special like goat car or cow car"): made-up names, built from shapes
  { id: 'corrida', cat: 'drift', rarity: 'legendary', name: 'Corrida V12 Furia', model: 'wedge', price: 260000, l: 28, hp: 1080, seats: 2, paint: '#ff7a00', blurb: 'Flat as a door, loud as a jet. Turns heads two blocks away.' },
  { id: 'corrida-s', cat: 'drift', rarity: 'epic', name: 'Corrida S', model: 'wedge', price: 120000, l: 19, hp: 760, seats: 2, paint: '#ffd21f', blurb: 'The little brother. Still faster than everything at the gas station.' },
  { id: 'riptide', cat: 'muscle', rarity: 'epic', name: 'Riptide V8', model: 'vette', price: 82000, l: 16, hp: 690, seats: 2, paint: '#d0141c', blurb: 'Long hood, short tail, all thunder.' },
  { id: 'riptide-z', cat: 'muscle', rarity: 'legendary', name: 'Riptide Z-Track', model: 'vette', price: 175000, l: 25, hp: 940, seats: 2, paint: '#f2f2f2', finish: 'pearl', blurb: 'Built for the track. Allowed on the street, barely.' },
  { id: 'mudstomper', cat: 'offroad', rarity: 'legendary', special: 'barn', name: 'Mudstomper Tank', model: 'tank', price: 150000, l: 12, hp: 820, seats: 2, paint: '#8a9b52', finish: 'matte', blurb: 'Found under a tarp behind the barn. Nobody asked where it came from.' },
  { id: 'billygoat', cat: 'offroad', rarity: 'epic', special: 'barn', name: 'Billy Goat GT', model: 'goat', price: 60000, l: 6, hp: 520, seats: 2, paint: '#f2ece0', blurb: 'Climbs anything. Eats the upholstery.' },
  { id: 'moomobile', cat: 'classic', rarity: 'epic', special: 'barn', name: 'Moo Mobile', model: 'cow', price: 55000, l: 5, hp: 430, seats: 3, trip: 0.3, paint: '#3a7d2c', blurb: 'Moos at every stop sign. Road trips pay 30% more.' },
  { id: 'goldenmoo', cat: 'classic', rarity: 'legendary', special: 'barn', name: 'Golden Moo', model: 'cow', price: 120000, l: 10, hp: 700, seats: 3, trip: 0.5, paint: '#ffd04a', finish: 'gold', blurb: 'The cow that laid the golden... wait. Road trips pay 50% more.' },
  { id: 'megamauler', cat: 'offroad', rarity: 'legendary', name: 'Mega Mauler', model: 'truck',          price: 320000, l: 38, hp: 1000, seats: 3, paint: '#ff4f00', blurb: 'Tires as tall as you. Crushes small cars for breakfast.' },
];

// the car binder: which section each older car goes in (new cars carry cat themselves)
export const CAR_CAT = {
  plodder: 'street', vanilla: 'street', burrito: 'street', trashpanda: 'street', weewoo: 'street', yellowbus: 'street', 'burrito-taco': 'street', monarch: 'street', partybus: 'street', pumper: 'street', 'monarch-onyx': 'street', vector: 'street', zenith: 'street', 'pumper-inferno': 'street', 'vector-prism': 'street',
  zippa: 'drift', vexo: 'drift', 'zippa-chrome': 'drift', falcata: 'drift', 'vexo-carbon': 'drift', 'rl-phantom': 'drift', 'rl-viper': 'drift', 'falcata-pearl': 'drift', apex: 'drift', 'rl-wraith': 'drift',
  interceptor: 'muscle', thunder: 'muscle', 'interceptor-x': 'muscle',
  cabbie: 'classic', 'cabbie-midnight': 'classic', 'plodder-gold': 'classic', stretch: 'classic',
  trailhound: 'offroad', furrow: 'offroad', hank: 'offroad', 'trailhound-ghost': 'offroad', titan: 'offroad', 'furrow-midas': 'offroad',
};
export const BINDER_CATS = [
  { id: 'classic', name: 'Classic', col: '#c9a227' }, { id: 'muscle', name: 'Muscle', col: '#e84a3c' }, { id: 'drift', name: 'Drift', col: '#8b5cf6' },
  { id: 'street', name: 'Street', col: '#2d6cdf' }, { id: 'offroad', name: 'Off-road', col: '#3fae49' },
];
// finishing a page (one section, one rarity) pays this; finishing all four pages of a section adds the section bonus
export const BINDER_PAY = { common: { c: 15000, g: 0 }, rare: { c: 40000, g: 5 }, epic: { c: 100000, g: 15 }, legendary: { c: 250000, g: 40 } };
export const BINDER_SECTION = { g: 50 };

export const CUSTOMER_MODELS = ['sedan', 'taxi', 'hatchback-sports', 'van', 'suv', 'sedan-sports', 'suv-luxury', 'truck', 'delivery', 'police', 'evsedan', 'streetbike', 'hotdog', 'microcar', 'icecream', 'camper'];

export const PAINTS = ['#e84a3c', '#b3001b', '#ff8a2b', '#ffc21a', '#e8e15a', '#a6e22e', '#3fae49', '#1f6b3a', '#1fd1b2', '#5bc8f5', '#5b8def', '#2d3a8c', '#14213d', '#8b5cf6', '#4b1d6b', '#ff5fa2', '#ffb3c7', '#f5f5f5', '#e9dfc7', '#9aa3ad', '#4a4f57', '#1b1d22', '#7a4b2a', '#c9a227', '#6b8e23', '#ff4f00'];
export const PAINT_NAMES = { '#e84a3c': 'Red', '#ff8a2b': 'Orange', '#ffc21a': 'Yellow', '#3fae49': 'Green', '#1fd1b2': 'Teal', '#5b8def': 'Sky blue', '#2d3a8c': 'Navy', '#8b5cf6': 'Purple', '#ff5fa2': 'Pink', '#f5f5f5': 'White', '#9aa3ad': 'Silver', '#1b1d22': 'Black', '#7a4b2a': 'Brown', '#c9a227': 'Gold' };
export const GLOWS = ['#22e3ff', '#ff3df2', '#44ff6a', '#ffcf3d', '#ff4a3d', '#8f6bff'];
export const RL_GLOWS = ['#ff1f3d', '#f4f1ff']; // Redline exclusive underglow
export const RIDES = [
  { id: 'lifted',  name: 'Lifted',  y: 0.16 },
  { id: 'stock',   name: 'Stock',   y: 0 },
  { id: 'lowered', name: 'Lowered', y: -0.06 },
  { id: 'slammed', name: 'Slammed', y: -0.11 },
  { id: 'hydro',   name: 'Hydraulics', y: -0.07, l: 6, c: 2500 }, // sits low and bounces when parked
];
export const RIMS = [
  { id: 'stock',  name: 'Stock',  tint: '#ffffff' },
  { id: 'black',  name: 'Black',  tint: '#3a3d44' },
  { id: 'gold',   name: 'Gold',   tint: '#f0bf45' },
  { id: 'chrome', name: 'Chrome', tint: '#d8f0ff' },
  { id: 'candy',  name: 'Candy',  tint: '#ff6b6b' },
  { id: 'blue',   name: 'Blue',   tint: '#4d8dff' },
  { id: 'bronze', name: 'Bronze', tint: '#c08a4a' },
  { id: 'neon',   name: 'Neon',   tint: '#5dff7a' },
  { id: 'white',  name: 'Snow',   tint: '#f4f6fa' },
  { id: 'redline',  name: 'Redline Red', tint: '#ff2a3a', rl: true }, // Redline exclusives: only from Redline cards
  { id: 'obsidian', name: 'Obsidian',    tint: '#202127', rl: true },
];
// Body parts. Each has a price and unlock level. Built from simple shapes that hug each car's shape.
export const PARTS = {
  livery:  [{ id: 'none', name: 'None', price: 0, l: 1 }, { id: 'twin', name: 'Racing stripes', price: 600, l: 1 }, { id: 'center', name: 'Center stripe', price: 500, l: 1 }, { id: 'offset', name: 'Rally stripe', price: 700, l: 3 }, { id: 'side', name: 'Side stripes', price: 900, l: 4 }],
  spoiler: [{ id: 'none', name: 'None', price: 0, l: 1 }, { id: 'lip', name: 'Ducktail', price: 700, l: 2 }, { id: 'gt', name: 'GT wing', price: 1800, l: 4 }, { id: 'big', name: 'Big wing', price: 4000, l: 7 }],
  roof:    [{ id: 'none', name: 'None', price: 0, l: 1 }, { id: 'rack', name: 'Roof rack', price: 600, l: 2 }, { id: 'box', name: 'Cargo box', price: 1200, l: 3 }, { id: 'lights', name: 'Light bar', price: 2200, l: 5 }, { id: 'scoop', name: 'Roof scoop', price: 3000, l: 7 }],
  exhaust: [{ id: 'none', name: 'Stock', price: 0, l: 1 }, { id: 'dual', name: 'Dual tips', price: 500, l: 1 }, { id: 'quad', name: 'Quad tips', price: 1400, l: 4 }, { id: 'cannon', name: 'Cannon', price: 2500, l: 6 }],
  bumper:  [{ id: 'none', name: 'Stock', price: 0, l: 1 }, { id: 'splitter', name: 'Front splitter', price: 900, l: 3 }, { id: 'bull', name: 'Bull bar', price: 1300, l: 4 }, { id: 'skirts', name: 'Side skirts', price: 1600, l: 5 }],
  hood:    [{ id: 'none', name: 'Stock', price: 0, l: 1 }, { id: 'vents', name: 'Hood vents', price: 600, l: 2 }, { id: 'scoop', name: 'Hood scoop', price: 900, l: 3 }, { id: 'bulge', name: 'Power bulge', price: 1100, l: 4 }, { id: 'blower', name: 'Supercharger', price: 3500, l: 7 }],
  decal:   [{ id: 'none', name: 'None', price: 0, l: 1 }, { id: 'num', name: 'Race number', price: 500, l: 1 }, { id: 'flames', name: 'Flames', price: 900, l: 2 }, { id: 'checker', name: 'Checkered band', price: 800, l: 3 }, { id: 'bolt', name: 'Lightning bolt', price: 900, l: 4 }],
  lights:  [{ id: 'none', name: 'Stock', price: 0, l: 1 }, { id: 'fog', name: 'Fog lights', price: 500, l: 2 }, { id: 'halo', name: 'Halo lights', price: 900, l: 3 }, { id: 'led', name: 'LED grille bar', price: 1200, l: 5 }],
  fun:     [{ id: 'none', name: 'None', price: 0, l: 1 }, { id: 'eyes', name: 'Googly eyes', price: 800, l: 2 }, { id: 'fin', name: 'Shark fin', price: 1500, l: 3 }, { id: 'horns', name: 'Longhorns', price: 1800, l: 3 }, { id: 'duck', name: 'Giant rubber duck', price: 2500, l: 4 }, { id: 'rockets', name: 'Rocket boosters', price: 6000, l: 6 }, { id: 'tub', name: 'Hot tub', price: 9000, l: 9 }],
};
// Stickers: made-up brands and shapes. w: wide sticker. You pick where each one goes.
export const STICKERS = [
  { id: 'lugoil',  name: 'Lugnut Oil',       t: ['LUGNUT', 'OIL'], sh: 'oval',  bg: '#ffc21a', fg: '#1f2633', w: 1 },
  { id: 'monkey',  name: 'Torque Monkey',    t: ['TORQUE', 'MONKEY'], sh: 'rect', bg: '#1f2633', fg: '#ff8a2b', w: 1 },
  { id: 'sparky',  name: 'Sparky Plugs',     t: ['SPARKY', 'PLUGS'], sh: 'rect', bg: '#e84a3c', fg: '#ffffff', w: 1 },
  { id: 'gator',   name: 'Gator Grip Tires', t: ['GATOR', 'GRIP'], sh: 'rect',  bg: '#1f6b3a', fg: '#a6e22e', w: 1 },
  { id: 'blitz',   name: 'Blitz Cola',       t: ['BLITZ', 'COLA'], sh: 'oval',  bg: '#b3001b', fg: '#ffffff', w: 1 },
  { id: 'wrench',  name: 'Big Wrench Co.',   t: ['BIG', 'WRENCH'], sh: 'badge', bg: '#2d6cdf', fg: '#ffffff', w: 1 },
  { id: 'taco',    name: 'Turbo Taco',       t: ['TURBO', 'TACO'], sh: 'round', bg: '#ff8a2b', fg: '#ffe14a' },
  { id: 'zoom',    name: 'Zoom Juice',       t: ['ZOOM', 'JUICE'], sh: 'round', bg: '#8b5cf6', fg: '#a6ff4d' },
  { id: 'star',    name: 'Gold star',        sh: 'star',  bg: '#ffc21a' },
  { id: 'bolt',    name: 'Lightning',        sh: 'bolt',  bg: '#ffe14a' },
  { id: 'heart',   name: 'Heart',            sh: 'heart', bg: '#ff5fa2' },
  { id: 'eight',   name: 'Eight ball',       sh: 'eight', bg: '#1b1d22' },
];
export const STK_SLOTS = [{ id: 'hood', name: 'Hood' }, { id: 'roof', name: 'Roof' }, { id: 'trunk', name: 'Trunk' }, { id: 'fender', name: 'Front sides' }, { id: 'door', name: 'Doors' }, { id: 'quarter', name: 'Back sides' }];
export const PART_COLORS = [{ id: 'body', name: 'Body color' }, { id: '#1b1d22', name: 'Carbon' }, { id: '#f5f5f5', name: 'White' }, { id: '#ffc21a', name: 'Yellow' }, { id: '#e84a3c', name: 'Red' }, { id: '#d8f0ff', name: 'Chrome' }];
export const SMOKES = ['#d9dde4', '#ff5a5a', '#5ab4ff', '#7dff8a', '#ffd84a', '#c27dff', '#ff8ad8'];
export const COSMETIC_COST = { paint: 150, glow: 800, ride: 300, rims: 400, wsz: 350, custom: 400, stripe: 150, partCol: 200, smoke: 500, plate: 100, tint: 250, trim: 250, hl: 150, tl: 150, camber: 300, rst: 450, roofTone: 300, sticker: 200 };
// more ways to make a car yours (Dec 12): window tint, trim, light colors, wheel camber and a two-tone roof
export const TINTS = [
  { id: 'stock', name: 'Stock' }, { id: 'light', name: 'Light smoke', c: '#5c6270' }, { id: 'dark', name: 'Dark', c: '#2c2f36' }, { id: 'limo', name: 'Limo', c: '#111216' },
  { id: 'blue', name: 'Blue mirror', c: '#3d6fb8' }, { id: 'green', name: 'Green', c: '#2f6e58' }, { id: 'gold', name: 'Gold mirror', c: '#a8862e' }, { id: 'rose', name: 'Rose', c: '#8a3048' },
];
// Dec 14 (Jordan: "Car design additions ideas: style rims"): wheel designs on top of the rim color
export const RIM_STYLES = [{ id: 'stock', name: 'Plain' }, { id: 'five', name: 'Five spoke' }, { id: 'mesh', name: 'Mesh' }, { id: 'dish', name: 'Deep dish' }, { id: 'turbine', name: 'Turbine' }, { id: 'wire', name: 'Wire' }, { id: 'spin', name: 'Spinners', l: 6 }];
export const TRIMS = [{ id: 'stock', name: 'Stock gray' }, { id: 'black', name: 'Blacked out', c: '#25272d' }, { id: 'body', name: 'Body color', c: 'body' }, { id: 'gold', name: 'Gold', c: '#d6a838' }, { id: 'white', name: 'White', c: '#f2f2f2' }, { id: 'red', name: 'Red', c: '#d32f2f' }];
export const HEADLIGHTS = [{ id: 'stock', name: 'Warm' }, { id: 'white', name: 'Bright white', c: '#f4f7ff' }, { id: 'blue', name: 'Ice blue', c: '#9fd0ff' }, { id: 'purple', name: 'Purple', c: '#c9a3ff' }, { id: 'smoke', name: 'Smoked', c: '#6c7380' }];
export const TAILS = [{ id: 'stock', name: 'Red' }, { id: 'smoke', name: 'Smoked', c: '#4a3236' }, { id: 'clear', name: 'Clear', c: '#f1e6e6' }, { id: 'blue', name: 'Blue', c: '#4d7dff' }, { id: 'amber', name: 'Amber', c: '#ff9a1f' }];
export const CAMBERS = [{ id: 'stock', name: 'Straight', a: 0 }, { id: 'mild', name: 'Mild', a: 0.05 }, { id: 'stance', name: 'Stanced', a: 0.1 }, { id: 'max', name: 'Max camber', a: 0.17 }];
export const ROOF_TONES = ['#1b1d22', '#f5f5f5', '#9aa3ad', '#e84a3c', '#ffc21a', '#2d3a8c', '#1fd1b2', '#ff5fa2'];

// Performance upgrades: max level and cost factor
export const UPGRADES = [
  { id: 'eng',   name: 'Engine tune',  max: 5, desc: '+12% power per stage' },
  { id: 'tires', name: 'Sticky tires', max: 3, desc: 'Better launch grip' },
  { id: 'gear',  name: 'Short-shift gearbox', max: 3, desc: 'Faster shifts, wider sweet spot' },
  { id: 'nitro', name: 'Nitrous kit',  max: 1, desc: 'One big push per race' },
];

export const RARITY = {
  common:    { name: 'Common',    col: '#9aa3ad', score: 0 },
  rare:      { name: 'Rare',      col: '#3d8bff', score: 6 },
  epic:      { name: 'Epic',      col: '#a35cff', score: 12 },
  legendary: { name: 'Legendary', col: '#ff9d1a', score: 20 },
};
// Paint finishes. r = roughness, m = metalness, cc = clearcoat, ir = iridescence (pearl shimmer)
export const FINISHES = [
  { id: 'gloss',  name: 'Gloss',    price: 0,    l: 1, r: 0.34, m: 0.08, cc: 0.9, score: 0 },
  { id: 'matte',  name: 'Matte',    price: 1200, l: 3, r: 0.9,  m: 0.0,  cc: 0,   score: 5 },
  { id: 'metal',  name: 'Metallic', price: 2000, l: 4, r: 0.3,  m: 0.65, cc: 0.7, score: 7 },
  { id: 'pearl',  name: 'Pearl',    price: 4500, l: 6, r: 0.28, m: 0.25, cc: 1,   ir: 1, score: 10 },
  { id: 'chrome', name: 'Chrome',   price: 8000, l: 9, r: 0.1,  m: 0.82, cc: 0.5, score: 13 },
  { id: 'shift',  name: 'Color shift', price: 10000, l: 10, r: 0.14, m: 0.78, cc: 1, ir: 1, wide: true, score: 14 },
  { id: 'gold',   name: 'Gold',     price: 0,    l: 1, r: 0.22, m: 0.62, cc: 0.8, score: 15, rare: true },
  { id: 'prism',  name: 'Prism',    price: 0,    l: 1, r: 0.12, m: 0.7,  cc: 1,   ir: 1, wide: true, score: 18, rare: true },
  { id: 'inferno', name: 'Inferno',  price: 0,    l: 1, r: 0.18, m: 0.55, cc: 1,   ir: 1, score: 16, rare: true, rl: true }, // Redline exclusive
  { id: 'galaxy',  name: 'Galaxy',   price: 0,    l: 1, r: 0.08, m: 0.8,  cc: 1,   ir: 1, wide: true, score: 19, rare: true, rl: true },
];
export const BARN = { cost: (lvl) => 2500 + lvl * 350, cooldown: 4 * 3600e3, odds: { rare: 0.5, epic: 0.36, legendary: 0.14 }, unlock: 3 };

// Garage upgrade tree: three branches, buy tiers in order. Bought with coins.
export const SHOP_TREE = [
  { id: 'speed', name: 'Crew speed', icon: 'bolt', each: 'Jobs finish 10% faster', tiers: [
    { name: 'Impact Gun', c: 300, l: 1, desc: 'Jobs 10% faster. Your crew swaps the tire iron for an impact gun.' }, { name: 'Two-Post Lifts', c: 1500, l: 3, desc: 'Jobs 10% faster. Floor jacks go, cars go up on lifts.' }, { name: 'Pro Impact Gun', c: 5000, l: 6, desc: 'Jobs 10% faster. A faster, higher-pitched impact gun.' },
    { name: 'Pit Crew Training', c: 15000, l: 9 }, { name: 'Robot Helpers', c: 45000, l: 13 } ] },
  { id: 'money', name: 'Earnings', icon: 'coin', each: 'Jobs and trips pay 8% more', tiers: [
    { name: 'Loyalty Cards', c: 500, l: 2 }, { name: 'Online Reviews', c: 2500, l: 4 }, { name: 'Premium Parts', c: 8000, l: 7 },
    { name: 'Fleet Contracts', c: 22000, l: 10 }, { name: 'Celebrity Clients', c: 60000, l: 14 } ] },
  { id: 'hustle', name: 'Shop perks', icon: 'star', tiers: [
    { name: 'Coffee Machine', c: 800, l: 2, desc: 'On-time bonus window lasts twice as long' },
    { name: 'Waiting Room', c: 3000, l: 4, desc: 'Walk-in customers show up twice as often' },
    { name: 'Gem Deals', c: 7000, l: 6, desc: 'Rushing a job costs fewer gems' },
    { name: 'Bigger Lounge', c: 15000, l: 8, desc: 'Lounge decor holds 12 hours of coins' },
    { name: 'Express Routes', c: 35000, l: 11, desc: 'Road trips finish 25% faster' } ] },
];

// The lounge inside the shop fills up one piece at a time, in this order: a plant, then a table, then a chair,
// and so on. Each piece has its own spot (x, z, facing ry) and earns cash on its own.
// rate = coins per interval (seconds). cap = intervals stored (0 = about 8 hours).
export const DECOR = [
  { id: 'plant',   name: 'Potted Fern',      file: 'furn/pottedPlant',          s: 2.6, price: 120,   l: 1,  rate: 2,   every: 300,  cap: 0, x: 15.0, z: -5.9, ry: 0 },
  { id: 'table',   name: 'Side Table',       file: 'furn/desk',                 s: 1.8, price: 250,   l: 1,  rate: 4,   every: 400,  cap: 0, x: 12.4, z: -2.2, ry: 0 },
  { id: 'chair',   name: 'Waiting Chair',    file: 'furn/chairDesk',            s: 1.9, price: 350,   l: 2,  rate: 5,   every: 400,  cap: 0, x: 12.4, z: -1.0, ry: 0 },
  { id: 'rug',     name: 'Lounge Rug',       file: 'furn/rugRectangle',         s: 2.4, price: 500,   l: 2,  rate: 6,   every: 450,  cap: 0, x: 12.4, z: -1.6, ry: 0, floor: true },
  { id: 'coffee',  name: 'Coffee Bar',       file: 'furn/kitchenCoffeeMachine', s: 2.2, price: 800,   l: 3,  rate: 8,   every: 450,  cap: 0, x: 10.2, z: -5.9, ry: 0, base: true },
  { id: 'radio',   name: 'Shop Radio',       file: 'furn/radio',                s: 2.4, price: 1100,  l: 3,  rate: 10,  every: 500,  cap: 0, x: 11.4, z: -5.9, ry: 0, base: true },
  { id: 'books',   name: 'Magazine Shelf',   file: 'furn/bookcaseClosedWide',   s: 1.7, price: 1600,  l: 4,  rate: 13,  every: 600,  cap: 0, x: 9.9,  z: -3.3, ry: Math.PI / 2 },
  { id: 'lounge',  name: 'Comfy Sofa',       file: 'furn/loungeSofa',           s: 1.7, price: 2500,  l: 5,  rate: 25,  every: 900,  cap: 0, x: 12.0, z: 1.6,  ry: -Math.PI / 2 },
  { id: 'tv',      name: 'Big TV',           file: 'furn/televisionModern',     s: 1.9, price: 3500,  l: 6,  rate: 32,  every: 900,  cap: 0, x: 14.9, z: 1.5,  ry: -Math.PI / 2, stand: true },
  { id: 'vending', name: 'Soda Machine',     file: 'arcade/vending-machine',    s: 2.0, price: 5000,  l: 7,  rate: 60,  every: 1200, cap: 0, x: 13.6, z: -5.9, ry: 0 },
  { id: 'arcade',  name: 'Arcade Cabinet',   file: 'arcade/arcade-machine',     s: 2.0, price: 7000,  l: 8,  rate: 80,  every: 1200, cap: 0, x: 9.9,  z: -0.9, ry: Math.PI / 2 },
  { id: 'hockey',  name: 'Air Hockey Table', file: 'arcade/air-hockey',         s: 1.8, price: 10000, l: 10, rate: 150, every: 1800, cap: 0, x: 13.0, z: 3.5,  ry: 0 },
  { id: 'pinball', name: 'Pinball Machine',  file: 'arcade/pinball',            s: 2.0, price: 14000, l: 11, rate: 200, every: 1800, cap: 0, x: 9.9,  z: 3.4,  ry: Math.PI / 2 },
  { id: 'claw',    name: 'Claw Machine',     file: 'arcade/claw-machine',       s: 2.0, price: 20000, l: 12, rate: 380, every: 2700, cap: 0, x: 9.9,  z: 1.4,  ry: Math.PI / 2 },
  { id: 'wheel',   name: 'Prize Wheel',      file: 'arcade/prize-wheel',        s: 2.0, price: 30000, l: 14, rate: 550, every: 3600, cap: 0, x: 15.0, z: -3.6, ry: 0 },
];
// what the old free-placement decor cost, so older saves keep the value they put in
export const OLD_DECOR_PRICE = { plant: 120, vending: 400, coffee: 300, radio: 700, arcade: 1200, hockey: 2500, lounge: 3000, pinball: 4000, claw: 6500, hoops: 8000, dance: 10000, wheel: 16000 };

// bays 7 to 12 only exist in the bigger shops you move into when you prestige (2 more per shop)
export const BAY_PRICES = [0, { c: 400, l: 2 }, { c: 1500, l: 3 }, { c: 6000, l: 6 }, { c: 18000, l: 9 }, { c: 45000, l: 13 },
  { c: 90000, l: 16 }, { c: 150000, l: 19 }, { c: 240000, l: 22 }, { c: 360000, l: 25 }, { c: 520000, l: 28 }, { c: 750000, l: 31 }];
export const DECOR_SLOTS = DECOR.length;

// AI crew: perk types coin / speed / xp / trip
export const CREW = [
  { id: 'rosa', name: 'Rosa',    model: 'character-female-a', perk: 'coin',  v: 0.10, cost: 500,   l: 2,  color: '#ff5a36', bio: 'Talks to engines. They talk back.' },
  { id: 'dex',  name: 'Dex',     model: 'character-male-b',   perk: 'speed', v: 0.10, cost: 0,     l: 1,  color: '#2d6cdf', bio: 'Fastest wrench in the county.' },
  { id: 'mo',   name: 'Mo',      model: 'character-male-c',   perk: 'xp',    v: 0.15, cost: 800,   l: 3,  color: '#22b89a', bio: 'Reads repair manuals for fun.' },
  { id: 'june', name: 'Juniper', model: 'character-female-c', perk: 'coin',  v: 0.12, cost: 2500,  l: 5,  color: '#e0a400', bio: 'Upsells wiper fluid like a pro.' },
  { id: 'pia',  name: 'Pia',     model: 'character-female-d', perk: 'trip',  v: 0.25, cost: 4000,  l: 6,  color: '#ff5fa2', bio: 'Knows every diner on every highway.' },
  { id: 'lou',  name: 'Big Lou', model: 'character-male-e',   perk: 'speed', v: 0.15, cost: 6000,  l: 7,  color: '#7a4b2a', bio: 'Lifts the car. The lift is for show.' },
  { id: 'kai',  name: 'Kai',     model: 'character-male-d',   perk: 'xp',    v: 0.20, cost: 12000, l: 9,  color: '#8b5cf6', bio: 'Former pit crew. Never blinks.' },
  { id: 'nell', name: 'Nell',    model: 'character-female-e', perk: 'trip',  v: 0.35, cost: 15000, l: 10, color: '#1fa3d1', bio: 'Brings snacks. Everyone wants Nell.' },
  { id: 'vee',  name: 'Vee',     model: 'character-female-b', perk: 'coin',  v: 0.18, cost: 20000, l: 11, color: '#d8312a', bio: 'Negotiates in her sleep.' },
  { id: 'gus',  name: 'Gus',     model: 'character-male-f',   perk: 'speed', v: 0.20, cost: 30000, l: 13, color: '#4f8f3a', bio: 'Forty years, zero stripped bolts.' },
];
export const PERK_TXT = { coin: 'coins', speed: 'faster jobs', xp: 'XP', trip: 'trip rewards' };

export const TRIPS = [
  { id: 'pizza', name: 'Pizza Run',      t: 90, c: 22, x: 6,  l: 1,  blurb: 'Hot pies, cold soda, quick cash' },
  { id: 'parts', name: 'Parts Pickup',   t: 480, c: 93, x: 18,  l: 2,  blurb: 'The junkyard has a sale' },
  { id: 'beach', name: 'Beach Cruise',   t: 1800, c: 300, x: 50, l: 4,  blurb: 'Windows down, sand everywhere' },
  { id: 'mtn',   name: 'Mountain Pass',  t: 5400, c: 780, x: 112, l: 7,  blurb: 'Switchbacks and a scenic overlook' },
  { id: 'xc',    name: 'Cross-Country',  t: 14400, c: 1960, x: 245, l: 10, blurb: 'Coast to coast, one tank at a time' },
  { id: 'desert', name: 'Desert Rally',  t: 28800, c: 3900, x: 480, l: 15, blurb: 'Dunes, dust and one very brave cactus' },
  { id: 'aurora', name: 'Northern Lights', t: 43200, c: 6000, x: 720, l: 21, blurb: 'A long drive north to see the sky glow' },
  { id: 'coast',  name: 'Coastline Grand Tour', t: 57600, c: 8200, x: 950, l: 25, blurb: 'Every lighthouse, every cliff road' },
  { id: 'world',  name: 'Around the World', t: 86400, c: 15000, x: 1600, l: 30, blurb: 'Ferries, borders and a lot of postcards' },
];

export const RACE_TIERS = [
  { id: 'street', type: 'street', name: 'Street Night',   l: 1,  pi: [150, 330], purse: 200,  xp: 20,  fee: 0,   gems: 0, ai: [0.22, 0.45, 0.35] },
  { id: 'mud',    type: 'offroad', name: 'Mud Run',       l: 2,  pi: [150, 360], purse: 260,  xp: 24,  fee: 0,   gems: 0, ai: [0.21, 0.43, 0.38] },
  { id: 'canyon', type: 'drift', name: 'Canyon Drift',    l: 3,  pi: [170, 380], purse: 300,  xp: 26,  fee: 20,  gems: 0, ai: [0.2, 0.42, 0.4] },
  { id: 'loop',   type: 'street', name: 'Lugnut Loop',    l: 4,  pi: [250, 460], purse: 480,  xp: 38,  fee: 30,  gems: 0, ai: [0.18, 0.38, 0.5], circuit: 1 },
  { id: 'pro',    type: 'street', name: 'Pro Circuit',    l: 5,  pi: [360, 560], purse: 650,  xp: 45,  fee: 50,  gems: 0, ai: [0.17, 0.36, 0.55] },
  { id: 'ridge',  type: 'offroad', name: 'Ridge Rally',   l: 7,  pi: [380, 600], purse: 800,  xp: 55,  fee: 70,  gems: 0, ai: [0.16, 0.34, 0.6] },
  { id: 'legend', type: 'street', name: 'Legends Night',  l: 10, pi: [600, 880], purse: 2000, xp: 100, fee: 200, gems: 1, ai: [0.12, 0.28, 0.75] },
  { id: 'hairpin', type: 'drift', name: 'Harbor Hairpins', l: 12, pi: [610, 930], purse: 2300, xp: 110, fee: 220, gems: 1, ai: [0.12, 0.28, 0.77], circuit: 1 },
  { id: 'mdrift', type: 'drift', name: 'Midnight Drift',  l: 14, pi: [620, 960], purse: 2400, xp: 115, fee: 250, gems: 1, ai: [0.115, 0.27, 0.78] },
  { id: 'summit', type: 'offroad', name: 'Summit Climb',  l: 18, pi: [650, 1000], purse: 3000, xp: 140, fee: 300, gems: 1, ai: [0.11, 0.26, 0.8] },
  { id: 'gp',     type: 'street', name: 'Grand Prix Night', l: 20, pi: [780, 1250], purse: 4000, xp: 175, fee: 380, gems: 2, ai: [0.105, 0.255, 0.82], circuit: 1 },
  { id: 'hyper',  type: 'street', name: 'Hypercar Night', l: 22, pi: [900, 1400], purse: 4800, xp: 200, fee: 450, gems: 2, ai: [0.105, 0.25, 0.83] },
  { id: 'crown',  type: 'street', name: 'Crown of the Lane', l: 27, pi: [1100, 1700], purse: 7500, xp: 300, fee: 700, gems: 3, ai: [0.1, 0.24, 0.86] },
];
export const RIVALS = ['Skid Vicious', 'Lil Torque', 'Rev Gearhart', 'Turbo Tina', 'Diesel Dan', 'Burnout Bev', 'Coupe de Grace', 'Muffler Mike', 'Nitro Nadia', 'Clutch Cassidy', 'Baron von Brake', 'Sprocket Sam'];

export const MAX_LEVEL = 100;
// the curve up to 30 is unchanged; past 30 each level costs a steady 600 XP more, so 100 is a long climb but never a wall
const xpCurve = (L) => Math.round(25 * Math.pow(L, 1.8) + 15);
export const xpNeed = (L) => (L <= 30 ? xpCurve(L) : xpCurve(30) + 600 * (L - 30));
export const VET_FROM = 30; // each level past this adds 1% to all shop pay
export const isMilestone = (L) => L > VET_FROM && L % 10 === 0; // 40, 50 ... 100: a bigger level-up reward

export const CLASSES = [
  { c: 'D', max: 250, col: '#7a8191' }, { c: 'C', max: 400, col: '#3fae49' }, { c: 'B', max: 550, col: '#2d6cdf' },
  { c: 'A', max: 700, col: '#8b5cf6' }, { c: 'S', max: 900, col: '#ff5a36' }, { c: 'X', max: 1e9, col: '#1f2633' },
];

/* ---------------- Redline 100: ranked street racers (working name for Jordan's "blacklist") */
export const BL_NAME = 'Redline 100';
// ai = [reaction min, reaction max, chance of a green shift, chance of an Elite shift]
const A1 = [0.15, 0.21, 0.8, 0.15], A2 = [0.145, 0.2, 0.83, 0.17], AB = [0.14, 0.19, 0.86, 0.2];
export const BL_TIER1 = [
  { rank: 100, type: 'street', name: 'Mags Okafor',    car: 'cabbie',  eng: 3, tires: 3, gear: 3, nitro: 1, ai: A1, cash: 900,  bm: 'feather',    paint: '#2d3a8c', line: 'Nice car. Shame about the driver.' },
  { rank: 99, type: 'offroad',  name: 'Tully Vance',    car: 'vanilla', eng: 3, tires: 3, gear: 3, nitro: 1, ai: A1, cash: 1000, bm: 'stickies',   paint: '#1b1d22', line: 'My van has done this before.' },
  { rank: 98, type: 'offroad',  name: 'Rook Delgado',   car: 'burrito', eng: 3, tires: 3, gear: 3, nitro: 1, ai: A1, cash: 1100, bm: 'shortshift', paint: '#e84a3c', line: 'Smell that? That is victory. And tacos.' },
  { rank: 97, type: 'drift',  name: 'Penny Quill',    car: 'cabbie',  eng: 5, tires: 3, gear: 3, nitro: 1, ai: A1, cash: 1250, bm: 'ghost',      paint: '#ff5fa2', line: 'Meter is running, rookie.' },
  { rank: 96, type: 'offroad',  name: 'Bo Hatchet',     car: 'vanilla', eng: 5, tires: 3, gear: 3, nitro: 1, ai: A2, cash: 1400, bm: 'ram',        paint: '#9aa3ad', line: 'Six seats. All of them faster than you.' },
  { rank: 95, type: 'drift',  name: 'Juno Park',      car: 'zippa',   eng: 1, tires: 2, gear: 2, nitro: 1, ai: A2, cash: 1550, bm: 'staticbox',  paint: '#ffc21a', line: 'Blink and you lose.' },
  { rank: 94, type: 'street',  name: 'Cass Morrow',    car: 'zippa',   eng: 2, tires: 3, gear: 3, nitro: 1, ai: A2, cash: 1700, bm: 'ecu',        paint: '#1fd1b2', line: 'I tuned it myself. Twice.' },
  { rank: 93, type: 'offroad',  name: 'Gideon Lark',    car: 'burrito', eng: 5, tires: 3, gear: 3, nitro: 1, ai: A2, cash: 1900, bm: 'block',      paint: '#8b5cf6', line: 'Delivery in under fifteen seconds.' },
  { rank: 92, type: 'drift',  name: 'Wren Calloway',  car: 'zippa',   eng: 4, tires: 3, gear: 3, nitro: 1, ai: A2, cash: 2100, bm: 'twinshot',   paint: '#f5f5f5', line: 'One more name and you meet the boss.' },
  { rank: 91, type: 'offroad',  name: 'Sable Kincaid',  car: 'trailhound', eng: 4, tires: 3, gear: 3, nitro: 1, ai: AB, cash: 3000, bm: 'twinshot', paint: '#1b1d22', boss: true, line: 'You made it this far. Cute.' },
];
export const BL_UNLOCK = { level: 3, wins: 3 }; // what opens #100
// Tier 2: #90 to #81. Opens once #91 is beaten and you reach BL_UNLOCK2.level. Faster cars, sharper drivers, bigger cash.
const A3 = [0.135, 0.185, 0.88, 0.23], A4 = [0.13, 0.175, 0.9, 0.27], AB2 = [0.12, 0.165, 0.92, 0.32];
export const BL_TIER2 = [
  { rank: 90, type: 'street',  name: 'Dante Reyes',   car: 'vexo',        eng: 2, tires: 3, gear: 3, nitro: 1, ai: A3, cash: 3200, bm: 'ecu',        paint: '#e84a3c', line: 'The wing is not just for looks. Mostly.' },
  { rank: 89, type: 'offroad', name: 'Marta Kowal',   car: 'hank',        eng: 2, tires: 3, gear: 3, nitro: 1, ai: A3, cash: 3400, bm: 'stickies',   paint: '#3f9e6b', line: 'This truck has towed bigger things than you.' },
  { rank: 88, type: 'drift',   name: 'Kenji Ito',     car: 'vexo',        eng: 3, tires: 3, gear: 3, nitro: 1, ai: A3, cash: 3600, bm: 'staticbox',  paint: '#f5f5f5', line: 'Sideways is a direction.' },
  { rank: 87, type: 'street',  name: 'Rosa Vega',     car: 'interceptor', eng: 2, tires: 3, gear: 3, nitro: 1, ai: A3, cash: 3800, bm: 'turbo',      paint: '#1b1d22', line: 'I used to chase cars like yours. For work.' },
  { rank: 86, type: 'offroad', name: 'Hollis Grant',  car: 'monarch',     eng: 2, tires: 3, gear: 3, nitro: 1, ai: A4, cash: 4100, bm: 'ram',        paint: '#7a4b2a', line: 'Heated seats. Cold heart.' },
  { rank: 85, type: 'street',  name: 'Nia Brooks',    car: 'weewoo',      eng: 4, tires: 3, gear: 3, nitro: 1, ai: A4, cash: 4400, bm: 'feather',    paint: '#ffffff', line: 'Somebody call an ambulance. Not for me.' },
  { rank: 84, type: 'drift',   name: 'Luca Ferro',    car: 'vexo',        eng: 4, tires: 3, gear: 3, nitro: 1, ai: A4, cash: 4700, bm: 'ghost',      paint: '#8b5cf6', line: 'I only use the brakes to show off.' },
  { rank: 83, type: 'offroad', name: 'Earl Tibbs',    car: 'hank',        eng: 4, tires: 3, gear: 3, nitro: 1, ai: A4, cash: 5000, bm: 'block',      paint: '#b0372d', line: 'Mud is just slow road.' },
  { rank: 82, type: 'street',  name: 'Vera Sol',      car: 'interceptor', eng: 4, tires: 3, gear: 3, nitro: 1, ai: A4, cash: 5400, bm: 'shortshift', paint: '#2d3a8c', line: 'Last stop before the Duchess.' },
  { rank: 81, type: 'street',  name: 'The Duchess',   car: 'falcata',     eng: 0, tires: 3, gear: 3, nitro: 1, ai: AB2, cash: 8000, bm: 'stage3',    paint: '#e8e8e8', boss: true, line: 'Tier two ends here, darling.' },
];
export const BL_UNLOCK2 = { level: 9 }; // what opens #90 (after #91 is beaten)
const A5 = [0.125, 0.172, 0.91, 0.3], A6 = [0.12, 0.165, 0.92, 0.33], AB3 = [0.115, 0.158, 0.935, 0.37];
export const BL_TIER3 = [
  { rank: 80, type: 'street',  name: 'Juno Park',     car: 'falcata',     eng: 3, tires: 3, gear: 3, nitro: 1, ai: A5, cash: 6000,  bm: 'turbo',      paint: '#ff8a2b', line: 'Welcome to the deep end.' },
  { rank: 79, type: 'offroad', name: 'Big Walt',      car: 'pumper',      eng: 5, tires: 3, gear: 3, nitro: 1, ai: A5, cash: 6400,  bm: 'block',      paint: '#c0392b', line: 'I put out fires. I start them too.' },
  { rank: 78, type: 'drift',   name: 'Saki Mori',     car: 'falcata',     eng: 4, tires: 3, gear: 3, nitro: 1, ai: A5, cash: 6800,  bm: 'ghost',      paint: '#1fd1b2', line: 'You shift like you are asking permission.' },
  { rank: 77, type: 'street',  name: 'Ray Calloway',  car: 'interceptor-x', eng: 5, tires: 3, gear: 3, nitro: 1, ai: A5, cash: 7200,  bm: 'stage3',     paint: '#f5f5f5', line: 'Retired cop. Not retired from chasing.' },
  { rank: 76, type: 'offroad', name: 'Dolores Fenn',  car: 'monarch',     eng: 5, tires: 3, gear: 3, nitro: 1, ai: A6, cash: 7700,  bm: 'blower',     paint: '#2d3a8c', line: 'Leather seats and a dirt habit.' },
  { rank: 75, type: 'drift',   name: 'Theo Laine',    car: 'falcata',     eng: 5, tires: 3, gear: 3, nitro: 1, ai: A6, cash: 8200,  bm: 'staticbox',  paint: '#ff5fa2', line: 'I can drift a straight line.' },
  { rank: 74, type: 'street',  name: 'Ivy Marsh',     car: 'falcata',     eng: 5, tires: 3, gear: 3, nitro: 1, ai: A6, cash: 8700,  bm: 'block',      paint: '#3fae49', line: 'Quiet car. Loud finish.' },
  { rank: 73, type: 'offroad', name: 'Gus Harlan',    car: 'pumper-inferno', eng: 4, tires: 3, gear: 3, nitro: 1, ai: A6, cash: 9200,  bm: 'turbo',      paint: '#7a4b2a', line: 'Built this truck from three other trucks.' },
  { rank: 72, type: 'street',  name: 'Cass Moreau',   car: 'falcata',     eng: 5, tires: 3, gear: 3, nitro: 1, ai: A6, cash: 9800,  bm: 'blower',     paint: '#1b1d22', line: 'Silas does not race just anyone.' },
  { rank: 71, type: 'street',  name: 'Silas Crane',   car: 'vector',      eng: 4, tires: 3, gear: 3, nitro: 1, ai: AB3, cash: 15000, bm: 'hyper',      paint: '#8b5cf6', boss: true, line: 'Tier three is mine. It has been for years.' },
];
export const BL_UNLOCK3 = { level: 13 }; // what opens #80 (after #81 is beaten)
const A7 = [0.115, 0.156, 0.93, 0.36], A8 = [0.11, 0.15, 0.94, 0.39], AB4 = [0.105, 0.145, 0.95, 0.42];
export const BL_TIER4 = [
  { rank: 70, type: 'street',  name: 'Nadia Voss',    car: 'thunder',     eng: 5, tires: 3, gear: 3, nitro: 1, ai: A7, cash: 11000, bm: 'stage3',     paint: '#2b2f3a', line: 'Tier four. Nobody here is lost.' },
  { rank: 69, type: 'offroad', name: 'Bo Tran',       car: 'titan',       eng: 4, tires: 3, gear: 3, nitro: 1, ai: A7, cash: 11600, bm: 'blower',     paint: '#ff8a2b', line: 'I go over things. Including you.' },
  { rank: 68, type: 'drift',   name: 'Kenji Ito',     car: 'vector',      eng: 4, tires: 3, gear: 3, nitro: 1, ai: A7, cash: 12200, bm: 'ghost',      paint: '#5b8def', line: 'Smoke is just a way of saying hello.' },
  { rank: 67, type: 'street',  name: 'Marlo Pike',    car: 'thunder',     eng: 5, tires: 3, gear: 3, nitro: 1, ai: A7, cash: 12800, bm: 'turbo',      paint: '#c0392b', line: 'Two doors, zero manners.' },
  { rank: 66, type: 'offroad', name: 'Wren Ashby',    car: 'titan',       eng: 4, tires: 3, gear: 3, nitro: 1, ai: A8, cash: 13500, bm: 'blower',      paint: '#3fae49', line: 'Mud is a feeling.' },
  { rank: 65, type: 'drift',   name: 'Lucia Ortiz',   car: 'vector',      eng: 5, tires: 3, gear: 3, nitro: 1, ai: A8, cash: 14200, bm: 'staticbox',  paint: '#ff5fa2', line: 'Sideways is the fast way.' },
  { rank: 64, type: 'street',  name: 'Dmitri Vale',   car: 'apex',        eng: 3, tires: 3, gear: 3, nitro: 1, ai: A8, cash: 15000, bm: 'block',      paint: '#e8e8e8', line: 'I bought this car to beat people like you.' },
  { rank: 63, type: 'offroad', name: 'Hazel Quinn',   car: 'titan',       eng: 5, tires: 3, gear: 3, nitro: 1, ai: A8, cash: 15800, bm: 'stage3',     paint: '#7a4b2a', line: 'Grandpa built the frame. I built the rest.' },
  { rank: 62, type: 'street',  name: 'Rook',          car: 'apex',        eng: 4, tires: 3, gear: 3, nitro: 1, ai: A8, cash: 16800, bm: 'hyper',      paint: '#1b1d22', line: 'Vivian sent me. That is all you need to know.' },
  { rank: 61, type: 'street',  name: 'Vivian Steele', car: 'apex',        eng: 4, tires: 3, gear: 3, nitro: 1, ai: AB4, cash: 24000, bm: 'quad',      paint: '#d8312a', boss: true, line: 'Everyone above me is a rumor.' },
];
export const BL_UNLOCK4 = { level: 20 }; // what opens #70 (after #71 is beaten)
// Tier 5: #60 to #51. Opens once #61 is beaten and you reach BL_UNLOCK5.level. The boss drives a Zenith and drops the Ion Injector.
const A9 = [0.105, 0.143, 0.95, 0.43], A10 = [0.1, 0.138, 0.955, 0.46], AB5 = [0.095, 0.132, 0.965, 0.5];
export const BL_TIER5 = [
  { rank: 60, type: 'street',  name: 'Orla Fitch',    car: 'apex',        eng: 2, tires: 3, gear: 3, nitro: 1, ai: A9,  cash: 18000, bm: 'blower',     paint: '#3da0ff', line: 'Welcome to the part of the list nobody talks about.' },
  { rank: 59, type: 'offroad', name: 'Marcus Bell',   car: 'titan',       eng: 5, tires: 3, gear: 3, nitro: 1, ai: A9,  cash: 19000, bm: 'hyper',      paint: '#2b2f3a', line: 'I took the long way here. Through a quarry.' },
  { rank: 58, type: 'drift',   name: 'Yuki Arata',    car: 'vector',      eng: 5, tires: 3, gear: 3, nitro: 1, ai: A9,  cash: 20000, bm: 'ghost',      paint: '#ffffff', line: 'I learned to drive in a parking garage. Going down.' },
  { rank: 57, type: 'street',  name: 'Tomas Reed',    car: 'apex',        eng: 3, tires: 3, gear: 3, nitro: 1, ai: A9,  cash: 21000, bm: 'blower',      paint: '#ffcf3d', line: 'Yellow is the color of the car in front of you.' },
  { rank: 56, type: 'drift',   name: 'Petra Holm',    car: 'vector',      eng: 5, tires: 3, gear: 3, nitro: 1, ai: A10, cash: 22500, bm: 'hyper',       paint: '#4cc276', line: 'Four wheels, four turbos, no patience.' },
  { rank: 55, type: 'drift',   name: 'Desmond Kane',  car: 'vector',      eng: 5, tires: 3, gear: 3, nitro: 1, ai: A10, cash: 24000, bm: 'quad',  paint: '#ff5a3d', line: 'Every tire I own has a story. Short ones.' },
  { rank: 54, type: 'street',  name: 'Ana Sorensen',  car: 'apex',        eng: 3, tires: 3, gear: 3, nitro: 1, ai: A10, cash: 25500, bm: 'hyper',       paint: '#8b5cf6', line: 'I do not lose. I just finish second sometimes. Never.' },
  { rank: 53, type: 'offroad', name: 'Felix Grady',   car: 'titan',       eng: 5, tires: 3, gear: 3, nitro: 1, ai: A10, cash: 27000, bm: 'quad',       paint: '#c0392b', line: 'Roads are a suggestion.' },
  { rank: 52, type: 'street',  name: 'Nightjar',      car: 'apex',        eng: 4, tires: 3, gear: 3, nitro: 1, ai: A10, cash: 29000, bm: 'quad',       paint: '#1b1d22', line: 'Cyrus is waiting. He does not like waiting.' },
  { rank: 51, type: 'street',  name: 'Cyrus Vane',    car: 'zenith',      eng: 2, tires: 3, gear: 3, nitro: 1, ai: AB5, cash: 40000, bm: 'ion',        paint: '#ff5fa2', boss: true, line: 'Fifty names above me. None of them sleep easy.' },
];
export const BL_UNLOCK5 = { level: 26 }; // what opens #60 (after #61 is beaten)
// Tier 6: #50 to #41. Opens once #51 is beaten and you reach BL_UNLOCK6.level.
const A11 = [0.098, 0.135, 0.955, 0.48], A12 = [0.095, 0.132, 0.958, 0.5], AB6 = [0.092, 0.128, 0.962, 0.53];
export const BL_TIER6 = [
  { rank: 50, type: 'street', name: 'Rosco Banks', car: 'hellfire', eng: 5, tires: 3, gear: 3, nitro: 1, ai: A11, cash: 30000, bm: 'ion', paint: '#c0392b', line: 'Halfway up the list. Halfway is where people quit.' },
  { rank: 49, type: 'offroad', name: 'Della Price', car: 'predator', eng: 5, tires: 3, gear: 3, nitro: 1, ai: A11, cash: 34000, bm: 'ion', paint: '#3f9e6b', line: 'Six wheels. You only brought four.' },
  { rank: 48, type: 'drift', name: 'Ren Takeda', car: 'machdrift', eng: 5, tires: 3, gear: 3, nitro: 1, ai: A11, cash: 37500, bm: 'ion', paint: '#f5f5f5', line: 'I drift through the toll booth. Every day.' },
  { rank: 47, type: 'street', name: 'Hank Pruitt', car: 'goliath', eng: 4, tires: 3, gear: 3, nitro: 1, ai: A11, cash: 41000, bm: 'ion', paint: '#ffcf3d', line: 'Twelve cylinders and a bad attitude.' },
  { rank: 46, type: 'offroad', name: 'Mara Quint', car: 'summit', eng: 5, tires: 3, gear: 3, nitro: 1, ai: A12, cash: 45000, bm: 'ion', paint: '#2d3a8c', line: 'I like my roads with rocks in them.' },
  { rank: 45, type: 'drift', name: 'Jett Avila', car: 'machdrift', eng: 5, tires: 3, gear: 3, nitro: 1, ai: A12, cash: 49000, bm: 'ion', paint: '#ff5fa2', line: 'Tires are cheap. Losing is not.' },
  { rank: 44, type: 'street', name: 'Owen Strake', car: 'zenith', eng: 3, tires: 3, gear: 3, nitro: 1, ai: A12, cash: 52500, bm: 'ion', paint: '#1fd1b2', line: 'I do my grocery runs at two hundred.' },
  { rank: 43, type: 'offroad', name: 'Bertha Mae', car: 'megamauler', eng: 4, tires: 3, gear: 3, nitro: 1, ai: A12, cash: 56000, bm: 'ion', paint: '#8b5cf6', line: 'This truck has a name. It is also Bertha.' },
  { rank: 42, type: 'street', name: 'Silk', car: 'zenith', eng: 4, tires: 3, gear: 3, nitro: 1, ai: A12, cash: 60000, bm: 'ion', paint: '#1b1d22', line: 'The Lady sees everything from up here.' },
  { rank: 41, type: 'street', name: 'Lady Lumen', car: 'zenith', eng: 4, tires: 3, gear: 3, nitro: 1, ai: AB6, cash: 80000, bm: 'plasma', paint: '#ffe066', boss: true, line: 'Tier six glows for me. Try not to blink.' },
];
export const BL_UNLOCK6 = { level: 32 }; // what opens #50 (after #51 is beaten)
// Tier 7: #40 to #31. Opens once #41 is beaten and you reach BL_UNLOCK7.level.
const A13 = [0.094, 0.13, 0.958, 0.51], A14 = [0.091, 0.127, 0.96, 0.53], AB7 = [0.088, 0.123, 0.965, 0.56];
export const BL_TIER7 = [
  { rank: 40, type: 'offroad', name: 'Dusty Rhodes', car: 'megamauler', eng: 4, tires: 3, gear: 3, nitro: 1, ai: A13, cash: 45000, bm: 'ion', paint: '#b0372d', line: 'I have not seen pavement in a week.' },
  { rank: 39, type: 'street', name: 'Celine Marsh', car: 'goliath', eng: 5, tires: 3, gear: 3, nitro: 1, ai: A13, cash: 49500, bm: 'ion', paint: '#e8e8e8', line: 'My car is older than you and faster too.' },
  { rank: 38, type: 'drift', name: 'Akira Sato', car: 'machdrift', eng: 5, tires: 3, gear: 3, nitro: 1, ai: A13, cash: 54000, bm: 'plasma', paint: '#5b8def', line: 'Grip is for people who like to be bored.' },
  { rank: 37, type: 'street', name: 'Victor Cole', car: 'zenith', eng: 4, tires: 3, gear: 3, nitro: 1, ai: A13, cash: 58000, bm: 'ion', paint: '#3fae49', line: 'I race for fun. The money is just extra.' },
  { rank: 36, type: 'offroad', name: 'Jo Kettle', car: 'summit', eng: 5, tires: 3, gear: 3, nitro: 1, ai: A14, cash: 62500, bm: 'plasma', paint: '#7a4b2a', line: 'Mountain born. Mud raised.' },
  { rank: 35, type: 'drift', name: 'Mina Yoon', car: 'machdrift', eng: 5, tires: 3, gear: 3, nitro: 1, ai: A14, cash: 67000, bm: 'plasma', paint: '#ff8a2b', line: 'I can parallel park sideways at speed.' },
  { rank: 34, type: 'street', name: 'Duke Harlow', car: 'hellfire', eng: 5, tires: 3, gear: 3, nitro: 1, ai: A14, cash: 71000, bm: 'plasma', paint: '#d8312a', line: 'They call it Hellfire for a reason.' },
  { rank: 33, type: 'offroad', name: 'Trapper Jones', car: 'predator', eng: 5, tires: 3, gear: 3, nitro: 1, ai: A14, cash: 75500, bm: 'plasma', paint: '#2b2f3a', line: 'I hunt for sport. Cars count.' },
  { rank: 32, type: 'street', name: 'Echo', car: 'zenith', eng: 4, tires: 3, gear: 3, nitro: 1, ai: A14, cash: 80000, bm: 'plasma', paint: '#ffffff', line: 'You will hear about the Baron soon. Everyone does.' },
  { rank: 31, type: 'street', name: 'Baron Ashgrove', car: 'goliath', eng: 5, tires: 3, gear: 3, nitro: 1, ai: AB7, cash: 120000, bm: 'warp', paint: '#2d2a4a', boss: true, line: 'Old money, older engine, nobody passes me.' },
];
export const BL_UNLOCK7 = { level: 40 }; // what opens #40 (after #41 is beaten)
// Tier 8: #30 to #21. Opens once #31 is beaten and you reach BL_UNLOCK8.level.
const A15 = [0.09, 0.126, 0.96, 0.54], A16 = [0.088, 0.123, 0.962, 0.56], AB8 = [0.085, 0.119, 0.967, 0.59];
export const BL_TIER8 = [
  { rank: 30, type: 'street', name: 'Nico Brandt', car: 'zenith', eng: 4, tires: 3, gear: 3, nitro: 1, ai: A15, cash: 70000, bm: 'plasma', paint: '#ff5a3d', line: 'Thirty names left. I am not the easy one.' },
  { rank: 29, type: 'offroad', name: 'Ruth Gable', car: 'megamauler', eng: 5, tires: 3, gear: 3, nitro: 1, ai: A15, cash: 76000, bm: 'plasma', paint: '#4cc276', line: 'I tow monster trucks home after they lose.' },
  { rank: 28, type: 'drift', name: 'Haru Kimura', car: 'machdrift', eng: 5, tires: 3, gear: 3, nitro: 1, ai: A15, cash: 82500, bm: 'warp', paint: '#c27dff', line: 'Smoke screen. You will not see me again.' },
  { rank: 27, type: 'street', name: 'Rex Malloy', car: 'goliath', eng: 5, tires: 3, gear: 3, nitro: 1, ai: A15, cash: 89000, bm: 'plasma', paint: '#1b1d22', line: 'I only stop for gas. Rarely.' },
  { rank: 26, type: 'offroad', name: 'Shay Rivers', car: 'summit', eng: 5, tires: 3, gear: 3, nitro: 1, ai: A16, cash: 95000, bm: 'warp', paint: '#3d6fb8', line: 'Rivers, rocks, roads. All the same to me.' },
  { rank: 25, type: 'drift', name: 'Tomo Ishida', car: 'machdrift', eng: 5, tires: 3, gear: 3, nitro: 1, ai: A16, cash: 101000, bm: 'warp', paint: '#ffc21a', line: 'I sign my name in tire marks.' },
  { rank: 24, type: 'street', name: 'Cleo Vance', car: 'zenith', eng: 5, tires: 3, gear: 3, nitro: 1, ai: A16, cash: 107500, bm: 'plasma', paint: '#e84a3c', line: 'My other car is also a Zenith.' },
  { rank: 23, type: 'offroad', name: 'Big Moose', car: 'predator', eng: 5, tires: 3, gear: 3, nitro: 1, ai: A16, cash: 114000, bm: 'warp', paint: '#9aa3ad', line: 'Moose do not brake for you.' },
  { rank: 22, type: 'street', name: 'Spectre', car: 'zenith', eng: 5, tires: 3, gear: 3, nitro: 1, ai: A16, cash: 120000, bm: 'warp', paint: '#2c2f36', line: 'Ghost is close. Closer than you think.' },
  { rank: 21, type: 'drift', name: 'Kai \'Ghost\' Hale', car: 'machdrift', eng: 5, tires: 3, gear: 3, nitro: 1, ai: AB8, cash: 180000, bm: 'fusion', paint: '#e6f2ff', boss: true, line: 'Nobody sees me cross the line. They just see me past it.' },
];
export const BL_UNLOCK8 = { level: 50 }; // what opens #30 (after #31 is beaten)
// Tier 9: #20 to #11. Opens once #21 is beaten and you reach BL_UNLOCK9.level.
const A17 = [0.087, 0.122, 0.962, 0.57], A18 = [0.085, 0.119, 0.964, 0.59], AB9 = [0.082, 0.115, 0.97, 0.62];
export const BL_TIER9 = [
  { rank: 20, type: 'street', name: 'Marco Santi', car: 'zenith', eng: 5, tires: 3, gear: 3, nitro: 1, ai: A17, cash: 100000, bm: 'warp', paint: '#ff5fa2', line: 'Top twenty. The air is thinner up here.' },
  { rank: 19, type: 'offroad', name: 'Wanda Steel', car: 'megamauler', eng: 5, tires: 3, gear: 3, nitro: 1, ai: A17, cash: 109000, bm: 'warp', paint: '#c0392b', line: 'I flatten hills for fun.' },
  { rank: 18, type: 'drift', name: 'Yuna Hoshi', car: 'machdrift', eng: 5, tires: 3, gear: 3, nitro: 1, ai: A17, cash: 117500, bm: 'fusion', paint: '#1fd1b2', line: 'I drift in my sleep. My car does too.' },
  { rank: 17, type: 'street', name: 'Grant Fox', car: 'goliath', eng: 5, tires: 3, gear: 3, nitro: 1, ai: A17, cash: 126000, bm: 'warp', paint: '#ffcf3d', line: 'Fox by name, fast by nature.' },
  { rank: 16, type: 'offroad', name: 'Rocky Vale', car: 'summit', eng: 5, tires: 3, gear: 3, nitro: 1, ai: A18, cash: 135000, bm: 'fusion', paint: '#2d3a8c', line: 'The mountain lost to me. You will too.' },
  { rank: 15, type: 'street', name: 'Ivy Kane', car: 'zenith', eng: 5, tires: 3, gear: 3, nitro: 1, ai: A18, cash: 144000, bm: 'fusion', paint: '#8b5cf6', line: 'I have never seen anyone in my mirror.' },
  { rank: 14, type: 'drift', name: 'Sora Mint', car: 'machdrift', eng: 5, tires: 3, gear: 3, nitro: 1, ai: A18, cash: 152500, bm: 'fusion', paint: '#4cc276', line: 'Fresh tires every race. Old trophies everywhere.' },
  { rank: 13, type: 'offroad', name: 'Tank', car: 'predator', eng: 5, tires: 3, gear: 3, nitro: 1, ai: A18, cash: 161000, bm: 'fusion', paint: '#3f4a2e', line: 'My name says it all.' },
  { rank: 12, type: 'street', name: 'Viper Lane', car: 'zenith', eng: 5, tires: 3, gear: 3, nitro: 1, ai: A18, cash: 170000, bm: 'fusion', paint: '#3fae49', line: 'The Queen does not race just anyone.' },
  { rank: 11, type: 'street', name: 'Queen Vexa', car: 'zenith', eng: 5, tires: 3, gear: 3, nitro: 1, ai: AB9, cash: 260000, bm: 'nova', paint: '#b03aff', boss: true, line: 'Bow, or eat my dust. Most do both.' },
];
export const BL_UNLOCK9 = { level: 62 }; // what opens #20 (after #21 is beaten)
// Tier 10: #10 to #1. Opens once #11 is beaten and you reach BL_UNLOCK10.level.
const A19 = [0.084, 0.118, 0.964, 0.6], A20 = [0.082, 0.115, 0.966, 0.62], AB10 = [0.078, 0.11, 0.972, 0.66];
export const BL_TIER10 = [
  { rank: 10, type: 'street', name: 'Dax Ward', car: 'zenith', eng: 5, tires: 3, gear: 3, nitro: 1, ai: A19, cash: 140000, bm: 'fusion', paint: '#ff8a2b', line: 'Top ten. Everybody here has been on a poster.' },
  { rank: 9, type: 'offroad', name: 'Mama Grizzly', car: 'megamauler', eng: 5, tires: 3, gear: 3, nitro: 1, ai: A19, cash: 152500, bm: 'nova', paint: '#7a4b2a', line: 'I protect my spot. Fiercely.' },
  { rank: 8, type: 'drift', name: 'Koji Raiden', car: 'machdrift', eng: 5, tires: 3, gear: 3, nitro: 1, ai: A19, cash: 165000, bm: 'nova', paint: '#ffe066', line: 'Lightning drifts. So do I.' },
  { rank: 7, type: 'street', name: 'Stella Nova', car: 'goliath', eng: 5, tires: 3, gear: 3, nitro: 1, ai: A19, cash: 177500, bm: 'nova', paint: '#e8e8e8', line: 'I named the part after myself.' },
  { rank: 6, type: 'offroad', name: 'Atlas', car: 'summit', eng: 5, tires: 3, gear: 3, nitro: 1, ai: A20, cash: 190000, bm: 'nova', paint: '#5b8def', line: 'I carry the whole list on my back.' },
  { rank: 5, type: 'drift', name: 'Lux Amari', car: 'machdrift', eng: 5, tires: 3, gear: 3, nitro: 1, ai: A20, cash: 202500, bm: 'nova', paint: '#ff3df2', line: 'Five is a pretty number. I am keeping it.' },
  { rank: 4, type: 'street', name: 'Hunter Black', car: 'zenith', eng: 5, tires: 3, gear: 3, nitro: 1, ai: A20, cash: 215000, bm: 'nova', paint: '#1b1d22', line: 'Three people above me. Not for long.' },
  { rank: 3, type: 'offroad', name: 'Thunder Ma', car: 'predator', eng: 5, tires: 3, gear: 3, nitro: 1, ai: A20, cash: 227500, bm: 'nova', paint: '#c0392b', line: 'You will hear me before you see me. Then you will see my back.' },
  { rank: 2, type: 'street', name: 'Ace Valentine', car: 'zenith', eng: 5, tires: 3, gear: 3, nitro: 1, ai: A20, cash: 240000, bm: 'nova', paint: '#d8312a', line: 'Only one name left. It is the one on the list.' },
  { rank: 1, type: 'street', name: 'Max Redline', car: 'zenith', eng: 5, tires: 3, gear: 3, nitro: 1, ai: AB10, cash: 500000, bm: 'crown', paint: '#ff1f3d', boss: true, line: 'You want the top spot? It is my name on the list.' },
];
export const BL_UNLOCK10 = { level: 75 }; // what opens #10 (after #11 is beaten)
// Black market parts: only from Redline 100 card flips. One fitted per car.
/* Redline trash talk (Dec 12, Jordan: "Ha! You think you can beat me?" ... "Aw, I never thought I'd lose.")
   rank: [voice f/m, pitch, rate, line when you win, line when they beat you, optional taunt in place of their card line] */
export const BL_TALK = {
  50: ['m', 0.8, 1.0, 'Halfway, and you kept going. Respect.', 'Told you. People quit at halfway.'],
  49: ['f', 1.0, 1.05, 'Four wheels beat six? Wild.', 'Six wheels, one winner.'],
  48: ['m', 1.1, 1.15, 'I paid the toll and still lost.', 'Toll booth, finish line. Same move.'],
  47: ['m', 0.65, 0.9, 'Twelve cylinders, zero wins today.', 'Bad attitude, good result.'],
  46: ['f', 1.05, 1.0, 'No rocks on that road. Not fair.', 'Should have brought rocks.'],
  45: ['m', 1.15, 1.2, 'Okay, losing is expensive.', 'Cheap tires, cheap win.'],
  44: ['m', 0.95, 1.05, 'Groceries can wait. I need a rematch.', 'Two hundred, every time.'],
  43: ['f', 0.75, 0.9, 'Bertha is not mad. Bertha is sad.', 'Bertha says hi. And bye.'],
  42: ['f', 1.2, 1.1, 'The Lady will hear about this.', 'The Lady sees you losing.'],
  41: ['f', 1.1, 0.95, 'You out-shined me. Nobody does that.', 'Too bright for you?'],
  40: ['m', 0.7, 0.95, 'Pavement? Never heard of her.', 'Eat my dust. Literally.'],
  39: ['f', 0.95, 1.0, 'Fine. Old and slower, then.', 'Old school still wins.'],
  38: ['m', 1.1, 1.15, 'Okay, grip has its moments.', 'Bored yet?'],
  37: ['m', 0.9, 1.0, 'That was fun. For you.', 'The money is extra. So is the win.'],
  36: ['f', 1.0, 1.05, 'Mud raised, beat fair.', 'Back to the mountain with you.'],
  35: ['f', 1.25, 1.2, 'I will park this one straight.', 'Parked it. Sideways.'],
  34: ['m', 0.7, 0.9, 'Hellfire, cooled down.', 'Too hot for you.'],
  33: ['m', 0.75, 0.95, 'The hunter got hunted.', 'Bagged another one.'],
  32: ['f', 1.15, 1.05, 'Go on. The Baron is waiting.', 'Echo, echo. You lost, lost.'],
  31: ['m', 0.6, 0.85, 'Impossible. Someone passed me.', 'Nobody passes the Baron.'],
  30: ['m', 0.95, 1.05, 'Not the easy one, and you beat me anyway.', 'Told you. Not easy.'],
  29: ['f', 0.85, 0.95, 'Who is towing who now?', 'Hop on, I will tow you.'],
  28: ['m', 1.1, 1.1, 'You saw through the smoke.', 'Poof. Gone.'],
  27: ['m', 0.7, 0.95, 'I should have stopped for gas.', 'Did not even need to stop.'],
  26: ['f', 1.05, 1.0, 'Rivers run. I lost.', 'Rocks, roads, you. All behind me.'],
  25: ['m', 1.15, 1.15, 'You signed yours bigger.', 'Autograph, anyone?'],
  24: ['f', 1.1, 1.05, 'Maybe I need a third Zenith.', 'Two Zeniths, one winner.'],
  23: ['m', 0.6, 0.85, 'The moose has been passed.', 'Moose wins. Always.'],
  22: ['f', 0.9, 0.95, 'Ghost is up next. Good luck.', 'Boo.'],
  21: ['m', 1.0, 0.95, 'You saw me. Nobody sees me.', 'Did you see that? Neither did you.'],
  20: ['m', 0.9, 1.05, 'Thin air, thick loss.', 'Breathe it in. That is victory.'],
  19: ['f', 0.8, 0.95, 'A hill would have been easier.', 'Flat. Like your run.'],
  18: ['f', 1.25, 1.1, 'Wake me up when it is over. Oh, it is.', 'Sweet dreams.'],
  17: ['m', 0.9, 1.05, 'Outfoxed. By you.', 'Too quick, too foxy.'],
  16: ['m', 0.75, 0.9, 'Two losses now. The mountain and me.', 'Another one for the mountain.'],
  15: ['f', 1.05, 1.0, 'I saw someone in my mirror. You.', 'Empty mirror, as usual.'],
  14: ['f', 1.2, 1.15, 'My trophies feel lighter.', 'Another for the shelf.'],
  13: ['m', 0.55, 0.85, 'Tank out of gas.', 'Tank rolls over everything.'],
  12: ['f', 1.1, 1.0, 'The Queen will see you now.', 'Not today, peasant.'],
  11: ['f', 1.0, 0.9, 'I bow to no one. Except you, today.', 'Bow. Then eat dust.'],
  10: ['m', 0.95, 1.05, 'Get your poster ready.', 'You are not poster material yet.'],
  9: ['f', 0.8, 0.95, 'Grrr. Fine. You earned it.', 'Mama always wins.'],
  8: ['m', 1.1, 1.15, 'Lightning got struck.', 'Crack! Gone.'],
  7: ['f', 1.15, 1.05, 'My part did not save me.', 'Named it, won it.'],
  6: ['m', 0.6, 0.85, 'Okay. You carry the list now.', 'Heavy list. Light work.'],
  5: ['f', 1.2, 1.1, 'Take five. It is yours.', 'Five stays mine.'],
  4: ['m', 0.8, 0.95, 'Three above me. Now four.', 'Not for long. For you.'],
  3: ['f', 0.85, 0.95, 'You heard me, then you passed me.', 'Heard me? Saw my back?'],
  2: ['m', 0.95, 1.0, 'One name left. Go get it.', 'The list stays mine.'],
  1: ['m', 0.7, 0.85, 'Fine. The list has a new name now.', 'The name on the list stays the same.'],
  100: ['f', 1.1, 1.05, 'Okay, okay. Maybe it was the car.', 'Told you. Shame about the driver.'],
  99: ['m', 0.8, 0.95, 'My van has never done that before.', 'The van wins again. It always does.'],
  98: ['m', 1.0, 1.1, 'Lost to you? I need a taco.', 'Victory tastes like salsa, rookie.'],
  97: ['f', 1.25, 1.1, 'Fine. That ride is on me.', 'Meter says you owe me. Pay up.'],
  96: ['m', 0.7, 0.9, 'All six seats felt that one.', 'Room for one more loser in the back.'],
  95: ['f', 1.35, 1.25, 'I blinked. That is on me.', 'You blinked. Told you.'],
  94: ['f', 1.15, 1.05, 'Guess I tune it a third time.', 'Tuned it twice. Beat you once.'],
  93: ['m', 0.9, 1.05, 'Package lost. Sender too.', 'Delivered. Sign right here, loser.'],
  92: ['f', 1.2, 1.0, 'The boss is going to love you.', 'Nobody gets past me. Nobody.'],
  91: ['f', 0.95, 0.95, 'Not cute anymore. Just fast.', 'Cute try. Really.'],
  90: ['m', 0.95, 1.1, 'So the wing was just for looks.', 'See? The wing works.'],
  89: ['f', 0.85, 0.95, 'I will tow myself home now.', 'Want me to tow you back to the start?'],
  88: ['m', 1.05, 1.15, 'I went sideways. You went forward.', 'Straight is boring. Like your run.'],
  87: ['f', 1.0, 1.0, 'Off duty. That is my story.', 'You have the right to remain slow.'],
  86: ['m', 0.6, 0.92, 'Aw. I never thought I would lose.', 'Ha! Told you. Nobody beats Hollis.', 'Ha! You think you can beat me?'],
  85: ['f', 1.2, 1.1, 'Okay, now somebody call one for me.', 'Siren on, you are done.'],
  84: ['m', 0.9, 1.05, 'I should have used the brakes for real.', 'Did you see me show off? Of course you did.'],
  83: ['m', 0.65, 0.85, 'Mud everywhere and I still lost.', 'Slow road, slow you.'],
  82: ['f', 1.05, 1.0, 'Go on then. The Duchess is waiting.', 'End of the line, sweetheart.'],
  81: ['f', 0.9, 0.88, 'How very rude of you, darling.', 'Tier two still ends here, darling.'],
  80: ['f', 1.3, 1.2, 'The deep end, and you can swim.', 'Glug glug. That is you sinking.'],
  79: ['m', 0.6, 0.9, 'Somebody hose me down. I am fried.', 'Hot track. Cold loser.'],
  78: ['f', 1.15, 1.1, 'You did not ask. You took it.', 'Next time ask nicer. Still a no.'],
  77: ['m', 0.75, 0.95, 'Caught. First time in years.', 'Pull over. You are done.'],
  76: ['f', 1.0, 0.95, 'Dirt in my seats and a loss. Lovely.', 'Leather and mud. And a win.'],
  75: ['m', 1.0, 1.15, 'I drifted. You drove. Fair.', 'Straight line, smoke everywhere, win.'],
  74: ['f', 1.25, 0.95, 'Quiet car. Quiet ride home.', 'Shh. Hear that? That is me winning.'],
  73: ['m', 0.65, 0.9, 'Three trucks and none of them fast enough.', 'Four trucks, if you count yours. Ha!'],
  72: ['f', 1.1, 1.05, 'Fine. Silas will see you.', 'Silas would not even look at you.'],
  71: ['m', 0.7, 0.9, 'Years at the top. Gone in seconds.', 'Still mine. Go home.'],
  70: ['f', 0.95, 1.0, 'Now somebody here is lost. Me.', 'Lost already? Tier four eats people.'],
  69: ['m', 0.75, 0.95, 'You went over me. Rude.', 'Flattened. Like I said.'],
  68: ['m', 1.05, 1.15, 'Goodbye is just smoke too.', 'Hello again. From the front.'],
  67: ['m', 0.85, 1.1, 'Two doors and one bruised ego.', 'Manners? Never needed them.'],
  66: ['f', 1.15, 1.0, 'Mud is a feeling. This one hurts.', 'Feel that? That is losing.'],
  65: ['f', 1.2, 1.1, 'The straight way was faster. Huh.', 'Sideways and still ahead of you.'],
  64: ['m', 0.8, 0.95, 'I want a refund on this car.', 'Worth every penny. Ha!'],
  63: ['f', 1.1, 1.0, 'Grandpa is going to hear about this.', 'Grandpa would be proud. Of me.'],
  62: ['m', 0.75, 0.9, 'Vivian will not like this.', 'Vivian sends her regards.'],
  61: ['f', 0.95, 0.92, 'So you are the rumor now.', 'Rumors cannot beat me either.'],
  60: ['f', 1.05, 0.95, 'Nobody talks about this part. Good.', 'And now you know why nobody talks.'],
  59: ['m', 0.7, 0.9, 'Should have taken the quarry again.', 'Long way, short work.'],
  58: ['m', 1.1, 1.15, 'Going down. Like me.', 'Ground floor, everybody out. You first.'],
  57: ['m', 0.95, 1.05, 'Yellow is the color of second place.', 'All you saw was yellow. Ha!'],
  56: ['f', 1.15, 1.2, 'Four turbos and still not enough.', 'Patience is for losers. Like you.'],
  55: ['m', 0.8, 1.0, 'Write that story down. It is short.', 'Another short story. Starring you.'],
  54: ['f', 1.05, 1.0, 'Second place. Never. Until today.', 'Told you. I do not lose.'],
  53: ['m', 0.65, 0.9, 'I should have taken the road.', 'Off road, on top.'],
  52: ['m', 0.6, 0.85, 'Cyrus will wait a little longer.', 'Cyrus will not even hear your name.'],
  51: ['m', 0.55, 0.85, 'Fifty names. And now one of them is yours.', 'Sleep well. I always do.'],
};
export const BLACK_MARKET = {
  feather:    { name: 'Featherweight Hood', desc: '+5% power' },
  staticbox:  { name: 'Static Gearbox', desc: 'Elite band 50% wider' },
  stickies:   { name: 'Drag Radials', desc: 'Launch grip like two extra tire stages' },
  shortshift: { name: 'Short Throw Kit', desc: 'Green zone 150 rpm wider' },
  ghost:      { name: 'Ghost Clutch', desc: 'Every shift 0.03 s quicker' },
  ram:        { name: 'Ram Air Intake', desc: '+6% power' },
  ecu:        { name: 'Street ECU', desc: '+8% pull in 3rd gear and up' },
  block:      { name: 'Forged Block', desc: '+8% power' },
  twinshot:   { name: 'Twin-Shot Nitrous', desc: 'Two nitrous shots instead of one (needs nitrous fitted)' },
  turbo:      { name: 'Twin Turbo Kit', desc: '+10% power' },
  stage3:     { name: 'Stage 3 Cams', desc: '+12% power' },
  blower:     { name: 'Roots Blower', desc: '+14% power' },
  hyper:      { name: 'Hypercharger', desc: '+16% power' },
  quad:       { name: 'Quad Turbo Kit', desc: '+18% power' },
  ion:        { name: 'Ion Injector', desc: '+20% power' },
  plasma:     { name: 'Plasma Coil', desc: '+22% power' },
  warp:       { name: 'Warp Turbo', desc: '+24% power' },
  fusion:     { name: 'Fusion Core', desc: '+26% power' },
  nova:       { name: 'Nova Stack', desc: '+28% power' },
  crown:      { name: 'Redline Crown', desc: '+30% power. Only from #1.' },
};
// Card flip after a Redline win. Easy to change: how many cards you may flip, pink slip odds, guaranteed slip by this many wins against one racer.
export const CARD_RULES = { pick: 1, slipOdds: 1 / 3, pityWins: 3 };

/* ---------------- car tiers (by stock power) */
export const TIERS = [
  { t: 'F', max: 130, col: '#9aa3ad' }, { t: 'D', max: 200, col: '#7a8191' }, { t: 'C', max: 300, col: '#3fae49' },
  { t: 'B', max: 400, col: '#2d6cdf' }, { t: 'A', max: 550, col: '#8b5cf6' }, { t: 'S', max: 850, col: '#ff5a36' }, { t: 'S+', max: 1e9, col: '#ffcf3d' },
];

/* ---------------- prestige: move to a bigger shop */
export const SHOPS = [
  { name: 'Corner Garage',      startBays: 1, cost: 0,      l: 1,  pay: 1 },
  { name: 'Main Street Motors', startBays: 1, cost: 40000,  l: 7,  pay: 1.25 },
  { name: 'Highway Auto Works', startBays: 1, cost: 150000, l: 11, pay: 1.5 },
  { name: 'Speedway Row',       startBays: 1, cost: 400000, l: 15, pay: 1.8 },
];
export const PERKS = [
  { id: 'hands', name: 'Quick Hands', desc: 'Jobs finish 15% faster, for good' },
  { id: 'cash',  name: 'Big Tickets', desc: 'Jobs pay 15% more, for good' },
  { id: 'keep',  name: 'Car Collector', desc: 'Keep one extra car every time you move' },
  // Dec 14 (Jordan: "More prestige options when you prestige")
  { id: 'xp',    name: 'Fast Learner', desc: 'Earn 20% more XP, for good' },
  { id: 'start', name: 'Head Start', desc: 'Start every new shop with $25,000 more' },
  { id: 'crew',  name: 'Loyal Crew', desc: 'Your best worker follows you every time you move' },
  { id: 'race',  name: 'Racing Pedigree', desc: 'Races pay 25% more, for good' },
];

/* ---------------- custom orders: vague requests, build to match */
// want: paint = list of acceptable colors, finish/rims/spoiler/ride = acceptable ids. Each part scores if it matches.
export const ORDERS = [
  { who: 'Dale', model: 'truck', text: 'I like trucks that are plain and black. Nothing flashy.', want: { paint: ['#1b1d22'], finish: ['gloss', 'matte'], rims: ['stock', 'black'], spoiler: ['none'], ride: ['stock', 'lifted'] } },
  { who: 'Priya', model: 'sedan-sports', text: 'Something sporty and luxurious. Make heads turn at the country club.', want: { paint: ['#f5f5f5', '#1b1d22', '#2d3a8c', '#9aa3ad'], finish: ['metal', 'pearl'], rims: ['chrome', 'gold'], spoiler: ['lip', 'gt'], ride: ['lowered'] } },
  { who: 'Marco', model: 'hatchback-sports', text: 'Loud and angry. Red, a big wing, low to the ground.', want: { paint: ['#e84a3c'], finish: ['gloss', 'metal'], rims: ['black', 'candy'], spoiler: ['gt', 'big'], ride: ['lowered', 'slammed'] } },
  { who: 'Gwen', model: 'van', text: 'A happy van for the beach. Bright and fun, wheels up high.', want: { paint: ['#ffc21a', '#1fd1b2', '#ff8a2b', '#ff5fa2'], finish: ['gloss'], rims: ['stock', 'blue', 'candy'], spoiler: ['none'], ride: ['lifted'] } },
  { who: 'Theo', model: 'suv-luxury', text: 'Quiet money. Dark, smooth, expensive looking.', want: { paint: ['#1b1d22', '#2d3a8c', '#9aa3ad'], finish: ['pearl', 'metal', 'matte'], rims: ['chrome', 'black'], spoiler: ['none'], ride: ['stock', 'lowered'] } },
  { who: 'Ruby', model: 'sedan', text: 'Grandma car, but make it cool. Purple or pink, please.', want: { paint: ['#8b5cf6', '#ff5fa2'], finish: ['gloss', 'pearl'], rims: ['chrome', 'stock'], spoiler: ['none', 'lip'], ride: ['stock'] } },
  { who: 'Hank', model: 'suv', text: 'Off-road ready. Green or tan, tall, tough wheels.', want: { paint: ['#3fae49', '#7a4b2a', '#c9a227'], finish: ['matte', 'gloss'], rims: ['black', 'stock'], spoiler: ['none'], ride: ['lifted'] } },
  { who: 'Nia', model: 'sedan-sports', text: 'Make it look fast just sitting still. Blue, wing, shiny wheels.', want: { paint: ['#5b8def', '#2d3a8c'], finish: ['gloss', 'metal', 'pearl'], rims: ['chrome', 'blue'], spoiler: ['lip', 'gt', 'big'], ride: ['lowered', 'slammed'] } },

  { who: 'Benny', model: 'taxi', models: ['sedan'], text: 'Old-school yellow cab look. Checker vibes, nothing fancy.', want: { paint: ['#ffc21a', '#e8e15a'], finish: ['gloss'], rims: ['stock', 'white'], spoiler: ['none'], ride: ['stock'] } },
  { who: 'Marisol', model: 'evsedan', text: 'Clean and quiet, like it came from the future. White or silver, pearl if you can.', want: { paint: ['#f5f5f5', '#9aa3ad', '#e9dfc7'], finish: ['pearl', 'metal'], rims: ['white', 'chrome'], spoiler: ['none', 'lip'], ride: ['lowered', 'stock'] } },
  { who: 'Tito', model: 'streetbike', models: ['dirtbike'], text: 'Make my bike scream. Orange or lime, black wheels.', want: { paint: ['#ff4f00', '#ff8a2b', '#a6e22e'], finish: ['gloss', 'metal'], rims: ['black', 'neon'], spoiler: ['none'], ride: ['stock', 'lowered'] } },
  { who: 'Ozzie', model: 'truck', text: 'Farm truck that still looks sharp. Dark green or brown, tall, tough wheels.', want: { paint: ['#1f6b3a', '#7a4b2a', '#6b8e23'], finish: ['matte', 'gloss'], rims: ['black', 'stock', 'bronze'], spoiler: ['none'], ride: ['lifted'] } },
  { who: 'Lulu', model: 'microcar', text: 'Tiny and cute! Pastel pink or mint, white wheels.', want: { paint: ['#ffb3c7', '#1fd1b2', '#e8e15a'], finish: ['gloss', 'pearl'], rims: ['white', 'stock'], spoiler: ['none'], ride: ['stock'] } },
  { who: 'Dante', model: 'sedan', text: 'Sleeper build. Looks boring grey, but give it a little lip and drop it.', want: { paint: ['#9aa3ad', '#4a4f57'], finish: ['matte', 'gloss'], rims: ['black', 'stock'], spoiler: ['lip'], ride: ['lowered'] } },
  { who: 'Noor', model: 'suv-luxury', models: ['limo'], text: 'Wedding car for my sister. White, pearl, gold wheels. Classy.', want: { paint: ['#f5f5f5', '#e9dfc7'], finish: ['pearl'], rims: ['gold', 'chrome'], spoiler: ['none'], ride: ['stock'] } },
  { who: 'Gus', model: 'van', models: ['delivery'], text: 'My plumbing van. Navy or white, plain wheels, no wing. Just look professional.', want: { paint: ['#2d3a8c', '#f5f5f5', '#14213d'], finish: ['gloss'], rims: ['stock', 'black'], spoiler: ['none'], ride: ['stock'] } },
  { who: 'Kiki', model: 'hatchback-sports', text: 'Drift car! Any loud color, big wing, slammed to the ground.', want: { paint: ['#ff5fa2', '#a6e22e', '#5bc8f5', '#ff4f00'], finish: ['gloss', 'metal'], rims: ['candy', 'neon', 'white'], spoiler: ['big', 'gt'], ride: ['slammed'] } },
  { who: 'Walt', model: 'camper', text: 'Retirement road trip. Cream and brown, comfy, nothing loud.', want: { paint: ['#e9dfc7', '#7a4b2a'], finish: ['gloss'], rims: ['stock', 'bronze'], spoiler: ['none'], ride: ['stock', 'lifted'] } },
  { who: 'Rosa', model: 'sedan-sports', text: 'Midnight cruiser. Deep purple, chrome wheels, sitting low.', want: { paint: ['#4b1d6b', '#8b5cf6'], finish: ['pearl', 'metal'], rims: ['chrome'], spoiler: ['lip', 'none'], ride: ['lowered', 'slammed'] } },
  { who: 'Big Mike', model: 'suv', models: ['truck'], text: 'Make it look mean. Matte black everything and jack it up.', want: { paint: ['#1b1d22', '#4a4f57'], finish: ['matte'], rims: ['black'], spoiler: ['none'], ride: ['lifted'] } },
  { who: 'Ivy', model: 'evsedan', text: 'Eco but make it fun. Green, sporty little wing.', want: { paint: ['#3fae49', '#a6e22e', '#1fd1b2'], finish: ['gloss', 'metal'], rims: ['white', 'stock', 'neon'], spoiler: ['lip'], ride: ['stock', 'lowered'] } },
  { who: 'Coach Ray', model: 'schoolbus', text: 'Team bus for my football team. School colors: navy and gold, please.', want: { paint: ['#2d3a8c', '#c9a227', '#ffc21a'], finish: ['gloss'], rims: ['stock', 'gold'], spoiler: ['none'], ride: ['stock'] } },
  { who: 'Frankie', model: 'hotdog', text: 'A hot dog truck that pops. Bright red or yellow, candy wheels!', want: { paint: ['#e84a3c', '#ffc21a', '#ff8a2b'], finish: ['gloss'], rims: ['candy', 'stock'], spoiler: ['none'], ride: ['stock'] } },
  { who: 'Mei', model: 'icecream', text: 'Ice cream truck. Pastel pink or sky blue, happy wheels.', want: { paint: ['#ffb3c7', '#5bc8f5', '#ff5fa2'], finish: ['gloss', 'pearl'], rims: ['white', 'candy'], spoiler: ['none'], ride: ['stock'] } },
  { who: 'Duke', model: 'supercar', text: 'Money is no problem. Gold paint, gold wheels, the biggest wing you have.', want: { paint: ['#c9a227', '#ffc21a'], finish: ['metal', 'pearl'], rims: ['gold'], spoiler: ['big', 'gt'], ride: ['slammed', 'lowered'] } },
  { who: 'Sasha', model: 'supercar', models: ['race'], text: 'Make it look like a race car on the street. Red, wing, low.', want: { paint: ['#e84a3c', '#b3001b'], finish: ['gloss', 'metal'], rims: ['black', 'chrome'], spoiler: ['gt', 'big'], ride: ['lowered', 'slammed'] } },
  { who: 'Earl', model: 'tractor', text: 'My tractor for the county fair. Classic green, tough wheels.', want: { paint: ['#3fae49', '#1f6b3a'], finish: ['gloss'], rims: ['stock', 'gold'], spoiler: ['none'], ride: ['stock', 'lifted'] } },
  { who: 'Jade', model: 'buggy', text: 'Dune buggy for the beach. Bright teal or orange, high up.', want: { paint: ['#1fd1b2', '#ff8a2b', '#5bc8f5'], finish: ['gloss', 'matte'], rims: ['white', 'black'], spoiler: ['none'], ride: ['lifted'] } },
  { who: 'Officer Lee', model: 'police', text: 'Retired cruiser for my collection. Black and white look, plain wheels.', want: { paint: ['#1b1d22', '#f5f5f5'], finish: ['gloss'], rims: ['stock', 'black'], spoiler: ['none', 'lip'], ride: ['stock'] } },
  { who: 'Tessa', model: 'limo', models: ['partybus'], text: 'Prom limo! Pink and shiny, chrome everywhere.', want: { paint: ['#ff5fa2', '#ffb3c7'], finish: ['pearl', 'metal'], rims: ['chrome'], spoiler: ['none'], ride: ['stock', 'lowered'] } },
  { who: 'Hector', model: 'truck', text: 'Show truck. Candy red, chrome wheels, sitting low.', want: { paint: ['#e84a3c', '#b3001b'], finish: ['metal', 'pearl'], rims: ['chrome'], spoiler: ['none'], ride: ['lowered', 'slammed'] } },
  { who: 'Wren', model: 'hatchback-sports', text: 'First car! Something cheerful, yellow or sky blue, simple.', want: { paint: ['#ffc21a', '#5bc8f5', '#e8e15a'], finish: ['gloss'], rims: ['stock', 'white'], spoiler: ['none', 'lip'], ride: ['stock'] } },
  { who: 'Viktor', model: 'sedan-sports', text: 'Silent but fast. Silver or grey metallic, black wheels, small lip.', want: { paint: ['#9aa3ad', '#4a4f57'], finish: ['metal', 'matte'], rims: ['black'], spoiler: ['lip'], ride: ['lowered'] } },
  { who: 'Polly', model: 'van', text: 'Flower shop van. Lilac or pink, cute white wheels.', want: { paint: ['#8b5cf6', '#ffb3c7', '#ff5fa2'], finish: ['gloss', 'pearl'], rims: ['white'], spoiler: ['none'], ride: ['stock'] } },
  { who: 'Bo', model: 'dirtbike', models: ['streetbike'], text: 'Mud bike. Orange or lime, black wheels, tall.', want: { paint: ['#ff4f00', '#a6e22e', '#ff8a2b'], finish: ['matte', 'gloss'], rims: ['black'], spoiler: ['none'], ride: ['lifted', 'stock'] } },
  { who: 'Grace', model: 'suv', text: 'Family SUV for my four kids. Navy or silver, safe and clean.', want: { paint: ['#2d3a8c', '#9aa3ad', '#14213d'], finish: ['gloss', 'metal'], rims: ['stock', 'chrome'], spoiler: ['none'], ride: ['stock'] } },
  { who: 'Ace', model: 'race', models: ['race-future'], text: 'Track day only. Anything bright, a huge wing, and slam it.', want: { paint: ['#ff4f00', '#e84a3c', '#ffc21a', '#5b8def'], finish: ['gloss'], rims: ['black', 'white', 'candy'], spoiler: ['big'], ride: ['slammed'] } },
  { who: 'Nana June', model: 'sedan', text: 'Church car. Cream or soft blue. Keep it gentle and tidy.', want: { paint: ['#e9dfc7', '#5bc8f5', '#f5f5f5'], finish: ['gloss', 'pearl'], rims: ['stock', 'chrome'], spoiler: ['none'], ride: ['stock'] } },
  { who: 'Rico', model: 'evsedan', text: 'Neon night car. Black with neon wheels, low.', want: { paint: ['#1b1d22', '#14213d'], finish: ['gloss', 'metal'], rims: ['neon', 'blue'], spoiler: ['lip', 'none'], ride: ['lowered', 'slammed'] } },
  { who: 'Stella', model: 'camper', text: 'Mountain camper. Forest green or tan, lifted, tough wheels.', want: { paint: ['#1f6b3a', '#6b8e23', '#e9dfc7'], finish: ['matte', 'gloss'], rims: ['black', 'bronze'], spoiler: ['none'], ride: ['lifted'] } },
  { who: 'Moe', model: 'delivery', text: 'Pizza delivery truck. Red and loud, any wheels.', want: { paint: ['#e84a3c', '#ff4f00'], finish: ['gloss'], rims: ['stock', 'candy', 'white'], spoiler: ['none'], ride: ['stock'] } },
  { who: 'Lexi', model: 'supercar', text: 'Pearl white supercar. Clean, no wing, low.', want: { paint: ['#f5f5f5'], finish: ['pearl'], rims: ['chrome', 'white'], spoiler: ['none'], ride: ['lowered'] } },
  { who: 'Bruno', model: 'firetruck', text: 'Old fire truck for parades. Bright red, chrome wheels.', want: { paint: ['#e84a3c', '#b3001b'], finish: ['gloss', 'metal'], rims: ['chrome', 'gold'], spoiler: ['none'], ride: ['stock'] } },
  { who: 'Zoe', model: 'streetbike', text: 'Bike for weekend rides. Purple or teal, shiny.', want: { paint: ['#8b5cf6', '#1fd1b2', '#4b1d6b'], finish: ['pearl', 'metal'], rims: ['chrome', 'blue'], spoiler: ['none'], ride: ['stock'] } },
];


/* ---------------------------------------------------------------- race types
   Each race is street, off-road or drift. Each car body fits each type well, OK or poorly,
   which changes its power in that race. Change the numbers here to rebalance. */
export const RACE_TYPES = {
  street:  { name: 'Street',   color: '#2d6cdf', blurb: 'Smooth pavement. Low, light cars do best.' },
  offroad: { name: 'Off-road', color: '#a0662b', blurb: 'Dirt and ruts. Trucks and 4x4s do best.' },
  drift:   { name: 'Drift',    color: '#c43ad6', blurb: 'Tight canyon turns. Nimble sporty cars do best.' },
};
export const FIT = {
  great: { name: 'Great fit', mult: 1.06, color: '#3fae49' },
  ok:    { name: 'OK fit',    mult: 1.0,  color: '#d99a1a' },
  poor:  { name: 'Poor fit',  mult: 0.88, color: '#e0473a' },
};
// by car body: [street, offroad, drift]
export const MODEL_FIT = {
  sedan: ['ok', 'poor', 'ok'], taxi: ['ok', 'poor', 'ok'], 'hatchback-sports': ['great', 'poor', 'great'],
  van: ['poor', 'ok', 'poor'], suv: ['ok', 'great', 'poor'], delivery: ['poor', 'ok', 'poor'], tractor: ['poor', 'great', 'poor'],
  'sedan-sports': ['great', 'poor', 'great'], police: ['great', 'ok', 'ok'], truck: ['ok', 'great', 'poor'],
  'suv-luxury': ['ok', 'great', 'poor'], 'garbage-truck': ['poor', 'ok', 'poor'], ambulance: ['ok', 'ok', 'poor'],
  firetruck: ['poor', 'ok', 'poor'], race: ['great', 'poor', 'great'], 'race-future': ['great', 'poor', 'ok'],
  schoolbus: ['poor', 'poor', 'poor'], partybus: ['poor', 'ok', 'poor'], limo: ['ok', 'poor', 'poor'],
  icecream: ['poor', 'poor', 'poor'], buggy: ['poor', 'great', 'great'], microcar: ['ok', 'poor', 'ok'], camper: ['poor', 'ok', 'poor'],
  supercar: ['great', 'poor', 'great'], evsedan: ['great', 'poor', 'ok'], shardtruck: ['ok', 'great', 'poor'], streetbike: ['great', 'poor', 'ok'], dirtbike: ['poor', 'great', 'ok'], hotdog: ['ok', 'poor', 'poor'], wedge: ['great', 'poor', 'great'], vette: ['great', 'poor', 'ok'], tank: ['poor', 'great', 'poor'], goat: ['poor', 'great', 'ok'], cow: ['ok', 'ok', 'poor'],
};
export const fitFor = (model, type) => { const f = MODEL_FIT[model]; return f ? f[['street', 'offroad', 'drift'].indexOf(type)] || 'ok' : 'ok'; };

/* ---------------------------------------------------------------- convoys
   Team goals over a day or a week. Anyone can start one from the board and share its code;
   everyone who helps gets the reward when it fills. Three offers a day, picked from this list.
   kind: build = send cars of these bodies from your lot (you get the car's dealer price back),
         repair = every bay job you finish counts,
         custom = build cars to the request in the custom editor (free parts), a 60%+ match counts. */
export const CONVOYS = [
  { id: 'harbor',  kind: 'build',  l: 2, who: 'Dockside Shipping Co.',  ask: 'needs work vans and trucks for the docks', models: ['van', 'delivery', 'truck', 'garbage-truck'], goal: 8,  days: 7, coins: 9000,  xp: 400, perk: { car: 'vanilla' } },
  { id: 'cabs',    kind: 'build',  l: 2, who: 'Metro Cab Co.',       ask: 'is rebuilding its taxi fleet', models: ['taxi', 'sedan'], goal: 6, days: 3, coins: 4500, xp: 220, perk: { gems: 5 } },
  { id: 'ranch',   kind: 'build',  l: 5, who: 'Big Sky Ranch',       ask: 'needs 4x4s and tractors before winter', models: ['suv', 'tractor', 'truck'], goal: 6, days: 7, coins: 14000, xp: 600, perk: { car: 'trailhound' } },
  { id: 'fleet1',  kind: 'repair', l: 1, who: 'City Works Dept.',    ask: 'sent its whole fleet in for service', goal: 25, days: 1, coins: 2500, xp: 150, perk: { gems: 3 } },
  { id: 'fleet7',  kind: 'repair', l: 2, who: 'County Bus Lines',    ask: 'needs a week of repairs done', goal: 120, days: 7, coins: 12000, xp: 700, perk: { part: 'stickies' } },
  { id: 'rental',  kind: 'repair', l: 3, who: 'Rent-a-Ride',         ask: 'has a lot full of cars due for service', goal: 50, days: 3, coins: 6000, xp: 320, perk: { gems: 6 } },
  { id: 'blackout',kind: 'custom', l: 2, who: 'Night Owl Security',  order: 0, ask: 'wants plain black trucks for the night shift', goal: 5, days: 3, coins: 5000, xp: 260, perk: { part: 'ghost' } },
  { id: 'clubcars',kind: 'custom', l: 3, who: 'Fairway Country Club', order: 1, ask: 'wants classy sport sedans for valet', goal: 5, days: 7, coins: 8000, xp: 380, perk: { car: 'zippa' } },
  { id: 'redwing', kind: 'custom', l: 4, who: 'Redline Rally Team',  order: 2, ask: 'wants loud red hot hatches with big wings', goal: 6, days: 7, coins: 9500, xp: 420, perk: { part: 'twinshot' } },
  // Dec 14 (Jordan: "We need more convoy options and harder ones with bigger rewards")
  { id: 'school',  kind: 'build',  l: 8, who: 'Maple County Schools', ask: 'needs buses for the new school year', models: ['schoolbus'], goal: 4, days: 3, coins: 16000, xp: 650, perk: { gems: 8 } },
  { id: 'icecream',kind: 'build',  l: 8, who: 'Sweet Street Treats',  ask: 'is opening ice cream routes all over town', models: ['icecream', 'van'], goal: 5, days: 3, coins: 13000, xp: 520, perk: { gems: 7 } },
  { id: 'pizza',   kind: 'repair', l: 2, who: 'Rocket Pizza',         ask: 'needs its delivery cars fixed before the game tonight', goal: 15, days: 1, coins: 3000, xp: 170, perk: { gems: 3 } },
  { id: 'movie',   kind: 'repair', l: 4, who: 'Backlot Studios',      ask: 'smashed up its stunt cars filming', goal: 60, days: 3, coins: 8000, xp: 400, perk: { gems: 8 } },
  { id: 'beach',   kind: 'custom', l: 5, who: 'Sunny Shores Surf Shop', order: 3, ask: 'wants bright beach vans for surf lessons', goal: 5, days: 3, coins: 7000, xp: 340, perk: { gems: 6 } },
  { id: 'grandma', kind: 'custom', l: 5, who: 'Golden Years Club',   order: 5, ask: 'wants cool grandma cars in purple and pink', goal: 5, days: 3, coins: 6500, xp: 320, perk: { part: 'feather' } },
  // hard convoys: big goals, short clocks, big pay. One of each kind shows on the board each day from level 10.
  { id: 'h-city',   hard: 1, kind: 'build',  l: 12, who: 'Mayor\'s Office',      ask: 'is replacing every city truck at once', models: ['garbage-truck', 'firetruck', 'ambulance', 'police'], goal: 10, days: 3, coins: 60000, xp: 2200, perk: { gems: 25 } },
  { id: 'h-film',   hard: 1, kind: 'build',  l: 16, who: 'Big Screen Pictures', ask: 'needs fast cars for a heist movie', models: ['supercar', 'sedan-sports', 'race', 'vette'], goal: 6, days: 3, coins: 90000, xp: 3000, perk: { car: 'riptide-z' } },
  { id: 'h-party',  hard: 1, kind: 'build',  l: 12, who: 'Mega Fest',           ask: 'needs a fleet for a three-day music festival', models: ['partybus', 'limo', 'camper', 'icecream'], goal: 8, days: 3, coins: 70000, xp: 2500, perk: { part: 'turbo' } },
  { id: 'h-storm',  hard: 1, kind: 'repair', l: 10, who: 'Storm Relief Team',   ask: 'brought in every car the storm wrecked', goal: 80, days: 1, coins: 30000, xp: 1500, perk: { gems: 20 } },
  { id: 'h-rally',  hard: 1, kind: 'repair', l: 14, who: 'Cross Country Rally', ask: 'needs a week of nonstop pit work', goal: 300, days: 7, coins: 120000, xp: 4500, perk: { part: 'stage3' } },
  { id: 'h-race',   hard: 1, kind: 'repair', l: 12, who: 'Speedway 500',        ask: 'needs the whole field fixed before race day', goal: 140, days: 3, coins: 65000, xp: 2600, perk: { gems: 30 } },
  { id: 'h-wed',    hard: 1, kind: 'custom', l: 12, who: 'Royal Wedding Co.',   order: 14, ask: 'wants a whole parade of white wedding cars', goal: 10, days: 3, coins: 60000, xp: 2300, perk: { car: 'corrida-s' } },
  { id: 'h-drift',  hard: 1, kind: 'custom', l: 12, who: 'Tokyo Night Drift',   order: 16, ask: 'wants a full team of slammed drift cars', goal: 10, days: 3, coins: 55000, xp: 2200, perk: { part: 'blower' } },
  { id: 'h-mean',   hard: 1, kind: 'custom', l: 10, who: 'Iron Rangers',        order: 19, ask: 'wants a pack of mean matte black trucks', goal: 8, days: 3, coins: 45000, xp: 1900, perk: { gems: 20 } },
];

// ---- workers: types, stats and repair skill (all names and facts are original)
// stats run 0-100 and show as grades F D C B A S
export const STAFF_TYPES = {
  mech:   { name: 'Mechanic',          stat: 'wrench', color: '#2d6cdf', does: 'Fast on service jobs and the only ones who can do the hardest repairs' },
  custom: { name: 'Custom specialist', stat: 'style',  color: '#e0a400', does: 'Fast on washes, details and paint, and customers tip more' },
  racer:  { name: 'Racer',             stat: 'drive',  color: '#d8312a', does: 'Drives your races for a power boost, then needs a rest' },
  desk:   { name: 'Hiring specialist', stat: 'scout',  color: '#22b89a', does: 'Sits at the front desk and shows you more about each applicant' },
};
// worker personalities: some new hires come with one (Dec 13, Jordan's idea list)
export const PERSONAS = {
  speedy: { name: 'Speedy apprentice', col: '#0fa3a0', blurb: 'Less skilled, but works 25% faster on every job.', types: ['mech', 'custom'], lines: ['Done! Wait, was I supposed to tighten that?', 'Zoom zoom!', 'Next car! Next car!', 'I ran here. I run everywhere.', 'Is it lunch yet? No? Okay, faster!'] },
  grumpy: { name: 'Grumpy engine vet', col: '#8a5a33', blurb: '25% faster on engine work, 25% slower on washes, details and paint. Complains the whole time.', types: ['mech'], lines: ['Back in my day engines had real carburetors.', 'Who put this together? A raccoon?', 'Don\'t touch my wrenches.', 'Hmph. Fine. It runs.', 'I hate cupholders.', 'Kids these days and their touch screens.'] },
  artist: { name: 'Paint artist', col: '#d6337e', blurb: 'Only works in Customs and the paint booths. Customs jobs go 30% faster and customers rate them higher.', types: ['custom'], lines: ['This car is my canvas.', 'Do you see the brushwork?', 'I don\'t do oil changes.', 'Beautiful. Just beautiful.', 'Every car deserves to be art.'] },
};
export const STAT_NAMES = { wrench: 'Wrench', style: 'Style', drive: 'Driving', speed: 'Hustle', scout: 'Scouting' };
// worker rarity: the tier sets the stat ranges a new hire rolls, so the tier and the stats always match
export const WRARITY = [
  { id: 'common',    name: 'Common',    col: '#8f98a3', spec: [15, 34], rest: [5, 25],  speed: [15, 45], w: 45 },
  { id: 'uncommon',  name: 'Uncommon',  col: '#3fae49', spec: [35, 49], rest: [10, 35], speed: [25, 55], w: 30 },
  { id: 'rare',      name: 'Rare',      col: '#3d8bff', spec: [50, 64], rest: [20, 45], speed: [35, 65], w: 16 },
  { id: 'epic',      name: 'Epic',      col: '#a35cff', spec: [65, 84], rest: [30, 55], speed: [50, 80], w: 6 },
  { id: 'legendary', name: 'Legendary', col: '#ff9d1a', spec: [85, 100], rest: [45, 70], speed: [70, 95], w: 3 },
];
export const STAT_HELP = {
  wrench: 'Leads service jobs: oil, tires, brakes, exhaust, turbo, rebuild and jet. Higher Wrench makes those jobs up to about twice as fast. The hard ones need a grade to lead: brakes C, exhaust B, turbo 60, rebuild A, jet S. Mechanics also earn you bonus XP.',
  style: 'Leads washes, air fresheners, details and paint, up to about twice as fast. Details need C and paint needs B. Custom specialists make customers tip more, and in the custom shop better Style builds faster.',
  drive: 'Racers with Driving C or better can drive your races for up to 10% more power, then they need a rest. Racers also make road trips pay more.',
  speed: 'Hustle makes every job a little faster, up to about 20%, whatever the job.',
  scout: 'Only matters for the hiring specialist at the front desk. Higher Scouting shows you more of each applicant\'s stats before you hire, and finds legendary workers a bit more often.',
};
export const GRADES = [['F', 0], ['D', 20], ['C', 35], ['B', 50], ['A', 65], ['S', 80]];
// which stat a repair uses, the grade a lead worker needs, and how many helpers fit
export const JOB_SKILL = {
  fresh:   { stat: 'style',  need: 0,  help: 1 },
  wash:    { stat: 'style',  need: 0,  help: 1 },
  oil:     { stat: 'wrench', need: 0,  help: 1 },
  tires:   { stat: 'wrench', need: 0,  help: 1 },
  detail:  { stat: 'style',  need: 35, help: 2 },
  brakes:  { stat: 'wrench', need: 35, help: 2 },
  paint:   { stat: 'style',  need: 50, help: 2 },
  exhaust: { stat: 'wrench', need: 50, help: 2 },
  turbo:   { stat: 'wrench', need: 60, help: 3 },
  rebuild: { stat: 'wrench', need: 65, help: 3 },
  jet:     { stat: 'wrench', need: 80, help: 3 },
  flood:   { stat: 'wrench', need: 35, help: 2 },
  limo:    { stat: 'style',  need: 35, help: 2 },
  crash:   { stat: 'wrench', need: 55, help: 3 },
  monster: { stat: 'wrench', need: 55, help: 3 },
};
export const FIRST_NAMES = ['Benny', 'Marisol', 'Tito', 'Gwen', 'Ozzie', 'Priya', 'Dante', 'Lulu', 'Hank', 'Noor', 'Rocco', 'Trish', 'Jojo', 'Imani', 'Clem', 'Yuki', 'Moose', 'Bea', 'Sal', 'Kiki', 'Duke', 'Wren', 'Pablo', 'Fern', 'Ike', 'Tamsin', 'Boone', 'Rhea', 'Cyrus', 'Dot', 'Mack', 'Zelda', 'Raffi', 'Opal', 'Teddy', 'Esme', 'Vik', 'Pearl', 'Gordo', 'Lena'];
export const LAST_NAMES = ['Sprocket', 'Malone', 'Ruiz', 'Okafor', 'Pistonberg', 'Quill', 'Hatch', 'Delgado', 'Nakamura', 'Fenwick', 'Grease', 'Barlow', 'Tran', 'Kowalski', 'Bright', 'Castellano', 'Wexley', 'Dunmore', 'Adeyemi', 'Lugsworth', 'Carver', 'Pham', 'Ballard', 'Moreno', 'Strickland', 'Vance', 'Holloway', 'Sato', 'Torque', 'Mbeki'];
export const NICKS = ['the Torque Whisperer', 'Two Wrenches', 'the Pit Ghost', 'Grandma Gearbox', 'the Chrome Prophet', 'Lightning Lou', 'the Bolt Oracle', 'Hot Lap', 'the Detail Queen', 'Sideways Sam'];
export const FACTS = [
  'Once fixed a car using only a spoon and confidence.',
  'Names every wrench. The 10mm is called Gerald.',
  'Has lost 14 sockets this year and suspects ghosts.',
  'Can tell a car\'s mood by the sound of the horn.',
  'Brings soup to work every day, even in summer.',
  'Claims to have raced a goose and lost fair and square.',
  'Hums sea shanties while changing oil.',
  'Owns more air fresheners than socks.',
  'Got a speeding ticket on a riding lawnmower.',
  'Can parallel park a bus on the first try.',
  'Says the secret to a good wax is talking to it nicely.',
  'Was a mall Santa for six years. Still has the beard.',
  'Allergic to beige cars. Not really. Just hates them.',
  'Taught a parrot to say "check engine light".',
  'Wears sunglasses indoors because the chrome is that bright.',
  'Has a tattoo of a spark plug on one elbow.',
  'Ate a whole pizza during a tire change once. Still won.',
  'Can sleep standing up next to an impact wrench.',
  'Grew up in a junkyard and calls it "the library".',
  'Drives to work in reverse on Fridays, for luck.',
  'Keeps a lucky lug nut in every pocket.',
  'Once detailed a car so clean a bird refused to land on it.',
  'Writes poems about torque specs.',
  'Thinks every car is named Kevin until told otherwise.',
];
export const LEGEND_FACTS = [
  'Built a race car from a shopping cart and won the county fair.',
  'Rumored to have rebuilt an engine during a single commercial break.',
  'Retired from the big leagues to "find peace" in a small shop.',
  'Every car they touch gets a little faster out of respect.',
];

// Build shop tire types (Dec 12, Jordan): the first pick of a build. They push the car toward one kind of race
// and away from the others. d = change to the race-fit multiplier per race type. ride = how the car sits.
export const TTYPES = {
  street:  { name: 'Street tires',   ride: 'stock',   cost: 0,   blurb: 'Smooth tread for pavement.', d: { street: 0.06, drift: -0.03, offroad: -0.08 } },
  drift:   { name: 'Drift tires',    ride: 'lowered', cost: 400, blurb: 'Hard compound that slides on purpose.', d: { drift: 0.07, street: -0.02, offroad: -0.08 } },
  offroad: { name: 'Off-road tires', ride: 'lifted',  cost: 600, blurb: 'Knobby tread and a lift for dirt.', d: { offroad: 0.08, street: -0.05, drift: -0.05 } },
};
// on a car you built, wheel size helps one kind of race and hurts another; cost is what the build shop charges
export const WSZ_FX = {
  mini:  { cost: 150, d: { street: 0.02, drift: 0.01, offroad: -0.06 } },
  small: { cost: 100, d: { street: 0.01, drift: 0.01, offroad: -0.03 } },
  stock: { cost: 0,   d: {} },
  big:   { cost: 450, d: { offroad: 0.03, street: -0.01, drift: -0.02 } },
  huge:  { cost: 900, d: { offroad: 0.06, street: -0.03, drift: -0.05 } },
  monster: { cost: 2500, d: { offroad: 0.09, street: -0.06, drift: -0.08 } },
};
// Wheel sizes: how big the wheels are, separate from ride height. s scales the wheel.
export const WHEEL_SIZES = [
  { id: 'mini',  name: 'Tiny',  s: 0.8 },
  { id: 'small', name: 'Small', s: 0.9 },
  { id: 'stock', name: 'Stock', s: 1 },
  { id: 'big',   name: 'Big',   s: 1.12 },
  { id: 'huge',  name: 'Huge',  s: 1.24 },
  { id: 'monster', name: 'Monster truck', s: 1.55, l: 5 }, // garage only, not on the build line
];
// The build shop: pick a blueprint, pick parts, pay, and the shop builds it piece by piece.
// You start with basic parts (a junk motor, tiny wheels, stock rims) and each finished build unlocks better ones.
export const BUILD = {
  level: 8,
  frame: 0.45,        // a blueprint costs this share of the car's sticker price (at least $500)
  partOff: 0.8,       // performance parts cost 80% of what the same upgrade costs in the garage
  baseMin: 4, perPart: 1, perLook: 0.5, // build time in minutes
  start: { engine: 0, gearbox: 0, tires: 0, nitro: 0, wheels: 1, rims: 0, spoiler: 0, bumper: 0 }, // highest tier unlocked in each part list
  unlockPerBuild: 2,  // new parts unlocked each time a build is finished
  parts: {
    engine:  [{ name: 'Junkyard motor', v: 0 }, { name: 'Rebuilt motor', v: 1 }, { name: 'Street motor', v: 2 }, { name: 'Race motor', v: 3 }, { name: 'Built motor', v: 4 }, { name: 'Monster motor', v: 5 }],
    gearbox: [{ name: 'Rusty gearbox', v: 0 }, { name: 'Close-ratio box', v: 1 }, { name: 'Sport box', v: 2 }, { name: 'Race box', v: 3 }],
    tires:   [{ name: 'Bald tires', v: 0 }, { name: 'Street tires', v: 1 }, { name: 'Sport tires', v: 2 }, { name: 'Slicks', v: 3 }],
    nitro:   [{ name: 'No nitrous', v: 0 }, { name: 'Nitrous kit', v: 1 }],
    wheels:  ['mini', 'small', 'stock', 'big', 'huge'],
    rims:    ['stock', 'black', 'white', 'chrome', 'bronze', 'blue', 'candy', 'gold', 'neon'],
    spoiler: 'PARTS', // the garage's spoilers and bumpers, in their own order
    bumper:  'PARTS',
  },
  names: { engine: 'Engine', gearbox: 'Gearbox', tires: 'Tire grip', nitro: 'Nitrous', wheels: 'Tire size', rims: 'Rims', spoiler: 'Spoiler', bumper: 'Bumpers' },
  stages: ['Frame', 'Engine', 'Body', 'Wheels', 'Paint'], // shown in this order, each takes an equal slice of the build
};
