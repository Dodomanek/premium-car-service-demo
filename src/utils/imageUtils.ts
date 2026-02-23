const ENGINE_PRODUCT_IMAGE = '/engine-transparent-v2.jpg';

export const getImageUrl = (url?: string) => {
    if (!url) return ENGINE_PRODUCT_IMAGE;

    // Handle Google Drive links
    if (url.includes('drive.google.com')) {
        let fileId = '';

        // Handle /file/d/ID/view format
        if (url.includes('/file/d/')) {
            fileId = url.split('/file/d/')[1].split('/')[0];
        }
        // Handle id=ID format
        else if (url.includes('id=')) {
            fileId = url.split('id=')[1].split('&')[0];
        }

        if (fileId) {
            // Using the uc?id format which is most reliable for public files
            return `https://drive.google.com/uc?export=view&id=${fileId}`;
        }
    }

    return url;
};
