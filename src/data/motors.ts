export type Motor = {
    brand: string;
    name: string;
    price: string;
    stock: string;
    type: string;
    code?: string;
    power?: string;
    year?: string;
    fuel?: 'Diesel' | 'Benzín' | 'Hybrid';
    image?: string;
    active?: boolean;
    id?: string;
    createdAt?: any;
};

export const motors: Motor[] = [
    { brand: 'Volkswagen', name: 'Crafter (DAU)', price: 'Cena dohodou', stock: '1 ks', type: 'Repasovaný', code: 'DAU', power: '103kW', year: '2017+', fuel: 'Diesel' },
    { brand: 'Volkswagen', name: 'Amarok (CDC)', price: 'Cena dohodou', stock: '2 ks', type: 'Repasovaný', code: 'CDC', power: '120kW', year: '2010-2016', fuel: 'Diesel' },
    { brand: 'Ford', name: 'Transit 2.2 (E5 FWD)', price: 'Cena dohodou', stock: 'Skladem', type: 'Repasovaný', code: 'CYF5', power: '92kW', year: '2011-2014', fuel: 'Diesel' },
    { brand: 'BMW', name: '3.0d (N57D30B)', price: 'Cena dohodou', stock: '1 ks', type: 'Repasovaný', code: 'N57D30B', power: '190kW', year: '2011-2019', fuel: 'Diesel' },
    { brand: 'Opel', name: 'Insignia (A20DTH)', price: 'Cena dohodou', stock: 'Skladem', type: 'Použitý', code: 'A20DTH', power: '118kW', year: '2008-2015', fuel: 'Diesel' },
    { brand: 'BMW', name: '2.0d (N47D20D)', price: 'Cena dohodou', stock: '2 ks', type: 'Repasovaný', code: 'N47D20D', power: '135kW', year: '2011-2015', fuel: 'Diesel' },
    { brand: 'Ford', name: 'Ranger 3.2', price: 'Cena dohodou', stock: 'Skladem', type: 'Repasovaný', code: 'SAFA', power: '147kW', year: '2011+', fuel: 'Diesel' },
    { brand: 'Ford', name: 'Transit 2.0 E6 (YMF6)', price: 'Cena dohodou', stock: '1 ks', type: 'Repasovaný', code: 'YMF6', power: '96kW', year: '2016+', fuel: 'Diesel' },
    { brand: 'Ford', name: 'Ecoboost 1.0 (M1DD)', price: 'Cena dohodou', stock: '3 ks', type: 'Repasovaný', code: 'M1DD', power: '92kW', year: '2014+', fuel: 'Benzín' },
    { brand: 'Ford', name: 'Transit 2.2 (E5)', price: 'Cena dohodou', stock: 'Skladem', type: 'Repasovaný', code: 'DRFF', power: '74kW', year: '2011-2014', fuel: 'Diesel' },
    { brand: 'Ford', name: 'Transit 2.2 (E4)', price: 'Cena dohodou', stock: '1 ks', type: 'Repasovaný', code: 'P8FA', power: '63kW', year: '2006-2011', fuel: 'Diesel' },
    { brand: 'Škoda', name: 'Octavia (BMN)', price: 'Cena dohodou', stock: 'Skladem', type: 'Repasovaný', code: 'BMN', power: '125kW', year: '2006-2008', fuel: 'Diesel' },
    { brand: 'Volkswagen', name: 'Transporter 1.9 (BRS)', price: 'Cena dohodou', stock: '2 ks', type: 'Použitý', code: 'BRS', power: '77kW', year: '2003-2009', fuel: 'Diesel' },
    { brand: 'Volkswagen', name: 'Crafter / Amarok (CKT)', price: 'Cena dohodou', stock: '1 ks', type: 'Repasovaný', code: 'CKTC', power: '80kW', year: '2011-2016', fuel: 'Diesel' },
    { brand: 'Volkswagen', name: 'Crafter / Amarok (CKU)', price: 'Cena dohodou', stock: 'Skladem', type: 'Repasovaný', code: 'CKUB', power: '120kW', year: '2011-2016', fuel: 'Diesel' },
    { brand: 'Volkswagen', name: 'Crafter / Amarok (CFC)', price: 'Cena dohodou', stock: '1 ks', type: 'Repasovaný', code: 'CFCA', power: '132kW', year: '2009-2015', fuel: 'Diesel' },
    { brand: 'Volkswagen', name: 'Crafter / Amarok (CSH)', price: 'Cena dohodou', stock: 'Skladem', type: 'Repasovaný', code: 'CSHA', power: '132kW', year: '2011-2016', fuel: 'Diesel' },
    { brand: 'Volkswagen', name: 'Crafter / Amarok (CAA)', price: 'Cena dohodou', stock: '2 ks', type: 'Repasovaný', code: 'CAAA', power: '62kW', year: '2009-2015', fuel: 'Diesel' },
    { brand: 'Audi', name: '1.6 TDI (CGL/CJC)', price: 'Cena dohodou', stock: 'Skladem', type: 'Repasovaný', code: 'CGLC', power: '130kW', year: '2011-2015', fuel: 'Diesel' },
    { brand: 'Audi', name: '1.6 TDI (CXX/DGT)', price: 'Cena dohodou', stock: '1 ks', type: 'Repasovaný', code: 'CXXB', power: '81kW', year: '2015+', fuel: 'Diesel' },
    { brand: 'Audi', name: '2.0 TDI (CRL/CUN)', price: 'Cena dohodou', stock: 'Skladem', type: 'Repasovaný', code: 'CRLB', power: '110kW', year: '2012+', fuel: 'Diesel' },
    { brand: 'Audi', name: '2.0 TDI (DAV/DAW)', price: 'Cena dohodou', stock: '1 ks', type: 'Repasovaný', code: 'DAWA', power: '140kW', year: '2017+', fuel: 'Diesel' },
    { brand: 'Ford', name: 'EcoBlue 2.0', price: 'Cena dohodou', stock: 'Skladem', type: 'Repasovaný', code: 'YLFS', power: '125kW', year: '2016+', fuel: 'Diesel' },
    { brand: 'Peugeot', name: '2.0 BlueHDI', price: 'Cena dohodou', stock: '1 ks', type: 'Repasovaný', code: 'AH01', power: '110kW', year: '2014+', fuel: 'Diesel' },
    { brand: 'BMW', name: '2.0d (N47D20C)', price: 'Cena dohodou', stock: '2 ks', type: 'Repasovaný', code: 'N47D20C', power: '135kW', year: '2007-2013', fuel: 'Diesel' },
    { brand: 'Volvo', name: '2.0 D (D4204T8)', price: 'Cena dohodou', stock: 'Skladem', type: 'Repasovaný', code: 'D4204T8', power: '88kW', year: '2015+', fuel: 'Diesel' },
    { brand: 'Volvo', name: '2.0 D (D4204T5)', price: 'Cena dohodou', stock: '1 ks', type: 'Repasovaný', code: 'D4204T5', power: '133kW', year: '2013+', fuel: 'Diesel' },
    { brand: 'Volvo', name: '2.0 D (D4204T2)', price: 'Cena dohodou', stock: 'Skladem', type: 'Repasovaný', code: 'D4204T2', power: '140kW', year: '2015+', fuel: 'Diesel' },
    { brand: 'Volvo', name: '2.0 (B4204T4)', price: 'Cena dohodou', stock: '1 ks', type: 'Repasovaný', code: 'B4204T4', power: '145kW', year: '2014+', fuel: 'Benzín' },
    { brand: 'Volvo', name: '2.0 D (B420T2)', price: 'Cena dohodou', stock: '1 ks', type: 'Repasovaný', code: 'B420T2', power: '145kW', year: '2019+', fuel: 'Hybrid' }
];

// Brand logo mapping
export const brandLogos: Record<string, string> = {
    'Volkswagen': '/logos/volkswagen.svg',
    'Ford': '/logos/ford.svg',
    'BMW': '/logos/bmw.svg',
    'Audi': '/logos/audi.svg',
    'Škoda': '/logos/skoda.svg',
    'Mercedes': '/logos/mercedes.svg',
    'Renault': '/logos/renault.svg',
    'Peugeot': '/logos/peugeot.svg',
    'Opel': '/logos/opel.svg',
    'Volvo': '/logos/volvo.svg',
    'Iveco': '/logos/iveco.svg',
    'Citroen': '/logos/citroen.svg',
    'Mazda': '/logos/mazda.svg',
    'Toyota': '/logos/toyota.svg',
    'Nissan': '/logos/nissan.svg',
    'Hyundai': '/logos/hyundai.svg',
    'Kia': '/logos/kia.svg',
    'Suzuki': '/logos/suzuki.svg',
    'Honda': '/logos/honda.svg',
    'Mitsubishi': '/logos/mitsubishi.svg',
    'Lancia': '/logos/lancia.svg',
    'Land Rover': '/logos/landrover.svg',
    'Jeep': '/logos/jeep.svg',
    'Mini': '/logos/mini.svg',
    'Porsche': '/logos/porsche.svg',
    'Tesla': '/logos/tesla.svg',
    'Dacia': '/logos/dacia.svg',
    'Seat': '/logos/seat.svg',
};
