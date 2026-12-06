import {UpcomingTrainArrival, useGetTrain} from "../api";
import {AxiosError, isAxiosError} from "axios";
import useReportError from "../useReportError.ts";
import StatusCard from "../StatusCard.tsx";
import {HolidayCard, HolidayCardSkeleton, HolidayEmpty, HolidaySection} from "./HolidaySection.tsx";

const routeToHexColor = new Map<string, string>([
    ["RED", "#C60C30"],
    ["BLUE", "#00A1DE"],
    ["BROWN", "#62361B"],
    ["GREEN", "#009B3A"],
    ["ORANGE", "#F9461C"],
    ["PURPLE", "#522398"],
    ["PINK", "#E27EA6"],
    ["YELLOW", "#F9E300"]
]);

function compareArrivals(arrival0: UpcomingTrainArrival, arrival1: UpcomingTrainArrival) {
    const timeComparison = new Date(arrival0.arrivalTime).getTime() - new Date(arrival1.arrivalTime).getTime();

    return timeComparison || arrival0.route.localeCompare(arrival1.route);
}

function toTitleCase(route: string) {
    return route.charAt(0) + route.slice(1).toLowerCase();
}

const notRunning = (
    <HolidaySection title="Holiday Train">
        <HolidayEmpty vehicle="Train"/>
    </HolidaySection>
);

function HolidayTrain() {
    const run = "1225";

    const { data, isLoading, isFetching, dataUpdatedAt, error, refetch } = useGetTrain(
        run,
        {
            query: {
                refetchInterval: 60000
            },
        }
    );

    useReportError(error);

    if (isLoading) {
        return (
            <HolidaySection title="Holiday Train">
                <HolidayCardSkeleton vehicle="Train"/>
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
                <HolidaySection title="Holiday Train">
                    <StatusCard variant="error" title="Couldn't load Holiday Train times" onRetry={() => refetch()} retrying={isFetching} alertsLink flush>
                        Something went wrong. Try again, or check CTA's service alerts.
                    </StatusCard>
                </HolidaySection>
            );
        }
    }

    const train = data?.data ?? null;

    if (train === null || !Array.isArray(train.arrivals) || train.arrivals.length === 0) {
        return notRunning;
    }

    const sortedData = [...train.arrivals].sort(compareArrivals);

    // The header describes the next stop, so it follows the train if the line or destination changes
    const {route, destinationName} = sortedData[0];

    const routeColor = routeToHexColor.get(route) ?? "#888";

    return (
        <HolidaySection title="Holiday Train">
            <HolidayCard
                heading={`${destinationName}-bound ${toTitleCase(route)} Line`}
                meta={`Run ${run}`}
                headerColor={routeColor}
                headerTextColor={route === "YELLOW" ? "#000" : "#fff"}
                columnLabel="Upcoming stations"
                itemNoun="stations"
                rows={sortedData.map((arrival) => ({
                    key: JSON.stringify(arrival),
                    name: arrival.stationName,
                    etaMinutes: arrival.etaMinutes,
                    approaching: arrival.approaching,
                    scheduled: arrival.scheduled,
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

export default HolidayTrain;
