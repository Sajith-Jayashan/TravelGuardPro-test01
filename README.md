# Global Travel Safety Dashboard

## Project Description
The Global Travel Safety Dashboard is a service-oriented client-server application designed to collect, combine, and store meaningful country related information by aggregating data from multiple public APIs. The application displays a consolidated view of a country's travel advisories, current weather conditions, and other relevant country-specific data. This allows users to provide travelers with comprehensive, real-time information about the safety and general conditions of their intended destinations.

The frontend web client allows users to input a country name, then fetches relevant information from selected APIs such as the Travel Advisory API for safety information, OpenWeatherMap API for weather data, and RestCountries API for country metadata. The aggregated dataset includes details such as population, currency, capital city, flag, safety ratings, warnings, health advisories, and current weather conditions.

The client combines this data into a single JSON object and securely transmits it to the backend using AJAX. The backend web service, built with Node.js, validates the incoming JSON, authenticates requests via OAuth 2.0 or API Key, and stores the data in a MongoDB database. A dedicated endpoint is available to retrieve stored records for analysis or display.

## Selected Public APIs
| API Name | Purpose in Your Project |
| :--- | :--- |
| **Travel Advisory API** | To retrieve up-to-date travel advisories, safety scores, and health warnings for countries worldwide. This is the core API for the project's safety-focused features. |
| **OpenWeatherMap API** | To provide current weather information and forecasts for the selected country or major cities within it. This adds a practical layer of information for travelers. |
| **RestCountries API** | To fetch general country information such as the flag, population, currency, and capital city. This will provide valuable context to the user. |

## Client-Side Plan
The client-side application is developed using HTML, CSS, and JavaScript (React/Vite).
*   Users will enter a country name in the interface.
*   AJAX calls will be made to the backend to request aggregated country data.
*   Retrieved data will be displayed in a clean dashboard format showing travel safety status, weather forecast, and country details.
*   Users will have an option to save results to the backend database for later retrieval.

## Server-Side Plan
The backend is developed using Node.js.
*   A POST endpoint (`/api/search`) accepts country names from the client.
*   The server requests data in parallel from all selected APIs, aggregates it, and returns a single JSON object.
*   The aggregated data is validated, sanitized, and stored in **MongoDB** along with timestamps.
*   Security is enforced via **OAuth 2.0** for user authentication and **API Key** for application-level access.
*   A GET endpoint (`/api/records`) allows retrieval of stored data for display.

## Security Plan
*   **OAuth 2.0**: Used to manage user-level access (e.g., Google Login) for personalized features.
*   **API Key**: The backend API is protected with a unique API key. The client-side application includes this key in its requests to the backend, ensuring that only authorized clients can access the service.

## Expected Challenges
*   **API Integration**: Handling different data structures, rate limits, and error responses from multiple APIs.
*   **Asynchronous Operations**: Managing multiple asynchronous API calls on the backend using Promises/async-await.
*   **Data Synchronization**: Ensuring data from different APIs is correctly matched and presented cohesively.

## Setup & Running

### Prerequisites
1.  **Node.js**: Ensure you have Node.js installed (v20+ recommended).
2.  **MongoDB**: Ensure you have a MongoDB instance running locally or a connection string.
    *   Default: `mongodb://localhost:27017/travelguardpro`
    *   Set `MONGODB_URI` in `.env` to override.

### Installation
1.  **Install Dependencies**:
    ```bash
    npm install
    ```

2.  **Environment Variables**:
    Create a `.env` file with the following:
    ```env
    MONGODB_URI=mongodb://localhost:27017/travelguardpro
    GOOGLE_CLIENT_ID=your_google_client_id
    GOOGLE_CLIENT_SECRET=your_google_client_secret
    API_KEY=your_secret_api_key
    SESSION_SECRET=your_session_secret
    OPENWEATHER_API_KEY=your_openweather_key
    ```

3.  **Run Development Server**:
    ```bash
    npm run dev
    ```
    The application will be available at `http://localhost:5000`.

4.  **Build for Production**:
    ```bash
    npm run build
    npm run start
    ```
