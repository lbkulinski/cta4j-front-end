import {UpcomingBusArrival, useGetBus} from "../api";
import {AxiosError, isAxiosError} from "axios";
import useReportError from "../useReportError.ts";
import StatusCard from "../StatusCard.tsx";
import {HolidayCard, HolidayCardSkeleton, HolidayEmpty, HolidaySection} from "./HolidaySection.tsx";

function compareArrivals(arrival0: UpcomingBusArrival, arrival1: UpcomingBusArrival) {
    const timeComparison = new Date(arrival0.arrivalTime).getTime() - new Date(arrival1.arrivalTime).getTime();

    return timeComparison || arrival0.route.localeCompare(arrival1.route);
}

const notRunning = (
    <HolidaySection title="Holiday Bus">
        <HolidayEmpty vehicle="Bus"/>
    </HolidaySection>
);

function HolidayBus() {
    const id = "4374";

    const { data, isLoading, isFetching, dataUpdatedAt, error, refetch } = useGetBus(
        id,
        {
            query: {
                refetchInterval: 60000
            },
        }
    );

    useReportError(error);

    if (isLoading) {
        return (
            <HolidaySection title="Holiday Bus">
                <HolidayCardSkeleton vehicle="Bus"/>
            </HolidaySection>
        );
    }

    if (error) {
        if (isAxiosError(error) && (error as AxiosError).response?.status === 404) {
            return notRunning;
        }

        // A failed refresh keeps the last good data on screen; the error card is only for when there is none
        if (data === undefined) {
            return (
                <HolidaySection title="Holiday Bus">
                    <StatusCard variant="error" title="Couldn't load Holiday Bus times" onRetry={() => refetch()} retrying={isFetching} alertsLink flush>
                        Something went wrong. Try again, or check CTA's service alerts.
                    </StatusCard>
                </HolidaySection>
            );
        }
    }

    const bus = data?.data ?? null;

    if (bus === null || !Array.isArray(bus.arrivals) || bus.arrivals.length === 0) {
        return notRunning;
    }

    const sortedData = [...bus.arrivals].sort(compareArrivals);

    // The header describes the next stop, so it follows the bus if the route or destination changes
    const {route, destination} = sortedData[0];

    return (
        <HolidaySection title="Holiday Bus">
            <HolidayCard
                heading={`${destination}-bound Route ${route}`}
                meta={`VID ${id}`}
                headerColor="#58595b"
                columnLabel="Upcoming stops"
                itemNoun="stops"
                rows={sortedData.map((arrival) => ({
                    key: JSON.stringify(arrival),
                    name: arrival.stopName,
                    etaMinutes: arrival.etaMinutes,
                    delayed: arrival.delayed,
                }))}
                updatedAt={dataUpdatedAt}
                isFetching={isFetching}
                failed={!!error}
                onRetry={() => refetch()}
            />
        </HolidaySection>
    );
}

export default HolidayBus;
