import { Search } from 'lucide-react';
import { useEffect, useState, useCallback } from 'react';
import { Input } from '@/components/ui/input';

interface SearchBarProps {
    onSearch: (value: string) => void;
    placeholder?: string;
    initialValue?: string;
    debounceMs?: number;
}

export function SearchBar({
    onSearch,
    placeholder = 'Search...',
    initialValue = '',
    debounceMs = 300,
}: SearchBarProps) {
    const [search, setSearch] = useState(initialValue);

    // Update local state when initialValue changes
    useEffect(() => {
        setSearch(initialValue);
    }, [initialValue]);

    // Debounce search
    useEffect(() => {
        const timer = setTimeout(() => {
            onSearch(search);
        }, debounceMs);

        return () => clearTimeout(timer);
    }, [search, onSearch, debounceMs]);

    const handleChange = useCallback(
        (e: React.ChangeEvent<HTMLInputElement>) => {
            setSearch(e.target.value);
        },
        [],
    );

    return (
        <div className="relative w-full max-w-md">
            <Search className="absolute top-2.5 left-2.5 h-4 w-4 text-muted-foreground" />
            <Input
                placeholder={placeholder}
                value={search}
                onChange={handleChange}
                className="pl-8"
            />
        </div>
    );
}
