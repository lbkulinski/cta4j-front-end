import {LoaderFunctionArgs, redirect} from 'react-router-dom';

// The old cta4j.com pages (trains.html, buses.html, ...) are bookmarked, so send them to their new homes.
// They used map_id, stop_id and route; those are the same IDs the new stationId, stopId and routeId use.
// Only values that look like real IDs are passed along, so a mangled link lands on the page, not on a bad request.
// The old trains page also took a repeatable `route` filter; the new page has no equivalent, so it is dropped.

const NUMERIC_ID = /^\d+$/;

const ROUTE_ID = /^[A-Za-z0-9]+$/;

function valid(value: string | null, pattern: RegExp): value is string {
    return value !== null && pattern.test(value);
}

function withParams(path: string, params: Record<string, string>) {
    const query = new URLSearchParams(params).toString();

    return query ? `${path}?${query}` : path;
}

export function legacyTrains({request}: LoaderFunctionArgs) {
    const mapId = new URL(request.url).searchParams.get('map_id');

    return redirect(valid(mapId, NUMERIC_ID) ? withParams('/', {stationId: mapId}) : '/');
}

export function legacyBuses({request}: LoaderFunctionArgs) {
    const searchParams = new URL(request.url).searchParams;

    const route = searchParams.get('route');

    const stopId = searchParams.get('stop_id');

    const params: Record<string, string> = {};

    if (valid(route, ROUTE_ID)) {
        params.routeId = route;

        // A stop on its own means nothing without its route
        if (valid(stopId, NUMERIC_ID)) {
            params.stopId = stopId;
        }
    }

    return redirect(withParams('/buses', params));
}

export function legacyHoliday() {
    return redirect('/holiday');
}

export function legacyHome() {
    return redirect('/');
}
