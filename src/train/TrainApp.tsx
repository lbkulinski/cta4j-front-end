import React from 'react';
import Trains from "./Trains.tsx";
import Stations from "./Stations.tsx";
import useDocumentMetadata from "../useDocumentMetadata.ts";
import RecentChips from "../RecentChips.tsx";
import SectionBoundary from "../SectionBoundary.tsx";
import useRecents, {Recent} from "../useRecents.ts";
import useStationsUnavailable from "./useStationsUnavailable.ts";

function TrainApp() {
    useDocumentMetadata('cta4j — Train Tracker', 'https://cta4j.com/');
    const [stationId, setStationId] = React.useState<string | null>(() => {
        const searchParams = new URLSearchParams(window.location.search);

        const urlStationId = searchParams.get('stationId');

        const localStorageStationId = localStorage.getItem('stationId');

        return urlStationId ?? localStorageStationId;
    });

    const {recents, add, remove} = useRecents<Recent>('recentStations');

    // If the station list can't be shown, the chips would sit between two error cards, so hide them
    const stationsUnavailable = useStationsUnavailable();

    const selectRecent = (id: string) => {
        const recent = recents.find((item) => item.key === id);

        if (recent) {
            add(recent);
        }

        setStationId(id);

        localStorage.setItem('stationId', id);

        window.history.replaceState(null, '', window.location.pathname);
    };

    return (
        <div>
            <Stations
                stationId={stationId}
                setStationId={setStationId}
                onPick={(station) => add({key: station.id, label: station.label})}
            />
            {!stationsUnavailable && (
                <RecentChips label="Recent stations" items={recents} activeKey={stationId} onSelect={selectRecent} onRemove={remove} />
            )}
            {/* Keyed by station so choosing another one recovers a section that crashed */}
            <SectionBoundary key={stationId ?? 'none'}>
                <Trains stationId={stationId} />
            </SectionBoundary>
        </div>
    );
}

export default TrainApp;
