import {Box, Paper, Typography} from '@mui/material';
import {StopArrival, useGetStopArrivals} from '../api';
import {AxiosError, isAxiosError} from 'axios';
import StatusCard from '../StatusCard.tsx';
import {ArrivalCardsSkeleton} from '../Skeletons.tsx';
import UpdatedStatus from '../UpdatedStatus.tsx';
import useReportError from '../useReportError.ts';
import {useDirectionsUnavailable, useStopsUnavailable} from './useUpstreamUnavailable.ts';

interface BusesProps {
    routeId: string | null;
    direction: string | null;
    stopId: string | null;
}

function getRouteColor(routeDesignator: string): string {
    if (/^N/i.test(routeDesignator)) return '#003087'; // Owl
    if (/^X/i.test(routeDesignator)) return '#00685e'; // X route
    if (/^J/i.test(routeDesignator)) return '#0066b3'; // Jump
    return '#58595b'; // Local (default)
}

function getTable(arrivals: StopArrival[]) {
    const destGroups: { destination: string; arrivals: StopArrival[] }[] = [];

    for (const arrival of arrivals) {
        const last = destGroups[destGroups.length - 1];

        if (!last || last.destination !== arrival.destination) {
            destGroups.push({ destination: arrival.destination, arrivals: [arrival] });
        } else {
            last.arrivals.push(arrival);
        }
    }

    return (
        <Box sx={{ p: 1.5, display: 'flex', flexDirection: 'column', gap: 1.5 }}>
            {destGroups.map(({ destination, arrivals: destArrivals }) => {
                const [first, ...allRest] = destArrivals;
                const rest = allRest.slice(0, 2);
                const firstEta = first.etaMinutes;
                const firstLabel = firstEta <= 1 ? 'Due' : `${firstEta} min`;
                const firstColor = firstEta <= 1 ? '#4caf50' : first.delayed ? '#f44336' : '#e5e5e5';
                const statusSuffix = first.delayed ? ', Delayed' : '';
                const headerColor = getRouteColor(first.routeDesignator);

                return (
                    <Paper key={destination} sx={{ backgroundColor: '#171717', border: '1px solid #2a2a2a', borderRadius: 2, overflow: 'hidden' }}>
                        <Box sx={{ px: 1.5, py: 0.25, backgroundColor: headerColor }}>
                            <Typography variant="body1" sx={{ fontWeight: 'bold', color: '#fff', letterSpacing: '0.08em' }}>
                                {destination}
                            </Typography>
                        </Box>
                        <Box sx={{ px: 1.5, py: 1.5 }}>
                            <Typography variant="h5" aria-label={`${firstLabel}${statusSuffix}`} sx={{ fontWeight: 700, color: firstColor, lineHeight: 1 }}>
                                {firstLabel}
                            </Typography>
                            {first.vehicleId && (
                                <Typography variant="caption" sx={{ display: 'block', color: '#808080', mt: 0.5, lineHeight: 1.2, fontSize: '0.7rem' }}>
                                    Bus {first.vehicleId}
                                </Typography>
                            )}
                            {rest.length > 0 && (
                                <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.75, mt: 0.5 }}>
                                    {rest.map((arrival) => {
                                        const eta = arrival.etaMinutes;
                                        const label = eta <= 1 ? 'Due' : `${eta} min`;
                                        const color = arrival.delayed ? '#f44336' : '#888';
                                        return (
                                            <Typography key={JSON.stringify(arrival)} variant="body2" component="span" sx={{ color, whiteSpace: 'nowrap' }}>
                                                {label}
                                            </Typography>
                                        );
                                    })}
                                </Box>
                            )}
                        </Box>
                    </Paper>
                );
            })}
        </Box>
    );
}

function compareBuses(arrival0: StopArrival, arrival1: StopArrival) {
    const destinationComparison = arrival0.destination.localeCompare(arrival1.destination);

    if (destinationComparison !== 0) {
        return destinationComparison;
    }

    const date0 = new Date(arrival0.arrivalTime).getTime();

    const date1 = new Date(arrival1.arrivalTime).getTime();

    return date0 - date1;
}

function Buses(props: BusesProps) {
    const { routeId, direction, stopId } = props;

    const normalizedRouteId = routeId ?? '';

    const normalizedStopId = stopId ?? '';

    const { data, error, isLoading, isFetching, dataUpdatedAt, refetch, errorUpdatedAt } = useGetStopArrivals(normalizedRouteId, normalizedStopId, {
        query: {
            enabled: (routeId != null) && (stopId != null),
            refetchInterval: 30000,
        },
    });

    useReportError(error);

    const directionsUnavailable = useDirectionsUnavailable(routeId);

    const stopsUnavailable = useStopsUnavailable(routeId, direction);

    if (routeId == null) {
        return (
            <Box sx={{ px: 1.5, py: 4, textAlign: 'center' }}>
                <Typography variant="body1" sx={{ color: 'text.secondary' }}>
                    Select a route above to get started.
                </Typography>
            </Box>
        );
    }

    if (stopId == null || directionsUnavailable || stopsUnavailable) {
        return null;
    }

    // Keep the "Updated" row so it's clear the page is still checking
    const emptyState = (checkedAt: number, failed = false) => (
        <Box>
            <UpdatedStatus updatedAt={checkedAt} isFetching={isFetching} failed={failed} onRetry={() => refetch()} sx={{ px: 1.5, py: 1, minHeight: 36 }} />
            <StatusCard variant="empty" title="No buses right now">
                There are no upcoming buses at this stop. Check back soon.
            </StatusCard>
        </Box>
    );

    if (isLoading) {
        return <ArrivalCardsSkeleton variant="bus" />;
    }

    if (error) {
        if (isAxiosError(error)) {
            const statusCode = (error as AxiosError).response?.status;

            if (statusCode === 404) {
                return emptyState(errorUpdatedAt);
            }
        }

        // A failed refresh keeps the last good data on screen; the error card is only for when there is none
        if (data === undefined) {
            return (
                <StatusCard variant="error" title="Couldn't load bus times" onRetry={() => refetch()} retrying={isFetching} alertsLink>
                    Something went wrong. Try again, or check CTA's service alerts.
                </StatusCard>
            );
        }
    }

    if (data === undefined) {
        return null;
    }

    const arrivals: StopArrival[] = data.data;

    if (arrivals.length === 0) {
        // A refresh may have failed since the empty list arrived; say so instead of looking current
        return emptyState(dataUpdatedAt, !!error);
    }

    const sortedData = [...arrivals].sort(compareBuses);

    return (
        <Box>
            <UpdatedStatus updatedAt={dataUpdatedAt} isFetching={isFetching} failed={!!error} onRetry={() => refetch()} sx={{ px: 1.5, py: 1, minHeight: 36 }} />
            {getTable(sortedData)}
        </Box>
    );
}

export default Buses;
