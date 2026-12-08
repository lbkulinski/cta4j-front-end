import {Box, Button, Link, Paper, Skeleton, Typography} from '@mui/material';
import {ReactNode, useState} from 'react';
import UpdatedStatus from '../UpdatedStatus.tsx';

export interface HolidayRow {
    key: string;
    name: string;
    etaMinutes: number;
    approaching?: boolean;
    scheduled?: boolean;
    delayed?: boolean;
}

interface HolidaySectionProps {
    title: string;
    children: ReactNode;
}

export function HolidaySection({title, children}: HolidaySectionProps) {
    return (
        <Box sx={{p: 1.5}}>
            <Typography variant="h5" component="h2" sx={{fontWeight: 700, color: '#B3000C', mb: 1.5}}>
                {title} 🎅🏻
            </Typography>
            {children}
        </Box>
    );
}

// Loading and not-running share one layout, and the skeleton wraps the real text, so the swap never changes the height.
// The vehicles usually aren't running, so this is what most visitors see after the load.
function HolidayNotice({vehicle, loading}: { vehicle: string; loading: boolean }) {
    const wrap = (node: ReactNode, variant: 'text' | 'circular' = 'text') =>
        loading ? <Skeleton variant={variant} sx={{mx: 'auto', '@media (prefers-reduced-motion: reduce)': {animation: 'none'}}}>{node}</Skeleton> : node;

    const scheduleUrl = `https://www.transitchicago.com/holidayfleet/#${vehicle.toLowerCase()}_schedule`;

    return (
        <Paper
            {...(loading ? {role: 'status', 'aria-label': 'Loading arrivals'} : {})}
            sx={{backgroundColor: '#171717', border: '1px solid #2a2a2a', borderRadius: 2, overflow: 'hidden'}}
        >
            <Box sx={candyCane}/>
            <Box sx={{px: 2, py: 3, textAlign: 'center'}}>
                {wrap(<Typography variant="h4" component="div" aria-hidden="true">❄️</Typography>, 'circular')}
                {wrap(
                    <Typography variant="body1" sx={{color: '#fff', fontWeight: 600, mt: 1}}>
                        The Holiday {vehicle} is in the workshop
                    </Typography>
                )}
                {wrap(
                    <Typography variant="body2" sx={{color: 'text.secondary', mt: 0.5}}>
                        It isn't running right now.
                    </Typography>
                )}
                {wrap(
                    <Typography variant="body2" sx={{mt: 0.5}}>
                        <Link href={scheduleUrl} target="_blank" rel="noopener noreferrer" sx={{color: '#90caf9'}}>
                            View the {vehicle.toLowerCase()} schedule →
                        </Link>
                    </Typography>
                )}
            </Box>
        </Paper>
    );
}

export function HolidayCardSkeleton({vehicle}: { vehicle: string }) {
    return <HolidayNotice vehicle={vehicle} loading/>;
}

export function HolidayEmpty({vehicle}: { vehicle: string }) {
    return <HolidayNotice vehicle={vehicle} loading={false}/>;
}

const candyCane = {
    height: 6,
    background: 'repeating-linear-gradient(135deg, #B3000C 0 8px, #f5f5f5 8px 16px)',
};

interface HolidayCardProps {
    heading: string;
    meta: string;
    headerColor: string;
    headerTextColor?: string;
    columnLabel: string;
    itemNoun: string;
    rows: HolidayRow[];
    updatedAt: number;
    isFetching: boolean;
    failed: boolean;
    onRetry: () => void;
}

const COLLAPSED_ROW_COUNT = 5;

export function HolidayCard({heading, meta, headerColor, headerTextColor = '#fff', columnLabel, itemNoun, rows, updatedAt, isFetching, failed, onRetry}: HolidayCardProps) {
    const [expanded, setExpanded] = useState(false);

    const visibleRows = expanded ? rows : rows.slice(0, COLLAPSED_ROW_COUNT);

    return (
        <Box>
            <Paper sx={{backgroundColor: '#171717', border: '1px solid #2a2a2a', borderRadius: 2, overflow: 'hidden'}}>
                <Box sx={candyCane}/>
                <Box sx={{px: 1.5, py: 0.25, backgroundColor: headerColor, display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', flexWrap: 'wrap', columnGap: 1.5, color: headerTextColor}}>
                    <Typography variant="body1" sx={{fontWeight: 'bold', color: 'inherit', letterSpacing: {xs: '0.03em', sm: '0.08em'}, fontSize: {xs: '0.9rem', sm: '1rem'}}}>
                        {heading}
                    </Typography>
                    <Typography variant="body2" sx={{fontWeight: 'bold', color: 'inherit', opacity: 0.85, whiteSpace: 'nowrap'}}>
                        {meta}
                    </Typography>
                </Box>
                <Box component="ul" aria-label={columnLabel} sx={{listStyle: 'none', m: 0, p: 0}}>
                    {visibleRows.map((row, i) => {
                        const label = row.etaMinutes <= 1 ? 'Due' : `${row.scheduled ? '~' : ''}${row.etaMinutes} min`;
                        const color = row.approaching || row.etaMinutes <= 1 ? '#4caf50'
                            : row.delayed ? '#f44336'
                            : row.scheduled ? '#90caf9'
                            : '#e5e5e5';
                        const status = row.approaching ? ', Approaching' : row.delayed ? ', Delayed' : row.scheduled ? ', Scheduled' : '';

                        return (
                            <Box
                                component="li"
                                key={row.key}
                                sx={{
                                    display: 'flex',
                                    justifyContent: 'space-between',
                                    alignItems: 'baseline',
                                    gap: 2,
                                    px: 1.5,
                                    py: 1,
                                    borderTop: i > 0 ? '1px solid #2a2a2a' : undefined,
                                }}
                            >
                                <Typography variant="body2" sx={{color: '#fff'}}>
                                    {row.name}
                                </Typography>
                                <Typography variant="body1" aria-label={`${label}${status}`} sx={{fontWeight: 700, color, whiteSpace: 'nowrap'}}>
                                    {label}
                                </Typography>
                            </Box>
                        );
                    })}
                </Box>
                {rows.length > COLLAPSED_ROW_COUNT && (
                    <Button
                        fullWidth
                        onClick={() => setExpanded(!expanded)}
                        aria-expanded={expanded}
                        sx={{borderTop: '1px solid #2a2a2a', borderRadius: 0, color: '#90caf9', textTransform: 'none'}}
                    >
                        {expanded ? 'Show fewer' : `Show all ${rows.length} ${itemNoun}`}
                    </Button>
                )}
            </Paper>
            <UpdatedStatus updatedAt={updatedAt} isFetching={isFetching} failed={failed} onRetry={onRetry} sx={{mt: 0.75}} />
        </Box>
    );
}
