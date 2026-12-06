const appId = import.meta.env.VITE_LOGROCKET_APP_ID;

// Importing logrocket loads its remote script immediately, so only import it where an app ID is configured.
// This keeps local development and previews from contacting LogRocket, and keeps the SDK out of the main bundle.
if (appId) {
    import('logrocket')
        .then(({default: LogRocket}) => LogRocket.init(appId))
        .catch((error) => console.warn('LogRocket failed to start', error));
}
