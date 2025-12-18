"use client";

import React, { useEffect, useRef, useState, useCallback } from "react";
import { Input } from "@/components/ui/input";
import { Loader2 } from "lucide-react";

// Type definitions for Google Places API
interface GooglePlaceResult {
  name?: string;
  formatted_address?: string;
  address_components?: Array<{
    long_name: string;
    short_name: string;
    types: string[];
  }>;
  website?: string;
  formatted_phone_number?: string;
  geometry?: {
    location: {
      lat: () => number;
      lng: () => number;
    };
  };
}

interface GoogleAutocomplete {
  getPlace: () => GooglePlaceResult;
  addListener: (event: string, callback: () => void) => void;
}

interface PlaceResult {
  name: string;
  formatted_address: string;
  website?: string;
  formatted_phone_number?: string;
}

interface ParsedAddress {
  street: string;
  number: string;
  postcode: string;
  city: string;
}

interface GooglePlacesAutocompleteProps {
  value: string;
  onChange: (value: string) => void;
  onPlaceSelect?: (place: PlaceResult, parsedAddress: ParsedAddress) => void;
  placeholder?: string;
  className?: string;
  id?: string;
  required?: boolean;
}

// Declare google as a global variable
declare global {
  interface Window {
    google?: {
      maps: {
        places: {
          Autocomplete: new (
            input: HTMLInputElement,
            options?: {
              types?: string[];
              componentRestrictions?: { country: string };
              fields?: string[];
            }
          ) => GoogleAutocomplete;
        };
        event: {
          clearInstanceListeners: (instance: unknown) => void;
        };
      };
    };
    initGooglePlaces?: () => void;
  }
}

// Script loading state management
let isScriptLoading = false;
let isScriptLoaded = false;
const callbacks: (() => void)[] = [];

function loadGooglePlacesScript(): Promise<void> {
  return new Promise((resolve, reject) => {
    // Already loaded
    if (isScriptLoaded && window.google?.maps?.places) {
      resolve();
      return;
    }

    // Currently loading - add to callback queue
    if (isScriptLoading) {
      callbacks.push(resolve);
      return;
    }

    // Check if script already exists
    const existingScript = document.querySelector(
      'script[src*="maps.googleapis.com/maps/api/js"]'
    );
    if (existingScript) {
      if (window.google?.maps?.places) {
        isScriptLoaded = true;
        resolve();
      } else {
        callbacks.push(resolve);
      }
      return;
    }

    isScriptLoading = true;

    // Create callback for script load
    window.initGooglePlaces = () => {
      isScriptLoaded = true;
      isScriptLoading = false;
      resolve();
      callbacks.forEach((cb) => cb());
      callbacks.length = 0;
    };

    const apiKey = process.env.NEXT_PUBLIC_GOOGLE_PLACES_API_KEY;
    if (!apiKey) {
      console.warn("Google Places API key not configured");
      isScriptLoading = false;
      reject(new Error("API key not configured"));
      return;
    }

    const script = document.createElement("script");
    script.src = `https://maps.googleapis.com/maps/api/js?key=${apiKey}&libraries=places&callback=initGooglePlaces`;
    script.async = true;
    script.defer = true;
    script.onerror = () => {
      isScriptLoading = false;
      reject(new Error("Failed to load Google Places script"));
    };
    document.head.appendChild(script);
  });
}

function parseAddressComponents(
  components?: Array<{
    long_name: string;
    short_name: string;
    types: string[];
  }>
): ParsedAddress {
  const result: ParsedAddress = {
    street: "",
    number: "",
    postcode: "",
    city: "",
  };

  if (!components) return result;

  for (const component of components) {
    const types = component.types;

    if (types.includes("route")) {
      result.street = component.long_name;
    } else if (types.includes("street_number")) {
      result.number = component.long_name;
    } else if (types.includes("postal_code")) {
      result.postcode = component.long_name;
    } else if (types.includes("locality")) {
      result.city = component.long_name;
    } else if (
      types.includes("administrative_area_level_2") &&
      !result.city
    ) {
      result.city = component.long_name;
    }
  }

  return result;
}

export function GooglePlacesAutocomplete({
  value,
  onChange,
  onPlaceSelect,
  placeholder = "Zoek instelling...",
  className = "",
  id,
  required = false,
}: GooglePlacesAutocompleteProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const autocompleteRef = useRef<GoogleAutocomplete | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const initAutocomplete = useCallback(() => {
    if (!inputRef.current || !window.google?.maps?.places) return;

    // Prevent duplicate initialization
    if (autocompleteRef.current) return;

    try {
      autocompleteRef.current = new window.google.maps.places.Autocomplete(
        inputRef.current,
        {
          // Focus on establishments (businesses, museums, etc.)
          types: ["establishment"],
          // Prioritize Netherlands results
          componentRestrictions: { country: "nl" },
          // Request these fields
          fields: [
            "name",
            "formatted_address",
            "address_components",
            "website",
            "formatted_phone_number",
            "geometry",
          ],
        }
      );

      autocompleteRef.current.addListener("place_changed", () => {
        const place = autocompleteRef.current?.getPlace();

        if (place?.name) {
          onChange(place.name);

          if (onPlaceSelect) {
            const parsedAddress = parseAddressComponents(
              place.address_components
            );

            onPlaceSelect(
              {
                name: place.name,
                formatted_address: place.formatted_address || "",
                website: place.website,
                formatted_phone_number: place.formatted_phone_number,
              },
              parsedAddress
            );
          }
        }
      });

      setIsLoading(false);
    } catch (err) {
      console.error("Failed to initialize autocomplete:", err);
      setError("Kon autocomplete niet laden");
      setIsLoading(false);
    }
  }, [onChange, onPlaceSelect]);

  useEffect(() => {
    loadGooglePlacesScript()
      .then(() => {
        initAutocomplete();
      })
      .catch((err) => {
        console.error("Failed to load Google Places:", err);
        setError("Google Places kon niet worden geladen");
        setIsLoading(false);
      });

    return () => {
      // Cleanup
      if (autocompleteRef.current && window.google?.maps?.event) {
        window.google.maps.event.clearInstanceListeners(autocompleteRef.current);
        autocompleteRef.current = null;
      }
    };
  }, [initAutocomplete]);

  // Handle manual input changes
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    onChange(e.target.value);
  };

  return (
    <div className="relative">
      <Input
        ref={inputRef}
        id={id}
        type="text"
        value={value}
        onChange={handleInputChange}
        placeholder={placeholder}
        required={required}
        className={`transition-all focus:ring-pink-500 focus:border-pink-500 ${className}`}
        autoComplete="off"
      />
      {isLoading && (
        <div className="absolute right-3 top-1/2 -translate-y-1/2">
          <Loader2 className="h-4 w-4 animate-spin text-gray-400" />
        </div>
      )}
      {error && (
        <p className="text-xs text-amber-600 mt-1">
          ℹ️ {error} - u kunt handmatig invoeren
        </p>
      )}
    </div>
  );
}
