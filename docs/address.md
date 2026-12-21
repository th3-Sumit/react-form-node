# Address group and Google suggestions

The **Address** component is a layout group. Dropping it into the builder creates six editable text fields: address line 1, address line 2, city, state/province, country, and postal/PIN code. Each child has its own field name, validation, conditions, styling, and responsive settings. Duplicate groups receive distinct field names. The postal/PIN field stays text so letters and leading zeros are preserved.

The group renders manual fields in every application. When Google suggestions are enabled, typing in Address line 1 opens suggestions directly beneath that field. Selecting one fills the available address parts. Missing parts and address line 2 remain editable. The form designer can turn suggestions off and limit suggestions to comma-separated two-letter country codes. The suggestion menu includes Google Maps attribution.

## Pass the key from the host application

The key is runtime configuration. It is not saved in the form schema or submission values.

```tsx
import { FormBuilder, FormRenderer } from "react-form-node";
import "react-form-node/styles.css";

// Vite application example. A browser key is visible to browsers, so restrict it in Google Cloud.
const googleMapsApiKey = import.meta.env.PUBLIC_GOOGLE_MAPS_API_KEY;

<FormBuilder googleMapsApiKey={googleMapsApiKey} onSave={saveSchema} />;
<FormRenderer schema={publishedSchema} googleMapsApiKey={googleMapsApiKey} onSubmit={saveResponse} />;
```

In this repository's playground, `.env.local` uses `PUBLIC_GOOGLE_MAPS_API_KEY`. Restart the Vite server after changing the environment file. Other host applications should expose their key using their own build system and pass it through `googleMapsApiKey`. Do not copy a key into schema JSON.

Enable the Maps JavaScript API and Places API (New) for your Google project. Restrict the browser key by website and by the APIs it needs, and monitor billing. Google Places returns suggestions; it does not guarantee that every component is present or that an address is deliverable. Keep manual editing available and validate business requirements on your server. If the key is missing or Google cannot load, the six fields remain usable.

Google documentation: [Address form example](https://developers.google.com/maps/documentation/javascript/examples/places-autocomplete-addressform), [Places Autocomplete widget](https://developers.google.com/maps/documentation/javascript/place-autocomplete-new), [API key setup](https://developers.google.com/maps/documentation/javascript/get-api-key).
