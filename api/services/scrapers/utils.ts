export const normalizeForGrouping = (name: string): string => {
    return name.toLowerCase()
        .normalize('NFD').replace(/[\u0300-\u036f]/g, '') // remove accents
        .replace(/\s+/g, ' ')
        .replace(/[^a-z0-9\s]/g, '')
        .trim();
};

export const calculateSimilarity = (name1: string, name2: string): number => {
    const norm1 = normalizeForGrouping(name1);
    const norm2 = normalizeForGrouping(name2);

    // If one contains the other, high similarity
    if (norm1.includes(norm2) || norm2.includes(norm1)) {
        return 0.9;
    }

    // Split into words and count common words (filtering out short words)
    const words1 = new Set(norm1.split(' ').filter(w => w.length > 2));
    const words2 = new Set(norm2.split(' ').filter(w => w.length > 2));

    if (words1.size === 0 || words2.size === 0) return 0;

    const intersection = [...words1].filter(w => words2.has(w));
    const union = new Set([...words1, ...words2]);

    return intersection.length / union.size;
};

export const isPromotionalText = (text: string): boolean => {
    const promoTerms = ['frete', 'grátis', 'gratis', 'desconto', 'off', 'cupom', 'promoção', 'promocao', 'entrega', 'delivery', 'compre', 'leve', 'pague'];
    const lower = text.toLowerCase();
    return promoTerms.some(term => lower.includes(term)) || text.length < 5 || text.length > 150;
};

export const extractNameFromUrl = (url: string): string => {
    const match = url.match(/\/([^\/]+)\/p$/);
    if (match) {
        let name = match[1]
            .replace(/-\d+$/, '') // Remove trailing numbers like -123
            .replace(/-/g, ' ')
            .trim();
        // Capitalize first letter of each word
        return name.split(' ').map(w => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase()).join(' ');
    }
    return '';
};

export const extractUnit = (name: string): string => {
    const unitPatterns = [
        /(\d+\s*kg)/i,
        /(\d+\s*g)\b/i,
        /(\d+\s*ml)/i,
        /(\d+\s*l)\b/i,
        /(\d+\s*litros?)/i,
        /(\d+\s*unid)/i
    ];

    for (const pattern of unitPatterns) {
        const match = name.match(pattern);
        if (match) return match[1].toUpperCase().replace(/\s+/g, '');
    }
    return '';
};
