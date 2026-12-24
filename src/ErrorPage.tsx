import { useEffect } from 'react';
import { useRouteError, isRouteErrorResponse } from 'react-router-dom';
import { useRollbar } from '@rollbar/react';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';

/**
 * The error page itself. It does not use any router hooks, so it can also be rendered by the top-level error boundary,
 * which sits outside the router.
 */
export function ErrorView({ error }: { error: unknown }) {
    const is404 = !error || (isRouteErrorResponse(error) && error.status === 404);

    const title = is404 ? "404" : "Oops!";

    useEffect(() => {
        const previousTitle = document.title;
        document.title = `cta4j — ${title}`;

        // An error page must not claim to be a copy of the home page, so drop the canonical while it is shown
        const canonical = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
        const canonicalParent = canonical?.parentNode ?? null;
        canonical?.remove();

        const robots = document.createElement('meta');
        robots.name = 'robots';
        robots.content = 'noindex';
        document.head.appendChild(robots);
        return () => {
            document.title = previousTitle;
            robots.remove();
            if (canonical && canonicalParent) {
                canonicalParent.appendChild(canonical);
            }
        };
    }, [title]);

    const message = is404
        ? "Page not found."
        : isRouteErrorResponse(error)
            ? `${error.status} ${error.statusText}`
            : "An unexpected error occurred.";

    return (
        <Box
            sx={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                flex: 1,
                textAlign: 'center',
                gap: 2,
            }}
        >
            <Typography variant="h4" component="h1">
                {title}
            </Typography>
            <Typography variant="body1">
                {message}
            </Typography>
            <Typography variant="body2">
                <a href="/" style={{ color: '#c60c30' }}>Go home</a>
            </Typography>
        </Box>
    );
}

export default function ErrorPage() {
    const error = useRouteError();

    const rollbar = useRollbar();

    // React Router catches render errors before Rollbar's boundary sees them, so report them here
    useEffect(() => {
        if (error && !isRouteErrorResponse(error)) {
            rollbar.error(error as Error);
        }
    }, [error, rollbar]);

    return <ErrorView error={error} />;
}
