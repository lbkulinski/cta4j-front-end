import {ErrorBoundary} from '@rollbar/react';
import {ReactNode} from 'react';
import {useQueryClient} from '@tanstack/react-query';
import StatusCard from './StatusCard.tsx';

function SectionFallback({resetError}: { error: Error | null; resetError: () => void }) {
    const queryClient = useQueryClient();

    // A crash is often caused by a bad cached response, which would crash again on the next render. Drop cached
    // data first so the section fetches a fresh copy.
    const retry = () => {
        void queryClient.resetQueries();

        resetError();
    };

    return (
        <StatusCard variant="error" title="Something went wrong" onRetry={retry}>
            This section hit an unexpected error. Try again, or reload the page.
        </StatusCard>
    );
}

// Keeps a render error in one section from taking the whole page down. Rollbar's boundary reports it too.
export default function SectionBoundary({children}: { children: ReactNode }) {
    return <ErrorBoundary fallbackUI={SectionFallback}>{children}</ErrorBoundary>;
}
