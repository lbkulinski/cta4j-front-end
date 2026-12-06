import {useGetDirections, useGetRoutes, useGetStops} from '../api';
import listUnavailable from '../listUnavailable.ts';

// Pickers and arrivals below a list stay quiet once it is known to have nothing to show,
// so one problem shows one message.
export function useRoutesUnavailable() {
    return listUnavailable(useGetRoutes());
}

export function useDirectionsUnavailable(routeId: string | null) {
    return listUnavailable(useGetDirections(routeId ?? '', {query: {enabled: routeId != null}}));
}

export function useStopsUnavailable(routeId: string | null, direction: string | null) {
    return listUnavailable(useGetStops(routeId ?? '', direction ?? '', {query: {enabled: routeId != null && direction != null}}));
}
