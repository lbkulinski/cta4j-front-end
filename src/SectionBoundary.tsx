import {ErrorBoundary} from '@rollbar/react';
import {ReactNode} from 'react';
import StatusCard from './StatusCard.tsx';

function SectionFallback({resetError}: { error: Error | null; resetError: () => void }) {
    return (
        <StatusCard variant="error" title="Something went wrong" onRetry={resetError}>
            This section hit an unexpected error. Try again, or reload the page.
        </StatusCard>
    );
}

// Keeps a render error in one section from taking the whole page down. Rollbar's boundary reports it too.
export default function SectionBoundary({children}: { children: ReactNode }) {
    return <ErrorBoundary fallbackUI={SectionFallback}>{children}</ErrorBoundary>;
}
