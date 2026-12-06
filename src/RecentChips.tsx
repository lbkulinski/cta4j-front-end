import {Box, Chip} from '@mui/material';
import {Recent} from './useRecents.ts';

interface RecentChipsProps {
    label: string;
    items: Recent[];
    activeKey: string | null;
    onSelect: (key: string) => void;
}

export default function RecentChips({label, items, activeKey, onSelect}: RecentChipsProps) {
    if (items.length === 0) {
        return null;
    }

    return (
        <Box role="group" aria-label={label} sx={{px: 1.5, pb: 1, display: 'flex', flexWrap: 'wrap', gap: 0.75}}>
            {items.map((item) => (
                <Chip
                    key={item.key}
                    size="small"
                    label={item.label}
                    clickable
                    variant={item.key === activeKey ? 'filled' : 'outlined'}
                    aria-pressed={item.key === activeKey}
                    onClick={() => onSelect(item.key)}
                />
            ))}
        </Box>
    );
}
