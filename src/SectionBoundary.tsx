import {Alert, Button} from '@mui/material';
import {ErrorBoundary} from '@rollbar/react';
import {ReactNode} from 'react';

function SectionFallback({resetError}: { error: Error | null; resetError: () => void }) {
    return (
        <Alert
            severity="error"
            action={
                <Button color="inherit" size="small" onClick={resetError}>
                    Retry
                </Button>
            }
        >
            Something went wrong while showing this section.
        </Alert>
    );
}

// Keeps a render error in one section from taking the whole page down. Rollbar's boundary reports it too.
export default function SectionBoundary({children}: { children: ReactNode }) {
    return <ErrorBoundary fallbackUI={SectionFallback}>{children}</ErrorBoundary>;
}
