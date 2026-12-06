import { Autocomplete, TextField } from '@mui/material';
import { useRef } from 'react';
import { Station, useGetStations } from '../api';
import { AxiosError, isAxiosError } from 'axios';
import StatusCard from '../StatusCard.tsx';
import {SelectSkeleton} from '../Skeletons.tsx';
import useReportError from '../useReportError.ts';

interface StationsProps {
    stationId: string | null;
    setStationId: (stationId: string | null) => void;
    onPick?: (station: { id: string; label: string }) => void;
}

interface Option {
    id: string;
    label: string;
}

function Stations(props: StationsProps) {
    const { stationId, setStationId, onPick } = props;

    const { data, isLoading, isFetching, error, refetch } = useGetStations();

    const inputRef = useRef<HTMLInputElement>(null);

    useReportError(error);
    

    if (isLoading) {
        return <SelectSkeleton />;
    }

    if (error) {
        if (isAxiosError(error)) {
            const statusCode = (error as AxiosError).response?.status;

            if (statusCode === 404) {
                return (
                    <StatusCard variant="empty" title="No stations available">
                        Check back later.
                    </StatusCard>
                );
            }
        }

        // A failed refresh keeps the last good data on screen; the error card is only for when there is none
        if (data === undefined) {
            return (
                <StatusCard variant="error" title="Couldn't load stations" onRetry={() => refetch()} retrying={isFetching} alertsLink>
                    Something went wrong. Try again, or check CTA's service alerts.
                </StatusCard>
            );
        }
    }

    if (data === undefined) {
        return null;
    }

    const stations: Station[] = data.data;

    if (stations.length === 0) {
        return (
            <StatusCard variant="empty" title="No stations available">
                Check back later.
            </StatusCard>
        );
    }

    const options: Option[] = stations.map((station) => ({ id: station.id, label: station.name }))
                                      .sort((a, b) => a.label.localeCompare(b.label));

    const selectedOption = options.find((option) => option.id === stationId) || null;

    return (
        <Autocomplete
            sx={{ p: 1.5 }}
            size='small'
            renderInput={(params) => <TextField {...params} inputRef={inputRef} label='Station' />}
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
                    setStationId(null);

                    localStorage.removeItem('stationId');

                    window.history.replaceState(null, '', window.location.pathname);

                    return;
                }

                setStationId(value.id);

                onPick?.(value);

                // Closes the on-screen keyboard; the choice is made
                inputRef.current?.blur();

                localStorage.setItem('stationId', String(value.id));

                window.history.replaceState(null, '', window.location.pathname);
            }}
        />
    );
}

export default Stations;
