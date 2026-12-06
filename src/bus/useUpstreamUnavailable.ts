import {useGetDirections, useGetStops} from '../api';

interface ListQuery {
    isError: boolean;
    data?: { data: unknown[] };
}

// True once a list query is known to have failed or come back empty.
// Pickers and arrivals below it stay quiet then, so one problem shows one message.
function unavailable(query: ListQuery) {
    return query.isError || (query.data !== undefined && query.data.data.length === 0);
}

export function useDirectionsUnavailable(routeId: string | null) {
    return unavailable(useGetDirections(routeId ?? '', {query: {enabled: routeId != null}}));
}

export function useStopsUnavailable(routeId: string | null, direction: string | null) {
    return unavailable(useGetStops(routeId ?? '', direction ?? '', {query: {enabled: routeId != null && direction != null}}));
}
