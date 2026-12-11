import { useEffect } from 'react';
import { useRouteError, isRouteErrorResponse, Link } from 'react-router-dom';
import { useRollbar } from '@rollbar/react';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import useDocumentMetadata from './useDocumentMetadata.ts';

export default function ErrorPage() {
    const error = useRouteError();

    const rollbar = useRollbar();

    // React Router catches render errors before Rollbar's boundary sees them, so report them here
    useEffect(() => {
        if (error && !isRouteErrorResponse(error)) {
            rollbar.error(error as Error);
        }
    }, [error, rollbar]);

    const is404 = !error || (isRouteErrorResponse(error) && error.status === 404);

    const title = is404 ? "404" : "Oops!";

    useDocumentMetadata(`cta4j — ${title}`, 'https://cta4j.com/');

    // The host answers every unknown path with the app shell and a 200, so tell Google these aren't real pages
    useEffect(() => {
        const robots = document.createElement('meta');
        robots.name = 'robots';
        robots.content = 'noindex';
        document.head.appendChild(robots);
        return () => {
            robots.remove();
        };
    }, []);

    const message = is404
        ? "Page not found."
        : isRouteErrorResponse(error)
            ? `${error.status} ${error.statusText}`
            : "An unexpected error occurred.";

    return (
        <Box
            display="flex"
            flexDirection="column"
            alignItems="center"
            justifyContent="center"
            flex={1}
            textAlign="center"
            gap={2}
        >
            <Typography variant="h4" component="h1">
                {title}
            </Typography>
            <Typography variant="body1">
                {message}
            </Typography>
            <Typography variant="body2">
                <Link to="/" style={{ color: '#c60c30' }}>Go home</Link>
            </Typography>
        </Box>
    );
}
