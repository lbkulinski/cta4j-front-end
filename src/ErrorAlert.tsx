import {Alert, Button} from '@mui/material';
import {ReactNode} from 'react';

interface ErrorAlertProps {
    children: ReactNode;
    onRetry: () => void;
    retrying?: boolean;
}

export default function ErrorAlert({children, onRetry, retrying = false}: ErrorAlertProps) {
    return (
        <Alert
            severity="error"
            action={
                <Button color="inherit" size="small" disabled={retrying} onClick={onRetry}>
                    {retrying ? 'Retrying…' : 'Retry'}
                </Button>
            }
        >
            {children}
        </Alert>
    );
}
