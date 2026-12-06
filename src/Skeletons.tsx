import {Box, Paper, Skeleton} from '@mui/material';

// The skeletons below are sized from the real components (see the comments), so the page doesn't shift when
// data arrives. If a real card's spacing or typography changes, update the matching numbers here.

const calmSkeletons = {
    '& .MuiSkeleton-root': {
        '@media (prefers-reduced-motion: reduce)': {animation: 'none'},
    },
};

const cardSx = {backgroundColor: '#171717', border: '1px solid #2a2a2a', borderRadius: 2, overflow: 'hidden'};

// A small Autocomplete is 40px tall inside 12px of padding
export function SelectSkeleton() {
    return (
        <Box aria-hidden="true" sx={{p: 1.5, ...calmSkeletons}}>
            <Skeleton variant="rounded" height={40} />
        </Box>
    );
}

interface ArrivalCardsSkeletonProps {
    // A train column also has a destination line above the countdown; a bus card does not
    variant: 'train' | 'bus';
    cards?: number;
}

// Matches a card with a next arrival plus two more: 28px header; body is 24px padding, an optional 20px
// destination line (+4px gap), the 24px countdown, a 13.4px run/vehicle caption and a 20px row of later times.
export function ArrivalCardsSkeleton({variant, cards = 1}: ArrivalCardsSkeletonProps) {
    return (
        <Box role="status" aria-label="Loading arrivals" sx={calmSkeletons}>
            <Box sx={{height: 36}} />
            <Box sx={{p: 1.5, display: 'flex', flexDirection: 'column', gap: 1.5}}>
                {Array.from({length: cards}, (_, i) => (
                    <Paper key={i} sx={cardSx}>
                        <Box sx={{px: 1.5, py: 0.25, height: 28, backgroundColor: '#222', display: 'flex', alignItems: 'center'}}>
                            <Skeleton variant="text" width="35%" height={20} />
                        </Box>
                        <Box sx={{px: 1.5, py: 1.5}}>
                            {variant === 'train' && <Skeleton variant="text" width="40%" height={20} sx={{mb: 0.5}} />}
                            <Skeleton variant="text" width={72} height={24} />
                            <Skeleton variant="text" width={56} height={13.44} sx={{mt: 0.5}} />
                            <Skeleton variant="text" width={120} height={20} sx={{mt: 0.5}} />
                        </Box>
                    </Paper>
                ))}
            </Box>
        </Box>
    );
}

// Matches a holiday card with more than five stops: 6px candy-cane strip, header, five 40px rows (41px with
// their divider) and the 37.5px "Show all" button. The header is 25.6px on phones and 28px from the sm breakpoint.
export function HolidayRowsSkeleton({rows = 5}: { rows?: number }) {
    return (
        <Box role="status" aria-label="Loading arrivals" sx={calmSkeletons}>
            <Box sx={{height: 6, background: 'repeating-linear-gradient(135deg, #B3000C 0 8px, #f5f5f5 8px 16px)'}} />
            <Box sx={{height: {xs: 25.6, sm: 28}, backgroundColor: '#222', display: 'flex', alignItems: 'center', px: 1.5}}>
                <Skeleton variant="text" width="50%" height={18} />
            </Box>
            {Array.from({length: rows}, (_, i) => (
                <Box
                    key={i}
                    sx={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 2, px: 1.5, py: 1, borderTop: i > 0 ? '1px solid #2a2a2a' : undefined}}
                >
                    <Skeleton variant="text" width="45%" height={24} />
                    <Skeleton variant="text" width={48} height={24} />
                </Box>
            ))}
            <Box sx={{height: 37.5, borderTop: '1px solid #2a2a2a', display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
                <Skeleton variant="text" width={140} height={20} />
            </Box>
        </Box>
    );
}
