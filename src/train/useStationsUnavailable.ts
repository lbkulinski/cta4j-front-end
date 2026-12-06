import {useGetStations} from '../api';
import listUnavailable from '../listUnavailable.ts';

export default function useStationsUnavailable() {
    return listUnavailable(useGetStations());
}
