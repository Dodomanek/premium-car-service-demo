const SEZNAM_API_KEY = "428002df927006f384a4fb0761adb0613679dc81";
const SEZNAM_API_URL = "https://api.webmaster.seznam.cz/v1";

export interface SeznamStats {
    url: string;
    totalDocuments: number;
    redirectedDocuments: number;
    errorDocuments: number;
    lastChecked: string;
}

export const fetchSeznamStats = async (): Promise<SeznamStats | null> => {
    try {
        // First get the list of webs to find our main URL
        const websResponse = await fetch(`${SEZNAM_API_URL}/web`, {
            headers: {
                'X-Api-Key': SEZNAM_API_KEY
            }
        });

        if (!websResponse.ok) throw new Error('Failed to fetch webs from Seznam');

        const webs = await websResponse.json();
        const mainWeb = webs.find((w: any) => w.url.includes('yourdomain.com'));

        if (!mainWeb) return null;

        // Get document stats for this web
        const docsResponse = await fetch(`${SEZNAM_API_URL}/web/documents?url=${encodeURIComponent(mainWeb.url)}`, {
            headers: {
                'X-Api-Key': SEZNAM_API_KEY
            }
        });

        if (!docsResponse.ok) throw new Error('Failed to fetch documents from Seznam');
        const docs = await docsResponse.json();

        return {
            url: mainWeb.url,
            totalDocuments: docs.total || 0,
            redirectedDocuments: docs.redirect || 0,
            errorDocuments: docs.error || 0,
            lastChecked: new Date().toLocaleDateString('cs-CZ')
        };
    } catch (error) {
        console.error('Seznam API Error:', error);
        return null;
    }
};
