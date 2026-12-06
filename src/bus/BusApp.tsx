import React from 'react';
import Routes from "./Routes.tsx";
import Directions from "./Directions.tsx";
import Stops from "./Stops.tsx";
import Buses from "./Buses.tsx";
import useDocumentMetadata from "../useDocumentMetadata.ts";
import RecentChips from "../RecentChips.tsx";
import SectionBoundary from "../SectionBoundary.tsx";
import useRecents, {Recent} from "../useRecents.ts";
import {useRoutesUnavailable} from "./useUpstreamUnavailable.ts";

interface RecentStop extends Recent {
    routeId: string;
    direction: string;
    stopId: string;
}

const directionAbbreviations: Record<string, string> = {
    Northbound: 'N',
    Southbound: 'S',
    Eastbound: 'E',
    Westbound: 'W',
};

function abbreviateDirection(direction: string) {
    return directionAbbreviations[direction] ?? direction;
}

const SELECTION_PARAMS = ['routeId', 'direction', 'stopId'];

function isRecentStop(item: Recent) {
    const stop = item as Partial<RecentStop>;

    return typeof stop.routeId === 'string' && typeof stop.direction === 'string' && typeof stop.stopId === 'string';
}

// A selection in the URL (a shared or old bookmarked link) replaces the saved one outright. Mixing them could
// pair a linked route with a stop or direction saved for a different route.
function initialValue(name: string) {
    const searchParams = new URLSearchParams(window.location.search);

    const hasUrlSelection = SELECTION_PARAMS.some((param) => searchParams.has(param));

    return searchParams.get(name) ?? (hasUrlSelection ? null : localStorage.getItem(name));
}

function BusApp() {
    useDocumentMetadata('cta4j — Bus Tracker', 'https://cta4j.com/buses');
    const [routeId, setRouteIdState] = React.useState<string | null>(() => initialValue('routeId'));

    const [direction, setDirectionState] = React.useState<string | null>(() => initialValue('direction'));

    const [stopId, setStopIdState] = React.useState<string | null>(() => initialValue('stopId'));

    // Picks made by hand are saved as one complete selection. Without this, opening a link for route 22 while route 49
    // is saved, then choosing a stop, would store 22's stop beside 49 and pair them on the next visit.
    // Opening a link alone saves nothing: this stays off until the person changes something.
    const picked = React.useRef(false);

    const setRouteId = React.useCallback((value: string | null) => {
        picked.current = true;

        setRouteIdState(value);
    }, []);

    const setDirection = React.useCallback((value: string | null) => {
        picked.current = true;

        setDirectionState(value);
    }, []);

    const setStopId = React.useCallback((value: string | null) => {
        picked.current = true;

        setStopIdState(value);
    }, []);

    React.useEffect(() => {
        if (!picked.current) {
            return;
        }

        const selection = {routeId, direction, stopId};

        for (const [name, value] of Object.entries(selection)) {
            if (value === null) {
                localStorage.removeItem(name);
            } else {
                localStorage.setItem(name, value);
            }
        }
    }, [routeId, direction, stopId]);

    const {recents, add, remove} = useRecents<RecentStop>('recentStops', isRecentStop);

    // If the route list can't be shown, the chips would sit among error cards, so hide them
    const routesUnavailable = useRoutesUnavailable();

    // Which picker should take focus next, so choosing a route leads on to its direction, then its stop
    const [focusTarget, setFocusTarget] = React.useState<'direction' | 'stop' | null>(null);

    const clearFocusTarget = React.useCallback(() => setFocusTarget(null), []);

    // If the next picker never appears (slow, empty or failed list), drop the request instead of grabbing focus
    // whenever it finally loads.
    React.useEffect(() => {
        if (focusTarget === null) {
            return;
        }

        const id = window.setTimeout(clearFocusTarget, 3000);

        return () => window.clearTimeout(id);
    }, [focusTarget, clearFocusTarget]);

    const activeKey = (routeId && direction && stopId) ? `${routeId}|${direction}|${stopId}` : null;

    const selectRecent = (key: string) => {
        const recent = recents.find((item) => item.key === key);

        if (!recent) {
            return;
        }

        add(recent);

        setFocusTarget(null);

        setRouteId(recent.routeId);
        setDirection(recent.direction);
        setStopId(recent.stopId);

        localStorage.setItem('routeId', recent.routeId);
        localStorage.setItem('direction', recent.direction);
        localStorage.setItem('stopId', recent.stopId);

        window.history.replaceState(null, '', window.location.pathname);
    };

    return (
        <div>
            <Routes
                routeId={routeId}
                setRouteId={setRouteId}
                setDirection={setDirection}
                setStopId={setStopId}
                onPicked={() => setFocusTarget('direction')}
            />
            <Directions
                routeId={routeId}
                direction={direction}
                setDirection={setDirection}
                setStopId={setStopId}
                focusRequested={focusTarget === 'direction'}
                onFocused={clearFocusTarget}
                onPicked={() => setFocusTarget('stop')}
            />
            <Stops
                routeId={routeId}
                direction={direction}
                stopId={stopId}
                setStopId={setStopId}
                focusRequested={focusTarget === 'stop'}
                onFocused={clearFocusTarget}
                onPick={(stop) => {
                    if (routeId && direction) {
                        add({
                            key: `${routeId}|${direction}|${stop.id}`,
                            label: `${routeId} ${abbreviateDirection(direction)} · ${stop.label}`,
                            routeId,
                            direction,
                            stopId: stop.id,
                        });
                    }
                }}
            />
            {!routesUnavailable && (
                <RecentChips label="Recent stops" items={recents} activeKey={activeKey} onSelect={selectRecent} onRemove={remove} />
            )}
            {/* Keyed by selection so choosing another stop recovers a section that crashed */}
            <SectionBoundary key={`${routeId}|${direction}|${stopId}`}>
                <Buses routeId={routeId} direction={direction} stopId={stopId} />
            </SectionBoundary>
        </div>
    );
}

export default BusApp;
