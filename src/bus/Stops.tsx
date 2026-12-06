import {Alert, Autocomplete, TextField} from '@mui/material';
import {Stop, useGetStops} from '../api';
import {AxiosError, isAxiosError} from 'axios';
import ErrorAlert from '../ErrorAlert.tsx';
import {SelectSkeleton} from '../Skeletons.tsx';
import useReportError from '../useReportError.ts';

interface StopsProps {
    routeId: string | null;
    direction: string | null;
    stopId: string | null;
    setStopId: (stopId: string | null) => void;
    onPick?: (stop: { id: string; label: string }) => void;
}

interface Option {
    id: string;
    label: string;
}

function Stops(props: StopsProps) {
    const { routeId, direction, stopId, setStopId, onPick } = props;

    const normalizedRouteId = routeId ?? '';

    const normalizedDirectionValue = direction ?? '';

    const { data, isLoading, isFetching, error, refetch } = useGetStops(normalizedRouteId, normalizedDirectionValue, {
        query: {
            enabled: routeId != null && direction != null,
        },
    });

    useReportError(error);

    if ((routeId == null) || (direction == null)) {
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
                    <Alert severity='warning'>
                        There are no stops to choose from. Please check back later.
                    </Alert>
                );
            }
        }

        return (
            <ErrorAlert onRetry={() => refetch()} retrying={isFetching}>
                An error occurred while retrieving the stop data. Please check back later.
            </ErrorAlert>
        );
    }

    if (data === undefined) {
        return null;
    }

    const stops: Stop[] = data.data;

    if (stops.length === 0) {
        return (
            <Alert severity='warning'>
                There are no stops to choose from. Please check back later.
            </Alert>
        );
    }

    const options: Option[] = stops.map((stop) => ({ id: stop.id, label: stop.name }));

    const selectedOption = options.find((option) => option.id === stopId) || null;

    return (
        <Autocomplete
            sx={{ p: 1.5 }}
            size='small'
            renderInput={(params) => <TextField {...params} label='Stop' />}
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
                
                localStorage.setItem('stopId', String(value.id));
            }}
        />
    );
}

export default Stops;
