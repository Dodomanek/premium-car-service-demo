# Premium Car Service & E-commerce Template
**Modern React Single Page Application (SPA) tailored for automotive services, mechanics, and parts sales.**

---

## 🇬🇧 English Documentation

### 🚀 Core Features & Capabilities

**Frontend & User Experience (UX/UI)**
*   **Modern Premium Design:** Developed with Tailwind CSS emphasizing "Glassmorphism" and high-end automotive aesthetics.
*   **Silky Smooth Animations:** Powered by Framer Motion. From page transitions to complex scroll-reveal effects and a 3D Interactive Engine model.
*   **Fully Responsive & Mobile-First:** Specialized mobile layouts (e.g., full-bleed inquiry forms and elegant off-canvas menus) alongside ultra-wide desktop enhancements.
*   **Service Inquiry Wizard:** Multi-step intelligent booking form that captures vehicle details, required services, urgency, and contact info intuitively.
*   **Advanced Engine/Parts Catalog:** Real-time filtering, robust search, tag systems, and detailed modal views for individual products.
*   **Tech Guide & Content Hub:** Built-in section for technical articles, FAQs, and a dedicated expert Q&A area to boost authority.
*   **Dynamic SEO Architecture:** Inbuilt `react-helmet-async` generating dynamic meta titles, descriptions, canonical URLs, and structured Schema.org JSON-LD data for maximum search engine visibility.
*   **Multi-Currency Support:** Built-in Context Provider enabling seamless toggling between currencies (e.g., EUR/CZK) across the entire application interface and product pricing.

**Backend & Administrative Infrastructure**
*   **Secure Admin Dashboard:** Protected routes utilizing Firebase Authentication.
*   **Real-time Database:** Integration with Firebase Firestore for instant updates without page reloads.
*   **Inquiry Management (CRM):** A dedicated Admin interface to track, filter, manage statuses (New, Responded, Completed), and directly respond to customer inquiries.
*   **Inventory Management:** Full CRUD (Create, Read, Update, Delete) capabilities for the motors/parts catalog directly from the visual dashboard.
*   **Sales Hub (Partner Portal):** A separate protected area for B2B partners or external sales representatives to view specialized inventory and instructions.
*   **Analytics & SEO Hub:** Custom admin views combining data and content optimization inputs.
*   **Automated Email Notifications:** Connected to a PHP backend (e.g., Wedos or similar hosting) to send immediate email notifications to both the site owner and the customer upon form submissions.
*   **AI Integration Ready:** Architecture capable of interpreting inquiries and executing automated searches/responses using AI APIs (e.g., Gemini).

### 🛠️ Client Setup Instructions (What you need to connect)

To deploy and fully utilize this template, the client needs to set up the following 3rd-party services and configure the environmental variables:

1.  **Firebase Connection (Database & Auth):**
    *   Create a project at [Firebase Console](https://console.firebase.google.com/).
    *   Enable **Firestore Database** and **Authentication** (Email/Password provider).
    *   Find your Firebase config keys and update `src/config/firebase.ts`.
    *   *Required Keys:* `apiKey`, `authDomain`, `projectId`, `storageBucket`, `messagingSenderId`, `appId`.

2.  **Email Sending Server (PHP / SMTP):**
    *   The application communicates with a backend PHP script (e.g., `send-mail.php`) to dispatch emails.
    *   You must configure the PHP script with your SMTP credentials (Host, Username, Password, Port).
    *   Ensure the API endpoint in the frontend fetches points to your live PHP script.

3.  **Deployment (Vite Build):**
    *   Ensure Node.js is installed. Run `npm install` to gather dependencies.
    *   Run `npm run build` to generate the production-ready static files in the `/dist` directory.
    *   Upload the contents of `/dist` to your hosting provider (e.g., Apache/Nginx, Vercel, Netlify).
    *   *Note:* Ensure routing fallback is set up on your server (e.g., `.htaccess` for Apache) so direct links to subpages work within the React Router SPA.

---

## 🇨🇿 Česká Dokumentace

### 🚀 Přehled funkcí a vlastností aplikace

**Frontend a Uživatelské prostředí (UX/UI)**
*   **Prémiový moderní design:** Postaveno na Tailwind CSS s využitím "Glassmorphismu", rozostřených vrstev a luxusní černo-oranžové estetiky.
*   **Pokročilé plynulé animace:** Nativní integrace knihovny Framer Motion. Aplikace obsahuje scrollovací efekty, plynulé přechody mezi stránkami a interaktivní 3D model motoru s vysvětlivkami.
*   **Precizní responzivita (Mobile-First):** Speciálně laděno pro mobilní zařízení. Rozbalovací celoobrazovková menu pro navigaci a formuláře roztažené přes celý displej zabraňující nechtěnému posouvání.
*   **Inteligentní poptávkový průvodce (Wizard):** Několikakrokový dotazník, který uživatele provede výběrem vozu, závady a termínu formou interaktivních tlačítek.
*   **Katalog motorů / produktů:** Realtime vyhledávání, filtrace podle značek a dostupnosti, interaktivní karty s detailními parametry produktů.
*   **Sekce pro experty (Rádce, Poradna):** Zabudovaný prostor pro publikaci SEO článků, častých dotazů a technické poradny, která buduje důvěryhodnost.
*   **Maximalizované SEO (Search Engine Optimization):** Dynamické generování Meta tagů, titulků, Canonical linků a strukturovaných dat (Schema.org JSON-LD) u každé podstránky a článku.
*   **Více měn (CZK / EUR):** Vestavěný přepínač, který okamžitě a globálně změní měnu napříč celým uživatelským rozhraním a rozpočtem bez načítání.

**Backend a Administrátorská zóna**
*   **Zabezpečený Admin Panel:** Skryté rozhraní chráněné přihlášením (Firebase Auth).
*   **Databáze v reálném čase:** Veškeré změny v dostupnosti motorů nebo stavech poptávek se ukládají a ihned reflektují z cloudové databáze (Firebase Firestore).
*   **Vestavěné miniaturní CRM:** Kompletní výpis přijatých poptávek. Možnost měnit jejich stav (Nová, Vyřízeno), vyhledávat v nich a přímo vidět přiřazená vozidla.
*   **Správa inventáře produktů:** Přidávání, úprava a mazání motorů v e-shopu/katalogu přímo z grafického rozhraní bez znalosti kódu.
*   **Sales Hub (Zóna pro prodejce):** Externí přihlašovací portál pro velkoobchodní partnery či mechaniky.
*   **Automatické E-maily:** Odesílání notifikací zprostředkovaných přes PHP skripty přímo na váš e-mail a e-mail zákazníka ve formátu hezké šablony.
*   **Možnost AI (Umělá Inteligence):** Systém obsahuje přípravu pro aktivaci AI asistenčních botů rozeznávajících poptávky podle textu.

### 🛠️ Návod k napojení pro klienta (Co musíte nastavit)

Aby šablona ožila a komunikovala se světem (ukládala data, posílala e-maily), musí nový majitel napojit své vlastní služby podle těchto kroků:

1.  **Napojení databáze a přihlášení (Firebase):**
    *   Jděte na [Firebase Console](https://console.firebase.google.com/) a vytvořte nový projekt zdarma.
    *   Aktivujte v menu **Firestore Database** a v sekci **Authentication** povolte přihlášení úvodem E-mail/heslo.
    *   V sekci "Project settings" (ozubené kolo) najděte konfigurační klíče a zkopírujte je do zdrojového kódu do souboru: `src/config/firebase.ts`.
    *   *(Klíče k úpravě: `apiKey`, `authDomain`, `projectId` atd.)*

2.  **Základna pro odesílání E-mailů (PHP / SMTP):**
    *   Aby z kontaktních formulářů chodily emaily, je potřeba mít na vašem hostingu nahraný PHP skript (např. `send-mail.php`), přes který se to posílá.
    *   V tomto PHP skriptu je nutné vyplnit vaše SMTP přihlašovací údaje (Hostitel, Uživatel - váš e-mail, Heslo).
    *   Frontendové formuláře pak budou mluvit s touto PHP bránou k odeslání zprávy.

3.  **Spuštění a nasazení na server (Build):**
    *   Stáhněte si NodeJS. V příkazovém řádku složky zadejte `npm install` (stáhne balíčky).
    *   Příkazem `npm run build` se celý velký projekt "zkomprimuje" do složky `/dist`.
    *   Veškerý obsah této složky `/dist` pak klasicky přes FTP (např. Total Commander) nahrajete k vám na hosting (např. Wedos, Forpsi, Vercel).
    *   *Upozornění:* Na serveru musí být povoleno přesměrování (např. soubor `.htaccess` s fallbackem na `index.html`), aby fungovaly podstránky (React Router) napřímo.
