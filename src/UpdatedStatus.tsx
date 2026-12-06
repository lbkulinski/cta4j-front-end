import {Box, Button, CircularProgress, Typography} from '@mui/material';
import {SxProps, Theme} from '@mui/material/styles';
import {useEffect, useState} from 'react';

const STALE_AFTER_MS = 90_000;

interface UpdatedStatusProps {
    updatedAt: number;
    isFetching: boolean;
    // The latest refresh failed but the last good data is still on screen
    failed?: boolean;
    onRetry?: () => void;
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

export default function UpdatedStatus({updatedAt, isFetching, failed = false, onRetry, sx}: UpdatedStatusProps) {
    const [now, setNow] = useState(() => Date.now());

    useEffect(() => {
        // The tick lives here so only this label re-renders every second, not the whole arrivals list.
        const id = window.setInterval(() => setNow(Date.now()), 1000);

        // Timers are throttled or frozen while the window is hidden or the Mac sleeps, so catch up as soon as it's back
        const catchUp = () => setNow(Date.now());

        document.addEventListener('visibilitychange', catchUp);

        return () => {
            window.clearInterval(id);

            document.removeEventListener('visibilitychange', catchUp);
        };
    }, []);

    const age = now - updatedAt;

    const stale = updatedAt > 0 && age > STALE_AFTER_MS;

    // Coming back to a hidden window, or retrying after a failure, the data is old but a refresh is already running
    const refreshing = (stale || failed) && isFetching;

    const warning = (stale || failed) && !refreshing;

    const exactTime = updatedAt
        ? new Date(updatedAt).toLocaleTimeString([], {hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false})
        : undefined;

    const text = refreshing
        ? 'Updating…'
        : `${failed ? "Couldn't refresh · " : stale ? 'Out of date · ' : ''}Updated ${formatAge(age)}`;

    return (
        <Box sx={[{display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: 1}, ...(Array.isArray(sx) ? sx : [sx])]}>
            {isFetching && <CircularProgress size={12} thickness={5} sx={{color: '#8a8a8a'}} />}
            {updatedAt > 0 && (
                <Typography
                    variant="caption"
                    title={exactTime ? `Last updated at ${exactTime}` : undefined}
                    sx={{color: warning ? '#ffb74d' : '#8a8a8a', fontVariantNumeric: 'tabular-nums'}}
                >
                    {text}
                </Typography>
            )}
            {failed && !isFetching && onRetry && (
                <Button size="small" onClick={onRetry} sx={{minWidth: 0, minHeight: 32, px: 1, color: '#ffb74d'}}>
                    Retry
                </Button>
            )}
        </Box>
    );
}
