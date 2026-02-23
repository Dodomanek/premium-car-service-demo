export interface Product {
    id: string;
    name: string;
    price: string;
    description: string;
    image: string;
    category: 'Aditiva' | 'Ostatní';
}

export const products: Product[] = [
    {
        id: 'metaltec-1-250ml',
        name: 'Metaltec-1 250 ml',
        price: '749 Kč',
        description: 'METALTEC-1 prodlužuje životnost kovových částí. Nová generace kondicionéru kovů efektivně snižuje tření, zvyšuje životnost dílů, snižuje spotřebu paliva a zvyšuje výkon motoru. Přípravek je možné smíchat s převodovými oleji, syntetickými a minerálními oleji, hydraulickými tekutinami a stálými vazelínami. Vhodný pro automobily, motocykly, i pro údržbu v domácnosti (zámky, panty, nářadí).',
        image: 'https://static.wixstatic.com/media/55e197_2c6c5bb634f14bf89d092495cc4c2a63~mv2.png/v1/fill/w_900,h_1020,al_c,q_90,usm_0.66_1.00_0.01,enc_avif,quality_auto/55e197_2c6c5bb634f14bf89d092495cc4c2a63~mv2.png',
        category: 'Aditiva'
    },
    {
        id: 'metaltec-1-1l',
        name: 'Metaltec-1 1L',
        price: '2 749 Kč',
        description: 'Výhodné litrové balení kondicionéru kovů METALTEC-1. Prodlužuje životnost kovových částí, efektivně snižuje tření a zvyšuje výkon motoru při současném snížení spotřeby paliva. Mísitelný se všemi typy olejů a hydraulických kapalin. Ideální pro větší servisy nebo pravidelnou údržbu vozového parku.',
        image: 'https://static.wixstatic.com/media/55e197_b1048e28d0934061868fa0ef0e336ed6~mv2.png/v1/fill/w_800,h_1200,al_c,q_90,usm_0.66_1.00_0.01,enc_avif,quality_auto/55e197_b1048e28d0934061868fa0ef0e336ed6~mv2.png',
        category: 'Aditiva'
    },
    {
        id: 'metaltec-s',
        name: 'METALTEC-S (Multifunkční sprej)',
        price: '749 Kč',
        description: 'Multifunkční sprej s vysokou mazací schopností. Uvolňuje pohyblivé části, má vysokou přilnavost a vynikající odolnost proti silnému tření. Zároveň konzervuje a odpuzuje vodu i nečistoty. Obsahuje technologii kondicionéru kovů pro maximální ochranu ošetřených ploch.',
        image: 'https://static.wixstatic.com/media/55e197_c6b5a69e6f6b44cb8a2dc41b1e42a24c~mv2.png/v1/fill/w_864,h_1184,al_c,q_90,enc_avif,quality_auto/55e197_c6b5a69e6f6b44cb8a2dc41b1e42a24c~mv2.png',
        category: 'Aditiva'
    }
];
