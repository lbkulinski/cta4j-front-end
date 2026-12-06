import {Box, CircularProgress, Typography} from '@mui/material';
import {SxProps, Theme} from '@mui/material/styles';
import {useEffect, useState} from 'react';

const STALE_AFTER_MS = 90_000;

interface UpdatedStatusProps {
    updatedAt: number;
    isFetching: boolean;
    sx?: SxProps<Theme>;
}

function formatAge(ageMs: number) {
    const seconds = Math.max(0, Math.floor(ageMs / 1000));

    if (seconds < 5) {
        return 'just now';
    }

    if (seconds < 60) {
        return `${seconds}s ago`;
    }

    return `${Math.floor(seconds / 60)}m ago`;
}

export default function UpdatedStatus({updatedAt, isFetching, sx}: UpdatedStatusProps) {
    const [now, setNow] = useState(() => Date.now());

    useEffect(() => {
        // The tick lives here so only this label re-renders every second, not the whole arrivals list.
        const id = window.setInterval(() => setNow(Date.now()), 1000);

        return () => window.clearInterval(id);
    }, []);

    const age = now - updatedAt;

    const stale = updatedAt > 0 && age > STALE_AFTER_MS;

    const exactTime = updatedAt
        ? new Date(updatedAt).toLocaleTimeString([], {hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false})
        : undefined;

    return (
        <Box sx={[{display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: 1}, ...(Array.isArray(sx) ? sx : [sx])]}>
            {isFetching && <CircularProgress size={12} thickness={5} sx={{color: '#555'}} />}
            {updatedAt > 0 && (
                <Typography
                    variant="caption"
                    title={exactTime ? `Last updated at ${exactTime}` : undefined}
                    sx={{color: stale ? '#ffb74d' : '#555', fontVariantNumeric: 'tabular-nums'}}
                >
                    {stale ? 'Out of date · ' : ''}Updated {formatAge(age)}
                </Typography>
            )}
        </Box>
    );
}
