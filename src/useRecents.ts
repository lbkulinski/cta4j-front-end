import {useCallback, useState} from 'react';

export interface Recent {
    key: string;
    label: string;
}

function load<T extends Recent>(storageKey: string, max: number): T[] {
    try {
        const parsed: unknown = JSON.parse(localStorage.getItem(storageKey) ?? '[]');

        if (!Array.isArray(parsed)) {
            return [];
        }

        return parsed
            .filter((item): item is T => typeof item?.key === 'string' && typeof item?.label === 'string')
            .slice(0, max);
    } catch {
        return [];
    }
}

export default function useRecents<T extends Recent>(storageKey: string, max = 5) {
    const [recents, setRecents] = useState<T[]>(() => load<T>(storageKey, max));

    const add = useCallback((item: T) => {
        const next = [item, ...recents.filter((recent) => recent.key !== item.key)].slice(0, max);

        setRecents(next);

        try {
            localStorage.setItem(storageKey, JSON.stringify(next));
        } catch {
            // Storage can be unavailable (private mode, quota); recents just won't persist
        }
    }, [recents, storageKey, max]);

    return {recents, add};
}
