import HolidayBus from "./HolidayBus.tsx";
import HolidayTrain from './HolidayTrain.tsx';
import Snow from "./Snow.tsx";
import useDocumentMetadata from "../useDocumentMetadata.ts";
import SectionBoundary from "../SectionBoundary.tsx";

function HolidayApp() {
    useDocumentMetadata('cta4j — Holiday Train & Bus', 'https://cta4j.com/holiday');
    return (
        <div style={{position: 'relative'}}>
            <Snow />
            <div style={{position: 'relative', zIndex: 1}}>
                <SectionBoundary>
                    <HolidayTrain />
                </SectionBoundary>
                <SectionBoundary>
                    <HolidayBus />
                </SectionBoundary>
            </div>
        </div>
    );
}

export default HolidayApp;
