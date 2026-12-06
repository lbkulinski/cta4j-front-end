import { Autocomplete, TextField } from '@mui/material';
import { useEffect, useRef } from 'react';
import {useGetDirections} from '../api';
import {AxiosError, isAxiosError} from 'axios';
import StatusCard from '../StatusCard.tsx';
import {SelectSkeleton} from '../Skeletons.tsx';
import useReportError from '../useReportError.ts';

interface DirectionsProps {
    routeId: string | null;
    direction: string | null;
    setDirection: (direction: string | null) => void;
    setStopId: (stopId: string | null) => void;
    focusRequested?: boolean;
    onFocused?: () => void;
    onPicked?: () => void;
}

interface Option {
    id: string;
    label: string;
}

function Directions(props: DirectionsProps) {
    const { routeId, direction, setDirection, setStopId, focusRequested, onFocused, onPicked } = props;

    const normalizedRouteId = routeId ?? '';

    const { data, isLoading, isFetching, error, refetch } = useGetDirections(normalizedRouteId, {
        query: {
            enabled: routeId != null,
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

    if (routeId == null) {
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
                    <StatusCard variant="empty" title="No directions available">
                        Check back later.
                    </StatusCard>
                );
            }
        }

        // A failed refresh keeps the last good data on screen; the error card is only for when there is none
        if (data === undefined) {
            return (
                <StatusCard variant="error" title="Couldn't load directions" onRetry={() => refetch()} retrying={isFetching} alertsLink>
                    Something went wrong. Try again, or check CTA's service alerts.
                </StatusCard>
            );
        }
    }

    if (data === undefined) {
        return null;
    }

    const directions: string[] = data.data;

    if (directions.length === 0) {
        return (
            <StatusCard variant="empty" title="No directions available">
                Check back later.
            </StatusCard>
        );
    }

    const options: Option[] = directions.map((dir) => ({ id: dir, label: dir }));

    const selectedOption = options.find((option) => option.id === direction) || null;

    return (
        <Autocomplete
            sx={{ p: 1.5 }}
            size='small'
            openOnFocus
            renderInput={(params) => <TextField {...params} inputRef={inputRef} label='Direction' />}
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
                    setDirection(null);

                    setStopId(null);

                    localStorage.removeItem('direction');

                    localStorage.removeItem('stopId');

                    return;
                }

                setDirection(value.id);

                setStopId(null);

                localStorage.setItem('direction', value.id);

                localStorage.removeItem('stopId');

                onPicked?.();
            }}
        />
    );
}

export default Directions;
