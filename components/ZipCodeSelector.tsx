'use client';

import React, { useState } from 'react';
import { X } from 'lucide-react';
import { ADA_COUNTY_ZIP_CODES } from '@/lib/utils';

interface ZipCodeSelectorProps {
  selected: string[];
  onChange: (zipCodes: string[]) => void;
}

export function ZipCodeSelector({ selected, onChange }: ZipCodeSelectorProps) {
  const [input, setInput] = useState('');
  const [isOpen, setIsOpen] = useState(false);

  const availableZips = ADA_COUNTY_ZIP_CODES.filter(
    (zip) => !selected.includes(zip) && zip.includes(input)
  );

  const handleAddZip = (zip: string) => {
    if (!selected.includes(zip)) {
      onChange([...selected, zip]);
    }
    setInput('');
    setIsOpen(false);
  };

  const handleRemoveZip = (zip: string) => {
    onChange(selected.filter((z) => z !== zip));
  };

  return (
    <div className="space-y-2">
      <label className="text-sm font-medium">Select Zip Codes</label>
      <div className="relative">
        <input
          type="text"
          value={input}
          onChange={(e) => {
            setInput(e.target.value);
            setIsOpen(true);
          }}
          onFocus={() => setIsOpen(true)}
          placeholder="Search zip codes..."
          className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        />
        {isOpen && availableZips.length > 0 && (
          <div className="absolute z-10 mt-1 max-h-60 w-full overflow-auto rounded-md border bg-popover p-1 shadow-md">
            {availableZips.map((zip) => (
              <button
                key={zip}
                onClick={() => handleAddZip(zip)}
                className="w-full rounded-sm px-2 py-1.5 text-left text-sm hover:bg-accent hover:text-accent-foreground"
              >
                {zip}
              </button>
            ))}
          </div>
        )}
      </div>
      {selected.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {selected.map((zip) => (
            <div
              key={zip}
              className="inline-flex items-center gap-1 rounded-md bg-primary px-2.5 py-0.5 text-sm font-semibold text-primary-foreground"
            >
              {zip}
              <button
                onClick={() => handleRemoveZip(zip)}
                className="ml-1 rounded-full hover:bg-primary-foreground/20"
              >
                <X className="h-3 w-3" />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
