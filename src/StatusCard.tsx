import {Box, Button, Link, Paper, Typography} from '@mui/material';
import ErrorOutlineIcon from '@mui/icons-material/ErrorOutlineOutlined';
import InfoOutlinedIcon from '@mui/icons-material/InfoOutlined';
import OpenInNewIcon from '@mui/icons-material/OpenInNew';
import {ReactNode} from 'react';

const CTA_ALERTS_URL = 'https://www.transitchicago.com/alerts/';

interface StatusCardProps {
    variant: 'error' | 'empty';
    title: string;
    children?: ReactNode;
    onRetry?: () => void;
    retrying?: boolean;
    // Links to CTA's service alerts, for failures that might be caused by a CTA disruption
    alertsLink?: boolean;
    // Drops the outer padding when the parent already provides it
    flush?: boolean;
}

const accents = {
    error: {color: '#c60c30', icon: ErrorOutlineIcon},
    empty: {color: '#666', icon: InfoOutlinedIcon},
};

export default function StatusCard({variant, title, children, onRetry, retrying = false, alertsLink = false, flush = false}: StatusCardProps) {
    const {color, icon: Icon} = accents[variant];

    return (
        <Box sx={{p: flush ? 0 : 1.5}}>
            <Paper
                role={variant === 'error' ? 'alert' : 'status'}
                sx={{backgroundColor: '#171717', border: '1px solid #2a2a2a', borderRadius: 2, overflow: 'hidden'}}
            >
                <Box sx={{height: 4, backgroundColor: color}} />
                <Box sx={{px: 1.5, py: 1.5, display: 'flex', gap: 1.5, alignItems: 'flex-start'}}>
                    <Icon aria-hidden="true" sx={{color: variant === 'error' ? '#ef5350' : '#888', mt: '2px'}} />
                    <Box sx={{flex: 1, minWidth: 0}}>
                        <Typography variant="body1" sx={{color: '#fff', fontWeight: 600}}>
                            {title}
                        </Typography>
                        {children && (
                            <Typography variant="body2" sx={{color: 'text.secondary', mt: 0.5}}>
                                {children}
                            </Typography>
                        )}
                        {(onRetry || alertsLink) && (
                            <Box sx={{display: 'flex', flexWrap: 'wrap', alignItems: 'center', columnGap: 2, rowGap: 1, mt: 1.5}}>
                                {onRetry && (
                                    <Button variant="outlined" size="small" color="inherit" disabled={retrying} onClick={onRetry}>
                                        {retrying ? 'Retrying…' : 'Retry'}
                                    </Button>
                                )}
                                {alertsLink && (
                                    <Link
                                        href={CTA_ALERTS_URL}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        underline="hover"
                                        variant="body2"
                                        sx={{color: '#90caf9', display: 'inline-flex', alignItems: 'center', gap: 0.5}}
                                    >
                                        CTA service alerts
                                        <OpenInNewIcon aria-hidden="true" sx={{fontSize: 14}} />
                                    </Link>
                                )}
                            </Box>
                        )}
                    </Box>
                </Box>
            </Paper>
        </Box>
    );
}
