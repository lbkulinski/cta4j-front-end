import {isAxiosError} from 'axios';

export function isNotFound(error: unknown) {
    return isAxiosError(error) && error.response?.status === 404;
}

interface ListQuery {
    isError: boolean;
    error: unknown;
    data?: { data: unknown[] };
}

// True when a list has nothing to show: it failed with no earlier data to fall back on, the API says it doesn't
// exist (404), or it came back empty. A failed refresh that still has data does not count, because the page keeps
// showing the last good list.
export default function listUnavailable(query: ListQuery) {
    if (query.isError && (query.data === undefined || isNotFound(query.error))) {
        return true;
    }

    return query.data !== undefined && query.data.data.length === 0;
}
