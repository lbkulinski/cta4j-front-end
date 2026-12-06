import {useCallback, useEffect, useMemo, useState} from 'react';

export interface Recent {
    key: string;
    label: string;
}

type Stored<T extends Recent> = T & { count: number; firstSeen: number };

const STORED_MAX = 8;
const SHOWN_MAX = 3;
// Each pick fades every other entry a little, so a stop you stopped using eventually makes room for a new one
const DECAY = 0.9;

function load<T extends Recent>(storageKey: string, isValid?: (item: Recent) => boolean): Stored<T>[] {
    try {
        const parsed: unknown = JSON.parse(localStorage.getItem(storageKey) ?? '[]');

        if (!Array.isArray(parsed)) {
            return [];
        }

        return parsed
            .filter((item) => typeof item?.key === 'string' && typeof item?.label === 'string' && (isValid?.(item) ?? true))
            .map((item) => ({
                ...item,
                count: typeof item.count === 'number' ? item.count : 1,
                firstSeen: typeof item.firstSeen === 'number' ? item.firstSeen : 0,
            }))
            .slice(0, STORED_MAX);
    } catch {
        return [];
    }
}

function byScore<T extends Recent>(a: Stored<T>, b: Stored<T>) {
    return (b.count - a.count) || (b.firstSeen - a.firstSeen);
}

// Remembers the stops a person picks. The most-used few are shown, in a fixed order (the order they were first
// used), so a chip stays where the person expects it instead of moving after every pick.
//
// `isValid` lets a caller reject saved entries that lack the extra fields its own type needs.
export default function useRecents<T extends Recent>(storageKey: string, isValid?: (item: Recent) => boolean) {
    const [stored, setStored] = useState<Stored<T>[]>(() => load<T>(storageKey, isValid));

    // Another tab saved its own picks; follow them so this tab doesn't overwrite them with a stale list
    useEffect(() => {
        const onStorage = (event: StorageEvent) => {
            if (event.key === storageKey) {
                setStored(load<T>(storageKey, isValid));
            }
        };

        window.addEventListener('storage', onStorage);

        return () => window.removeEventListener('storage', onStorage);
    }, [storageKey, isValid]);

    const save = useCallback((next: Stored<T>[]) => {
        setStored(next);

        try {
            localStorage.setItem(storageKey, JSON.stringify(next));
        } catch {
            // Storage can be unavailable (private mode, quota); picks just won't persist
        }
    }, [storageKey]);

    const add = useCallback((item: T) => {
        const existing = stored.find((entry) => entry.key === item.key);

        const others = stored
            .filter((entry) => entry.key !== item.key)
            .map((entry) => ({...entry, count: entry.count * DECAY}));

        const picked: Stored<T> = {...item, count: (existing?.count ?? 0) + 1, firstSeen: existing?.firstSeen ?? Date.now()};

        save([...others, picked].sort(byScore).slice(0, STORED_MAX));
    }, [stored, save]);

    const remove = useCallback((key: string) => {
        save(stored.filter((entry) => entry.key !== key));
    }, [stored, save]);

    const recents = useMemo(
        () => [...stored].sort(byScore).slice(0, SHOWN_MAX).sort((a, b) => a.firstSeen - b.firstSeen || a.key.localeCompare(b.key)),
        [stored],
    );

    return {recents, add, remove};
}
