import {Autocomplete, TextField} from '@mui/material';
import {useEffect, useRef} from 'react';
import {Stop, useGetStops} from '../api';
import {AxiosError, isAxiosError} from 'axios';
import StatusCard from '../StatusCard.tsx';
import {SelectSkeleton} from '../Skeletons.tsx';
import useReportError from '../useReportError.ts';
import {useDirectionsUnavailable} from './useUpstreamUnavailable.ts';

interface StopsProps {
    routeId: string | null;
    direction: string | null;
    stopId: string | null;
    setStopId: (stopId: string | null) => void;
    onPick?: (stop: { id: string; label: string }) => void;
    focusRequested?: boolean;
    onFocused?: () => void;
}

interface Option {
    id: string;
    label: string;
}

function Stops(props: StopsProps) {
    const { routeId, direction, stopId, setStopId, onPick, focusRequested, onFocused } = props;

    const normalizedRouteId = routeId ?? '';

    const normalizedDirectionValue = direction ?? '';

    const { data, isLoading, isFetching, error, refetch } = useGetStops(normalizedRouteId, normalizedDirectionValue, {
        query: {
            enabled: routeId != null && direction != null,
        },
    });

    useReportError(error);

    const inputRef = useRef<HTMLInputElement>(null);

    // Focusing opens the list (openOnFocus), so the previous picker can hand off to this one
    useEffect(() => {
        if (focusRequested && inputRef.current) {
            inputRef.current.focus();

            onFocused?.();
        }
    }, [focusRequested, data, onFocused]);

    const directionsUnavailable = useDirectionsUnavailable(routeId);

    if ((routeId == null) || (direction == null) || directionsUnavailable) {
        return null;
    }

    if (isLoading) {
        return <SelectSkeleton />;
    }

    if (error) {
        if (isAxiosError(error)) {
            const statusCode = (error as AxiosError).response?.status;

            if (statusCode === 404) {
                return (
                    <StatusCard variant="empty" title="No stops available">
                        Check back later.
                    </StatusCard>
                );
            }
        }

        // A failed refresh keeps the last good data on screen; the error card is only for when there is none
        if (data === undefined) {
            return (
                <StatusCard variant="error" title="Couldn't load stops" onRetry={() => refetch()} retrying={isFetching} alertsLink>
                    Something went wrong. Try again, or check CTA's service alerts.
                </StatusCard>
            );
        }
    }

    if (data === undefined) {
        return null;
    }

    const stops: Stop[] = data.data;

    if (stops.length === 0) {
        return (
            <StatusCard variant="empty" title="No stops available">
                Check back later.
            </StatusCard>
        );
    }

    const options: Option[] = stops.map((stop) => ({ id: stop.id, label: stop.name }));

    const selectedOption = options.find((option) => option.id === stopId) || null;

    return (
        <Autocomplete
            sx={{ p: 1.5 }}
            size='small'
            openOnFocus
            renderInput={(params) => <TextField {...params} inputRef={inputRef} label='Stop' />}
            options={options}
            value={selectedOption}
            getOptionLabel={(option) => option.label}
            isOptionEqualToValue={(option, value) => option.id === value.id}
            renderOption={(props, option) => (
                <li {...props} key={option.id}>
                    {option.label}
                </li>
            )}
            onChange={(_, value) => {
                if (!value) {
                    setStopId(null);
                    
                    localStorage.removeItem('stopId');
                    
                    return;
                }

                setStopId(value.id);

                onPick?.(value);

                // Closes the on-screen keyboard; the choice is made
                inputRef.current?.blur();
                
                localStorage.setItem('stopId', String(value.id));
            }}
        />
    );
}

export default Stops;
