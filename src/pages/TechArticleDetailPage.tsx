import React, { useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Navbar } from '../components/Navbar';
import { SEO } from '../components/SEO';
import { Footer } from '../components/Footer';
import { ChevronLeft, Clock, User, AlertTriangle, CheckCircle2, Info, Settings, Wrench, ShieldAlert, ArrowRight } from 'lucide-react';
import { motors } from '../data/motors';
import { getImageUrl } from '../utils/imageUtils';
import { ResponsiveImage } from '../components/ResponsiveImage';

const articleContent: Record<string, any> = {
    'audi-20-bitdi-problems': {
        title: 'Problémy motoru 2.0 BiTDI (176kW) - Technická analýza',
        subtitle: 'Vše, co potřebujete vědět o motoru CUAA z koncernu VW.',
        author: 'Technik YourBrand',
        date: '10. 2. 2026',
        readTime: '8 min',
        image: 'https://images.unsplash.com/photo-1486262715619-67b85e0b08d3?w=1200&h=800&fit=crop&fm=webp',
        sections: [
            {
                title: 'Specifika motoru CUAA',
                content: 'Motor 2.0 BiTDI s výkonem 176 kW (240 koní) a točivým momentem 500 Nm je technickým vrcholem čtyřválcových dieselů u Volkswagenu (Passat B8, Tiguan, Arteon). Využívá dvě turbodmychadla a vysokotlaké vstřikování s tlakem až 2500 bar.'
            },
            {
                title: 'Hlavní slabiny a rizika',
                items: [
                    { label: 'EGR Chladič v2', text: 'Nejčastější závada. Chladič zpětného vedení výfukových plynů propouští chladicí kapalinu. Pokud ji motor nasaje, hrozí ohnutí ojnic vlivem nestlačitelnosti kapaliny.' },
                    { label: 'Elektronická vodní pumpa', text: 'Regulovatelná vodní pumpa často selhává v elektrické části nebo začne téct už kolem 80-100 tisíc km. Hrozí lokální přehřátí hlavy.' },
                    { label: 'Degradace olejové náplně', text: 'Motor je extrémně tepelně namáhán. Interval 30 000 km je vražedný pro turbodmychadla, která se ucpávají karbonem.' },
                    { label: 'Mikrotrhliny hlavy', text: 'U silně namáhaných kusů (tempomat 200 km/h) dochází k mikrotrhlinám mezi ventily vlivem teplotní dilatace.' }
                ]
            },
            {
                title: 'Fakta z naší dílny',
                items: [
                    { label: 'Tlak oleje', text: 'Při provozu na LongLife olej klesá mazací tlak na volnoběh o 15-20% po ujetí prvních 15k km.' },
                    { label: 'Turbo regulace', text: 'V 90% případů výpadku výkonu je na vině zatuhlá geometrie menšího turbodmychadla.' }
                ]
            },
            {
                title: 'Doporučení technika',
                highlight: 'Měňte olej maximálně po 10 000 - 12 000 km. Při nájezdu nad 150 000 km doporučujeme preventivní výměnu EGR chladiče a kontrolu těsnosti chladicí soustavy.'
            }
        ]
    },
    'bmw-n47-timing-chain': {
        title: 'BMW N47: Rozvody a další chronické závady',
        subtitle: 'Je motor N47 opravdu tak nespolehlivý, jak se říká?',
        author: 'Specialista BMW',
        date: '5. 2. 2026',
        readTime: '12 min',
        image: 'https://images.unsplash.com/photo-1552519507-da3b142c6e3d?w=1200&h=800&fit=crop&fm=webp',
        sections: [
            {
                title: 'Prokletí zadních rozvodů',
                content: 'Hlavním problémem motoru N47 (2.0d) je umístění rozvodového řetězu na zadní straně motoru (u převodovky). Pro jakoukoli manipulaci s rozvody musí motor z vozu ven. Řetězy se vytahují vlivem slabého materiálu čepů.'
            },
            {
                title: 'Na co si dát pozor',
                items: [
                    { label: 'Slabé vodící lišty', text: 'Plastové vodící lišty křehnou a praskají. Úlomky ucpávají olejové čerpadlo.' },
                    { label: 'Vířivé klapky sání', text: 'Plastové klapky se uvolní v uložení a mohou být nasáty do spalovacího prostoru. Destrukce pístu a ventilů zaručena.' },
                    { label: 'Vysokotlaké čerpadlo CP4', text: 'Bosch CP4 je citlivé na mazivost nafty. Pokud se přidře, pošle kovové špony do celého systému včetně nádrže.' }
                ]
            },
            {
                title: 'Kritické hodnoty',
                items: [
                    { label: 'Tolerance řetězu', text: 'Prodloužení o více než 5mm oproti novému dílu znamená riziko přeskočení.' },
                    { label: 'Tlak nafty', text: 'Kolísání tlaku v railu o více než 50 bar signalizuje počátek konce čerpadla.' }
                ]
            },
            {
                title: 'Verdikt technika',
                highlight: 'Po roce 2011 (verze N47T) došlo k vylepšení napínáků, ale problém přetrvává. Rozvody doporučujeme měnit preventivně každých 150 000 km, u vozů s častými studenými starty dříve.'
            }
        ]
    },
    'ford-ecoblue-injector-replacement': {
        title: 'Ford 2.0 EcoBlue: Revoluční, ale náročný',
        subtitle: 'Problémy rozvodů v oleji a citlivých vstřikovačů.',
        author: 'Mechanik Ford',
        date: '28. 1. 2026',
        readTime: '6 min',
        image: 'https://images.unsplash.com/photo-1503376780353-7e6692767b70?w=1200&h=800&fit=crop&fm=webp',
        sections: [
            {
                title: 'Rozvody BIO (Belt In Oil)',
                content: 'Ford u motoru EcoBlue (Transit, Custom, Ranger) přešel na rozvodový řemen máčený v oleji. Teoretický interval je 240 000 km, reálně řemeny selhávají mnohem dříve.'
            },
            {
                title: 'Kritické body',
                items: [
                    { label: 'Drolení řemene', text: 'Chemie v oleji reaguje s materiálem řemene. Odpadní guma vytváří "bahno", které ucpává sací koš olejového čerpadla.' },
                    { label: 'Klepání vstřikovačů', text: 'Vstřikovače Continental jsou extrémně citlivé. Špatná nafta způsobuje klepání, které může propálit píst.' },
                    { label: 'Turbo regulace', text: 'Elektrický ovladač turba (Actuator) často selhává vlivem vibrací a teplot.' }
                ]
            },
            {
                title: 'Servisní fakta',
                items: [
                    { label: 'Průchodnost koše', text: 'Při kontrole motorů s 150k km nacházíme olejový koš ucpán v průměru z 40-60%.' },
                    { label: 'Olejová norma', text: 'Použití jiného oleje než 0W-30 WSS-M2C950-A znamená okamžitou degradaci řemene.' }
                ]
            },
            {
                title: 'Zlatá rada',
                highlight: 'Nepřekračujte interval výměny oleje 15 000 km. Rozvody nechte vyměnit nejpozději ve 150 000 km spolu s vyčištěním olejové vany a sacího koše.'
            }
        ]
    },
    'vw-30-tdi-v6-issues': {
        title: 'VW/Audi 3.0 TDI V6 (EA897) - Výkon vs. Údržba',
        subtitle: 'Analýza motorů CCWA, CDUC, CKVB a dalších.',
        author: 'Specialista V6 Diesel',
        date: '12. 2. 2026',
        readTime: '10 min',
        image: 'https://images.unsplash.com/photo-1449965408869-eaa3f722e40d?w=1200&h=800&fit=crop&fm=webp',
        sections: [
            {
                title: 'Technika šestiválce',
                content: 'Třílitrové motory TDI jsou synonymem pro dálniční křižníky. Nabízejí skvělý zátah, ale jejich údržba po nájezdu 200 000 km vyžaduje hlubokou peněženku.'
            },
            {
                title: 'Časté závady',
                items: [
                    { label: 'Horní napínáky řetězu', text: 'Při startu slyšíte zachrastění? Horní hydraulické napínáky nedrží tlak. Pokud řetěz přeskočí, oprava stojí desítky tisíc.' },
                    { label: 'Úniky chladicí kapaliny', text: 'V prostoru mezi válci "véčkem" se hromadí voda. Na vině je plastová příruba nebo vadný ventil topení.' },
                    { label: 'Opotřebení vaček', text: 'U verzí Euro 5 dochází k nadměrnému opotřebení vačkových hřídelí vlivem špatné povrchové úpravy.' }
                ]
            },
            {
                title: 'Servisní data',
                items: [
                    { label: 'Vsuvka vačky', text: 'U novějších verzí (200kW+) se vačky mohou pootočit na lisovaném spoji, což rozhodí časování.' },
                    { label: 'DPF filtr', text: 'Při převaze městského provozu se filtr ucpává popílkem už kolem 180-200k km.' }
                ]
            },
            {
                title: 'Doporučení',
                highlight: 'Při nákupu ojetiny trvejte na poslechu studeného startu. Pokud chrastění trvá déle než 2 s, počítejte s brzkou investicí do rozvodů (motor musí ven).'
            }
        ]
    },
    'skoda-12-tsi-evolution': {
        title: 'Škoda 1.2 TSI: Evoluce od řetězu k řemenu',
        subtitle: 'Rozdíly mezi EA111 a EA211, které vám ušetří peníze.',
        author: 'Diagnostik YourBrand',
        date: '15. 2. 2026',
        readTime: '7 min',
        image: 'https://images.unsplash.com/photo-1619642751034-765dfdf7c58e?w=1200&h=800&fit=crop&fm=webp',
        sections: [
            {
                title: 'Stará škola EA111 (řetěz)',
                content: 'První generace 1.2 TSI (Fabia II, Octavia II) trpěla na vytahování rozvodového řetězu. Výrobce několikrát měnil dodavatele, ale problém se definitivně vyřešil až nástupem nové konstrukce.'
            },
            {
                title: 'Nová síla EA211 (řemen)',
                content: 'Nová generace (Octavia III, Fabia III) má rozvody poháněné řemenem. Motor je otočen o 180 stupňů, výfukové svody jsou vzadu a hlava má integrované chlazené svody.'
            },
            {
                title: 'Srovnání rizik',
                items: [
                    { label: 'EA111: Přeskočení řetězu', text: 'Může se stát i při parkování v kopci přes zařazený rychlostní stupeň bez ruční brzdy.' },
                    { label: 'EA111: Turbo regulace', text: 'Zatuhávající tlapka obtokového ventilu turba způsobuje pád do nouzového režimu.' },
                    { label: 'EA211: Úniky vody', text: 'Sdružený termostat s vodní pumpou je z plastu a po 5-6 letech začíná prosakovat.' },
                    { label: 'EA211: Spotřeba oleje', text: 'U raných kusů hrozí ucpání pístních kroužků karbonem vlivem dlouhých intervalů.' }
                ]
            },
            {
                title: 'Závěr specialisty',
                highlight: 'Hledejte vozy s motorem EA211 (rozvody řemenem). Pokud máte starší EA111, nechte preventivně vyměnit rozvodovou sadu za poslední modifikovanou verzi.'
            }
        ]
    },
    'vw-20-tdi-ea288-vs-ea189': {
        title: '2.0 TDI: Rozdíly mezi legendou EA189 a modernou EA288',
        subtitle: 'Která generace je spolehlivější a proč?',
        author: 'Technik VAG Specialista',
        date: '16. 2. 2026',
        readTime: '11 min',
        image: 'https://images.unsplash.com/photo-1580273916550-e323be2ae537?w=1200&h=800&fit=crop&fm=webp',
        sections: [
            {
                title: 'EA189: Dieselgate a mechanika',
                content: 'EA189 (Octavia II facelift, Superb II) je robustní motor, ale potrápila ho kauza Dieselgate. Mechanicky je odolný, až na pohon olejového čerpadla u starších verzí.'
            },
            {
                title: 'EA288: Modulární revoluce',
                content: 'EA288 (Octavia III, Passat B8) přinesla vodní mezichladič a velmi složitý tepelný management. Motor se rychleji hřeje, což prospívá emisím, ale ne vždy spolehlivosti.'
            },
            {
                title: 'Kritické srovnání',
                items: [
                    { label: 'Vstřikovací systém', text: 'EA189 používá piezo Bosch (velmi drahé), EA288 přešel na elektromagnetické (levnější a spolehlivější).' },
                    { label: 'Rozvody', text: 'EA288 má složitější rozvody pohánějící i vodní pumpu s clonou, která ráda zatuhává a motor se přehřívá.' },
                    { label: 'Olejové čerpadlo', text: 'EA288 má olejové čerpadlo hnané gumovým řemínkem v oleji. Nutná kontrola po 200k km!' }
                ]
            },
            {
                title: 'Tip pro majitele',
                highlight: 'U EA288 sledujte pečlivě budík teploty. Pokud začne kolísat, měňte vodní pumpu i s rozvody dříve, než uvaříte motor.'
            }
        ]
    },
    'mercedes-om651-common-faults': {
        title: 'Mercedes OM651: Motor, který rozhýbal miliony vozů',
        subtitle: 'Analýza spolehlivosti ve Sprinterech i třídě E.',
        author: 'Mechanik MB',
        date: '18. 2. 2026',
        readTime: '14 min',
        image: 'https://images.unsplash.com/photo-1563720360172-67b8f3dce741?w=1200&h=800&fit=crop&fm=webp',
        sections: [
            {
                title: 'Pracovní kůň se slabinou',
                content: 'OM651 (2.2 CDI) najdete snad ve všem od Mercedesu. Přestože zvládne 500 000 km, má své specifické "vrtouchy".'
            },
            {
                title: 'Na co si dát pozor',
                items: [
                    { label: 'Jednořadý rozvodový řetěz', text: 'Řetěz je na zadní straně a je pouze jednořadý. Vydrží méně než starší dvouřadé. Nutná kontrola napínáku.' },
                    { label: 'Vstřikovače Delphi', text: 'Rané verze s piezo vstřikovači Delphi byly katastrofální. Mercedes je v rámci svolávaček měnil za klasické.' },
                    { label: 'Vodní čerpadlo a příruba', text: 'Chladicí kapalina ráda uniká přes plastovou přírubu na motoru nebo vadnou pumpu.' }
                ]
            },
            {
                title: 'Dílenské postřehy',
                items: [
                    { label: 'Olej ve svazku', text: 'Olej se může kapilárně šířit z vadného čidla tlaku až do řídicí jednotky motoru.' },
                    { label: 'Uložení kliky', text: 'U verzí 125kW+ dochází při zanedbaném servisu k protočení ložiska na klice.' }
                ]
            },
            {
                title: 'Rada na závěr',
                highlight: 'Nepodceňujte úniky vody. I malá ztráta může znamenat prasknutí plastové příruby v nejméně vhodnou chvíli a rychlé přehřátí.'
            }
        ]
    },
    'psa-16-bluehdi-adblue-fails': {
        title: 'PSA 1.6 BlueHdi: Skvělá spotřeba vs. AdBlue noční můra',
        subtitle: 'Proč tyto motory padají do nouzového režimu?',
        author: 'Specialista Peugeot/Citroën',
        date: '20. 2. 2026',
        readTime: '9 min',
        image: 'https://images.unsplash.com/photo-1492144534655-ae79c964c9d7?w=1200&h=800&fit=crop&fm=webp',
        sections: [
            {
                title: 'Moderní diesel s háčkem',
                content: 'Motor 1.6 BlueHDi (88/73 kW) je tichý a úsporný. Bohužel jeho emisní systém je zdrojem častých vrásek majitelů.'
            },
            {
                title: 'Kritické závady',
                items: [
                    { label: 'AdBlue nádrž', text: 'Systém má čerpadlo i elektroniku integrovanou v nádrži. Pokud selže čerpadlo, mění se celá nádrž (cca 25-30 tisíc Kč).' },
                    { label: 'Krystalizace močoviny', text: 'AdBlue krystalizuje a ucpává vstřikovač močoviny ve výfuku. Stačí jen pár kapek na špatném místě.' },
                    { label: 'Rozvodový řetěz vaček', text: 'Kromě hlavního řemenu mají 16V verze i malý řetízek mezi vačkami, který se časem vytahuje a chrastí.' }
                ]
            },
            {
                title: 'Jak ušetřit?',
                highlight: 'Doporučujeme používat aditiva do AdBlue, která zabraňují krystalizaci (např. Tunap). Olej měňte striktně po 15 000 km, řetízek vaček nechte prověřit po 150 000 km.'
            }
        ]
    },
    'volvo-vea-oil-consumption': {
        title: 'Volvo VEA (D4/D5): Výkon vykoupený spotřebou oleje',
        subtitle: 'Analýza nové generace motorů Volvo od roku 2014.',
        author: 'Specialista Volvo',
        date: '22. 2. 2026',
        readTime: '13 min',
        image: 'https://images.unsplash.com/photo-1549399542-7e3f8b79c341?w=1200&h=800&fit=crop&fm=webp',
        sections: [
            {
                title: 'Konec pětiválců, nástup VEA',
                content: 'Volvo nahradilo legendární pětiválce unifikovanými čtyřválci. Jsou sice lehčí a silnější, ale první série (do r. 2017) měly vážný konstrukční problém.'
            },
            {
                title: 'Problémy a jejich řešení',
                items: [
                    { label: 'Pístní kroužky', text: 'Zcela zásadní problém. Neadekvátní tvar stíracích kroužků způsobuje extrémní spotřebu oleje (i 1l na 1000km). Nutná výměna pístů.' },
                    { label: 'Praskání bloku', text: 'U extrémně silných verzí (D5 s PowerPulse) se občas objevují mikrotrhliny v horní části bloku.' },
                    { label: 'EGR ventil', text: 'Ucpává se rekordním tempem. Volvo několikrát měnilo konstrukci chladiče i ventilu.' }
                ]
            },
            {
                title: 'Fakta z dálnic',
                items: [
                    { label: 'PowerPulse hadice', text: 'Gumová hadice na stlačený vzduch u D5 často praská. Motor pak ztratí počáteční agilitu.' },
                    { label: 'Vstřikovací technologie i-Art', text: 'Každý vstřikovač má své vlastní čidlo tlaku. Funguje skvěle, dokud nenaberete špatnou naftu.' }
                ]
            },
            {
                title: 'Verdikt',
                highlight: 'Při koupi ojetého Volva VEA trvejte na historii ohledně spotřeby oleje. Verze po roce 2017 mají již modifikované písty a jsou mnohem sázkou na jistotu.'
            }
        ]
    },
    'hyundai-kia-17-crdi-reliability': {
        title: 'Hyundai/Kia 1.7 CRDi: Korejský dříč bez větších chyb',
        subtitle: 'Proč je tento motor jednou z nejlepších ojetin na trhu?',
        author: 'Technik korejských vozů',
        date: '24. 2. 2026',
        readTime: '8 min',
        image: 'https://images.unsplash.com/photo-1533473359331-0135ef1b58bf?w=1200&h=800&fit=crop&fm=webp',
        sections: [
            {
                title: 'Jednoduchost vyhrává',
                content: 'Motor D4FD (i30, i40, Tucson, Sportage) patří k tomu nejlepšímu, co v naftě můžete mít. Nemá zásadní konstrukční vady, ale pár drobností se najde.'
            },
            {
                title: 'Pár slabých míst',
                items: [
                    { label: 'Těsnění pod hlavou', text: 'U raných verzí do r. 2013 občas podfoukne těsnění. Projevuje se tlakováním chladicího systému.' },
                    { label: 'Dvouhmotový setrvačník', text: 'Při městském provozu odchází kolem 150 000 km. Často i s drahým aktuátorem spojky (u DCT).' },
                    { label: 'Průnik nafty do oleje', text: 'Při přerušovaných regeneracích DPF přibývá olej. Sledujte hladinu!' }
                ]
            },
            {
                title: 'Hodnocení',
                highlight: 'Jeden z nejspolehlivějších moderních dieselů. Stačí mu včas měnit olej a palivový filtr (každých 30k km) a odvděčí se nájezdem přes 300 000 km bez větších investic.'
            }
        ]
    }
};

export const TechArticleDetailPage: React.FC = () => {
    const { id } = useParams<{ id: string }>();
    const navigate = useNavigate();
    const article = id ? (() => {
        const normalizedId = id.toLowerCase().replace(/\/$/, '');
        return articleContent[normalizedId] ? { ...articleContent[normalizedId], id: normalizedId } : null;
    })() : null;

    useEffect(() => {
        window.scrollTo(0, 0);
        if (!article) {
            navigate('/tech-guide');
        }
    }, [article, navigate]);

    if (!article) return null;

    return (
        <div className="min-h-screen font-outfit bg-bg-dark text-white">
            <SEO
                title={`${article.title} | Technický rádce YourBrand`}
                description={`${article.subtitle} Detailní expertní analýza motoru přímo z naší praxe a zkušeností v YourCity.`}
                article={true}
                author={article.author}
                publishedTime={article.date}
                ogImage={article.image.startsWith('http') ? article.image : `https://www.yourdomain.com${article.image}`}
                ogType="article"
                keywords={`${article.title.replace(/ /g, ', ')}, repase, závady, porucha, oprava, údržba`}
                canonical={`https://www.yourdomain.com/tech-guide/${article.id}`}
            />
            <Navbar />

            <div className="pt-32 pb-20">
                {/* Header Section */}
                <div className="container-full mb-12">
                    <Link to="/tech-guide" className="inline-flex items-center gap-2 text-text-muted hover:text-orange transition-colors mb-12 font-bold uppercase tracking-widest text-xs">
                        <ChevronLeft size={16} /> Zpět do rádce
                    </Link>

                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="max-w-4xl"
                    >
                        <div className="flex items-center gap-4 mb-6">
                            <span className="bg-orange/10 text-orange border border-orange/20 px-4 py-1 rounded-full text-[10px] font-black uppercase tracking-widest">
                                Odborný článek
                            </span>
                            <div className="flex items-center gap-4 text-text-muted text-[10px] font-bold uppercase tracking-widest">
                                <span className="flex items-center gap-1.5"><Clock size={12} /> {article.readTime} čtení</span>
                                <span>{article.date}</span>
                            </div>
                        </div>
                        <h1 className="text-4xl md:text-6xl lg:text-7xl font-black uppercase tracking-tighter leading-[0.95] mb-8">
                            {article.title}
                        </h1>
                        <p className="text-xl md:text-2xl text-text-muted leading-relaxed font-medium">
                            {article.subtitle}
                        </p>
                    </motion.div>
                </div>

                {/* Cover Image */}
                <motion.div
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="container-full mb-20 md:mb-32"
                >
                    <div className="rounded-[3rem] overflow-hidden aspect-[16/9] md:aspect-[21/9] border border-white/10 shadow-3xl">
                        {article.image.startsWith('http') ? (
                            <img src={article.image} alt={article.title} className="w-full h-full object-cover" />
                        ) : (
                            <ResponsiveImage
                                src={article.image}
                                alt={article.title}
                                className="w-full h-full object-cover"
                                sizes="100vw"
                                fetchPriority="high"
                            />
                        )}
                    </div>
                </motion.div>

                {/* Content Section */}
                <div className="container-full">
                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-16 md:gap-24">
                        {/* Sidebar Info */}
                        <div className="lg:col-span-4 space-y-12">
                            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-6">
                                <div className="glass-card p-10 border border-white/10">
                                    <h4 className="text-lg font-black uppercase tracking-tight mb-6 flex items-center gap-2">
                                        <User size={18} className="text-orange" /> Autor článku
                                    </h4>
                                    <p className="font-bold text-xl mb-1">{article.author}</p>
                                    <p className="text-text-muted text-sm">Specialista na repase motorů</p>
                                    <div className="mt-8 pt-8 border-t border-white/5">
                                        <p className="text-xs text-text-muted leading-relaxed uppercase font-bold tracking-widest mb-4">Garantujeme pravdivost dat</p>
                                        <div className="flex items-center gap-2 text-green-400 font-bold text-xs italic">
                                            <CheckCircle2 size={14} /> Ověřeno v praxi na dílně
                                        </div>
                                    </div>
                                </div>

                                <div className="glass-card p-10 bg-orange/5 border border-orange/10">
                                    <div className="w-12 h-12 bg-orange/20 rounded-2xl flex items-center justify-center text-orange mb-6">
                                        <AlertTriangle size={24} />
                                    </div>
                                    <h4 className="text-xl font-black uppercase tracking-tight mb-4">Máte tento motor?</h4>
                                    <p className="text-text-muted text-sm leading-relaxed mb-8">
                                        Pokud pozorujete neobvyklé zvuky, úbytky vody nebo pokles výkonu, neváhejte nás kontaktovat pro nezávaznou konzultaci.
                                    </p>
                                    <Link to="/#contact-form" className="w-full block py-4 bg-orange text-center rounded-xl font-black text-[10px] uppercase tracking-widest hover:scale-105 transition-transform shadow-glow">
                                        Poptat servis
                                    </Link>
                                </div>
                            </div>

                            <div className="glass-card p-8 border border-white/10 bg-white/5">
                                <h4 className="text-sm font-black uppercase tracking-widest mb-6 flex items-center gap-2">
                                    <Settings size={16} className="text-text-muted" /> Související témata
                                </h4>
                                <div className="space-y-3">
                                    {['Repase turbodmychadel', 'Čištění DPF', 'Diagnostika paliva', 'Výměna rozvodů'].map(t => (
                                        <div key={t} className="flex items-center gap-3 text-sm text-text-muted hover:text-white cursor-pointer transition-colors group">
                                            <Wrench size={14} className="group-hover:text-orange" />
                                            <span>{t}</span>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>

                        {/* Article Main Text */}
                        <div className="lg:col-span-8 space-y-16">
                            {article.sections.map((section: any, idx: number) => (
                                <motion.section
                                    key={idx}
                                    initial={{ opacity: 0, x: 20 }}
                                    whileInView={{ opacity: 1, x: 0 }}
                                    viewport={{ once: true }}
                                    className="space-y-8"
                                >
                                    <h3 className="text-3xl md:text-4xl font-black uppercase tracking-tight flex items-center gap-4">
                                        <span className="text-orange">/</span> {section.title}
                                    </h3>

                                    {section.content && (
                                        <p className="text-lg md:text-xl text-text-muted leading-relaxed">
                                            {section.content}
                                        </p>
                                    )}

                                    {section.items && (
                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                            {section.items.map((item: any, i: number) => (
                                                <div key={i} className="p-6 bg-white/5 rounded-2xl border border-white/5 hover:border-white/10 transition-colors group">
                                                    <h5 className="font-black text-white uppercase tracking-wider text-xs mb-3 flex items-center gap-2">
                                                        <ShieldAlert size={14} className="text-orange" />
                                                        {item.label}
                                                    </h5>
                                                    <p className="text-text-muted text-sm leading-relaxed">{item.text}</p>
                                                </div>
                                            ))}
                                        </div>
                                    )}

                                    {section.highlight && (
                                        <div className="p-10 md:p-12 bg-white rounded-[2rem] text-black shadow-glow-light">
                                            <div className="flex items-center gap-4 mb-6">
                                                <Info size={32} className="text-orange shrink-0" />
                                                <h4 className="text-2xl font-black uppercase tracking-tight">Klíčové doporučení technika</h4>
                                            </div>
                                            <p className="text-xl md:text-2xl font-medium leading-relaxed italic">
                                                "{section.highlight}"
                                            </p>
                                        </div>
                                    )}
                                </motion.section>
                            ))}

                            {/* Related Motors Section */}
                            <div className="pt-20 border-t border-white/10">
                                <h4 className="text-2xl font-black uppercase tracking-tight mb-8">Dostupné motory pro tuto značku</h4>
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                                    {motors
                                        .filter(m => {
                                            const brand = article.id.split('-')[0].toLowerCase();
                                            return m.brand.toLowerCase() === brand;
                                        })
                                        .slice(0, 2)
                                        .map((motor, i) => (
                                            <Link
                                                key={i}
                                                to={`/motors`}
                                                className="glass-card p-6 border border-white/10 hover:border-orange/40 transition-all flex items-center gap-6 group"
                                            >
                                                <div className="w-20 h-20 bg-white/5 rounded-xl overflow-hidden shrink-0">
                                                    <img
                                                        src={getImageUrl(motor.image)}
                                                        alt={motor.name}
                                                        className="w-full h-full object-contain p-2 group-hover:scale-110 transition-transform"
                                                        onError={(e) => {
                                                            e.currentTarget.src = '/engine-transparent-v2.jpg';
                                                            e.currentTarget.onerror = null;
                                                        }}
                                                    />
                                                </div>
                                                <div>
                                                    <h5 className="font-bold text-white mb-1 group-hover:text-orange transition-colors">{motor.name}</h5>
                                                    <p className="text-xs text-text-muted uppercase tracking-wider font-black">{motor.price.toLocaleString()} Kč</p>
                                                </div>
                                                <ArrowRight size={16} className="ml-auto opacity-0 group-hover:opacity-100 group-hover:translate-x-1 transition-all text-orange" />
                                            </Link>
                                        ))}
                                </div>
                            </div>

                            {/* CTA Bottom */}
                            <div className="pt-20 border-t border-white/10">
                                <h4 className="text-2xl font-black uppercase tracking-tight mb-8">Zajímá vás více?</h4>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <Link to="/tech-guide" className="p-6 rounded-2xl border border-white/10 font-bold hover:bg-white/5 transition-all flex items-center justify-between group">
                                        Všechny články v rádci
                                        <ChevronLeft size={20} className="rotate-180 group-hover:translate-x-2 transition-transform text-orange" />
                                    </Link>
                                    <Link to="/motors" className="p-6 rounded-2xl bg-white text-black font-black uppercase tracking-widest text-[10px] hover:bg-orange hover:text-white transition-all flex items-center justify-between group shadow-lg">
                                        Aktuální nabídka motorů
                                        <ChevronLeft size={20} className="rotate-180 group-hover:translate-x-2 transition-transform" />
                                    </Link>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <Footer />
        </div>
    );
};
