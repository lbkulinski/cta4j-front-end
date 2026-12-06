import {Box, Chip, IconButton} from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import {useEffect, useRef, useState} from 'react';
import {Recent} from './useRecents.ts';

interface RecentChipsProps {
    label: string;
    items: Recent[];
    activeKey: string | null;
    onSelect: (key: string) => void;
    onRemove: (key: string) => void;
}

export default function RecentChips({label, items, activeKey, onSelect, onRemove}: RecentChipsProps) {
    const rowRef = useRef<HTMLDivElement>(null);

    const [moreToTheRight, setMoreToTheRight] = useState(false);

    useEffect(() => {
        const row = rowRef.current;

        if (!row) {
            return;
        }

        const update = () => setMoreToTheRight(row.scrollLeft + row.clientWidth < row.scrollWidth - 1);

        update();

        row.addEventListener('scroll', update, {passive: true});

        const observer = new ResizeObserver(update);

        observer.observe(row);

        return () => {
            row.removeEventListener('scroll', update);

            observer.disconnect();
        };
    }, [items]);

    if (items.length === 0) {
        return null;
    }

    return (
        <Box
            ref={rowRef}
            role="group"
            tabIndex={-1}
            aria-label={label}
            sx={{
                px: 1.5,
                pb: 1,
                outline: 'none',
                display: 'flex',
                gap: 1,
                overflowX: 'auto',
                scrollSnapType: 'x proximity',
                // Without this, snapping pushes the first chip flush to the edge and ignores the row's padding
                scrollPaddingLeft: '12px',
                scrollbarWidth: 'none',
                '&::-webkit-scrollbar': {display: 'none'},
                // Fade the right edge only while more chips are hidden off-screen
                maskImage: moreToTheRight ? 'linear-gradient(to right, black calc(100% - 28px), transparent)' : undefined,
            }}
        >
            {items.map((item) => {
                const active = item.key === activeKey;

                return (
                    <Box
                        key={item.key}
                        sx={{position: 'relative', display: 'flex', flexShrink: 0, maxWidth: 240, scrollSnapAlign: 'start'}}
                    >
                        <Chip
                            label={item.label}
                            clickable
                            variant={active ? 'filled' : 'outlined'}
                            aria-pressed={active}
                            // Tapping the stop you're already on changes nothing, so don't count it as another use
                            onClick={() => {
                                if (!active) {
                                    onSelect(item.key);
                                }
                            }}
                            sx={{
                                height: 44,
                                borderRadius: 22,
                                fontSize: '0.95rem',
                                maxWidth: '100%',
                                // The active chip leaves room on the right for its remove button
                                '& .MuiChip-label': {pl: 2, pr: active ? '44px' : 2},
                                // MUI tints a clickable chip on hover and focus, and on a phone that tint sticks after a tap.
                                // Keep each state's look steady instead.
                                '&.MuiChip-filled, &.MuiChip-filled:hover, &.MuiChip-filled:focus, &.MuiChip-filled:active': {
                                    backgroundColor: 'rgba(255, 255, 255, 0.16)',
                                },
                                '&.MuiChip-outlined:focus, &.MuiChip-outlined.Mui-focusVisible': {backgroundColor: 'transparent'},
                                // Hover and touch tints are suppressed above, so keyboard focus gets its own visible ring
                                '&.Mui-focusVisible': {outline: '2px solid #90caf9', outlineOffset: 2},
                                '@media (hover: none)': {
                                    '&.MuiChip-outlined:hover': {backgroundColor: 'transparent'},
                                },
                            }}
                        />
                        {/* Only the active chip can be removed, so the other targets stay large and uncluttered. It is its
                            own button (not part of the chip) so screen readers and keyboards can reach it, with a 44px target. */}
                        {active && (
                            <IconButton
                                aria-label={`Remove ${item.label} from recent`}
                                onClick={() => {
                                    onRemove(item.key);

                                    // The button disappears with the chip, so keep keyboard focus in the row
                                    rowRef.current?.focus();
                                }}
                                sx={{position: 'absolute', top: 0, right: 0, width: 44, height: 44}}
                            >
                                <CloseIcon sx={{fontSize: 20}} />
                            </IconButton>
                        )}
                    </Box>
                );
            })}
        </Box>
    );
}
