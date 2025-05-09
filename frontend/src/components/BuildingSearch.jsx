import React, { useState, useEffect } from 'react';

const BuildingSearch = ({ onSelect }) => {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [debouncedQuery, setDebouncedQuery] = useState('');
  const [justSelected, setJustSelected] = useState(false);
  const [clickedId, setClickedId] = useState(null);
  const [fetchCompleted, setFetchCompleted] = useState(false);

  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedQuery(query);
    }, 300);
    return () => clearTimeout(handler);
  }, [query]);

  useEffect(() => {
    if (justSelected || debouncedQuery.length < 2) {
      setResults([]);
      setFetchCompleted(false);
      return;
    }

    const fetchData = async () => {
      setLoading(true);
      setFetchCompleted(false);
      try {
        const res = await fetch(`/api/buildings?q=${encodeURIComponent(debouncedQuery)}`);
        const data = await res.json();
        if (Array.isArray(data)) {
          setResults(data);
        } else {
          setResults([]);
          console.error('Expected array but got:', data);
        }
      } catch (err) {
        console.error('Search failed:', err);
        setResults([]);
      } finally {
        setLoading(false);
        setFetchCompleted(true);
      }
    };

    fetchData();
  }, [debouncedQuery, justSelected]);

  const handleSelect = (building) => {
    setClickedId(building.id);
    setJustSelected(true);
    onSelect(building);
    setQuery('');
    setDebouncedQuery('');
    setTimeout(() => {
      setResults([]);
      setClickedId(null);
      setJustSelected(false);
      setFetchCompleted(false);
    }, 400);
  };

  return (
    <div className="max-w-xl mx-auto">
      <input
        type="text"
        placeholder="Search for a building..."
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        className="w-full p-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring focus:border-blue-300"
      />

      {loading && <div className="mt-2 text-sm text-gray-500">Searching...</div>}

      <ul className="mt-2 bg-white border border-gray-200 rounded-md shadow-sm max-h-60 overflow-y-auto">
        {!justSelected &&
          !loading &&
          fetchCompleted &&
          debouncedQuery.length >= 2 &&
          results.length === 0 && (
            <li className="px-4 py-2 text-gray-500">No buildings found</li>
          )}

        {results.map((building) => (
          <li
            key={building.id}
            onClick={() => handleSelect(building)}
            className={`cursor-pointer px-4 py-2 transition ${
              clickedId === building.id
                ? 'bg-blue-100 text-blue-800 scale-[0.98]'
                : 'hover:bg-blue-50'
            }`}
          >
            {building.name}
          </li>
        ))}
      </ul>
    </div>
  );
};

export default BuildingSearch;
