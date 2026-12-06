import {Box, Paper, Typography} from '@mui/material';
import {StationArrival, useGetStationArrivals} from '../api';
import {AxiosError, isAxiosError} from 'axios';
import StatusCard from '../StatusCard.tsx';
import {ArrivalCardsSkeleton} from '../Skeletons.tsx';
import UpdatedStatus from '../UpdatedStatus.tsx';
import useReportError from '../useReportError.ts';

interface TrainsProps {
    stationId: string | null;
}

const routeToHexColor = new Map<string, string>([
    ['RED', '#C60C30'],
    ['BLUE', '#00A1DE'],
    ['BROWN', '#62361B'],
    ['GREEN', '#009B3A'],
    ['ORANGE', '#F9461C'],
    ['PURPLE', '#522398'],
    ['PINK', '#E27EA6'],
    ['YELLOW', '#F9E300'],
]);

function getTable(arrivals: StationArrival[]) {
    const lineGroups: { route: string; destinations: { destination: string; arrivals: StationArrival[] }[] }[] = [];

    for (const arrival of arrivals) {
        const lastLine = lineGroups[lineGroups.length - 1];

        if (!lastLine || lastLine.route !== arrival.route) {
            lineGroups.push({ route: arrival.route, destinations: [{ destination: arrival.destinationName, arrivals: [arrival] }] });
        } else {
            const lastDest = lastLine.destinations[lastLine.destinations.length - 1];

            if (!lastDest || lastDest.destination !== arrival.destinationName) {
                lastLine.destinations.push({ destination: arrival.destinationName, arrivals: [arrival] });
            } else {
                lastDest.arrivals.push(arrival);
            }
        }
    }

    return (
        <Box sx={{ p: 1.5, display: 'flex', flexDirection: 'column', gap: 1.5 }}>
            {lineGroups.map(({ route, destinations }) => {
                const lineColor = routeToHexColor.get(route) ?? '#888';
                const headerTextColor = route === 'YELLOW' ? '#000' : '#fff';

                return (
                    <Paper key={route} sx={{ backgroundColor: '#171717', border: '1px solid #2a2a2a', borderRadius: 2, overflow: 'hidden' }}>
                        <Box sx={{ px: 1.5, py: 0.25, backgroundColor: lineColor }}>
                            <Typography variant="body1" sx={{ fontWeight: 'bold', color: headerTextColor, letterSpacing: '0.08em' }}>
                                {route}
                            </Typography>
                        </Box>
                        {/* Four or more destinations wrap into two columns: the page is at most 36rem wide, so four columns are too narrow to read */}
                        <Box sx={{ display: 'grid', gridTemplateColumns: `repeat(${destinations.length >= 4 ? 2 : destinations.length}, minmax(0, 1fr))` }}>
                            {destinations.map(({ destination, arrivals: destArrivals }, i) => {
                                const [first, ...allRest] = destArrivals;
                                const rest = allRest.slice(0, 2);
                                const firstEta = first.etaMinutes;
                                const firstLabel = firstEta <= 1 ? 'Due' : `${first.scheduled ? '~' : ''}${firstEta} min`;
                                const firstColor = first.approaching ? '#4caf50' : first.delayed ? '#f44336' : first.scheduled ? '#90caf9' : '#e5e5e5';
                                const statusSuffix = first.approaching ? ', Approaching' : first.delayed ? ', Delayed' : first.scheduled ? ', Scheduled' : '';
                                const compact = destinations.length === 3;
                                const twoByTwo = destinations.length >= 4;
                                const divider = '1px solid #2a2a2a';

                                return (
                                    <Box key={destination} sx={{ flex: 1, px: compact ? { xs: 0.75, sm: 1.5 } : 1.5, py: compact ? { xs: 1, sm: 1.5 } : 1.5, borderLeft: (twoByTwo ? i % 2 === 1 : i > 0) ? divider : undefined, borderTop: twoByTwo && i >= 2 ? divider : undefined, gridColumn: twoByTwo && destinations.length % 2 === 1 && i === destinations.length - 1 ? '1 / -1' : undefined }}>
                                        <Typography variant="body2" sx={{ color: '#fff', mb: 0.5, fontSize: compact ? { xs: '0.7rem', sm: '0.875rem' } : undefined }}>
                                            {destination}
                                        </Typography>
                                        <Typography variant="h5" aria-label={`${firstLabel}${statusSuffix}`} sx={{ fontWeight: 700, color: firstColor, lineHeight: 1, fontSize: compact ? { xs: '1.2rem', sm: '1.5rem' } : undefined }}>
                                            {firstLabel}
                                        </Typography>
                                        {first.run && (
                                            <Typography variant="caption" sx={{ display: 'block', color: '#808080', mt: 0.5, lineHeight: 1.2, fontSize: compact ? { xs: '0.65rem', sm: '0.7rem' } : '0.7rem' }}>
                                                Run {first.run}
                                            </Typography>
                                        )}
                                        {rest.length > 0 && (
                                            <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.75, mt: 0.5 }}>
                                                {rest.map((arrival) => {
                                                    const eta = arrival.etaMinutes;
                                                    const label = eta <= 1 ? 'Due' : `${arrival.scheduled ? '~' : ''}${eta} min`;
                                                    const color = arrival.delayed ? '#f44336' : arrival.scheduled ? '#90caf9' : '#888';
                                                    return (
                                                        <Typography key={JSON.stringify(arrival)} variant="body2" component="span" sx={{ color, whiteSpace: 'nowrap', fontSize: compact ? { xs: '0.7rem', sm: '0.875rem' } : undefined }}>
                                                            {label}
                                                        </Typography>
                                                    );
                                                })}
                                            </Box>
                                        )}
                                    </Box>
                                );
                            })}
                        </Box>
                    </Paper>
                );
            })}
        </Box>
    );
}

const destinationOrder = new Map<string, number>([
    ['Linden', 0],
    ['Howard', 1],
    ['Dempster-Skokie', 2],
    ["O'Hare", 3],
    ['Kimball', 4],
    ['Harlem/Lake', 5],
    ['Forest Park', 6],
    ['54th/Cermak', 7],
    ['Midway', 8],
    ['Cottage Grove', 9],
    ['63rd', 10],
    ['95th/Dan Ryan', 11],
    ['Loop', 12],
]);

function compareArrivals(arrival0: StationArrival, arrival1: StationArrival) {
    const routeComparison = arrival0.route.localeCompare(arrival1.route);

    if (routeComparison !== 0) {
        return routeComparison;
    }

    const order0 = destinationOrder.get(arrival0.destinationName) ?? 99;
    const order1 = destinationOrder.get(arrival1.destinationName) ?? 99;
    // Unlisted destinations share a rank, so fall back to the name to keep each one's arrivals together
    const destinationComparison = order0 - order1 || arrival0.destinationName.localeCompare(arrival1.destinationName);

    if (destinationComparison !== 0) {
        return destinationComparison;
    }

    const date0 = new Date(arrival0.arrivalTime).getTime();

    const date1 = new Date(arrival1.arrivalTime).getTime();

    return date0 - date1;
}

function Trains(props: TrainsProps) {
    const stationId = props.stationId;

    const normalizedStationId = stationId ?? "";

    const { data, isLoading, isFetching, dataUpdatedAt, error, refetch, errorUpdatedAt } = useGetStationArrivals(
        normalizedStationId,
        {
            query: {
                enabled: stationId != null,
                refetchInterval: 30000
            },
        }
    );

    useReportError(error);

    if (stationId == null) {
        return (
            <Box sx={{ px: 1.5, py: 4, textAlign: 'center' }}>
                <Typography variant="body1" sx={{ color: 'text.secondary' }}>
                    Select a station above to see upcoming arrivals.
                </Typography>
            </Box>
        );
    }

    // Keep the "Updated" row so it's clear the page is still checking
    const emptyState = (checkedAt: number, failed = false) => (
        <Box>
            <UpdatedStatus updatedAt={checkedAt} isFetching={isFetching} failed={failed} onRetry={() => refetch()} sx={{ px: 1.5, py: 1, minHeight: 36 }} />
            <StatusCard variant="empty" title="No trains right now">
                There are no upcoming trains at this station. Check back soon.
            </StatusCard>
        </Box>
    );

    if (isLoading) {
        // One card: lines like Logan Square only ever show one, and a card that vanishes is less jarring than one that pops in
        return <ArrivalCardsSkeleton variant="train" />;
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
                <StatusCard variant="error" title="Couldn't load train times" onRetry={() => refetch()} retrying={isFetching} alertsLink>
                    Something went wrong. Try again, or check CTA's service alerts.
                </StatusCard>
            );
        }
    }

    if (data === undefined) {
        return null;
    }

    const arrivals: StationArrival[] = data.data;

    if (arrivals.length === 0) {
        // A refresh may have failed since the empty list arrived; say so instead of looking current
        return emptyState(dataUpdatedAt, !!error);
    }

    const sortedData = [...arrivals].sort(compareArrivals);

    return (
        <Box>
            <UpdatedStatus updatedAt={dataUpdatedAt} isFetching={isFetching} failed={!!error} onRetry={() => refetch()} sx={{ px: 1.5, py: 1, minHeight: 36 }} />
            {getTable(sortedData)}
        </Box>
    );
}

export default Trains;
