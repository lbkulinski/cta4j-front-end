import {useEffect} from 'react';
import {useRollbar} from '@rollbar/react';
import {isAxiosError} from 'axios';

// Reports a query error once per error, not once per render. A 404 means "no data", which is not a failure.
export default function useReportError(error: unknown) {
    const rollbar = useRollbar();

    useEffect(() => {
        if (!error) {
            return;
        }

        if (isAxiosError(error) && error.response?.status === 404) {
            return;
        }

        rollbar.error(error as Error);
    }, [error, rollbar]);
}
