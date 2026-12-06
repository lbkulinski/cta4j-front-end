import {useEffect, useRef} from 'react';
import {useRollbar} from '@rollbar/react';
import {isAxiosError} from 'axios';

// Reports a query error once, not once per render or once per failed poll: while an outage lasts, every refresh
// produces a new error object, so the same failure is reported only until the error clears or changes.
// A 404 means "no data", which is not a failure.
export default function useReportError(error: unknown) {
    const rollbar = useRollbar();

    const lastReported = useRef<string | null>(null);

    useEffect(() => {
        if (!error) {
            lastReported.current = null;

            return;
        }

        if (isAxiosError(error) && error.response?.status === 404) {
            return;
        }

        const signature = isAxiosError(error)
            ? `${error.response?.status ?? error.code}:${error.config?.url}`
            : String(error);

        if (lastReported.current === signature) {
            return;
        }

        lastReported.current = signature;

        rollbar.error(error as Error);
    }, [error, rollbar]);
}
