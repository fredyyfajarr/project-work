import { useEffect, useState } from 'react';

/**
 * Custom React hook to debounce a value by a given delay in milliseconds.
 *
 * @param {*} value The value to debounce
 * @param {number} delay Delay in milliseconds (default: 350ms)
 * @returns {*} The debounced value
 */
export function useDebounce(value, delay = 350) {
    const [debouncedValue, setDebouncedValue] = useState(value);

    useEffect(() => {
        const handler = setTimeout(() => {
            setDebouncedValue(value);
        }, delay);

        return () => {
            clearTimeout(handler);
        };
    }, [value, delay]);

    return debouncedValue;
}
