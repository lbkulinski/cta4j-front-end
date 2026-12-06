import {Box, Paper, Skeleton} from '@mui/material';

const calmSkeletons = {
    '& .MuiSkeleton-root': {
        '@media (prefers-reduced-motion: reduce)': {animation: 'none'},
    },
};

export function SelectSkeleton() {
    return (
        <Box aria-hidden="true" sx={{p: 1.5, ...calmSkeletons}}>
            <Skeleton variant="rounded" height={40} />
        </Box>
    );
}

interface ArrivalCardsSkeletonProps {
    cards?: number;
}

export function ArrivalCardsSkeleton({cards = 2}: ArrivalCardsSkeletonProps) {
    return (
        <Box role="status" aria-label="Loading arrivals" sx={calmSkeletons}>
            <Box sx={{height: 36}} />
            <Box sx={{p: 1.5, display: 'flex', flexDirection: 'column', gap: 1.5}}>
                {Array.from({length: cards}, (_, i) => (
                    <Paper key={i} sx={{backgroundColor: '#171717', border: '1px solid #2a2a2a', borderRadius: 2, overflow: 'hidden'}}>
                        <Box sx={{px: 1.5, py: 0.25, height: 32, backgroundColor: '#222', display: 'flex', alignItems: 'center'}}>
                            <Skeleton variant="text" width="35%" />
                        </Box>
                        <Box sx={{px: 1.5, py: 1.5}}>
                            <Skeleton variant="text" width={72} height={32} />
                            <Skeleton variant="text" width={120} sx={{mt: 0.5}} />
                        </Box>
                    </Paper>
                ))}
            </Box>
        </Box>
    );
}

export function HolidayRowsSkeleton({rows = 5}: { rows?: number }) {
    return (
        <Box role="status" aria-label="Loading arrivals" sx={calmSkeletons}>
            <Box sx={{height: 6, background: 'repeating-linear-gradient(135deg, #B3000C 0 8px, #f5f5f5 8px 16px)'}} />
            <Box sx={{height: 32, backgroundColor: '#222', display: 'flex', alignItems: 'center', px: 1.5}}>
                <Skeleton variant="text" width="50%" />
            </Box>
            {Array.from({length: rows}, (_, i) => (
                <Box
                    key={i}
                    sx={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 2, px: 1.5, py: 1, borderTop: i > 0 ? '1px solid #2a2a2a' : undefined}}
                >
                    <Skeleton variant="text" width="45%" />
                    <Skeleton variant="text" width={48} />
                </Box>
            ))}
        </Box>
    );
}
