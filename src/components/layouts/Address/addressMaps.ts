export type AddressPart = "line1" | "line2" | "city" | "state" | "country" | "postalCode";
export interface GoogleAddressComponent { types: string[]; longText: string; shortText: string }

export const mapGoogleAddress = (components: readonly GoogleAddressComponent[]): Partial<Record<AddressPart, string>> => {
  const find = (...types: string[]) => components.find((component) => types.some((type) => component.types.includes(type)));
  const streetNumber = find("street_number")?.longText ?? "";
  const route = find("route")?.longText ?? "";
  const line1 = [streetNumber, route].filter(Boolean).join(" ") || find("premise")?.longText;
  const city = find("locality", "postal_town", "administrative_area_level_3", "sublocality_level_1")?.longText;
  const state = find("administrative_area_level_1")?.longText;
  const country = find("country")?.longText;
  const postalCode = find("postal_code")?.longText;
  return Object.fromEntries(Object.entries({ line1, city, state, country, postalCode }).filter(([, value]) => value)) as Partial<Record<AddressPart, string>>;
};

export interface GooglePlace {
  addressComponents?: GoogleAddressComponent[];
  fetchFields: (options: { fields: string[] }) => Promise<void>;
}
export interface GooglePrediction { toPlace: () => GooglePlace; text: { toString: () => string }; placeId: string }
export interface GoogleSuggestion { placePrediction?: GooglePrediction }
export interface PlacesLibrary {
  AutocompleteSessionToken: new () => object;
  AutocompleteSuggestion: {
    fetchAutocompleteSuggestions: (request: { input: string; sessionToken: object; includedRegionCodes?: string[] }) => Promise<{ suggestions: GoogleSuggestion[] }>;
  };
}
interface GoogleMapsWindow extends Window {
  google?: { maps?: { places?: PlacesLibrary; importLibrary?: (name: string) => Promise<unknown> } };
  __rfnAddressMapsReady?: () => void;
}

let loader: Promise<PlacesLibrary> | undefined;
export const loadPlaces = (key: string): Promise<PlacesLibrary> => {
  if (loader) return loader;
  loader = (async () => {
    const host = window as GoogleMapsWindow;
    if (host.google?.maps?.importLibrary) {
      const library = await host.google.maps.importLibrary("places") as PlacesLibrary;
      if (library?.AutocompleteSuggestion) return library;
    }
    return new Promise<PlacesLibrary>((resolve, reject) => {
      const existing = document.getElementById("rfn-google-places-loader");
      if (existing) { reject(new Error("Google Places is being loaded by another script.")); return; }
      const script = document.createElement("script");
      script.id = "rfn-google-places-loader";
      script.async = true;
      script.src = `https://maps.googleapis.com/maps/api/js?key=${encodeURIComponent(key)}&libraries=places&loading=async&callback=__rfnAddressMapsReady`;
      host.__rfnAddressMapsReady = () => {
        delete host.__rfnAddressMapsReady;
        const library = host.google?.maps?.places;
        if (library?.AutocompleteSuggestion) resolve(library);
        else reject(new Error("Google Places autocomplete is unavailable."));
      };
      script.onerror = () => { delete host.__rfnAddressMapsReady; script.remove(); reject(new Error("Unable to load Google Places.")); };
      document.head.appendChild(script);
    });
  })().catch((error: unknown) => { loader = undefined; throw error; });
  return loader;
};
